/**
 * 1-Click Coach Prep Sheet Generator (Markdown & JSON) & Data Provenance Formatter
 * Produces pre-match Fearless Draft & Macro Counter briefings with explicit sample denominators.
 */

import { getChampion } from '../data/champions.js';
import { evaluateDraftState, getFearlessLockedSet, recommendNextActions } from './fearlessEngine.js';
import { analyzeTeamScouting } from './macroEngine.js';

export const INDEPENDENT_DISCLAIMER =
  'Independent hackathon prototype for Cloud9 × JetBrains — not affiliated with or endorsed by Riot Games, Cloud9, or GRID. Pre-match preparation only; no live in-game assistance.';

/**
 * Formats the authoritative data provenance banner across UI headers, charts, and exports.
 * NEVER labels synthetic smoke samples as an official GRID feed.
 */
export function formatDataSourceBanner({
  dataSourceKind = 'synthetic',
  totalGames = 0,
  baseSyntheticCount = 22,
  smokeCount = 0
} = {}) {
  if (dataSourceKind === 'official_grid') {
    return {
      isOfficialGrid: true,
      badgeClass: 'badge-grid',
      bannerText: `OFFICIAL GRID FEED (LOCAL ONLY) · ${totalGames} GAMES`,
      shortTag: `Official GRID Local · n=${totalGames}`,
      exportLabel: `OFFICIAL GRID FEED (LOCAL ONLY) · ${totalGames} GAMES`
    };
  }

  if (dataSourceKind === 'synthetic_smoke') {
    const smoke = smokeCount > 0 ? smokeCount : Math.max(1, totalGames - baseSyntheticCount);
    return {
      isOfficialGrid: false,
      badgeClass: 'badge-synthetic',
      bannerText: `SYNTHETIC SAMPLE PACK · ${totalGames} GAMES (${baseSyntheticCount} base + ${smoke} smoke)`,
      shortTag: `Synthetic Example · n=${totalGames}`,
      exportLabel: `SYNTHETIC SAMPLE PACK · ${totalGames} GAMES (${baseSyntheticCount} base + ${smoke} smoke)`
    };
  }

  return {
    isOfficialGrid: false,
    badgeClass: 'badge-synthetic',
    bannerText: `SYNTHETIC SAMPLE PACK · ${totalGames} GAMES (GRID IMPORTER READY)`,
    shortTag: `Synthetic Example · n=${totalGames}`,
    exportLabel: `SYNTHETIC SAMPLE PACK · ${totalGames} GAMES (22 base synthetic calibration)`
  };
}

