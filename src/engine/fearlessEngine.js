/**
 * Fearless Draft State Machine & Heuristic Draft Priority / Counter-Recommendation Engine
 *
 * Implements standard competitive LoL 20-step pick/ban sequence with Bo3/Bo5
 * Global Fearless Draft lock enforcement (every champion picked in prior games
 * of the series is unavailable for both teams in subsequent games).
 *
 * Note: Draft scores are deterministic Heuristic Priority Scores (0–100 balance scale)
 * with explicit sample denominators (n) — NOT calibrated pro win probabilities.
 */

import { CHAMPIONS, CHAMPION_MAP, ROLES, getChampion } from '../data/champions.js';

export const DRAFT_SEQUENCE = [
  // Ban Phase 1 (6 bans)
  { step: 0, phase: 'BAN 1', type: 'ban', side: 'blue', slot: 0, label: 'BB1' },
  { step: 1, phase: 'BAN 1', type: 'ban', side: 'red', slot: 0, label: 'RB1' },
  { step: 2, phase: 'BAN 1', type: 'ban', side: 'blue', slot: 1, label: 'BB2' },
  { step: 3, phase: 'BAN 1', type: 'ban', side: 'red', slot: 1, label: 'RB2' },
  { step: 4, phase: 'BAN 1', type: 'ban', side: 'blue', slot: 2, label: 'BB3' },
  { step: 5, phase: 'BAN 1', type: 'ban', side: 'red', slot: 2, label: 'RB3' },
  // Pick Phase 1 (6 picks: B1, R1-R2, B2-B3, R3)
  { step: 6, phase: 'PICK 1', type: 'pick', side: 'blue', slot: 0, label: 'B1' },
  { step: 7, phase: 'PICK 1', type: 'pick', side: 'red', slot: 0, label: 'R1' },
  { step: 8, phase: 'PICK 1', type: 'pick', side: 'red', slot: 1, label: 'R2' },
  { step: 9, phase: 'PICK 1', type: 'pick', side: 'blue', slot: 1, label: 'B2' },
  { step: 10, phase: 'PICK 1', type: 'pick', side: 'blue', slot: 2, label: 'B3' },
  { step: 11, phase: 'PICK 1', type: 'pick', side: 'red', slot: 2, label: 'R3' },
  // Ban Phase 2 (4 bans: R4, B4, R5, B5)
  { step: 12, phase: 'BAN 2', type: 'ban', side: 'red', slot: 3, label: 'RB4' },
  { step: 13, phase: 'BAN 2', type: 'ban', side: 'blue', slot: 3, label: 'BB4' },
  { step: 14, phase: 'BAN 2', type: 'ban', side: 'red', slot: 4, label: 'RB5' },
  { step: 15, phase: 'BAN 2', type: 'ban', side: 'blue', slot: 4, label: 'BB5' },
  // Pick Phase 2 (4 picks: R4, B4-B5, R5)
  { step: 16, phase: 'PICK 2', type: 'pick', side: 'red', slot: 3, label: 'R4' },
  { step: 17, phase: 'PICK 2', type: 'pick', side: 'blue', slot: 3, label: 'B4' },
  { step: 18, phase: 'PICK 2', type: 'pick', side: 'blue', slot: 4, label: 'B5' },
  { step: 19, phase: 'PICK 2', type: 'pick', side: 'red', slot: 4, label: 'R5' }
];

export function createEmptyGameDraft(gameNumber = 1, blueTeam = 'Cloud9 Kia', redTeam = 'Team Liquid Alienware') {
  return {
    gameNumber,
    blueTeam,
    redTeam,
    blueBans: [null, null, null, null, null],
    redBans: [null, null, null, null, null],
    bluePicks: [null, null, null, null, null],
    redPicks: [null, null, null, null, null],
    history: [], // stack of { step, championId }
    winner: null
  };
}

export function createFearlessSeries({
  format = 'Bo5',
  c9SideGame1 = 'blue',
  opponentName = 'Team Liquid Alienware',
  c9Name = 'Cloud9 Kia'
} = {}) {
  const maxGames = format === 'Bo3' ? 3 : 5;
  const games = [];
  for (let i = 1; i <= maxGames; i++) {
    const c9IsBlue = (c9SideGame1 === 'blue') ? (i % 2 === 1) : (i % 2 === 0);
    games.push(
      createEmptyGameDraft(
        i,
        c9IsBlue ? c9Name : opponentName,
        c9IsBlue ? opponentName : c9Name
      )
    );
  }
  return {
    format,
    maxGames,
    c9Name,
    opponentName,
    activeGameIndex: 0,
    games
  };
}

