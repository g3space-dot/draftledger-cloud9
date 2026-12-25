/**
 * DraftLedger Main Interactive SPA Controller
 * Zero external runtime dependencies — pure ES Modules.
 */

import { CHAMPIONS, ROLES, getChampion } from '../data/champions.js';
import {
  DATASET_METADATA,
  SAMPLE_GRID_JSONL,
  SYNTHETIC_GAMES
} from '../data/syntheticDataset.js';
import {
  applyDraftAction,
  canSelectChampion,
  createEmptyGameDraft,
  createFearlessSeries,
  evaluateDraftState,
  getFearlessLockedSet,
  getNextStep,
  getUsedInGameSet,
  loadFearlessPreset,
  recommendNextActions,
  undoDraftAction
} from '../engine/fearlessEngine.js';
import { parseGridFeedText } from '../engine/gridParser.js';
import { analyzeTeamScouting, listTeams } from '../engine/macroEngine.js';
import { buildCoachPrepSheet, formatDataSourceBanner, INDEPENDENT_DISCLAIMER } from '../engine/prepSheet.js';
import { renderRiftMap } from './riftCanvas.js';

const BASE_SYNTHETIC_COUNT = SYNTHETIC_GAMES.length;

const state = {
  activeTab: 'draft', // 'draft' | 'scouting' | 'macro' | 'import'
  games: [...SYNTHETIC_GAMES],
  dataSourceKind: 'synthetic', // 'synthetic' | 'synthetic_smoke' | 'official_grid'
  smokeGamesAdded: 0,
  dataSourceLabel: formatDataSourceBanner({
    dataSourceKind: 'synthetic',
    totalGames: SYNTHETIC_GAMES.length,
    baseSyntheticCount: BASE_SYNTHETIC_COUNT
  }).exportLabel,
  isOfficialGridLoaded: false,
  lastImportDiagnostics: null,
  series: createFearlessSeries({
    format: 'Bo5',
    c9SideGame1: 'blue',
    opponentName: 'Team Liquid Alienware',
    c9Name: 'Cloud9 Kia'
  }),
  roleFilter: 'ALL',
  searchQuery: '',
  hideUnavailable: false,
  scoutingTeam: 'Team Liquid Alienware',
  scoutingSide: 'ALL',
  macroSideView: 'BLUE',
  toast: null
};

function initDefaultShowcaseState() {
  loadFearlessPreset(state.series, state.games, 3);
  const openingSequence = ['Skarner', 'Rumble', 'Azir', 'Kalista', 'Gnar', 'Vi', 'JarvanIV', 'Nocturne', 'Sion'];
  for (const cid of openingSequence) {
    const check = canSelectChampion(state.series, cid, state.series.activeGameIndex);
    if (check.ok) {
      applyDraftAction(state.series, cid, state.series.activeGameIndex);
    }
  }
}

initDefaultShowcaseState();