export function buildCoachPrepSheet({
  series,
  historicalGames,
  dataSourceLabel,
  dataSourceKind = 'synthetic',
  baseSyntheticCount = 22,
  smokeCount = 0
}) {
  const game = series.games[series.activeGameIndex];
  const evaluation = evaluateDraftState(series, historicalGames, series.activeGameIndex);
  const scouting = analyzeTeamScouting(historicalGames, series.opponentName);
  const recommendations = recommendNextActions(series, historicalGames, series.activeGameIndex, 5);
  const lockedIds = Array.from(getFearlessLockedSet(series, series.activeGameIndex));
  const provenance = formatDataSourceBanner({
    dataSourceKind,
    totalGames: historicalGames.length,
    baseSyntheticCount,
    smokeCount
  });
  const effectiveSourceLabel = dataSourceLabel || provenance.exportLabel;
  const sourceQualifier = provenance.isOfficialGrid ? 'Official GRID Local' : 'Synthetic Example';

  const fmtList = (arr) => arr.filter(Boolean).map((id) => getChampion(id).name).join(', ') || 'None';

  const mdLines = [
    `# DraftLedger — Fearless Draft & Macro Prep Sheet`,
    ``,
    `> ${INDEPENDENT_DISCLAIMER}`,
    ``,
    `- **Matchup**: ${series.c9Name} vs **${series.opponentName}** (${series.format}, Game ${game.gameNumber})`,
    `- **Sides**: Blue = ${game.blueTeam} | Red = ${game.redTeam}`,
    `- **Data Provenance**: **${effectiveSourceLabel}** (Opponent sample: n=${scouting.sampleSize} games; total loaded: n=${historicalGames.length})`,
    `- **Heuristic Priority Score (${sourceQualifier} · n=${historicalGames.length})**: ${game.blueTeam} **${evaluation.blueWinProb}/100** (n=${evaluation.blueSampleSize}) vs ${game.redTeam} **${evaluation.redWinProb}/100** (n=${evaluation.redSampleSize}) *(heuristic balance score, not a calibrated pro win probability)*`,
    `- **Fearless Pool Stress (${series.opponentName}, n=${scouting.sampleSize})**: ${evaluation.opponentPoolStress.depletionPct}% historical comfort picks locked/used (${lockedIds.length} total champions locked from prior games)`,
    ``,
    `## 1. Current Game ${game.gameNumber} Board`,
    `- **Blue Bans (${game.blueTeam})**: ${fmtList(game.blueBans)}`,
    `- **Red Bans (${game.redTeam})**: ${fmtList(game.redBans)}`,
    `- **Blue Picks (${game.blueTeam})**: ${fmtList(game.bluePicks)}`,
    `- **Red Picks (${game.redTeam})**: ${fmtList(game.redPicks)}`,
    `- **Fearless Locked Pool (Prior Games)**: ${lockedIds.length ? lockedIds.map((id) => getChampion(id).name).join(', ') : 'None (Game 1)'}`,
    ``,
    `## 2. Top Next-Step Recommendations (Heuristic Priority Score · ${sourceQualifier})`,
    ...recommendations.map((r, i) => `${i + 1}. **${r.actionType.toUpperCase()} ${r.name}** (${r.roles.join('/')} · Heuristic Priority ${r.winDelta >= 0 ? '+' : ''}${r.winDelta} pts · champ n=${r.champSampleSize}, team n=${r.teamSampleSize}) — ${r.reason}`),
    ``,
    `## 3. Data-Backed "How to Win" vs ${series.opponentName} (${sourceQualifier} · n=${scouting.sampleSize})`,
    ...scouting.howToWinInsights.map((ins) => `- **[${ins.tag}] ${ins.headline}**\n  - Evidence: ${ins.evidence}\n  - Coaching Call: ${ins.action}`),
    ``,
    `## 4. Fearless Series Shift & 0-14m Macro Tendencies (${sourceQualifier} · n=${scouting.sampleSize})`,
    `- **Games 1-2 Record**: ${scouting.g12Stats.winRate}% WR (n=${scouting.g12Stats.n}, avg ${scouting.g12Stats.avgGold14 >= 0 ? '+' : ''}${scouting.g12Stats.avgGold14}g @14, ${scouting.g12Stats.avgGrubs} Grubs, ${scouting.g12Stats.avgDrakes} Drakes)`,
    `- **Games 3-5 Record**: ${scouting.g35Stats.winRate}% WR (n=${scouting.g35Stats.n}, avg ${scouting.g35Stats.avgGold14 >= 0 ? '+' : ''}${scouting.g35Stats.avgGold14}g @14, ${scouting.g35Stats.avgGrubs} Grubs, ${scouting.g35Stats.avgDrakes} Drakes)`,
    `- **Primary Jungle Path**: ${scouting.pathDistribution[0]?.label || 'N/A'} (${scouting.pathDistribution[0]?.pct || 0}%, n=${scouting.sampleSize})`,
    `- **Objective Identity**: ${scouting.macroSummary.objectivePriority} | First Tower: ${scouting.macroSummary.firstTowerRate}% | First Blood: ${scouting.macroSummary.firstBloodRate}% (avg ${scouting.macroSummary.avgFirstBloodMin}m, n=${scouting.sampleSize})`,
    ``
  ];

  return {
    markdown: mdLines.join('\n'),
    json: {
      generatedAt: new Date().toISOString(),
      disclaimer: INDEPENDENT_DISCLAIMER,
      matchup: `${series.c9Name} vs ${series.opponentName}`,
      format: series.format,
      gameNumber: game.gameNumber,
      dataSourceKind,
      isOfficialGrid: provenance.isOfficialGrid,
      dataSourceLabel: effectiveSourceLabel,
      evaluation,
      recommendations,
      scoutingSummary: {
        sampleSize: scouting.sampleSize,
        winRate: scouting.winRate,
        g12Stats: scouting.g12Stats,
        g35Stats: scouting.g35Stats,
        macroSummary: scouting.macroSummary,
        howToWinInsights: scouting.howToWinInsights
      }
    }
  };
}