/**
 * Compute all champions globally locked by Fearless Draft rules BEFORE `gameIndex`.
 * Under standard Fearless Draft, every champion picked by either team in prior games
 * cannot be picked again in later games of the series.
 */
export function getFearlessLockedSet(series, gameIndex = series.activeGameIndex) {
  const locked = new Set();
  for (let i = 0; i < gameIndex; i++) {
    const g = series.games[i];
    if (!g) continue;
    for (const id of g.bluePicks) if (id) locked.add(id);
    for (const id of g.redPicks) if (id) locked.add(id);
  }
  return locked;
}

export function getUsedInGameSet(game) {
  const used = new Set();
  for (const id of [...game.blueBans, ...game.redBans, ...game.bluePicks, ...game.redPicks]) {
    if (id) used.add(id);
  }
  return used;
}

export function getNextStep(game) {
  if (!game) return null;
  const idx = game.history.length;
  return idx < DRAFT_SEQUENCE.length ? DRAFT_SEQUENCE[idx] : null;
}

export function canSelectChampion(series, championId, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  const step = getNextStep(game);
  if (!step) return { ok: false, reason: 'Draft complete for this game' };
  if (!CHAMPION_MAP.has(championId)) return { ok: false, reason: 'Unknown champion' };

  const usedInGame = getUsedInGameSet(game);
  if (usedInGame.has(championId)) {
    return { ok: false, reason: 'Already picked or banned in this game' };
  }

  const fearlessLocked = getFearlessLockedSet(series, gameIndex);
  if (fearlessLocked.has(championId)) {
    return { ok: false, reason: 'Locked out by Fearless Draft (picked in an earlier game)' };
  }
  return { ok: true, step };
}

export function applyDraftAction(series, championId, gameIndex = series.activeGameIndex) {
  const check = canSelectChampion(series, championId, gameIndex);
  if (!check.ok) {
    throw new Error(check.reason);
  }
  const game = series.games[gameIndex];
  const { step } = check;
  if (step.type === 'ban') {
    if (step.side === 'blue') game.blueBans[step.slot] = championId;
    else game.redBans[step.slot] = championId;
  } else {
    if (step.side === 'blue') game.bluePicks[step.slot] = championId;
    else game.redPicks[step.slot] = championId;
  }
  game.history.push({ step: step.step, championId });
  return step;
}

export function undoDraftAction(series, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  if (!game || game.history.length === 0) return null;
  const last = game.history.pop();
  const meta = DRAFT_SEQUENCE[last.step];
  if (meta.type === 'ban') {
    if (meta.side === 'blue') game.blueBans[meta.slot] = null;
    else game.redBans[meta.slot] = null;
  } else {
    if (meta.side === 'blue') game.bluePicks[meta.slot] = null;
    else game.redPicks[meta.slot] = null;
  }
  return last;
}

/**
 * Preload historical games into a Fearless series so coaches or judges can jump
 * directly into a realistic Game 3 or Game 4 Fearless state in 1 click.
 */
