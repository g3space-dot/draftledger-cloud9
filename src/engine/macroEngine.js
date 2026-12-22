/**
 * Macro Scouting, Fearless Drop-Off & "How to Win" Counter-Strategy Engine
 *
 * Answers the two core Cloud9 judging questions with explicit sample sizes (`n`):
 * 1. "What pick/ban tendencies repeat most often for this opponent?"
 * 2. "How does the opponent's draft strategy shift in a Fearless Draft Game 3, 4, or 5 scenario?"
 * Plus jungle pathing & 14-minute Voidgrub vs Dragon trade-off analysis.
 */

import { getChampion } from '../data/champions.js';
import { PATH_TEMPLATES } from '../data/syntheticDataset.js';

export function listTeams(games) {
  const counts = new Map();
  for (const g of games) {
    counts.set(g.blueTeam, (counts.get(g.blueTeam) || 0) + 1);
    counts.set(g.redTeam, (counts.get(g.redTeam) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, gameCount]) => ({ name, gameCount }))
    .sort((a, b) => b.gameCount - a.gameCount || a.name.localeCompare(b.name));
}

export function analyzeTeamScouting(games, teamName, { sideFilter = 'ALL' } = {}) {
  const teamGames = games.filter((g) => {
    const isBlue = g.blueTeam === teamName;
    const isRed = g.redTeam === teamName;
    if (!isBlue && !isRed) return false;
    if (sideFilter === 'BLUE' && !isBlue) return false;
    if (sideFilter === 'RED' && !isRed) return false;
    return true;
  });

  const n = teamGames.length;
  if (n === 0) {
    return {
      teamName,
      sampleSize: 0,
      winRate: 0,
      wins: 0,
      losses: 0,
      g12Stats: { n: 0, wins: 0, winRate: 0, avgGold14: 0, avgGrubs: 0, avgDrakes: 0 },
      g35Stats: { n: 0, wins: 0, winRate: 0, avgGold14: 0, avgGrubs: 0, avgDrakes: 0 },
      fearlessDropPct: 0,
      topPicks: [],
      topBansByTeam: [],
      topBansAgainstTeam: [],
      pathDistribution: [],
      macroSummary: {
        avgGold14: 0,
        avgGrubs: 0,
        avgDrakes: 0,
        firstTowerRate: 0,
        heraldRate: 0,
        firstBloodRate: 0,
        avgFirstBloodMin: 0,
        objectivePriority: 'Balanced'
      },
      objectivePoints: [],
      howToWinInsights: []
    };
  }

  let wins = 0;
  let totalGold14 = 0;
  let totalGrubs = 0;
  let totalDrakes = 0;
  let firstTowers = 0;
  let heralds = 0;
  let firstBloods = 0;
  let firstBloodMinSum = 0;

  const g12 = { n: 0, wins: 0, gold14: 0, grubs: 0, drakes: 0 };
  const g35 = { n: 0, wins: 0, gold14: 0, grubs: 0, drakes: 0 };

  const pickMap = new Map();
  const ownBanMap = new Map();
  const oppBanMap = new Map();
  const pathCounts = new Map();
  const objectivePoints = [];

  for (const g of teamGames) {
    const isBlue = g.blueTeam === teamName;
    const won = g.winner === teamName;
    if (won) wins += 1;

    const picks = isBlue ? g.draft.bluePicks : g.draft.redPicks;
    const ownBans = isBlue ? g.draft.blueBans : g.draft.redBans;
    const oppBans = isBlue ? g.draft.redBans : g.draft.blueBans;
    const pathKey = isBlue ? g.macro.bluePath : g.macro.redPath;
    const gold14 = isBlue ? g.macro.goldDiff14Blue : -g.macro.goldDiff14Blue;
    const grubs = isBlue ? g.macro.grubsBlue : g.macro.grubsRed;
    const drakes = isBlue ? g.macro.drakesBlue : g.macro.drakesRed;

    totalGold14 += gold14;
    totalGrubs += grubs;
    totalDrakes += drakes;
    if (g.macro.firstTowerTeam === teamName) firstTowers += 1;
    if (g.macro.heraldTeam === teamName) heralds += 1;
    if (g.macro.firstBloodTeam === teamName) {
      firstBloods += 1;
      firstBloodMinSum += g.macro.firstBloodMin || 4.5;
    }

    const bucket = g.gameNumber >= 3 ? g35 : g12;
    bucket.n += 1;
    if (won) bucket.wins += 1;
    bucket.gold14 += gold14;
    bucket.grubs += grubs;
    bucket.drakes += drakes;

    pathCounts.set(pathKey, (pathCounts.get(pathKey) || 0) + 1);

    for (const ev of (g.macro.objectiveEvents || [])) {
      if (ev.team === teamName) {
        objectivePoints.push({
          ...ev,
          gameNumber: g.gameNumber,
          seriesId: g.seriesId,
          side: isBlue ? 'BLUE' : 'RED'
        });
      }
    }

    picks.forEach((cid, slotIdx) => {
      if (!pickMap.has(cid)) {
        pickMap.set(cid, {
          championId: cid,
          name: getChampion(cid).name,
          role: getChampion(cid).roles[0],
          archetype: getChampion(cid).archetype,
          picks: 0,
          wins: 0,
          b1r1Count: 0,
          g12Picks: 0,
          g35Picks: 0
        });
      }
      const row = pickMap.get(cid);
      row.picks += 1;
      if (won) row.wins += 1;
      if (slotIdx === 0) row.b1r1Count += 1;
      if (g.gameNumber >= 3) row.g35Picks += 1;
      else row.g12Picks += 1;
    });

    for (const cid of ownBans) {
      ownBanMap.set(cid, (ownBanMap.get(cid) || 0) + 1);
    }
    for (const cid of oppBans) {
      oppBanMap.set(cid, (oppBanMap.get(cid) || 0) + 1);
    }
  }

  const topPicks = Array.from(pickMap.values())
    .map((r) => ({
      ...r,
      pickRatePct: Math.round((r.picks / n) * 100),
      winRatePct: Math.round((r.wins / r.picks) * 100),
      presencePct: Math.round(((r.picks + (oppBanMap.get(r.championId) || 0)) / n) * 100)
    }))
    .sort((a, b) => b.picks - a.picks || b.winRatePct - a.winRatePct)
    .slice(0, 10);

  const topBansByTeam = Array.from(ownBanMap.entries())
    .map(([cid, count]) => ({
      championId: cid,
      name: getChampion(cid).name,
      count,
      ratePct: Math.round((count / n) * 100)
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topBansAgainstTeam = Array.from(oppBanMap.entries())
    .map(([cid, count]) => ({
      championId: cid,
      name: getChampion(cid).name,
      count,
      ratePct: Math.round((count / n) * 100)
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const pathDistribution = Object.keys(PATH_TEMPLATES).map((key) => {
    const count = pathCounts.get(key) || 0;
    return {
      id: key,
      label: PATH_TEMPLATES[key].label,
      count,
      pct: Math.round((count / n) * 100)
    };
  }).sort((a, b) => b.count - a.count);

  const g12Stats = {
    n: g12.n,
    wins: g12.wins,
    winRate: g12.n > 0 ? Math.round((g12.wins / g12.n) * 100) : 0,
    avgGold14: g12.n > 0 ? Math.round(g12.gold14 / g12.n) : 0,
    avgGrubs: g12.n > 0 ? Number((g12.grubs / g12.n).toFixed(1)) : 0,
    avgDrakes: g12.n > 0 ? Number((g12.drakes / g12.n).toFixed(1)) : 0
  };
  const g35Stats = {
    n: g35.n,
    wins: g35.wins,
    winRate: g35.n > 0 ? Math.round((g35.wins / g35.n) * 100) : 0,
    avgGold14: g35.n > 0 ? Math.round(g35.gold14 / g35.n) : 0,
    avgGrubs: g35.n > 0 ? Number((g35.grubs / g35.n).toFixed(1)) : 0,
    avgDrakes: g35.n > 0 ? Number((g35.drakes / g35.n).toFixed(1)) : 0
  };
  const fearlessDropPct = g35Stats.n > 0 ? (g12Stats.winRate - g35Stats.winRate) : 0;

  const avgGrubs = Number((totalGrubs / n).toFixed(1));
  const avgDrakes = Number((totalDrakes / n).toFixed(1));
  let objectivePriority = 'Balanced Split';
  if (avgGrubs >= 3.8 && avgGrubs > avgDrakes * 2.5) objectivePriority = 'Top-Side Voidgrub Stacking';
  else if (avgDrakes >= 1.3 && avgGrubs <= 2.6) objectivePriority = 'Bot-Side Dragon Stacking';
  else if (firstBloods / n >= 0.55 && (firstBloodMinSum / Math.max(1, firstBloods)) <= 4.2) objectivePriority = 'Early Skirmish / 3-Camp Dive';

  const macroSummary = {
    avgGold14: Math.round(totalGold14 / n),
    avgGrubs,
    avgDrakes,
    firstTowerRate: Math.round((firstTowers / n) * 100),
    heraldRate: Math.round((heralds / n) * 100),
    firstBloodRate: Math.round((firstBloods / n) * 100),
    avgFirstBloodMin: firstBloods > 0 ? Number((firstBloodMinSum / firstBloods).toFixed(1)) : 0,
    objectivePriority
  };

  // Generate Data-Backed "How to Win" Strategy Cards (directly matching Submission Specifics!)
  const howToWinInsights = [];

  // Insight 1: Anchor Comfort Pick Denial (with exact win-rate & Fearless effect)
  const anchorPick = topPicks.find((p) => p.picks >= 2 && p.winRatePct >= 60) || topPicks[0];
  if (anchorPick) {
    const gamesWithoutAnchor = teamGames.filter((g) => {
      const picks = g.blueTeam === teamName ? g.draft.bluePicks : g.draft.redPicks;
      return !picks.includes(anchorPick.championId);
    });
    const wrWithout = gamesWithoutAnchor.length > 0
      ? Math.round((gamesWithoutAnchor.filter((g) => g.winner === teamName).length / gamesWithoutAnchor.length) * 100)
      : 0;
    const drop = anchorPick.winRatePct - wrWithout;

    howToWinInsights.push({
      id: 'anchor-denial',
      tag: 'DRAFT BAN PRIORITY',
      severity: drop >= 20 ? 'HIGH' : 'MEDIUM',
      headline: `Deny ${anchorPick.name} in Ban Phase 1 (${anchorPick.winRatePct}% WR across n=${anchorPick.picks})`,
      evidence: `${teamName} wins ${anchorPick.winRatePct}% when securing ${anchorPick.name} (${anchorPick.wins}/${anchorPick.picks}), dropping to ${wrWithout}% (n=${gamesWithoutAnchor.length}) without it (${drop >= 0 ? '-' : '+'}${Math.abs(drop)} pts).`,
      action: `Target ${anchorPick.name} in B1-B3 bans or force it out in Game 1 so Fearless lock removes it for Games 2-5.`
    });
  }

  // Insight 2: Fearless Series Depth / Game 3-5 Shift
  if (g35Stats.n > 0) {
    if (fearlessDropPct >= 15) {
      howToWinInsights.push({
        id: 'fearless-attrition',
        tag: 'FEARLESS G3-G5 EDGE',
        severity: 'HIGH',
        headline: `Drag series past Game 2: ${teamName} win rate falls -${fearlessDropPct}% in Games 3-5`,
        evidence: `Games 1-2: ${g12Stats.winRate}% WR (avg ${g12Stats.avgGold14 >= 0 ? '+' : ''}${g12Stats.avgGold14}g @14, n=${g12Stats.n}) vs Games 3-5: ${g35Stats.winRate}% WR (avg ${g35Stats.avgGold14 >= 0 ? '+' : ''}${g35Stats.avgGold14}g @14, n=${g35Stats.n}).`,
        action: `Trade high-priority meta engage picks early in Games 1-2 to exhaust their primary pool before Game 3.`
      });
    } else {
      howToWinInsights.push({
        id: 'fearless-resilience',
        tag: 'FEARLESS DEEP-POOL ALERT',
        severity: 'MEDIUM',
        headline: `Deep Fearless pool: ${teamName} holds ${g35Stats.winRate}% WR in Games 3-5 (n=${g35Stats.n})`,
        evidence: `Unlike narrow-pool rosters, ${teamName} maintains ${g35Stats.avgGrubs} Grubs/game and ${g35Stats.avgGold14 >= 0 ? '+' : ''}${g35Stats.avgGold14}g @14 in late-series drafts.`,
        action: `Do not rely on passive pool depletion; ban their flex enablers (${topPicks.slice(0, 2).map((p) => p.name).join(' / ')}) in Phase 2.`
      });
    }
  }

  // Insight 3: Early Jungle Pathing & 0-14m Objective Counter-Setup
  const primaryPath = pathDistribution[0];
  if (primaryPath && primaryPath.count > 0) {
    let counterCall = 'Contest opposite-side vision at 03:15 and trade plates on the uncontested lane.';
    if (primaryPath.id === 'BOT_TO_TOP_GRUBS') {
      counterCall = 'Expect Level 4 Top-River entry and 06:00 Voidgrub priority. Either mirror Top-side prio (Rumble/Renekton) or punish Bot wave + 05:30 First Drake + 2 Bot plates.';
    } else if (primaryPath.id === 'TOP_TO_BOT_DRAKE') {
      counterCall = 'Expect 03:30 Bot hover and 05:30 Dragon setup. Draft safe Bot lane (Ezreal/Braum or Ashe/Renata) and stack 5-6 Voidgrubs + Rift Herald for First Tower.';
    } else if (primaryPath.id === 'THREE_CAMP_MID_BOT') {
      counterCall = `High Level-3 gank frequency (avg FB ${macroSummary.avgFirstBloodMin || 3.6}m). Ward pixel brush at 02:35, deny Vi/Ahri pick-combos, and counter-jungle opposite quadrant.`;
    }
    howToWinInsights.push({
      id: 'macro-counter',
      tag: '0-14M MACRO COUNTER',
      severity: primaryPath.pct >= 60 ? 'HIGH' : 'MEDIUM',
      headline: `${primaryPath.pct}% ${primaryPath.label} (n=${primaryPath.count}/${n} games)`,
      evidence: `Averages ${macroSummary.avgGrubs} Voidgrubs & ${macroSummary.avgDrakes} early Drakes per game; ${macroSummary.firstTowerRate}% First Tower conversion; ${macroSummary.avgGold14 >= 0 ? '+' : ''}${macroSummary.avgGold14}g @14.`,
      action: counterCall
    });
  }

  // Insight 4: Opponent Self-Ban Reveal (what they fear most)
  if (topBansByTeam.length >= 2) {
    const top2 = topBansByTeam.slice(0, 2);
    howToWinInsights.push({
      id: 'ban-reveal',
      tag: 'OPPONENT BAN TELL',
      severity: 'LOW',
      headline: `Consistent self-bans on ${top2[0].name} (${top2[0].ratePct}%) & ${top2[1].name} (${top2[1].ratePct}%)`,
      evidence: `${teamName} spends ban slots on ${top2[0].name} (${top2[0].count}/${n}) and ${top2[1].name} (${top2[1].count}/${n}) across series.`,
      action: `Leave one secondary power pick open on Blue side to force a Phase 1 ban squeeze before B1 lock.`
    });
  }

  return {
    teamName,
    sampleSize: n,
    wins,
    losses: n - wins,
    winRate: Math.round((wins / n) * 100),
    g12Stats,
    g35Stats,
    fearlessDropPct,
    topPicks,
    topBansByTeam,
    topBansAgainstTeam,
    pathDistribution,
    macroSummary,
    objectivePoints,
    howToWinInsights
  };
}
