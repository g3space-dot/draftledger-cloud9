/**
 * Official GRID Esports Event Feed Parser (League of Legends)
 *
 * Implements the exact data contract published in:
 * `cloud9esports/stl-hackathon-2026-grid-starter` (README.md & AGENTS.md)
 *
 * Handles:
 * 1. JSON Lines (JSONL) envelopes: { id, correlationId, occurredAt, seriesId, sequenceNumber, events[] }
 * 2. Multiple feed sessions in one file (`grid-started-feed` / `sequenceNumber === 1` restart)
 * 3. Invalid feed sessions (`seriesState.valid === false`) flagged & excluded by default
 * 4. Explicit rollback events (`series-!started-game`, `team-!picked-character`, `team-!banned-character`)
 * 5. Partial vs full `seriesState` merging by ID (`includesFullState: true|false`)
 * 6. Draft extraction (`team-banned-character`, `team-picked-character`, or `draftActions`)
 * 7. Early macro/objective events (`slayVoidGrub`, `slayDragon`, `slayRiftHerald`, `slayBaron`, `destroyed-tower`, `killed-player`)
 */

import { getChampion } from '../data/champions.js';

function normalizeChampionId(raw) {
  if (!raw) return null;
  const candidate = typeof raw === 'string' ? raw : (raw.id || raw.name || '');
  if (!candidate) return null;
  return getChampion(candidate).id;
}

function inferPathArchetype(grubs, drakes, firstBloodMin) {
  if (grubs >= 4 && grubs > drakes * 2) return 'BOT_TO_TOP_GRUBS';
  if (drakes >= 2 && grubs <= 2) return 'TOP_TO_BOT_DRAKE';
  if (firstBloodMin !== null && firstBloodMin <= 4.0) return 'THREE_CAMP_MID_BOT';
  return 'RIVER_INVADE_SPLIT';
}

function createEmptySession(seriesId, sessionIndex, startedAt) {
  return {
    seriesId: String(seriesId || 'unknown'),
    sessionIndex,
    startedAt: startedAt || null,
    valid: true,
    teamNames: new Map(),
    games: new Map(), // gameId -> mutable game accumulator
    rolledBackGames: new Set(),
    envelopeCount: 0,
    eventCount: 0
  };
}

function ensureGame(session, gameId, gameNumberFallback = 1) {
  const gid = String(gameId);
  if (!session.games.has(gid)) {
    session.games.set(gid, {
      gameId: gid,
      gameNumber: gameNumberFallback,
      blueTeamId: null,
      redTeamId: null,
      blueTeam: null,
      redTeam: null,
      winnerTeamId: null,
      winner: null,
      durationMin: 30,
      blueBans: [],
      redBans: [],
      bluePicks: [],
      redPicks: [],
      grubsBlue: 0,
      grubsRed: 0,
      drakesBlue: 0,
      drakesRed: 0,
      heraldTeam: null,
      firstTowerTeam: null,
      firstBloodMin: null,
      firstBloodTeam: null,
      goldBlue: 0,
      goldRed: 0,
      goldDiff14Blue: 0,
      objectiveEvents: []
    });
  }
  return session.games.get(gid);
}

function resolveTeamSide(game, teamId, teamName) {
  if (teamId && game.blueTeamId && String(teamId) === String(game.blueTeamId)) return 'blue';
  if (teamId && game.redTeamId && String(teamId) === String(game.redTeamId)) return 'red';
  if (teamName && game.blueTeam && teamName === game.blueTeam) return 'blue';
  if (teamName && game.redTeam && teamName === game.redTeam) return 'red';
  return null;
}

