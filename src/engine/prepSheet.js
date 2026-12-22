/**
 * 1-Click Coach Prep Sheet Generator (Markdown & JSON)
 * Produces stage-ready Fearless Draft & Macro Counter briefings for Cloud9 coaching staff.
 */

import { getChampion } from '../data/champions.js';
import { evaluateDraftState, getFearlessLockedSet, recommendNextActions } from './fearlessEngine.js';
import { analyzeTeamScouting } from './macroEngine.js';

export function buildCoachPrepSheet({ series, historicalGames, dataSourceLabel }) {
  const game = series.games[series.activeGameIndex];
  const evaluation = evaluateDraftState(series, historicalGames, series.activeGameIndex);
  const scouting = analyzeTeamScouting(historicalGames, series.opponentName);
  const recommendations = recommendNextActions(series, historicalGames, series.activeGameIndex, 5);
  const lockedIds = Array.from(getFearlessLockedSet(series, series.activeGameIndex));

  const fmtList = (arr) => arr.filter(Boolean).map((id) => getChampion(id).name).join(', ') || 'None';

  const mdLines = [
    `# Cloud9 Kia — Fearless Draft & Macro Prep Sheet`,
    ``,
    `- **Matchup**: ${series.c9Name} vs **${series.opponentName}** (${series.format}, Game ${game.gameNumber})`,
    `- **Sides**: Blue = ${game.blueTeam} | Red = ${game.redTeam}`,
    `- **Data Source**: ${dataSourceLabel} (Opponent sample: n=${scouting.sampleSize} games)`,
    `- **Live Draft Win Probability**: ${game.blueTeam} **${evaluation.blueWinProb}%** vs ${game.redTeam} **${evaluation.redWinProb}%**`,
    `- **Fearless Pool Stress (${series.opponentName})**: ${evaluation.opponentPoolStress.depletionPct}% historical comfort picks locked/used (${lockedIds.length} total champions locked from prior games)`,
    ``,
    `## 1. Current Game ${game.gameNumber} Board`,
    `- **Blue Bans (${game.blueTeam})**: ${fmtList(game.blueBans)}`,
    `- **Red Bans (${game.redTeam})**: ${fmtList(game.redBans)}`,
    `- **Blue Picks (${game.blueTeam})**: ${fmtList(game.bluePicks)}`,
    `- **Red Picks (${game.redTeam})**: ${fmtList(game.redPicks)}`,
    `- **Fearless Locked Pool (Prior Games)**: ${lockedIds.length ? lockedIds.map((id) => getChampion(id).name).join(', ') : 'None (Game 1)'}`,
    ``,
    `## 2. Top Next-Step Recommendations`,
    ...recommendations.map((r, i) => `${i + 1}. **${r.actionType.toUpperCase()} ${r.name}** (${r.roles.join('/')} · ${r.winDelta >= 0 ? '+' : ''}${r.winDelta}% impact) — ${r.reason}`),
    ``,
    `## 3. Data-Backed "How to Win" vs ${series.opponentName} (n=${scouting.sampleSize})`,
    ...scouting.howToWinInsights.map((ins) => `- **[${ins.tag}] ${ins.headline}**\n  - Evidence: ${ins.evidence}\n  - Coaching Call: ${ins.action}`),
    ``,
    `## 4. Fearless Series Shift & 0-14m Macro Tendencies`,
    `- **Games 1-2 Record**: ${scouting.g12Stats.winRate}% WR (n=${scouting.g12Stats.n}, avg ${scouting.g12Stats.avgGold14 >= 0 ? '+' : ''}${scouting.g12Stats.avgGold14}g @14, ${scouting.g12Stats.avgGrubs} Grubs, ${scouting.g12Stats.avgDrakes} Drakes)`,
    `- **Games 3-5 Record**: ${scouting.g35Stats.winRate}% WR (n=${scouting.g35Stats.n}, avg ${scouting.g35Stats.avgGold14 >= 0 ? '+' : ''}${scouting.g35Stats.avgGold14}g @14, ${scouting.g35Stats.avgGrubs} Grubs, ${scouting.g35Stats.avgDrakes} Drakes)`,
    `- **Primary Jungle Path**: ${scouting.pathDistribution[0]?.label || 'N/A'} (${scouting.pathDistribution[0]?.pct || 0}%)`,
    `- **Objective Identity**: ${scouting.macroSummary.objectivePriority} | First Tower: ${scouting.macroSummary.firstTowerRate}% | First Blood: ${scouting.macroSummary.firstBloodRate}% (avg ${scouting.macroSummary.avgFirstBloodMin}m)`,
    ``
  ];

  return {
    markdown: mdLines.join('\n'),
    json: {
      generatedAt: new Date().toISOString(),
      matchup: `${series.c9Name} vs ${series.opponentName}`,
      format: series.format,
      gameNumber: game.gameNumber,
      dataSourceLabel,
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