export function loadFearlessPreset(series, historicalGames, upToGameNumber = 4) {
  const targetIdx = Math.min(series.maxGames - 1, Math.max(0, upToGameNumber - 1));
  // Reset all games
  for (let i = 0; i < series.games.length; i++) {
    const g = series.games[i];
    series.games[i] = createEmptyGameDraft(g.gameNumber, g.blueTeam, g.redTeam);
  }

  // Filter games involving opponent if available, else fall back to any games
  const matching = historicalGames.filter(
    (g) => g.blueTeam === series.opponentName || g.redTeam === series.opponentName
  );
  const pool = matching.length >= targetIdx ? matching : historicalGames;
  const usedAcrossGames = new Set();

  for (let gi = 0; gi < targetIdx; gi++) {
    const src = pool[gi];
    const dst = series.games[gi];
    if (!src || !dst) break;
    dst.blueTeam = src.blueTeam;
    dst.redTeam = src.redTeam;
    dst.winner = src.winner;

    // Replay valid picks/bans avoiding any duplicate locks
    const blueBans = src.draft.blueBans.filter((c) => CHAMPION_MAP.has(c) && !usedAcrossGames.has(c));
    const redBans = src.draft.redBans.filter((c) => CHAMPION_MAP.has(c) && !usedAcrossGames.has(c));
    const bluePicks = src.draft.bluePicks.filter((c) => CHAMPION_MAP.has(c) && !usedAcrossGames.has(c));
    const redPicks = src.draft.redPicks.filter((c) => CHAMPION_MAP.has(c) && !usedAcrossGames.has(c));

    // Fill 20 steps cleanly using available fallback champions if a historical match wasn't from the same series
    const pickFallback = (roleIdx, localUsed) => {
      const role = ROLES[roleIdx % 5];
      const found = CHAMPIONS.find((c) => c.roles.includes(role) && !usedAcrossGames.has(c.id) && !localUsed.has(c.id));
      return found ? found.id : CHAMPIONS.find((c) => !usedAcrossGames.has(c.id) && !localUsed.has(c.id))?.id;
    };

    const localUsed = new Set();
    for (const step of DRAFT_SEQUENCE) {
      let cid = null;
      if (step.type === 'ban') {
        cid = (step.side === 'blue' ? blueBans[step.slot] : redBans[step.slot]) || pickFallback(step.slot, localUsed);
      } else {
        cid = (step.side === 'blue' ? bluePicks[step.slot] : redPicks[step.slot]) || pickFallback(step.slot, localUsed);
      }
      if (cid && !localUsed.has(cid) && !usedAcrossGames.has(cid)) {
        applyDraftAction(series, cid, gi);
        localUsed.add(cid);
      }
    }
    for (const p of [...dst.bluePicks, ...dst.redPicks]) {
      if (p) usedAcrossGames.add(p);
    }
  }

  series.activeGameIndex = targetIdx;
  return series;
}

/**
 * Compute team-level historical champion comfort & winrate from loaded matches.
 */
export function buildTeamPoolStats(games, teamName) {
  const stats = new Map();
  let totalGames = 0;

  for (const g of games) {
    const isBlue = g.blueTeam === teamName;
    const isRed = g.redTeam === teamName;
    if (!isBlue && !isRed) continue;
    totalGames += 1;
    const won = g.winner === teamName;
    const picks = isBlue ? g.draft.bluePicks : g.draft.redPicks;
    const bansAgainst = isBlue ? g.draft.redBans : g.draft.blueBans;
    const isDeepFearless = g.gameNumber >= 3;

    for (const cid of picks) {
      if (!stats.has(cid)) {
        stats.set(cid, { championId: cid, picks: 0, wins: 0, bansAgainst: 0, g12Picks: 0, g35Picks: 0 });
      }
      const row = stats.get(cid);
      row.picks += 1;
      if (won) row.wins += 1;
      if (isDeepFearless) row.g35Picks += 1;
      else row.g12Picks += 1;
    }
    for (const cid of bansAgainst) {
      if (!stats.has(cid)) {
        stats.set(cid, { championId: cid, picks: 0, wins: 0, bansAgainst: 0, g12Picks: 0, g35Picks: 0 });
      }
      stats.get(cid).bansAgainst += 1;
    }
  }

  return { teamName, totalGames, byChampion: stats };
}

function shortTeamTag(teamName) {
  const known = {
    'Cloud9 Kia': 'C9',
    'Team Liquid Alienware': 'TLA',
    'FlyQuest': 'FLY',
    'Shopify Rebellion': 'SR'
  };
  if (known[teamName]) return known[teamName];
  const words = String(teamName || 'OPP').split(/\s+/).filter((w) => w.toLowerCase() !== 'team');
  if (words.length >= 2) return (words[0][0] + words[1][0] + (words[2]?.[0] || '')).toUpperCase();
  return (words[0] || 'OPP').slice(0, 3).toUpperCase();
}