function mergeGameState(session, gameState) {
  if (!gameState || !gameState.id) return null;
  const gid = String(gameState.id);
  if (session.rolledBackGames.has(gid)) return null;

  const game = ensureGame(session, gid, Number(gameState.sequenceNumber) || session.games.size + 1);
  if (gameState.sequenceNumber) game.gameNumber = Number(gameState.sequenceNumber);
  if (gameState.clock && typeof gameState.clock.currentSeconds === 'number') {
    game.durationMin = Math.max(1, Math.round(gameState.clock.currentSeconds / 60));
  }

  if (Array.isArray(gameState.teams)) {
    for (const t of gameState.teams) {
      const tid = String(t.id || '');
      const tname = t.name || session.teamNames.get(tid) || tid;
      if (tid && tname) session.teamNames.set(tid, tname);
      const side = (t.side || '').toLowerCase();
      if (side === 'blue') {
        game.blueTeamId = tid;
        game.blueTeam = tname;
        if (typeof t.money === 'number') game.goldBlue = t.money;
      } else if (side === 'red') {
        game.redTeamId = tid;
        game.redTeam = tname;
        if (typeof t.money === 'number') game.goldRed = t.money;
      }
      if (t.won === true) {
        game.winnerTeamId = tid;
        game.winner = tname;
      }
    }
  }

  // Fallback draftActions extraction if present on full state
  if (Array.isArray(gameState.draftActions) && gameState.draftActions.length > 0 && game.bluePicks.length === 0 && game.redPicks.length === 0) {
    for (const act of gameState.draftActions) {
      const side = resolveTeamSide(game, act.drafter?.id, session.teamNames.get(String(act.drafter?.id || '')));
      const champ = normalizeChampionId(act.draftable);
      if (!side || !champ) continue;
      if (act.type === 'ban') {
        const list = side === 'blue' ? game.blueBans : game.redBans;
        if (!list.includes(champ)) list.push(champ);
      } else if (act.type === 'pick') {
        const list = side === 'blue' ? game.bluePicks : game.redPicks;
        if (!list.includes(champ)) list.push(champ);
      }
    }
  }

  return game;
}

/**
 * Parse raw GRID JSONL text OR pre-parsed JSON array/object into normalized DraftLedger games + diagnostics.
 *
 * @param {string} rawText - Raw `.jsonl` or `.json` contents
 * @param {object} [options]
 * @param {boolean} [options.includeInvalidSessions=false]
 * @param {string} [options.eventLabel='Imported GRID Feed']
 * @returns {{ games: Array, diagnostics: object }}
 */