function showToast(message) {
  state.toast = message;
  render();
  setTimeout(() => {
    if (state.toast === message) {
      state.toast = null;
      render();
    }
  }, 3200);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getCurrentProvenance() {
  return formatDataSourceBanner({
    dataSourceKind: state.dataSourceKind,
    totalGames: state.games.length,
    baseSyntheticCount: BASE_SYNTHETIC_COUNT,
    smokeCount: state.smokeGamesAdded
  });
}

function renderHeader() {
  const teams = listTeams(state.games);
  const opponents = teams.filter((t) => t.name !== state.series.c9Name);
  const provenance = getCurrentProvenance();
  const badgeClass = provenance.badgeClass;
  const badgeText = provenance.bannerText;

  return `
    <header class="topbar">
      <div class="brand-group">
        <div class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 36 36" width="32" height="32">
            <rect x="2" y="2" width="32" height="32" rx="6" fill="#0F1724" stroke="#6289AA" stroke-width="2"/>
            <path d="M9 12h18M9 18h12M9 24h15" stroke="#F3F5F8" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="25" cy="18" r="3" fill="#9E2A2B"/>
          </svg>
        </div>
        <div>
          <div class="brand-title">DRAFTLEDGER <span class="brand-sub">// INDEPENDENT HACKATHON PROTOTYPE</span></div>
          <div class="brand-meta">Fearless Draft &amp; Macro Prep Prototype · Category 2 (LoL)</div>
        </div>
      </div>

      <div class="topbar-controls">
        <span class="data-badge ${badgeClass}">${escapeHtml(badgeText)}</span>
        <label class="inline-select">
          <span>OPPONENT</span>
          <select id="opponentSelect">
            ${opponents.map((t) => `<option value="${escapeHtml(t.name)}" ${t.name === state.series.opponentName ? 'selected' : ''}>${escapeHtml(t.name)} (n=${t.gameCount})</option>`).join('')}
          </select>
        </label>
        <button class="btn btn-primary" id="btnExportPrepTop">Export Coach Prep Sheet</button>
      </div>
    </header>

    <div class="disclaimer-banner" role="note">
      <span><strong>Disclaimer:</strong> ${escapeHtml(INDEPENDENT_DISCLAIMER)}</span>
      <span class="mono">${escapeHtml(provenance.shortTag)}</span>
    </div>

    <nav class="nav-tabs" role="tablist">
      <button class="tab-btn ${state.activeTab === 'draft' ? 'active' : ''}" data-tab="draft">
        <span class="tab-num">01</span> Fearless Draft Board
      </button>
      <button class="tab-btn ${state.activeTab === 'scouting' ? 'active' : ''}" data-tab="scouting">
        <span class="tab-num">02</span> Opponent Scouting &amp; How to Win
      </button>
      <button class="tab-btn ${state.activeTab === 'macro' ? 'active' : ''}" data-tab="macro">
        <span class="tab-num">03</span> Macro Tempo &amp; Rift Map
      </button>
      <button class="tab-btn ${state.activeTab === 'import' ? 'active' : ''}" data-tab="import">
        <span class="tab-num">04</span> GRID Data Import &amp; Prep Export
      </button>
    </nav>
  `;
}

function renderDraftTab() {
  const { series } = state;
  const game = series.games[series.activeGameIndex];
  const nextStep = getNextStep(game);
  const evalResult = evaluateDraftState(series, state.games, series.activeGameIndex);
  const recs = recommendNextActions(series, state.games, series.activeGameIndex, 6);
  const lockedSet = getFearlessLockedSet(series, series.activeGameIndex);
  const usedInGame = getUsedInGameSet(game);

  const query = state.searchQuery.trim().toLowerCase();
  const filteredChampions = CHAMPIONS.filter((c) => {
    if (state.roleFilter !== 'ALL' && !c.roles.includes(state.roleFilter)) return false;
    if (query && !c.name.toLowerCase().includes(query) && !c.archetype.toLowerCase().includes(query)) return false;
    if (state.hideUnavailable && (lockedSet.has(c.id) || usedInGame.has(c.id))) return false;
    return true;
  });

  const renderSlotList = (ids, side, type) => ids.map((cid, idx) => {
    const isCurrent = nextStep && nextStep.side === side && nextStep.type === type && nextStep.slot === idx;
    const champ = cid ? getChampion(cid) : null;
    const labelPrefix = `${side === 'blue' ? 'B' : 'R'}${type === 'ban' ? 'B' : ''}${idx + 1}`;
    if (type === 'ban') {
      return `
        <div class="ban-chip ${side} ${champ ? 'filled' : ''} ${isCurrent ? 'active-step' : ''}">
          <span class="slot-tag">${labelPrefix}</span>
          <span class="ban-name">${champ ? escapeHtml(champ.name) : '—'}</span>
        </div>
      `;
    }
    return `
      <div class="pick-row ${side} ${champ ? 'filled' : ''} ${isCurrent ? 'active-step' : ''}">
        <div class="pick-slot-id">${labelPrefix}</div>
        <div class="pick-main">
          <div class="pick-name">${champ ? escapeHtml(champ.name) : (isCurrent ? 'SELECTING NOW...' : 'Open Slot')}</div>
          <div class="pick-meta">${champ ? `${champ.roles.join('/')} · ${champ.damage} · ${champ.archetype}` : 'Awaiting lock'}</div>
        </div>
        ${champ ? `<div class="pick-stat">OBJ ${champ.stats.objective}</div>` : ''}
      </div>
    `;
  }).join('');

  const lockedArray = Array.from(lockedSet).map(getChampion);
  const provenance = getCurrentProvenance();
  const sourceQualifier = provenance.isOfficialGrid ? 'Official GRID Local' : 'Synthetic Example';
  const activeStepSample = nextStep
    ? (nextStep.side === 'blue' ? evalResult.blueSampleSize : evalResult.redSampleSize)
    : state.games.length;

  return `
    <section class="draft-toolbar panel">
      <div class="series-games-bar">
        <span class="section-label">${series.format} FEARLESS SERIES</span>
        <div class="game-pills">
          ${series.games.map((g, i) => {
            const count = g.bluePicks.filter(Boolean).length + g.redPicks.filter(Boolean).length;
            const isActive = i === series.activeGameIndex;
            return `
              <button class="game-pill ${isActive ? 'active' : ''}" data-game-idx="${i}">
                G${g.gameNumber}
                <span class="pill-sub">${count}/10</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="toolbar-actions">
        <button class="btn btn-subtle" id="btnPresetG1">Fresh Game 1</button>
        <button class="btn btn-subtle" id="btnPresetG3">Jump to Game 3 (20 Locked)</button>
        <button class="btn btn-subtle" id="btnPresetG4">Jump to Game 4 (30 Locked)</button>
        <button class="btn btn-subtle" id="btnUndoStep" ${game.history.length === 0 ? 'disabled' : ''}>Undo Step</button>
        <button class="btn btn-subtle" id="btnResetGame">Clear Game ${game.gameNumber}</button>
      </div>
    </section>

    <section class="winprob-bar panel">
      <div class="winprob-head">
        <div class="team-score blue">
          <span class="side-dot blue"></span>
          <span class="team-name">${escapeHtml(game.blueTeam)} <small class="muted">(n=${evalResult.blueSampleSize})</small></span>
          <span class="prob-num">${evalResult.blueWinProb}<small style="font-size:11px;font-weight:600;">/100</small></span>
        </div>
        <div class="phase-indicator">
          ${nextStep
            ? `<span class="phase-pill ${nextStep.side}">${nextStep.phase} · ${nextStep.label} (${nextStep.side.toUpperCase()} ${nextStep.type.toUpperCase()})</span>`
            : `<span class="phase-pill complete">GAME ${game.gameNumber} DRAFT COMPLETE</span>`}
          <span class="locked-pill">FEARLESS LOCKED: ${evalResult.fearlessLockedCount}</span>
        </div>
        <div class="team-score red">
          <span class="prob-num">${evalResult.redWinProb}<small style="font-size:11px;font-weight:600;">/100</small></span>
          <span class="team-name">${escapeHtml(game.redTeam)} <small class="muted">(n=${evalResult.redSampleSize})</small></span>
          <span class="side-dot red"></span>
        </div>
      </div>
      <div class="prob-track" aria-label="Heuristic Priority Score (${escapeHtml(sourceQualifier)} · n=${state.games.length})">
        <div class="prob-fill blue" style="width:${evalResult.blueWinProb}%"></div>
        <div class="prob-fill red" style="width:${evalResult.redWinProb}%"></div>
      </div>
      <div class="winprob-submetrics">
        <span><strong>Heuristic Priority Score (${escapeHtml(sourceQualifier)} · n=${state.games.length})</strong> — Blue: Syn +${evalResult.blueEval.synergy} · Ctr ${evalResult.blueEval.counter >= 0 ? '+' : ''}${evalResult.blueEval.counter} · Mix ${evalResult.blueEval.damageBalance >= 0 ? '+' : ''}${evalResult.blueEval.damageBalance} · Obj ${evalResult.blueEval.profile.objective}/10</span>
        <span>Red: Syn +${evalResult.redEval.synergy} · Ctr ${evalResult.redEval.counter >= 0 ? '+' : ''}${evalResult.redEval.counter} · Mix ${evalResult.redEval.damageBalance >= 0 ? '+' : ''}${evalResult.redEval.damageBalance} · Obj ${evalResult.redEval.profile.objective}/10</span>
      </div>
    </section>

    <div class="draft-grid">
      <aside class="side-column panel blue-col">
        <div class="side-header blue">
          <div>
            <div class="side-kicker">BLUE SIDE (FIRST PICK)</div>
            <div class="side-team">${escapeHtml(game.blueTeam)}</div>
          </div>
          <span class="side-tag">B1</span>
        </div>
        <div class="bans-strip">${renderSlotList(game.blueBans, 'blue', 'ban')}</div>
        <div class="picks-stack">${renderSlotList(game.bluePicks, 'blue', 'pick')}</div>
      </aside>

      <main class="center-console">
        <div class="panel rec-panel">
          <div class="panel-head">
            <h3>HEURISTIC PRIORITY RECOMMENDATIONS ${nextStep ? `— ${nextStep.label} (${nextStep.side.toUpperCase()} ${nextStep.type.toUpperCase()})` : '— COMPLETE'}</h3>
            <span class="panel-note">Heuristic Priority Score (${escapeHtml(sourceQualifier)} · team n=${activeStepSample}) — not calibrated win %</span>
          </div>
          ${recs.length > 0 ? `
            <div class="rec-grid">
              ${recs.map((r) => `
                <button class="rec-card" data-pick-champ="${escapeHtml(r.championId)}">
                  <div class="rec-top">
                    <span class="rec-name">${escapeHtml(r.name)}</span>
                    <span class="rec-delta ${r.winDelta >= 0 ? 'pos' : 'neg'}">${r.actionType === 'ban' ? 'BAN ' : ''}${r.winDelta >= 0 ? '+' : ''}${r.winDelta} pts (n=${r.champSampleSize})</span>
                  </div>
                  <div class="rec-tags">${r.roles.join('/')} · ${r.damage} · ${r.archetype}</div>
                  <div class="rec-reason">${escapeHtml(r.reason)}</div>
                </button>
              `).join('')}
            </div>
          ` : `
            <div class="empty-note">All 20 pick/ban steps completed for Game ${game.gameNumber}. Advance to Game ${Math.min(series.maxGames, game.gameNumber + 1)} to carry Fearless locks forward.</div>
          `}
        </div>

        <div class="panel pool-panel">
          <div class="pool-controls">
            <div class="role-filters">
              <button class="filter-pill ${state.roleFilter === 'ALL' ? 'active' : ''}" data-role="ALL">ALL</button>
              ${ROLES.map((r) => `<button class="filter-pill ${state.roleFilter === r ? 'active' : ''}" data-role="${r}">${r}</button>`).join('')}
            </div>
            <div class="search-wrap">
              <input type="text" id="champSearch" placeholder="Filter champion or archetype..." value="${escapeHtml(state.searchQuery)}" />
              <label class="chk-inline">
                <input type="checkbox" id="chkHideUnavail" ${state.hideUnavailable ? 'checked' : ''} />
                <span>Available only</span>
              </label>
            </div>
          </div>

          <div class="champ-grid">
            ${filteredChampions.map((c) => {
              const isFearless = lockedSet.has(c.id);
              const isUsed = usedInGame.has(c.id);
              const disabled = isFearless || isUsed || !nextStep;
              const statusText = isFearless ? 'LOCKED' : isUsed ? 'IN GAME' : c.roles[0];
              return `
                <button class="champ-tile ${isFearless ? 'fearless-locked' : ''} ${isUsed ? 'used-in-game' : ''}"
                        data-pick-champ="${escapeHtml(c.id)}" ${disabled ? 'disabled' : ''}>
                  <div class="champ-tile-top">
                    <span class="champ-role-tag">${statusText}</span>
                    <span class="champ-dmg">${c.damage}</span>
                  </div>
                  <div class="champ-tile-name">${escapeHtml(c.name)}</div>
                  <div class="champ-tile-arch">${c.archetype} · E${c.stats.engage}/O${c.stats.objective}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </main>

      <aside class="side-column panel red-col">
        <div class="side-header red">
          <div>
            <div class="side-kicker">RED SIDE (COUNTER PICK)</div>
            <div class="side-team">${escapeHtml(game.redTeam)}</div>
          </div>
          <span class="side-tag">R5</span>
        </div>
        <div class="bans-strip">${renderSlotList(game.redBans, 'red', 'ban')}</div>
        <div class="picks-stack">${renderSlotList(game.redPicks, 'red', 'pick')}</div>
      </aside>
    </div>

    <div class="bottom-intel-grid">
      <section class="panel">
        <div class="panel-head">
          <h3>GLOBAL FEARLESS LOCK TRAY (PRIOR GAMES: ${lockedArray.length} CHAMPIONS REMOVED)</h3>
          <span class="panel-note">Unavailable to both sides for Game ${game.gameNumber}</span>
        </div>
        <div class="locked-tray">
          ${lockedArray.length > 0
            ? lockedArray.map((c) => `<span class="locked-tag">${escapeHtml(c.name)} <em>${c.roles[0]}</em></span>`).join('')
            : `<span class="empty-note">No champions globally locked in Game 1. Complete Game 1 or click "Jump to Game 3 / Game 4" to stress-test Fearless Draft locks.</span>`}
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>OPPONENT POOL DEPLETION &amp; POCKET-PICK ALERTS (${escapeHtml(evalResult.opponentPoolStress.opponent)})</h3>
          <span class="stress-pill">${evalResult.opponentPoolStress.depletionPct}% POOL DEPLETED</span>
        </div>
        <div class="pocket-list">
          ${evalResult.opponentPoolStress.openPocketPicks.length > 0
            ? evalResult.opponentPoolStress.openPocketPicks.map((p) => `
              <div class="pocket-item">
                <div>
                  <strong>${escapeHtml(p.name)}</strong>
                  <span class="pocket-meta">OPEN THREAT · ${p.wins}/${p.picks} wins (${p.winRate}% WR, n=${p.picks})</span>
                </div>
                <span class="presence-tag">${p.presencePct}% presence</span>
              </div>
            `).join('')
            : `<div class="empty-note">All high-frequency historical comfort picks for ${escapeHtml(evalResult.opponentPoolStress.opponent)} are currently locked or banned.</div>`}
        </div>
      </section>
    </div>
  `;
}

function renderScoutingTab() {
  const teams = listTeams(state.games);
  const report = analyzeTeamScouting(state.games, state.scoutingTeam, { sideFilter: state.scoutingSide });
  const isSelfScout = state.scoutingTeam === state.series.c9Name;

  return `
    <section class="panel scout-controls">
      <div class="scout-left">
        <span class="section-label">TARGET PROFILE</span>
        <div class="team-pills">
          ${teams.map((t) => `
            <button class="filter-pill ${t.name === state.scoutingTeam ? 'active' : ''}" data-scout-team="${escapeHtml(t.name)}">
              ${escapeHtml(t.name)} ${t.name === state.series.c9Name ? '(SELF-SCOUT)' : ''} · n=${t.gameCount}
            </button>
          `).join('')}
        </div>
      </div>
      <div class="side-filter-group">
        ${['ALL', 'BLUE', 'RED'].map((s) => `
          <button class="filter-pill ${state.scoutingSide === s ? 'active' : ''}" data-scout-side="${s}">${s} SIDE</button>
        `).join('')}
      </div>
    </section>

    <section class="kpi-strip">
      <div class="kpi-card panel">
        <div class="kpi-label">SAMPLE &amp; WIN RATE</div>
        <div class="kpi-value">${report.winRate}% <span class="kpi-sub">(${report.wins}W-${report.losses}L · n=${report.sampleSize})</span></div>
      </div>
      <div class="kpi-card panel">
        <div class="kpi-label">GAMES 1–2 COMFORT WR</div>
        <div class="kpi-value">${report.g12Stats.winRate}% <span class="kpi-sub">(n=${report.g12Stats.n} · ${report.g12Stats.avgGold14 >= 0 ? '+' : ''}${report.g12Stats.avgGold14}g @14)</span></div>
      </div>
      <div class="kpi-card panel">
        <div class="kpi-label">GAMES 3–5 FEARLESS WR</div>
        <div class="kpi-value ${report.fearlessDropPct >= 15 ? 'text-alert' : ''}">${report.g35Stats.winRate}% <span class="kpi-sub">(n=${report.g35Stats.n} · ${report.fearlessDropPct >= 0 ? '-' : '+'}${Math.abs(report.fearlessDropPct)} pts)</span></div>
      </div>
      <div class="kpi-card panel">
        <div class="kpi-label">OBJECTIVE IDENTITY</div>
        <div class="kpi-value small">${escapeHtml(report.macroSummary.objectivePriority)}</div>
      </div>
    </section>

    <section class="panel insights-panel">
      <div class="panel-head">
        <h3>${isSelfScout ? 'SELF-SCOUTING VULNERABILITY AUDIT (SAMPLE PROFILE)' : `DATA-BACKED "HOW TO WIN" PLAYBOOK VS ${escapeHtml(report.teamName)}`}</h3>
        <span class="panel-note">${escapeHtml(getCurrentProvenance().bannerText)} · Sample n=${report.sampleSize}</span>
      </div>
      <div class="insights-grid">
        ${report.howToWinInsights.map((ins) => `
          <article class="insight-card sev-${ins.severity.toLowerCase()}">
            <div class="insight-top">
              <span class="insight-tag">${escapeHtml(ins.tag)}</span>
              <span class="sev-badge">${ins.severity} PRIORITY</span>
            </div>
            <h4>${escapeHtml(ins.headline)}</h4>
            <p class="insight-ev"><strong>Evidence:</strong> ${escapeHtml(ins.evidence)}</p>
            <p class="insight-act"><strong>Coaching Call:</strong> ${escapeHtml(ins.action)}</p>
          </article>
        `).join('')}
      </div>
    </section>

    <div class="two-col-grid">
      <section class="panel">
        <div class="panel-head">
          <h3>REPEATING PICK TENDENCIES &amp; FEARLESS SPLIT</h3>
          <span class="panel-note">G1-2 comfort vs G3-5 deep pool</span>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Champion</th>
              <th>Role</th>
              <th>Picks (n)</th>
              <th>Win Rate</th>
              <th>G1-2 / G3-5</th>
              <th>Presence</th>
            </tr>
          </thead>
          <tbody>
            ${report.topPicks.map((p) => `
              <tr>
                <td><strong>${escapeHtml(p.name)}</strong> <span class="muted">${p.archetype}</span></td>
                <td><span class="role-mini">${p.role}</span></td>
                <td class="mono">${p.picks} (${p.pickRatePct}%)</td>
                <td class="mono">${p.winRatePct}%</td>
                <td class="mono">${p.g12Picks} / ${p.g35Picks}</td>
                <td class="mono">${p.presencePct}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>BAN TENDENCIES &amp; FEARLESS DROP-OFF COMPARISON</h3>
          <span class="panel-note">Games 1-2 vs Games 3-5 performance delta</span>
        </div>

        <div class="fearless-bars">
          <div class="bar-row">
            <div class="bar-meta"><span>Games 1–2 Win Rate (n=${report.g12Stats.n})</span><strong class="mono">${report.g12Stats.winRate}%</strong></div>
            <div class="bar-track"><div class="bar-fill blue" style="width:${report.g12Stats.winRate}%"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-meta"><span>Games 3–5 Fearless Win Rate (n=${report.g35Stats.n})</span><strong class="mono">${report.g35Stats.winRate}%</strong></div>
            <div class="bar-track"><div class="bar-fill ${report.fearlessDropPct >= 15 ? 'red' : 'blue'}" style="width:${report.g35Stats.winRate}%"></div></div>
          </div>
        </div>

        <div class="ban-split-grid">
          <div>
            <div class="sub-head">MOST BANNED BY ${escapeHtml(report.teamName)}</div>
            <ul class="ban-rank-list">
              ${report.topBansByTeam.map((b) => `<li><span>${escapeHtml(b.name)}</span><span class="mono">${b.count}/${report.sampleSize} (${b.ratePct}%)</span></li>`).join('')}
            </ul>
          </div>
          <div>
            <div class="sub-head">MOST TARGET-BANNED AGAINST THEM</div>
            <ul class="ban-rank-list">
              ${report.topBansAgainstTeam.map((b) => `<li><span>${escapeHtml(b.name)}</span><span class="mono">${b.count}/${report.sampleSize} (${b.ratePct}%)</span></li>`).join('')}
            </ul>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderMacroTab() {
  const teams = listTeams(state.games);
  const report = analyzeTeamScouting(state.games, state.scoutingTeam, { sideFilter: 'ALL' });

  return `
    <section class="panel scout-controls">
      <div class="scout-left">
        <span class="section-label">MACRO TEAM</span>
        <div class="team-pills">
          ${teams.map((t) => `
            <button class="filter-pill ${t.name === state.scoutingTeam ? 'active' : ''}" data-scout-team="${escapeHtml(t.name)}">
              ${escapeHtml(t.name)} (n=${t.gameCount})
            </button>
          `).join('')}
        </div>
      </div>
      <div class="side-filter-group">
        <button class="filter-pill ${state.macroSideView === 'BLUE' ? 'active' : ''}" data-macro-side="BLUE">BLUE PATH VIEW</button>
        <button class="filter-pill ${state.macroSideView === 'RED' ? 'active' : ''}" data-macro-side="RED">RED PATH VIEW</button>
      </div>
    </section>

    <div class="macro-grid">
      <section class="panel map-panel">
        <div class="panel-head">
          <h3>EARLY JUNGLE PATHING &amp; OBJECTIVE COORDINATE MAP</h3>
          <span class="panel-note">${escapeHtml(getCurrentProvenance().shortTag)} · GRID [0..15000] projection · n=${report.sampleSize}</span>
        </div>
        <div class="canvas-wrap">
          <canvas id="riftCanvas" width="420" height="420"></canvas>
        </div>
        <div class="map-legend">
          <span><i class="legend-dot blue"></i> Path Density (${state.macroSideView})</span>
          <span><i class="legend-dot gold"></i> Voidgrub Takes (06:00)</span>
          <span><i class="legend-dot white"></i> Dragon Takes (05:00)</span>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>0–14 MIN OBJECTIVE TRADE-OFF MATRIX &amp; PATH BREAKDOWN</h3>
          <span class="panel-note">Supporting macro context for draft priority</span>
        </div>

        <div class="macro-kpi-grid">
          <div class="mini-kpi"><span>AVG GOLD @14</span><strong class="mono">${report.macroSummary.avgGold14 >= 0 ? '+' : ''}${report.macroSummary.avgGold14}g</strong></div>
          <div class="mini-kpi"><span>VOIDGRUBS / GAME</span><strong class="mono">${report.macroSummary.avgGrubs} / 6</strong></div>
          <div class="mini-kpi"><span>EARLY DRAKES / GAME</span><strong class="mono">${report.macroSummary.avgDrakes} / 2</strong></div>
          <div class="mini-kpi"><span>FIRST TOWER RATE</span><strong class="mono">${report.macroSummary.firstTowerRate}%</strong></div>
          <div class="mini-kpi"><span>RIFT HERALD RATE</span><strong class="mono">${report.macroSummary.heraldRate}%</strong></div>
          <div class="mini-kpi"><span>FIRST BLOOD (AVG MIN)</span><strong class="mono">${report.macroSummary.firstBloodRate}% (${report.macroSummary.avgFirstBloodMin}m)</strong></div>
        </div>

        <div class="sub-head" style="margin-top:16px">JUNGLE OPENING PATH DISTRIBUTION (n=${report.sampleSize} GAMES)</div>
        <div class="fearless-bars">
          ${report.pathDistribution.map((p) => `
            <div class="bar-row">
              <div class="bar-meta"><span>${escapeHtml(p.label)}</span><strong class="mono">${p.count}/${report.sampleSize} (${p.pct}%)</strong></div>
              <div class="bar-track"><div class="bar-fill blue" style="width:${p.pct}%"></div></div>
            </div>
          `).join('')}
        </div>

        <div class="sub-head" style="margin-top:16px">GAMES 1–2 VS GAMES 3–5 MACRO SHIFT</div>
        <table class="data-table">
          <thead>
            <tr><th>Series Phase</th><th>Sample (n)</th><th>Avg Gold @14</th><th>Avg Grubs</th><th>Avg Drakes</th><th>Win Rate</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Games 1–2 (Standard Comfort)</td>
              <td class="mono">${report.g12Stats.n}</td>
              <td class="mono">${report.g12Stats.avgGold14 >= 0 ? '+' : ''}${report.g12Stats.avgGold14}g</td>
              <td class="mono">${report.g12Stats.avgGrubs}</td>
              <td class="mono">${report.g12Stats.avgDrakes}</td>
              <td class="mono"><strong>${report.g12Stats.winRate}%</strong></td>
            </tr>
            <tr>
              <td>Games 3–5 (Fearless Deep Pool)</td>
              <td class="mono">${report.g35Stats.n}</td>
              <td class="mono">${report.g35Stats.avgGold14 >= 0 ? '+' : ''}${report.g35Stats.avgGold14}g</td>
              <td class="mono">${report.g35Stats.avgGrubs}</td>
              <td class="mono">${report.g35Stats.avgDrakes}</td>
              <td class="mono"><strong>${report.g35Stats.winRate}%</strong></td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  `;
}

function renderImportTab() {
  const prep = buildCoachPrepSheet({
    series: state.series,
    historicalGames: state.games,
    dataSourceLabel: state.dataSourceLabel,
    dataSourceKind: state.dataSourceKind,
    baseSyntheticCount: BASE_SYNTHETIC_COUNT,
    smokeCount: state.smokeGamesAdded
  });
  const diag = state.lastImportDiagnostics;

  return `
    <div class="two-col-grid">
      <section class="panel">
        <div class="panel-head">
          <h3>OFFICIAL GRID JSONL / JSON FEED IMPORTER</h3>
          <span class="panel-note">100% browser-local parsing — zero data uploaded or redistributed</span>
        </div>

        <p class="body-copy">
          Drop any decompressed League of Legends GRID event feed (<code>events_&lt;seriesId&gt;_grid.jsonl</code> from
          <code>cloud9esports/stl-hackathon-2026-grid-starter</code>) or normalized JSON bundle generated by
          <code>npm run ingest</code>. DraftLedger natively handles multi-session restarts (<code>grid-started-feed</code>),
          invalid session filtering (<code>valid: false</code>), and game rollbacks (<code>series-!started-game</code>).
        </p>

        <div class="dropzone" id="gridDropzone">
          <input type="file" id="gridFileInput" accept=".jsonl,.json,.txt" />
          <div class="drop-title">Drop GRID <code>.jsonl</code> or <code>.json</code> file here, or click to select</div>
          <div class="drop-sub">For compressed <code>.jsonl.zst</code> feeds, run locally: <code>zstd -dc lol/events_2754338_grid.jsonl.zst | node scripts/ingest-grid.mjs</code></div>
        </div>

        <div class="import-actions">
          <button class="btn btn-primary" id="btnLoadSampleGrid">Test Synthetic Smoke Sample (+1 GRID-Envelope Game)</button>
          <button class="btn btn-subtle" id="btnRestoreSynthetic">Restore Base Synthetic Sample Pack (22 Games)</button>
        </div>

        ${diag ? `
          <div class="diag-box">
            <div class="sub-head">LAST PARSER DIAGNOSTICS (${escapeHtml(diag.format)})</div>
            <div class="diag-grid">
              <div><span>Envelopes</span><strong class="mono">${diag.envelopesParsed}</strong></div>
              <div><span>Events</span><strong class="mono">${diag.eventsProcessed}</strong></div>
              <div><span>Sessions</span><strong class="mono">${diag.sessionsFound}</strong></div>
              <div><span>Rollbacks Skipped</span><strong class="mono">${diag.rolledBackGamesRemoved}</strong></div>
              <div><span>Invalid Skipped</span><strong class="mono">${diag.invalidSessionsSkipped}</strong></div>
              <div><span>Games Extracted</span><strong class="mono">${diag.gamesExtracted}</strong></div>
            </div>
          </div>
        ` : ''}
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>1-CLICK COACH PREP SHEET (STAGE / SCRIM BRIEFING)</h3>
          <div class="prep-btns">
            <button class="btn btn-primary" id="btnDownloadMd">Download .md</button>
            <button class="btn btn-subtle" id="btnDownloadJson">Download .json</button>
            <button class="btn btn-subtle" id="btnPrintPrep">Print Sheet</button>
          </div>
        </div>
        <pre class="prep-preview">${escapeHtml(prep.markdown)}</pre>
      </section>
    </div>
  `;
}

function bindEvents() {
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      render();
    });
  });

  const oppSel = document.getElementById('opponentSelect');
  if (oppSel) {
    oppSel.addEventListener('change', (e) => {
      const nextOpp = e.target.value;
      state.series = createFearlessSeries({
        format: state.series.format,
        c9SideGame1: 'blue',
        opponentName: nextOpp,
        c9Name: state.series.c9Name
      });
      state.scoutingTeam = nextOpp;
      loadFearlessPreset(state.series, state.games, 3);
      showToast(`Switched series opponent to ${nextOpp} (Game 3 Fearless loaded)`);
    });
  }

  const topExport = document.getElementById('btnExportPrepTop');
  if (topExport) {
    topExport.addEventListener('click', () => {
      const prep = buildCoachPrepSheet({
        series: state.series,
        historicalGames: state.games,
        dataSourceLabel: state.dataSourceLabel,
        dataSourceKind: state.dataSourceKind,
        baseSyntheticCount: BASE_SYNTHETIC_COUNT,
        smokeCount: state.smokeGamesAdded
      });
      const slug = state.series.opponentName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      downloadFile(`draftledger_prep_vs_${slug}_g${state.series.activeGameIndex + 1}.md`, prep.markdown, 'text/markdown');
      showToast('Coach Prep Sheet (.md) exported');
    });
  }

  document.querySelectorAll('[data-game-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.series.activeGameIndex = Number(btn.dataset.gameIdx);
      render();
    });
  });

  document.querySelectorAll('[data-pick-champ]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cid = btn.dataset.pickChamp;
      try {
        applyDraftAction(state.series, cid, state.series.activeGameIndex);
        render();
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  document.querySelectorAll('[data-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.roleFilter = btn.dataset.role;
      render();
    });
  });

  const searchInput = document.getElementById('champSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      render();
      const el = document.getElementById('champSearch');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }

  const chkHide = document.getElementById('chkHideUnavail');
  if (chkHide) {
    chkHide.addEventListener('change', (e) => {
      state.hideUnavailable = e.target.checked;
      render();
    });
  }

  const btnUndo = document.getElementById('btnUndoStep');
  if (btnUndo) {
    btnUndo.addEventListener('click', () => {
      undoDraftAction(state.series, state.series.activeGameIndex);
      render();
    });
  }

  const btnResetGame = document.getElementById('btnResetGame');
  if (btnResetGame) {
    btnResetGame.addEventListener('click', () => {
      const g = state.series.games[state.series.activeGameIndex];
      state.series.games[state.series.activeGameIndex] = createEmptyGameDraft(g.gameNumber, g.blueTeam, g.redTeam);
      render();
    });
  }

  const btnPresetG1 = document.getElementById('btnPresetG1');
  if (btnPresetG1) {
    btnPresetG1.addEventListener('click', () => {
      state.series = createFearlessSeries({
        format: 'Bo5',
        c9SideGame1: 'blue',
        opponentName: state.series.opponentName,
        c9Name: state.series.c9Name
      });
      showToast('Started fresh Bo5 series at Game 1');
    });
  }

  const btnPresetG3 = document.getElementById('btnPresetG3');
  if (btnPresetG3) {
    btnPresetG3.addEventListener('click', () => {
      loadFearlessPreset(state.series, state.games, 3);
      showToast('Loaded Game 3 Fearless state (20 prior-game champions locked)');
    });
  }

  const btnPresetG4 = document.getElementById('btnPresetG4');
  if (btnPresetG4) {
    btnPresetG4.addEventListener('click', () => {
      loadFearlessPreset(state.series, state.games, 4);
      showToast('Loaded Game 4 Fearless state (30 prior-game champions locked)');
    });
  }

  document.querySelectorAll('[data-scout-team]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scoutingTeam = btn.dataset.scoutTeam;
      render();
    });
  });
  document.querySelectorAll('[data-scout-side]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scoutingSide = btn.dataset.scoutSide;
      render();
    });
  });
  document.querySelectorAll('[data-macro-side]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.macroSideView = btn.dataset.macroSide;
      render();
    });
  });

  const handleImportedText = (text, label, { isOfficial = false } = {}) => {
    const parsed = parseGridFeedText(text, { eventLabel: label });
    state.lastImportDiagnostics = parsed.diagnostics;
    if (parsed.games.length > 0) {
      if (isOfficial) {
        // Real user-imported local GRID feed replaces synthetic pack so official counts stay pure
        const keyOf = (g) => `${g.seriesId}:${g.gameNumber}`;
        const prevOfficial = state.dataSourceKind === 'official_grid' ? state.games : [];
        const merged = new Map(prevOfficial.map((g) => [keyOf(g), g]));
        for (const g of parsed.games) merged.set(keyOf(g), g);
        state.games = Array.from(merged.values());
        state.dataSourceKind = 'official_grid';
        state.smokeGamesAdded = 0;
        state.isOfficialGridLoaded = true;
      } else {
        // Built-in synthetic smoke sample MUST remain explicitly labeled SYNTHETIC SAMPLE PACK
        const keyOf = (g) => `${g.seriesId}:${g.gameNumber}`;
        const existing = new Map(SYNTHETIC_GAMES.map((g) => [keyOf(g), g]));
        for (const g of parsed.games) existing.set(keyOf(g), g);
        state.games = Array.from(existing.values());
        state.dataSourceKind = 'synthetic_smoke';
        state.smokeGamesAdded = parsed.games.length;
        state.isOfficialGridLoaded = false;
      }
      const prov = getCurrentProvenance();
      state.dataSourceLabel = prov.exportLabel;
      showToast(
        isOfficial
          ? `Loaded ${parsed.games.length} official local GRID game(s) · Skipped ${parsed.diagnostics.rolledBackGamesRemoved} rollback(s)`
          : `Parsed ${parsed.games.length} synthetic smoke game (${state.games.length} total synthetic) · Skipped ${parsed.diagnostics.rolledBackGamesRemoved} rollback(s)`
      );
    } else {
      showToast('No valid completed games found in imported payload');
    }
  };

  const fileInput = document.getElementById('gridFileInput');
  if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      handleImportedText(text, `Imported GRID File (${file.name})`, { isOfficial: true });
    });
  }

  const btnSample = document.getElementById('btnLoadSampleGrid');
  if (btnSample) {
    btnSample.addEventListener('click', () => {
      handleImportedText(SAMPLE_GRID_JSONL, 'Synthetic Smoke Sample (GRID-Envelope Schema Test)', { isOfficial: false });
    });
  }

  const btnRestore = document.getElementById('btnRestoreSynthetic');
  if (btnRestore) {
    btnRestore.addEventListener('click', () => {
      state.games = [...SYNTHETIC_GAMES];
      state.dataSourceKind = 'synthetic';
      state.smokeGamesAdded = 0;
      state.isOfficialGridLoaded = false;
      state.dataSourceLabel = getCurrentProvenance().exportLabel;
      state.lastImportDiagnostics = null;
      showToast('Restored default 22-game Synthetic Sample Pack');
    });
  }

  const btnDlMd = document.getElementById('btnDownloadMd');
  if (btnDlMd) {
    btnDlMd.addEventListener('click', () => {
      const prep = buildCoachPrepSheet({
        series: state.series,
        historicalGames: state.games,
        dataSourceLabel: state.dataSourceLabel,
        dataSourceKind: state.dataSourceKind,
        baseSyntheticCount: BASE_SYNTHETIC_COUNT,
        smokeCount: state.smokeGamesAdded
      });
      downloadFile(`draftledger_prep_g${state.series.activeGameIndex + 1}.md`, prep.markdown, 'text/markdown');
      showToast('Downloaded Coach Prep Sheet (.md)');
    });
  }

  const btnDlJson = document.getElementById('btnDownloadJson');
  if (btnDlJson) {
    btnDlJson.addEventListener('click', () => {
      const prep = buildCoachPrepSheet({
        series: state.series,
        historicalGames: state.games,
        dataSourceLabel: state.dataSourceLabel,
        dataSourceKind: state.dataSourceKind,
        baseSyntheticCount: BASE_SYNTHETIC_COUNT,
        smokeCount: state.smokeGamesAdded
      });
      downloadFile(`draftledger_prep_g${state.series.activeGameIndex + 1}.json`, JSON.stringify(prep.json, null, 2), 'application/json');
      showToast('Downloaded Coach Prep Sheet (.json)');
    });
  }

  const btnPrint = document.getElementById('btnPrintPrep');
  if (btnPrint) {
    btnPrint.addEventListener('click', () => window.print());
  }
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;

  let bodyHtml = '';
  if (state.activeTab === 'draft') bodyHtml = renderDraftTab();
  else if (state.activeTab === 'scouting') bodyHtml = renderScoutingTab();
  else if (state.activeTab === 'macro') bodyHtml = renderMacroTab();
  else bodyHtml = renderImportTab();

  root.innerHTML = `
    ${renderHeader()}
    <div class="workspace">${bodyHtml}</div>
    <footer class="footer-bar">
      <span>DraftLedger v1.0 · MIT License · Zero paid runtime APIs · Pure client-side ES Modules</span>
      <span>${escapeHtml(INDEPENDENT_DISCLAIMER)}</span>
    </footer>
    ${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ''}
  `;

  bindEvents();

  if (state.activeTab === 'macro') {
    const canvas = document.getElementById('riftCanvas');
    const report = analyzeTeamScouting(state.games, state.scoutingTeam, { sideFilter: 'ALL' });
    renderRiftMap(canvas, {
      pathDistribution: report.pathDistribution,
      objectivePoints: report.objectivePoints,
      sideView: state.macroSideView,
      teamName: report.teamName
    });
  }
}

render();