function evaluateCompScore(picks, enemyPicks, teamPool, gameNumber) {
  const champs = picks.filter(Boolean).map(getChampion);
  const enemies = enemyPicks.filter(Boolean).map(getChampion);
  if (champs.length === 0) {
    return {
      score: 0,
      synergy: 0,
      counter: 0,
      damageBalance: 0,
      comfort: 0,
      profile: { early: 0, mid: 0, late: 0, engage: 0, peel: 0, objective: 0 }
    };
  }

  let synergy = 0;
  let counter = 0;
  let comfort = 0;
  let adCount = 0;
  let apCount = 0;

  const profile = { early: 0, mid: 0, late: 0, engage: 0, peel: 0, objective: 0 };

  for (let i = 0; i < champs.length; i++) {
    const c = champs[i];
    if (c.damage === 'AD') adCount += 1;
    if (c.damage === 'AP') apCount += 1;
    if (c.damage === 'MIX') { adCount += 0.5; apCount += 0.5; }

    for (const k of Object.keys(profile)) {
      profile[k] += c.stats[k];
    }

    // Pairwise ally synergy
    for (let j = i + 1; j < champs.length; j++) {
      const other = champs[j];
      if (c.synergies.includes(other.id) || other.synergies.includes(c.id)) {
        synergy += 2.2;
      }
    }

    // Counter pressure vs enemies
    for (const e of enemies) {
      if (c.counters.includes(e.id)) counter += 2.0;
      if (e.counters.includes(c.id)) counter -= 1.6;
    }

    // Historical team comfort bonus (stronger weight in Fearless Game 3-5)
    const hist = teamPool?.byChampion?.get(c.id);
    if (hist && hist.picks > 0) {
      const wr = hist.wins / hist.picks;
      const mult = gameNumber >= 3 ? 1.35 : 1.0;
      comfort += ((wr - 0.45) * 4.5 + Math.min(2.2, hist.picks * 0.6)) * mult;
    }
  }

  for (const k of Object.keys(profile)) {
    profile[k] = Number((profile[k] / champs.length).toFixed(1));
  }

  // Damage mix bonus once 3+ champions are locked
  let damageBalance = 0;
  if (champs.length >= 3) {
    if (adCount >= 1 && apCount >= 1) damageBalance = 2.4;
    else damageBalance = -3.2; // single-damage-type vulnerability
  }

  // Engage & objective baseline (normalized to per-champion marginal quality above 7.0 baseline
  // so partial drafts with 1 vs 2 picks never distort win probability by pick-count asymmetry)
  const avgQuality =
    (profile.engage - 6.8) * 0.45 +
    (profile.objective - 7.5) * 0.50 +
    (profile.mid - 8.0) * 0.40 +
    (profile.peel - 6.0) * 0.25;
  const scaledQuality = avgQuality * Math.min(1, champs.length / 3);
  const score = scaledQuality + synergy * 0.55 + counter * 0.65 + damageBalance * 0.55 + comfort * 0.45;

  return {
    score,
    synergy: Number(synergy.toFixed(1)),
    counter: Number(counter.toFixed(1)),
    damageBalance: Number(damageBalance.toFixed(1)),
    comfort: Number(comfort.toFixed(1)),
    profile
  };
}

/**
 * Evaluate current draft state -> Blue/Red heuristic draft balance score (0–100),
 * explicit sample denominators (n), and pool-depletion stress index.
 */