export function parseGridFeedText(rawText, options = {}) {
  const { includeInvalidSessions = false, eventLabel = 'Imported GRID Feed' } = options;
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    return {
      games: [],
      diagnostics: {
        envelopesParsed: 0,
        eventsProcessed: 0,
        sessionsFound: 0,
        invalidSessionsSkipped: 0,
        rolledBackGamesRemoved: 0,
        gamesExtracted: 0,
        errors: ['Empty input payload']
      }
    };
  }

  // Support either JSONL (official GRID format) or a JSON array of envelopes / DraftLedger JSON bundle
  let envelopes = [];
  const errors = [];

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        // Check if already normalized DraftLedger games array
        if (parsed.length > 0 && parsed[0].draft && parsed[0].macro) {
          return {
            games: parsed,
            diagnostics: {
              envelopesParsed: 0,
              eventsProcessed: 0,
              sessionsFound: 1,
              invalidSessionsSkipped: 0,
              rolledBackGamesRemoved: 0,
              gamesExtracted: parsed.length,
              format: 'draftledger-normalized-json',
              errors: []
            }
          };
        }
        envelopes = parsed;
      }
    } catch (err) {
      errors.push(`JSON array parse error: ${err.message}`);
    }
  } else {
    const lines = trimmed.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      try {
        envelopes.push(JSON.parse(line));
      } catch (err) {
        errors.push(`Line ${i + 1}: ${err.message}`);
      }
    }
  }

  // Single JSON wrapper object { games: [...] }
  if (envelopes.length === 1 && !envelopes[0].events && Array.isArray(envelopes[0].games)) {
    return {
      games: envelopes[0].games,
      diagnostics: {
        envelopesParsed: 0,
        eventsProcessed: 0,
        sessionsFound: 1,
        invalidSessionsSkipped: 0,
        rolledBackGamesRemoved: 0,
        gamesExtracted: envelopes[0].games.length,
        format: 'draftledger-bundle-json',
        errors
      }
    };
  }

  const sessions = [];
  let currentSession = null;
  let lastSeq = -1;
  let totalEvents = 0;

  for (const env of envelopes) {
    if (!env || !Array.isArray(env.events)) continue;
    const seq = Number(env.sequenceNumber || 0);
    const hasFeedStart = env.events.some((e) => e.type === 'grid-started-feed');

    if (!currentSession || hasFeedStart || (seq === 1 && lastSeq >= 1)) {
      currentSession = createEmptySession(env.seriesId, sessions.length + 1, env.occurredAt);
      sessions.push(currentSession);
    }
    lastSeq = seq;
    currentSession.envelopeCount += 1;

    for (const ev of env.events) {
      totalEvents += 1;
      currentSession.eventCount += 1;
      const type = String(ev.type || '');

      // Track series-level team names and validity flag
      const sState = ev.seriesState;
      if (sState) {
        if (typeof sState.valid === 'boolean') {
          currentSession.valid = sState.valid;
        }
        if (Array.isArray(sState.teams)) {
          for (const t of sState.teams) {
            if (t.id && t.name) currentSession.teamNames.set(String(t.id), t.name);
          }
        }
      }

      // Handle explicit game rollback (`series-!started-game`)
      if (type === 'series-!started-game') {
        const rolledId = String(ev.target?.id || '');
        if (rolledId) {
          currentSession.rolledBackGames.add(rolledId);
          currentSession.games.delete(rolledId);
        }
        continue;
      }

      // Merge any game state snapshots carried by the event
      let activeGame = null;
      if (sState && Array.isArray(sState.games) && sState.games.length > 0) {
        for (const gs of sState.games) {
          const merged = mergeGameState(currentSession, gs);
          if (merged) activeGame = merged;
        }
      }
      if (!activeGame && currentSession.games.size > 0) {
        activeGame = Array.from(currentSession.games.values()).at(-1);
      }
      if (!activeGame) continue;

      const clockSec = sState?.games?.at(-1)?.clock?.currentSeconds;
      const timeMin = typeof clockSec === 'number' ? Number((clockSec / 60).toFixed(1)) : null;

      // Draft events + rollback support
      if (type === 'team-banned-character' || type === 'team-!banned-character') {
        const side = resolveTeamSide(activeGame, ev.actor?.id, ev.actor?.state?.name);
        const champ = normalizeChampionId(ev.target?.state?.name || ev.target?.id);
        if (side && champ) {
          const arr = side === 'blue' ? activeGame.blueBans : activeGame.redBans;
          if (type.includes('!')) {
            const idx = arr.lastIndexOf(champ);
            if (idx >= 0) arr.splice(idx, 1);
          } else if (!arr.includes(champ)) {
            arr.push(champ);
          }
        }
      } else if (type === 'team-picked-character' || type === 'team-!picked-character') {
        const side = resolveTeamSide(activeGame, ev.actor?.id, ev.actor?.state?.name);
        const champ = normalizeChampionId(ev.target?.state?.name || ev.target?.id);
        if (side && champ) {
          const arr = side === 'blue' ? activeGame.bluePicks : activeGame.redPicks;
          if (type.includes('!')) {
            const idx = arr.lastIndexOf(champ);
            if (idx >= 0) arr.splice(idx, 1);
          } else if (!arr.includes(champ)) {
            arr.push(champ);
          }
        }
      } else if (type === 'team-won-game') {
        const tid = String(ev.actor?.id || '');
        activeGame.winnerTeamId = tid;
        activeGame.winner = ev.actor?.state?.name || currentSession.teamNames.get(tid) || tid;
      } else if (type.startsWith('player-completed-slayVoidGrub')) {
        const teamId = ev.actor?.state?.teamId;
        const side = resolveTeamSide(activeGame, teamId, currentSession.teamNames.get(String(teamId || '')));
        if (side === 'blue') activeGame.grubsBlue += 1;
        if (side === 'red') activeGame.grubsRed += 1;
        const pos = ev.actor?.state?.position || { x: 4950, y: 10450 };
        if (side) {
          activeGame.objectiveEvents.push({
            timeMin: timeMin ?? 6.2,
            type: 'VOIDGRUB',
            team: side === 'blue' ? activeGame.blueTeam : activeGame.redTeam,
            x: pos.x,
            y: pos.y
          });
        }
      } else if (type.startsWith('player-completed-slayDragon') || type.toLowerCase().includes('slaydrake')) {
        const teamId = ev.actor?.state?.teamId;
        const side = resolveTeamSide(activeGame, teamId, currentSession.teamNames.get(String(teamId || '')));
        if (side === 'blue') activeGame.drakesBlue += 1;
        if (side === 'red') activeGame.drakesRed += 1;
        const pos = ev.actor?.state?.position || { x: 9866, y: 4414 };
        if (side) {
          activeGame.objectiveEvents.push({
            timeMin: timeMin ?? 6.8,
            type: 'DRAGON',
            team: side === 'blue' ? activeGame.blueTeam : activeGame.redTeam,
            x: pos.x,
            y: pos.y
          });
        }
      } else if (type === 'player-completed-slayRiftHerald') {
        const teamId = ev.actor?.state?.teamId;
        const side = resolveTeamSide(activeGame, teamId, currentSession.teamNames.get(String(teamId || '')));
        if (side) activeGame.heraldTeam = side === 'blue' ? activeGame.blueTeam : activeGame.redTeam;
      } else if (type === 'player-destroyed-tower' && !activeGame.firstTowerTeam) {
        const teamId = ev.actor?.state?.teamId;
        const side = resolveTeamSide(activeGame, teamId, currentSession.teamNames.get(String(teamId || '')));
        if (side) activeGame.firstTowerTeam = side === 'blue' ? activeGame.blueTeam : activeGame.redTeam;
      } else if (type === 'player-killed-player' && activeGame.firstBloodTeam === null) {
        const teamId = ev.actor?.state?.teamId;
        const side = resolveTeamSide(activeGame, teamId, currentSession.teamNames.get(String(teamId || '')));
        if (side) {
          activeGame.firstBloodTeam = side === 'blue' ? activeGame.blueTeam : activeGame.redTeam;
          activeGame.firstBloodMin = timeMin ?? 4.5;
        }
      }
    }
  }

  let invalidSessionsSkipped = 0;
  let rolledBackGamesRemoved = 0;
  const extractedGames = [];

  for (const s of sessions) {
    rolledBackGamesRemoved += s.rolledBackGames.size;
    if (!s.valid && !includeInvalidSessions) {
      invalidSessionsSkipped += 1;
      continue;
    }
    const sorted = Array.from(s.games.values()).sort((a, b) => a.gameNumber - b.gameNumber);
    for (const g of sorted) {
      if (!g.blueTeam || !g.redTeam) continue;
      // Estimate 14m gold diff proportionally if only end-game gold snapshot is available
      const rawDiff = (g.goldBlue || 0) - (g.goldRed || 0);
      const estGold14 = g.goldDiff14Blue || Math.round(rawDiff * 0.28);
      extractedGames.push({
        seriesId: s.seriesId,
        event: eventLabel,
        date: (s.startedAt || '2026-08-15').slice(0, 10),
        gameNumber: g.gameNumber,
        blueTeam: g.blueTeam,
        redTeam: g.redTeam,
        winner: g.winner || g.blueTeam,
        durationMin: g.durationMin,
        draft: {
          blueBans: g.blueBans,
          redBans: g.redBans,
          bluePicks: g.bluePicks,
          redPicks: g.redPicks
        },
        macro: {
          bluePath: inferPathArchetype(g.grubsBlue, g.drakesBlue, g.firstBloodTeam === g.blueTeam ? g.firstBloodMin : null),
          redPath: inferPathArchetype(g.grubsRed, g.drakesRed, g.firstBloodTeam === g.redTeam ? g.firstBloodMin : null),
          goldDiff14Blue: estGold14,
          grubsBlue: g.grubsBlue,
          grubsRed: g.grubsRed,
          drakesBlue: g.drakesBlue,
          drakesRed: g.drakesRed,
          heraldTeam: g.heraldTeam || (g.grubsBlue >= g.grubsRed ? g.blueTeam : g.redTeam),
          firstTowerTeam: g.firstTowerTeam || g.winner || g.blueTeam,
          firstBloodMin: g.firstBloodMin ?? 4.5,
          firstBloodTeam: g.firstBloodTeam || g.winner || g.blueTeam,
          objectiveEvents: g.objectiveEvents
        }
      });
    }
  }

  return {
    games: extractedGames,
    diagnostics: {
      envelopesParsed: envelopes.length,
      eventsProcessed: totalEvents,
      sessionsFound: sessions.length,
      invalidSessionsSkipped,
      rolledBackGamesRemoved,
      gamesExtracted: extractedGames.length,
      format: 'grid-jsonl-envelope',
      errors
    }
  };
}