export function evaluateDraftState(series, historicalGames, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  const bluePool = buildTeamPoolStats(historicalGames, game.blueTeam);
  const redPool = buildTeamPoolStats(historicalGames, game.redTeam);

  const blueEval = evaluateCompScore(game.bluePicks, game.redPicks, bluePool, game.gameNumber);
  const redEval = evaluateCompScore(game.redPicks, game.bluePicks, redPool, game.gameNumber);

  // Small blue-side first-pick structural baseline offset in heuristic balance score
  const diff = (blueEval.score - redEval.score) + 0.5;
  const blueWinProb = Number((100 / (1 + Math.exp(-diff / 6.5))).toFixed(1));
  const redWinProb = Number((100 - blueWinProb).toFixed(1));

  // Fearless pool depletion stress: share of opponent's historical picks already locked out
  const locked = getFearlessLockedSet(series, gameIndex);
  const usedInGame = getUsedInGameSet(game);
  const oppTeam = game.blueTeam === series.c9Name ? game.redTeam : game.blueTeam;
  const oppPool = game.blueTeam === series.c9Name ? redPool : bluePool;

  let oppTotalPickInstances = 0;
  let oppLockedPickInstances = 0;
  const lockedComfortChamps = [];

  for (const [cid, row] of oppPool.byChampion.entries()) {
    if (row.picks <= 0) continue;
    oppTotalPickInstances += row.picks;
    if (locked.has(cid) || usedInGame.has(cid)) {
      oppLockedPickInstances += row.picks;
      lockedComfortChamps.push({
        championId: cid,
        name: getChampion(cid).name,
        picks: row.picks,
        winRate: Math.round((row.wins / row.picks) * 100),
        reason: locked.has(cid) ? 'Fearless Locked' : 'Banned/Picked'
      });
    }
  }

  const depletionPct = oppTotalPickInstances > 0
    ? Math.round((oppLockedPickInstances / oppTotalPickInstances) * 100)
    : 0;

  // Pocket-pick alert: opponent winning comfort champions still OPEN right now
  const openPocketPicks = Array.from(oppPool.byChampion.values())
    .filter((r) => r.picks >= 1 && r.wins >= 1 && (r.wins / r.picks) >= 0.5 && !locked.has(r.championId) && !usedInGame.has(r.championId))
    .map((r) => ({
      championId: r.championId,
      name: getChampion(r.championId).name,
      picks: r.picks,
      wins: r.wins,
      winRate: Math.round((r.wins / r.picks) * 100),
      presencePct: oppPool.totalGames > 0 ? Math.round(((r.picks + r.bansAgainst) / oppPool.totalGames) * 100) : 0
    }))
    .sort((a, b) => (b.wins * 100 + b.winRate) - (a.wins * 100 + a.winRate))
    .slice(0, 4);

  return {
    gameNumber: game.gameNumber,
    blueTeam: game.blueTeam,
    redTeam: game.redTeam,
    blueWinProb,
    redWinProb,
    blueHeuristicScore: blueWinProb,
    redHeuristicScore: redWinProb,
    totalSampleSize: historicalGames.length,
    blueSampleSize: bluePool.totalGames,
    redSampleSize: redPool.totalGames,
    blueEval,
    redEval,
    fearlessLockedCount: locked.size,
    opponentPoolStress: {
      opponent: oppTeam,
      opponentSampleSize: oppPool.totalGames,
      depletionPct,
      lockedComfortCount: lockedComfortChamps.length,
      lockedComfortChamps: lockedComfortChamps.slice(0, 6),
      openPocketPicks
    }
  };
}

/**
 * Rank top candidate picks or bans for the ACTIVE draft step with deterministic
 * Heuristic Priority Score delta (pts), explicit sample denominators (n), and
 * coach-readable justification.
 */
export function recommendNextActions(series, historicalGames, gameIndex = series.activeGameIndex, limit = 6) {
  const game = series.games[gameIndex];
  const step = getNextStep(game);
  if (!step) return [];

  const baseline = evaluateDraftState(series, historicalGames, gameIndex);
  const locked = getFearlessLockedSet(series, gameIndex);
  const used = getUsedInGameSet(game);

  const activeTeam = step.side === 'blue' ? game.blueTeam : game.redTeam;
  const enemyTeam = step.side === 'blue' ? game.redTeam : game.blueTeam;
  const activePool = buildTeamPoolStats(historicalGames, activeTeam);
  const enemyPool = buildTeamPoolStats(historicalGames, enemyTeam);

  const allyPicks = (step.side === 'blue' ? game.bluePicks : game.redPicks).filter(Boolean);
  const enemyPicks = (step.side === 'blue' ? game.redPicks : game.bluePicks).filter(Boolean);

  // Determine roles already filled by ally team to avoid redundant role suggestions
  const filledRoles = new Set(allyPicks.map((id) => getChampion(id).roles[0]));

  const results = [];

  for (const champ of CHAMPIONS) {
    if (locked.has(champ.id) || used.has(champ.id)) continue;

    if (step.type === 'pick') {
      // Simulate picking this champion on active side
      const clonedGame = {
        ...game,
        bluePicks: [...game.bluePicks],
        redPicks: [...game.redPicks]
      };
      if (step.side === 'blue') clonedGame.bluePicks[step.slot] = champ.id;
      else clonedGame.redPicks[step.slot] = champ.id;

      const simSeries = {
        ...series,
        games: series.games.map((g, idx) => (idx === gameIndex ? clonedGame : g))
      };
      const simEval = evaluateDraftState(simSeries, historicalGames, gameIndex);
      let delta = step.side === 'blue'
        ? simEval.blueWinProb - baseline.blueWinProb
        : simEval.redWinProb - baseline.redWinProb;

      // Penalize duplicate primary role unless flex opens an unfilled role
      const opensNewRole = champ.roles.some((r) => !filledRoles.has(r));
      if (!opensNewRole) delta -= 4.5;

      const reasons = [];
      const synMatches = allyPicks.filter((id) => champ.synergies.includes(id) || getChampion(id).synergies.includes(champ.id));
      if (synMatches.length > 0) reasons.push(`Synergy w/ ${synMatches.map((id) => getChampion(id).name).join(', ')}`);
      const ctrMatches = enemyPicks.filter((id) => champ.counters.includes(id));
      if (ctrMatches.length > 0) reasons.push(`Counters ${ctrMatches.map((id) => getChampion(id).name).join(', ')}`);
      const hist = activePool.byChampion.get(champ.id);
      if (hist && hist.picks > 0) {
        reasons.push(`${shortTeamTag(activeTeam)} ${hist.wins}-${hist.picks - hist.wins} (n=${hist.picks})`);
      }
      if (reasons.length === 0) {
        reasons.push(`${champ.archetype} (${champ.damage}) — Obj ${champ.stats.objective}/10`);
      }

      results.push({
        championId: champ.id,
        name: champ.name,
        roles: champ.roles,
        damage: champ.damage,
        archetype: champ.archetype,
        actionType: 'pick',
        winDelta: Number(delta.toFixed(1)),
        heuristicDelta: Number(delta.toFixed(1)),
        champSampleSize: hist?.picks || 0,
        teamSampleSize: activePool.totalGames,
        reason: reasons.slice(0, 2).join(' · ')
      });
    } else {
      // BAN recommendation: estimate enemy win-rate loss if we deny this champion
      const enemyHist = enemyPool.byChampion.get(champ.id);
      const enemyPicksCount = enemyHist?.picks || 0;
      const enemyWinsCount = enemyHist?.wins || 0;
      const enemyWr = enemyPicksCount > 0 ? enemyWinsCount / enemyPicksCount : 0.5;

      // Simulate enemy picking it next to gauge threat
      const clonedGame = {
        ...game,
        bluePicks: [...game.bluePicks],
        redPicks: [...game.redPicks]
      };
      const enemySlot = (step.side === 'blue' ? clonedGame.redPicks : clonedGame.bluePicks).findIndex((x) => x === null);
      if (enemySlot >= 0) {
        if (step.side === 'blue') clonedGame.redPicks[enemySlot] = champ.id;
        else clonedGame.bluePicks[enemySlot] = champ.id;
      }
      const simSeries = {
        ...series,
        games: series.games.map((g, idx) => (idx === gameIndex ? clonedGame : g))
      };
      const simEval = evaluateDraftState(simSeries, historicalGames, gameIndex);
      const threatDelta = step.side === 'blue'
        ? baseline.blueWinProb - simEval.blueWinProb
        : baseline.redWinProb - simEval.redWinProb;

      const comfortThreat = enemyPicksCount * (0.45 + enemyWr * 0.85);
      const totalBanValue = Number(Math.min(8.5, Math.max(0.4, threatDelta) + comfortThreat).toFixed(1));

      const reasons = [];
      if (enemyPicksCount > 0) {
        reasons.push(`${shortTeamTag(enemyTeam)} ${enemyWinsCount}/${enemyPicksCount} wins (${Math.round(enemyWr * 100)}%, n=${enemyPicksCount})`);
      }
      const counterAlly = allyPicks.filter((id) => champ.counters.includes(id));
      if (counterAlly.length > 0) {
        reasons.push(`Protects ${counterAlly.map((id) => getChampion(id).name).join(', ')}`);
      }
      if (reasons.length === 0) {
        reasons.push(`Denies ${champ.archetype} flex (${champ.roles.join('/')})`);
      }

      results.push({
        championId: champ.id,
        name: champ.name,
        roles: champ.roles,
        damage: champ.damage,
        archetype: champ.archetype,
        actionType: 'ban',
        winDelta: totalBanValue,
        heuristicDelta: totalBanValue,
        champSampleSize: enemyPicksCount,
        teamSampleSize: enemyPool.totalGames,
        reason: reasons.slice(0, 2).join(' · ')
      });
    }
  }

  return results.sort((a, b) => b.winDelta - a.winDelta).slice(0, limit);
}
