/**
 * Clearly Labeled Synthetic Pro-Meta Fearless Draft Dataset (2026 LCS / Cross-League Calibration)
 *
 * IMPORTANT DATA BOUNDARY:
 * This bundled dataset is 100% synthetic calibration data authored for zero-setup demo evaluation.
 * It is NOT redistributed official GRID telemetry. Coaches and judges can load official GRID
 * JSONL feeds from `cloud9esports/stl-hackathon-2026-grid-starter` locally via the Data Import tab
 * or `scripts/ingest-grid.mjs`.
 */

export const DATASET_METADATA = {
  source: 'SYNTHETIC_DEMO_BUNDLE',
  label: 'Synthetic Pro-Meta Calibration Pack (Not Official GRID Telemetry)',
  patch: '26.08',
  season: '2026 LCS / International Fearless Meta',
  seriesCount: 6,
  gameCount: 22
};

// GRID Summoner's Rift coordinate bounds: 0..15000 on X and Y
export const RIFT_BOUNDS = { minX: 0, maxX: 15000, minY: 0, maxY: 15000 };

// Standardized jungle pathing archetypes (GRID coordinate waypoints)
export const PATH_TEMPLATES = {
  BOT_TO_TOP_GRUBS: {
    id: 'BOT_TO_TOP_GRUBS',
    label: 'Bot -> Top Full Clear (Grub Prio)',
    blueWaypoints: [[3800, 7800], [6800, 4800], [8200, 2900], [6500, 5600], [3700, 8100], [4500, 10600]],
    redWaypoints: [[11200, 7100], [8100, 10200], [6800, 12100], [8400, 9400], [11000, 6800], [10400, 4500]]
  },
  TOP_TO_BOT_DRAKE: {
    id: 'TOP_TO_BOT_DRAKE',
    label: 'Top -> Bot Full Clear (Bot Dive / Drake)',
    blueWaypoints: [[3800, 7900], [2400, 9800], [3700, 6400], [7700, 4100], [10400, 2900], [9900, 4400]],
    redWaypoints: [[11100, 7200], [12500, 5200], [11200, 8600], [7300, 10900], [4600, 12100], [5100, 10500]]
  },
  THREE_CAMP_MID_BOT: {
    id: 'THREE_CAMP_MID_BOT',
    label: '3-Camp Tempo -> Mid/Bot Transition',
    blueWaypoints: [[7800, 4100], [8400, 2700], [7000, 5400], [7600, 7400], [10300, 4200]],
    redWaypoints: [[7200, 10900], [6600, 12200], [7900, 9500], [7400, 7500], [4800, 10600]]
  },
  RIVER_INVADE_SPLIT: {
    id: 'RIVER_INVADE_SPLIT',
    label: 'Level 3 River Invade / Vertical Split',
    blueWaypoints: [[7800, 4000], [6900, 5400], [10800, 6900], [11600, 5400], [9800, 4500]],
    redWaypoints: [[7100, 11000], [8000, 9500], [4100, 8000], [3400, 9600], [5000, 10400]]
  }
};

export const TEAMS = {
  C9: {
    id: 'team-c9-kia',
    name: 'Cloud9 Kia',
    short: 'C9',
    region: 'LCS',
    playstyle: 'Mid-Jungle Tempo & Objective Setup',
    roster: { TOP: 'Thanatos', JGL: 'Blaber', MID: 'APA', BOT: 'Zven', SUP: 'Vulcan' }
  },
  TLA: {
    id: 'team-tl-alienware',
    name: 'Team Liquid Alienware',
    short: 'TLA',
    region: 'LCS',
    playstyle: 'Lane-Swap Structured Front-to-Back',
    roster: { TOP: 'Impact', JGL: 'UmTi', MID: 'YeonMid', BOT: 'Yeon', SUP: 'CoreJJ' }
  },
  FLY: {
    id: 'team-flyquest',
    name: 'FlyQuest',
    short: 'FLY',
    region: 'LCS',
    playstyle: 'Top-Side Voidgrub Stacking & Pocket Flexes',
    roster: { TOP: 'Bwipo', JGL: 'Inspired', MID: 'Quad', BOT: 'Massu', SUP: 'Busio' }
  },
  SR: {
    id: 'team-shopify-rebellion',
    name: 'Shopify Rebellion',
    short: 'SR',
    region: 'LCS',
    playstyle: 'Bot-Side Pick Dive & Early Herald Snowball',
    roster: { TOP: 'Fudge', JGL: 'Contractz', MID: 'Palafox', BOT: 'Bvoy', SUP: 'Ceos' }
  }
};

function makeGame({
  seriesId,
  event,
  date,
  gameNumber,
  blueTeam,
  redTeam,
  winner,
  durationMin,
  blueBans,
  redBans,
  bluePicks,
  redPicks,
  bluePath,
  redPath,
  goldDiff14Blue,
  grubsBlue,
  grubsRed,
  drakesBlue,
  drakesRed,
  heraldTeam,
  firstTowerTeam,
  firstBloodMin,
  firstBloodTeam,
  objectiveEvents
}) {
  return {
    seriesId,
    event,
    date,
    gameNumber,
    blueTeam,
    redTeam,
    winner,
    durationMin,
    draft: {
      blueBans,
      redBans,
      bluePicks, // ordered [B1, B2, B3, B4, B5]
      redPicks   // ordered [R1, R2, R3, R4, R5]
    },
    macro: {
      bluePath,
      redPath,
      goldDiff14Blue,
      grubsBlue,
      grubsRed,
      drakesBlue,
      drakesRed,
      heraldTeam,
      firstTowerTeam,
      firstBloodMin,
      firstBloodTeam,
      objectiveEvents: objectiveEvents || []
    }
  };
}

/**
 * 22 realistic Bo5 / Bo3 Fearless Draft games across 6 series.
 * Notice how each opponent displays distinct, verifiable Game 1-2 comfort priorities
 * and measurable Fearless Draft Game 3-5 pool-depletion patterns!
 */
export const SYNTHETIC_GAMES = [
  // =========================================================================
  // SERIES 1: LCS Split 1 2026 Playoffs (Bo5) — Team Liquid Alienware vs Cloud9 Kia (2-3)
  // Pattern: TLA heavily prioritizes Sejuani + KSante + Varus in G1-2; drops sharply when engage tanks are locked in G3-5.
  // =========================================================================
  makeGame({
    seriesId: 'SYN-2026-01', event: 'LCS Split 1 2026 Playoffs (Synthetic)', date: '2026-02-22',
    gameNumber: 1, blueTeam: 'Team Liquid Alienware', redTeam: 'Cloud9 Kia', winner: 'Team Liquid Alienware', durationMin: 33,
    blueBans: ['Rumble', 'Kalista', 'Vi', 'Aurora', 'Poppy'],
    redBans: ['Skarner', 'Maokai', 'Azir', 'Braum', 'Renata'],
    bluePicks: ['Sejuani', 'KSante', 'Varus', 'Orianna', 'Rell'],
    redPicks: ['XinZhao', 'Renekton', 'Ashe', 'Taliyah', 'Alistar'],
    bluePath: 'TOP_TO_BOT_DRAKE', redPath: 'BOT_TO_TOP_GRUBS',
    goldDiff14Blue: 1450, grubsBlue: 2, grubsRed: 4, drakesBlue: 2, drakesRed: 0,
    heraldTeam: 'Cloud9 Kia', firstTowerTeam: 'Team Liquid Alienware', firstBloodMin: 4.4, firstBloodTeam: 'Team Liquid Alienware',
    objectiveEvents: [
      { timeMin: 5.5, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 },
      { timeMin: 6.4, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 },
      { timeMin: 11.2, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-01', event: 'LCS Split 1 2026 Playoffs (Synthetic)', date: '2026-02-22',
    gameNumber: 2, blueTeam: 'Cloud9 Kia', redTeam: 'Team Liquid Alienware', winner: 'Team Liquid Alienware', durationMin: 36,
    blueBans: ['Skarner', 'Azir', 'Rumble', 'Gnar', 'Nautilus'],
    redBans: ['Kalista', 'Vi', 'Poppy', 'Syndra', 'Lulu'],
    bluePicks: ['Maokai', 'Ambessa', 'Kaisa', 'Ahri', 'Rakan'],
    redPicks: ['Ornn', 'Viego', 'Corki', 'Jinx', 'Braum'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'TOP_TO_BOT_DRAKE',
    goldDiff14Blue: -620, grubsBlue: 5, grubsRed: 1, drakesBlue: 0, drakesRed: 2,
    heraldTeam: 'Cloud9 Kia', firstTowerTeam: 'Team Liquid Alienware', firstBloodMin: 6.1, firstBloodTeam: 'Team Liquid Alienware',
    objectiveEvents: [
      { timeMin: 6.1, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 },
      { timeMin: 6.9, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 },
      { timeMin: 12.6, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-01', event: 'LCS Split 1 2026 Playoffs (Synthetic)', date: '2026-02-22',
    gameNumber: 3, blueTeam: 'Cloud9 Kia', redTeam: 'Team Liquid Alienware', winner: 'Cloud9 Kia', durationMin: 28,
    blueBans: ['Skarner', 'Azir', 'Gnar', 'Nautilus', 'Leona'],
    redBans: ['Rumble', 'Kalista', 'Vi', 'Yone', 'Tristana'],
    bluePicks: ['JarvanIV', 'Aatrox', 'Ezreal', 'Aurora', 'Renata'],
    redPicks: ['Nocturne', 'Sion', 'Xayah', 'Viktor', 'Poppy'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'TOP_TO_BOT_DRAKE',
    goldDiff14Blue: 2400, grubsBlue: 6, grubsRed: 0, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'Cloud9 Kia', firstTowerTeam: 'Cloud9 Kia', firstBloodMin: 3.7, firstBloodTeam: 'Cloud9 Kia',
    objectiveEvents: [
      { timeMin: 6.0, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 },
      { timeMin: 7.4, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 },
      { timeMin: 11.4, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-01', event: 'LCS Split 1 2026 Playoffs (Synthetic)', date: '2026-02-22',
    gameNumber: 4, blueTeam: 'Team Liquid Alienware', redTeam: 'Cloud9 Kia', winner: 'Cloud9 Kia', durationMin: 30,
    blueBans: ['Rumble', 'Kalista', 'Vi', 'Camille', 'Neeko'],
    redBans: ['Skarner', 'Azir', 'Nautilus', 'Zyra', 'Gnar'],
    bluePicks: ['LeeSin', 'Jayce', 'Jhin', 'Syndra', 'Leona'],
    redPicks: ['Gragas', 'Jax', 'Zeri', 'Galio', 'Lulu'],
    bluePath: 'THREE_CAMP_MID_BOT', redPath: 'BOT_TO_TOP_GRUBS',
    goldDiff14Blue: -1750, grubsBlue: 1, grubsRed: 5, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'Cloud9 Kia', firstTowerTeam: 'Cloud9 Kia', firstBloodMin: 5.2, firstBloodTeam: 'Cloud9 Kia',
    objectiveEvents: [
      { timeMin: 6.2, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 },
      { timeMin: 8.1, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 },
      { timeMin: 13.5, type: 'DRAGON', team: 'Cloud9 Kia', x: 9866, y: 4414 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-01', event: 'LCS Split 1 2026 Playoffs (Synthetic)', date: '2026-02-22',
    gameNumber: 5, blueTeam: 'Cloud9 Kia', redTeam: 'Team Liquid Alienware', winner: 'Cloud9 Kia', durationMin: 34,
    blueBans: ['Azir', 'Gnar', 'Nautilus', 'Zyra', 'Skarner'],
    redBans: ['Rumble', 'Kalista', 'Vi', 'Yone', 'Tristana'],
    bluePicks: ['Nidalee', 'Camille', 'MissFortune', 'Sylas', 'Neeko'],
    redPicks: ['Poppy', 'Jayce', 'Aphelios', 'Corki', 'Lulu'],
    bluePath: 'RIVER_INVADE_SPLIT', redPath: 'TOP_TO_BOT_DRAKE',
    goldDiff14Blue: 1920, grubsBlue: 4, grubsRed: 2, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'Cloud9 Kia', firstTowerTeam: 'Cloud9 Kia', firstBloodMin: 3.4, firstBloodTeam: 'Cloud9 Kia',
    objectiveEvents: [
      { timeMin: 6.3, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 },
      { timeMin: 7.9, type: 'DRAGON', team: 'Cloud9 Kia', x: 9866, y: 4414 }
    ]
  }),

  // =========================================================================
  // SERIES 2: LCS Split 2 2026 Regular (Bo3) — Team Liquid Alienware vs Shopify Rebellion (2-1)
  // =========================================================================
  makeGame({
    seriesId: 'SYN-2026-02', event: 'LCS Split 2 2026 Regular (Synthetic)', date: '2026-04-19',
    gameNumber: 1, blueTeam: 'Team Liquid Alienware', redTeam: 'Shopify Rebellion', winner: 'Team Liquid Alienware', durationMin: 31,
    blueBans: ['Vi', 'Rumble', 'Kalista', 'Ahri', 'Nautilus'],
    redBans: ['Skarner', 'Azir', 'Maokai', 'Orianna', 'Braum'],
    bluePicks: ['Sejuani', 'KSante', 'Varus', 'Taliyah', 'Rell'],
    redPicks: ['XinZhao', 'Renekton', 'Kaisa', 'Syndra', 'Alistar'],
    bluePath: 'TOP_TO_BOT_DRAKE', redPath: 'THREE_CAMP_MID_BOT',
    goldDiff14Blue: 1680, grubsBlue: 3, grubsRed: 3, drakesBlue: 2, drakesRed: 0,
    heraldTeam: 'Team Liquid Alienware', firstTowerTeam: 'Team Liquid Alienware', firstBloodMin: 4.8, firstBloodTeam: 'Team Liquid Alienware',
    objectiveEvents: [
      { timeMin: 5.4, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 },
      { timeMin: 6.6, type: 'VOIDGRUB', team: 'Shopify Rebellion', x: 4950, y: 10450 },
      { timeMin: 11.1, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-02', event: 'LCS Split 2 2026 Regular (Synthetic)', date: '2026-04-19',
    gameNumber: 2, blueTeam: 'Shopify Rebellion', redTeam: 'Team Liquid Alienware', winner: 'Shopify Rebellion', durationMin: 27,
    blueBans: ['Skarner', 'Azir', 'Ornn', 'Jinx', 'Braum'],
    redBans: ['Rumble', 'Kalista', 'Poppy', 'Aurora', 'Leona'],
    bluePicks: ['Vi', 'Ambessa', 'Ashe', 'Ahri', 'Nautilus'],
    redPicks: ['Maokai', 'Gnar', 'Ezreal', 'Orianna', 'Renata'],
    bluePath: 'THREE_CAMP_MID_BOT', redPath: 'TOP_TO_BOT_DRAKE',
    goldDiff14Blue: 2150, grubsBlue: 4, grubsRed: 2, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'Shopify Rebellion', firstTowerTeam: 'Shopify Rebellion', firstBloodMin: 3.3, firstBloodTeam: 'Shopify Rebellion',
    objectiveEvents: [
      { timeMin: 6.2, type: 'VOIDGRUB', team: 'Shopify Rebellion', x: 4950, y: 10450 },
      { timeMin: 7.1, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-02', event: 'LCS Split 2 2026 Regular (Synthetic)', date: '2026-04-19',
    gameNumber: 3, blueTeam: 'Team Liquid Alienware', redTeam: 'Shopify Rebellion', winner: 'Team Liquid Alienware', durationMin: 35,
    blueBans: ['Rumble', 'Kalista', 'Poppy', 'Viego', 'Xayah'],
    redBans: ['Skarner', 'Azir', 'Jinx', 'Sion', 'Viktor'],
    bluePicks: ['Nocturne', 'Ornn', 'Aphelios', 'Yone', 'Braum'],
    redPicks: ['LeeSin', 'Aatrox', 'Jhin', 'Sylas', 'Rakan'],
    bluePath: 'TOP_TO_BOT_DRAKE', redPath: 'THREE_CAMP_MID_BOT',
    goldDiff14Blue: 820, grubsBlue: 2, grubsRed: 4, drakesBlue: 2, drakesRed: 0,
    heraldTeam: 'Shopify Rebellion', firstTowerTeam: 'Team Liquid Alienware', firstBloodMin: 5.5, firstBloodTeam: 'Shopify Rebellion',
    objectiveEvents: [
      { timeMin: 5.9, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 },
      { timeMin: 6.5, type: 'VOIDGRUB', team: 'Shopify Rebellion', x: 4950, y: 10450 }
    ]
  }),

  // =========================================================================
  // SERIES 3: LCS Split 2 2026 Finals (Bo5) — FlyQuest vs Cloud9 Kia (3-2)
  // Pattern: FLY prioritizes Zyra/Skarner + Rumble/Gnar + heavy Bot->Top Voidgrub stacking (5+ grubs).
  // =========================================================================
  makeGame({
    seriesId: 'SYN-2026-03', event: 'LCS Split 2 2026 Playoffs (Synthetic)', date: '2026-06-07',
    gameNumber: 1, blueTeam: 'FlyQuest', redTeam: 'Cloud9 Kia', winner: 'FlyQuest', durationMin: 30,
    blueBans: ['Vi', 'Kalista', 'Azir', 'Ahri', 'Nautilus'],
    redBans: ['Skarner', 'Maokai', 'Orianna', 'Poppy', 'Ashe'],
    bluePicks: ['Rumble', 'Zyra', 'Varus', 'Yone', 'Rell'],
    redPicks: ['KSante', 'Sejuani', 'Kaisa', 'Taliyah', 'Rakan'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'TOP_TO_BOT_DRAKE',
    goldDiff14Blue: 1950, grubsBlue: 6, grubsRed: 0, drakesBlue: 0, drakesRed: 2,
    heraldTeam: 'FlyQuest', firstTowerTeam: 'FlyQuest', firstBloodMin: 4.1, firstBloodTeam: 'FlyQuest',
    objectiveEvents: [
      { timeMin: 6.0, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 },
      { timeMin: 6.7, type: 'DRAGON', team: 'Cloud9 Kia', x: 9866, y: 4414 },
      { timeMin: 11.2, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-03', event: 'LCS Split 2 2026 Playoffs (Synthetic)', date: '2026-06-07',
    gameNumber: 2, blueTeam: 'Cloud9 Kia', redTeam: 'FlyQuest', winner: 'Cloud9 Kia', durationMin: 29,
    blueBans: ['Skarner', 'Maokai', 'Poppy', 'Gnar', 'Orianna'],
    redBans: ['Kalista', 'Vi', 'Azir', 'Renekton', 'Leona'],
    bluePicks: ['Ambessa', 'XinZhao', 'Ashe', 'Aurora', 'Braum'],
    redPicks: ['Aatrox', 'Nidalee', 'Ezreal', 'Corki', 'Alistar'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'RIVER_INVADE_SPLIT',
    goldDiff14Blue: 1580, grubsBlue: 5, grubsRed: 1, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'Cloud9 Kia', firstTowerTeam: 'Cloud9 Kia', firstBloodMin: 3.9, firstBloodTeam: 'Cloud9 Kia',
    objectiveEvents: [
      { timeMin: 6.1, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 },
      { timeMin: 8.2, type: 'DRAGON', team: 'FlyQuest', x: 9866, y: 4414 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-03', event: 'LCS Split 2 2026 Playoffs (Synthetic)', date: '2026-06-07',
    gameNumber: 3, blueTeam: 'FlyQuest', redTeam: 'Cloud9 Kia', winner: 'FlyQuest', durationMin: 34,
    blueBans: ['Kalista', 'Vi', 'Azir', 'Jinx', 'Renata'],
    redBans: ['Skarner', 'Orianna', 'Poppy', 'Viego', 'Viktor'],
    bluePicks: ['Gnar', 'Maokai', 'MissFortune', 'Tristana', 'Neeko'],
    redPicks: ['Renekton', 'JarvanIV', 'Xayah', 'Ahri', 'Nautilus'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'THREE_CAMP_MID_BOT',
    goldDiff14Blue: 1210, grubsBlue: 5, grubsRed: 1, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'FlyQuest', firstTowerTeam: 'FlyQuest', firstBloodMin: 5.0, firstBloodTeam: 'Cloud9 Kia',
    objectiveEvents: [
      { timeMin: 6.2, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 },
      { timeMin: 11.4, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-03', event: 'LCS Split 2 2026 Playoffs (Synthetic)', date: '2026-06-07',
    gameNumber: 4, blueTeam: 'Cloud9 Kia', redTeam: 'FlyQuest', winner: 'Cloud9 Kia', durationMin: 32,
    blueBans: ['Skarner', 'Orianna', 'Poppy', 'Galio', 'Lulu'],
    redBans: ['Kalista', 'Vi', 'Azir', 'Camille', 'Sion'],
    bluePicks: ['Ornn', 'Viego', 'Jinx', 'Syndra', 'Renata'],
    redPicks: ['Gragas', 'Nocturne', 'Jhin', 'Sylas', 'Leona'],
    bluePath: 'TOP_TO_BOT_DRAKE', redPath: 'BOT_TO_TOP_GRUBS',
    goldDiff14Blue: 980, grubsBlue: 2, grubsRed: 4, drakesBlue: 2, drakesRed: 0,
    heraldTeam: 'FlyQuest', firstTowerTeam: 'Cloud9 Kia', firstBloodMin: 5.8, firstBloodTeam: 'Cloud9 Kia',
    objectiveEvents: [
      { timeMin: 5.9, type: 'DRAGON', team: 'Cloud9 Kia', x: 9866, y: 4414 },
      { timeMin: 6.3, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-03', event: 'LCS Split 2 2026 Playoffs (Synthetic)', date: '2026-06-07',
    gameNumber: 5, blueTeam: 'FlyQuest', redTeam: 'Cloud9 Kia', winner: 'FlyQuest', durationMin: 37,
    blueBans: ['Kalista', 'Vi', 'Azir', 'Zeri', 'Lulu'],
    redBans: ['Skarner', 'Orianna', 'Viktor', 'Jax', 'LeeSin'],
    bluePicks: ['Sion', 'Poppy', 'Aphelios', 'Galio', 'Lulu'],
    redPicks: ['Jayce', 'LeeSin', 'Zeri', 'Viktor', 'Rakan'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'THREE_CAMP_MID_BOT',
    goldDiff14Blue: 650, grubsBlue: 4, grubsRed: 2, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'FlyQuest', firstTowerTeam: 'FlyQuest', firstBloodMin: 6.4, firstBloodTeam: 'FlyQuest',
    objectiveEvents: [
      { timeMin: 6.3, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 },
      { timeMin: 9.2, type: 'DRAGON', team: 'Cloud9 Kia', x: 9866, y: 4414 }
    ]
  }),

  // =========================================================================
  // SERIES 4: LCS Split 3 2026 Regular (Bo3) — FlyQuest vs Team Liquid Alienware (2-0)
  // =========================================================================
  makeGame({
    seriesId: 'SYN-2026-04', event: 'LCS Split 3 2026 Regular (Synthetic)', date: '2026-08-09',
    gameNumber: 1, blueTeam: 'FlyQuest', redTeam: 'Team Liquid Alienware', winner: 'FlyQuest', durationMin: 29,
    blueBans: ['Sejuani', 'Varus', 'Kalista', 'KSante', 'Braum'],
    redBans: ['Rumble', 'Skarner', 'Azir', 'Orianna', 'Poppy'],
    bluePicks: ['Gnar', 'Zyra', 'Ashe', 'Yone', 'Rell'],
    redPicks: ['Ornn', 'Maokai', 'Jinx', 'Taliyah', 'Renata'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'TOP_TO_BOT_DRAKE',
    goldDiff14Blue: 2210, grubsBlue: 6, grubsRed: 0, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'FlyQuest', firstTowerTeam: 'FlyQuest', firstBloodMin: 3.8, firstBloodTeam: 'FlyQuest',
    objectiveEvents: [
      { timeMin: 6.0, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 },
      { timeMin: 11.3, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-04', event: 'LCS Split 3 2026 Regular (Synthetic)', date: '2026-08-09',
    gameNumber: 2, blueTeam: 'Team Liquid Alienware', redTeam: 'FlyQuest', winner: 'FlyQuest', durationMin: 31,
    blueBans: ['Rumble', 'Skarner', 'Poppy', 'Aurora', 'Neeko'],
    redBans: ['Sejuani', 'Varus', 'Kalista', 'KSante', 'Azir'],
    bluePicks: ['Renekton', 'XinZhao', 'Ezreal', 'Orianna', 'Braum'],
    redPicks: ['Ambessa', 'Viego', 'Kaisa', 'Ahri', 'Nautilus'],
    bluePath: 'TOP_TO_BOT_DRAKE', redPath: 'BOT_TO_TOP_GRUBS',
    goldDiff14Blue: -1340, grubsBlue: 1, grubsRed: 5, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'FlyQuest', firstTowerTeam: 'FlyQuest', firstBloodMin: 4.5, firstBloodTeam: 'FlyQuest',
    objectiveEvents: [
      { timeMin: 6.1, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 },
      { timeMin: 7.4, type: 'DRAGON', team: 'Team Liquid Alienware', x: 9866, y: 4414 }
    ]
  }),

  // =========================================================================
  // SERIES 5: LCS Split 3 2026 Playoffs (Bo5) — Cloud9 Kia vs Shopify Rebellion (3-1)
  // Pattern: SR aggressively plays 3-Camp Mid/Bot + Vi/Ahri/Nautilus pick dive in G1-2; collapses in G3-4 when dive tools are locked.
  // =========================================================================
  makeGame({
    seriesId: 'SYN-2026-05', event: 'LCS Split 3 2026 Playoffs (Synthetic)', date: '2026-09-14',
    gameNumber: 1, blueTeam: 'Shopify Rebellion', redTeam: 'Cloud9 Kia', winner: 'Shopify Rebellion', durationMin: 27,
    blueBans: ['Rumble', 'Azir', 'Kalista', 'Poppy', 'Braum'],
    redBans: ['Skarner', 'Maokai', 'Varus', 'Renekton', 'Rell'],
    bluePicks: ['Vi', 'Ambessa', 'Kaisa', 'Ahri', 'Nautilus'],
    redPicks: ['Sejuani', 'KSante', 'Ashe', 'Orianna', 'Renata'],
    bluePath: 'THREE_CAMP_MID_BOT', redPath: 'BOT_TO_TOP_GRUBS',
    goldDiff14Blue: 2650, grubsBlue: 3, grubsRed: 3, drakesBlue: 2, drakesRed: 0,
    heraldTeam: 'Shopify Rebellion', firstTowerTeam: 'Shopify Rebellion', firstBloodMin: 3.1, firstBloodTeam: 'Shopify Rebellion',
    objectiveEvents: [
      { timeMin: 5.6, type: 'DRAGON', team: 'Shopify Rebellion', x: 9866, y: 4414 },
      { timeMin: 6.4, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-05', event: 'LCS Split 3 2026 Playoffs (Synthetic)', date: '2026-09-14',
    gameNumber: 2, blueTeam: 'Cloud9 Kia', redTeam: 'Shopify Rebellion', winner: 'Cloud9 Kia', durationMin: 30,
    blueBans: ['Skarner', 'Nocturne', 'Rell', 'Viego', 'Leona'],
    redBans: ['Rumble', 'Kalista', 'Azir', 'Poppy', 'Zyra'],
    bluePicks: ['Maokai', 'Gnar', 'Varus', 'Aurora', 'Braum'],
    redPicks: ['XinZhao', 'Renekton', 'Ezreal', 'Syndra', 'Alistar'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'THREE_CAMP_MID_BOT',
    goldDiff14Blue: 1840, grubsBlue: 5, grubsRed: 1, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'Cloud9 Kia', firstTowerTeam: 'Cloud9 Kia', firstBloodMin: 4.3, firstBloodTeam: 'Cloud9 Kia',
    objectiveEvents: [
      { timeMin: 6.0, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 },
      { timeMin: 7.8, type: 'DRAGON', team: 'Shopify Rebellion', x: 9866, y: 4414 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-05', event: 'LCS Split 3 2026 Playoffs (Synthetic)', date: '2026-09-14',
    gameNumber: 3, blueTeam: 'Shopify Rebellion', redTeam: 'Cloud9 Kia', winner: 'Cloud9 Kia', durationMin: 26,
    blueBans: ['Rumble', 'Kalista', 'Azir', 'Poppy', 'Xayah'],
    redBans: ['Skarner', 'Nocturne', 'Viego', 'Rell', 'Leona'],
    bluePicks: ['LeeSin', 'Aatrox', 'Jhin', 'Sylas', 'Rakan'],
    redPicks: ['JarvanIV', 'Ornn', 'Jinx', 'Taliyah', 'Lulu'],
    bluePath: 'THREE_CAMP_MID_BOT', redPath: 'TOP_TO_BOT_DRAKE',
    goldDiff14Blue: -2290, grubsBlue: 1, grubsRed: 5, drakesBlue: 0, drakesRed: 2,
    heraldTeam: 'Cloud9 Kia', firstTowerTeam: 'Cloud9 Kia', firstBloodMin: 4.0, firstBloodTeam: 'Cloud9 Kia',
    objectiveEvents: [
      { timeMin: 5.8, type: 'DRAGON', team: 'Cloud9 Kia', x: 9866, y: 4414 },
      { timeMin: 6.5, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-05', event: 'LCS Split 3 2026 Playoffs (Synthetic)', date: '2026-09-14',
    gameNumber: 4, blueTeam: 'Cloud9 Kia', redTeam: 'Shopify Rebellion', winner: 'Cloud9 Kia', durationMin: 29,
    blueBans: ['Skarner', 'Nocturne', 'Rell', 'Leona', 'Yone'],
    redBans: ['Rumble', 'Kalista', 'Azir', 'Poppy', 'Zyra'],
    bluePicks: ['Viego', 'Jax', 'Xayah', 'Galio', 'Neeko'],
    redPicks: ['Gragas', 'Jayce', 'MissFortune', 'Corki', 'Leona'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'RIVER_INVADE_SPLIT',
    goldDiff14Blue: 2450, grubsBlue: 6, grubsRed: 0, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'Cloud9 Kia', firstTowerTeam: 'Cloud9 Kia', firstBloodMin: 3.6, firstBloodTeam: 'Cloud9 Kia',
    objectiveEvents: [
      { timeMin: 6.1, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 },
      { timeMin: 11.5, type: 'VOIDGRUB', team: 'Cloud9 Kia', x: 4950, y: 10450 }
    ]
  }),

  // =========================================================================
  // SERIES 6: LCS Split 3 2026 Regular (Bo3) — Shopify Rebellion vs FlyQuest (1-2)
  // =========================================================================
  makeGame({
    seriesId: 'SYN-2026-06', event: 'LCS Split 3 2026 Regular (Synthetic)', date: '2026-08-23',
    gameNumber: 1, blueTeam: 'Shopify Rebellion', redTeam: 'FlyQuest', winner: 'Shopify Rebellion', durationMin: 28,
    blueBans: ['Rumble', 'Zyra', 'Skarner', 'Poppy', 'Gnar'],
    redBans: ['Kalista', 'Azir', 'Maokai', 'Varus', 'Renata'],
    bluePicks: ['Vi', 'Renekton', 'Kaisa', 'Ahri', 'Nautilus'],
    redPicks: ['Sejuani', 'KSante', 'Ashe', 'Orianna', 'Braum'],
    bluePath: 'THREE_CAMP_MID_BOT', redPath: 'BOT_TO_TOP_GRUBS',
    goldDiff14Blue: 1890, grubsBlue: 2, grubsRed: 4, drakesBlue: 2, drakesRed: 0,
    heraldTeam: 'FlyQuest', firstTowerTeam: 'Shopify Rebellion', firstBloodMin: 3.4, firstBloodTeam: 'Shopify Rebellion',
    objectiveEvents: [
      { timeMin: 5.5, type: 'DRAGON', team: 'Shopify Rebellion', x: 9866, y: 4414 },
      { timeMin: 6.2, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-06', event: 'LCS Split 3 2026 Regular (Synthetic)', date: '2026-08-23',
    gameNumber: 2, blueTeam: 'FlyQuest', redTeam: 'Shopify Rebellion', winner: 'FlyQuest', durationMin: 30,
    blueBans: ['Kalista', 'Nocturne', 'Rell', 'Viego', 'Syndra'],
    redBans: ['Rumble', 'Skarner', 'Zyra', 'Poppy', 'Azir'],
    bluePicks: ['Maokai', 'Gnar', 'Varus', 'Yone', 'Rakan'],
    redPicks: ['XinZhao', 'Ambessa', 'Ezreal', 'Aurora', 'Alistar'],
    bluePath: 'BOT_TO_TOP_GRUBS', redPath: 'THREE_CAMP_MID_BOT',
    goldDiff14Blue: 1710, grubsBlue: 6, grubsRed: 0, drakesBlue: 1, drakesRed: 1,
    heraldTeam: 'FlyQuest', firstTowerTeam: 'FlyQuest', firstBloodMin: 4.9, firstBloodTeam: 'FlyQuest',
    objectiveEvents: [
      { timeMin: 6.0, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 },
      { timeMin: 11.4, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 }
    ]
  }),
  makeGame({
    seriesId: 'SYN-2026-06', event: 'LCS Split 3 2026 Regular (Synthetic)', date: '2026-08-23',
    gameNumber: 3, blueTeam: 'Shopify Rebellion', redTeam: 'FlyQuest', winner: 'FlyQuest', durationMin: 27,
    blueBans: ['Rumble', 'Skarner', 'Zyra', 'Azir', 'Viktor'],
    redBans: ['Kalista', 'Nocturne', 'Rell', 'Leona', 'Jinx'],
    bluePicks: ['LeeSin', 'Aatrox', 'Jhin', 'Sylas', 'Renata'],
    redPicks: ['Poppy', 'Ornn', 'Xayah', 'Taliyah', 'Neeko'],
    bluePath: 'THREE_CAMP_MID_BOT', redPath: 'BOT_TO_TOP_GRUBS',
    goldDiff14Blue: -1980, grubsBlue: 1, grubsRed: 5, drakesBlue: 0, drakesRed: 2,
    heraldTeam: 'FlyQuest', firstTowerTeam: 'FlyQuest', firstBloodMin: 4.2, firstBloodTeam: 'FlyQuest',
    objectiveEvents: [
      { timeMin: 6.1, type: 'VOIDGRUB', team: 'FlyQuest', x: 4950, y: 10450 },
      { timeMin: 7.0, type: 'DRAGON', team: 'FlyQuest', x: 9866, y: 4414 }
    ]
  })
];

/**
 * Sample GRID-envelope JSONL string (100% synthetic) demonstrating the exact
 * `cloud9esports/stl-hackathon-2026-grid-starter` event contract so judges can
 * test the live GRID parser in 1 click without cloning the 1.4 GB data repo.
 */
export const SAMPLE_GRID_JSONL = [
  JSON.stringify({
    id: 'env-001',
    correlationId: 'corr-001',
    occurredAt: '2026-08-15T19:00:00.000Z',
    seriesId: 'SYN-GRID-9901',
    sequenceNumber: 1,
    events: [{
      id: 'ev-001',
      type: 'grid-started-feed',
      actor: { type: 'grid', id: 'grid' },
      action: 'started',
      target: { type: 'feed', id: 'SYN-GRID-9901' },
      includesFullState: true,
      seriesState: {
        id: 'SYN-GRID-9901',
        valid: true,
        teams: [
          { id: 't-c9', name: 'Cloud9 Kia' },
          { id: 't-tla', name: 'Team Liquid Alienware' }
        ],
        games: []
      }
    }]
  }),
  // Simulated abandoned game start + rollback (`series-!started-game`) matching AGENTS.md caveat!
  JSON.stringify({
    id: 'env-002',
    correlationId: 'corr-002',
    occurredAt: '2026-08-15T19:02:00.000Z',
    seriesId: 'SYN-GRID-9901',
    sequenceNumber: 2,
    events: [{
      id: 'ev-002',
      type: 'series-started-game',
      actor: { type: 'series', id: 'SYN-GRID-9901' },
      action: 'started',
      target: { type: 'game', id: 'game-abandoned-1', state: { id: 'game-abandoned-1', sequenceNumber: 1 } },
      includesFullState: false,
      seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-abandoned-1', sequenceNumber: 1 }] }
    }]
  }),
  JSON.stringify({
    id: 'env-003',
    correlationId: 'corr-003',
    occurredAt: '2026-08-15T19:03:00.000Z',
    seriesId: 'SYN-GRID-9901',
    sequenceNumber: 3,
    events: [{
      id: 'ev-003',
      type: 'series-!started-game',
      actor: { type: 'series', id: 'SYN-GRID-9901' },
      action: '!started',
      target: { type: 'game', id: 'game-abandoned-1' },
      includesFullState: false,
      seriesState: { id: 'SYN-GRID-9901' }
    }]
  }),
  // Valid Game 1 with draft + objective events
  JSON.stringify({
    id: 'env-004',
    correlationId: 'corr-004',
    occurredAt: '2026-08-15T19:05:00.000Z',
    seriesId: 'SYN-GRID-9901',
    sequenceNumber: 4,
    events: [{
      id: 'ev-004',
      type: 'series-started-game',
      actor: { type: 'series', id: 'SYN-GRID-9901' },
      action: 'started',
      target: { type: 'game', id: 'game-valid-1', state: { id: 'game-valid-1', sequenceNumber: 1 } },
      includesFullState: true,
      seriesState: {
        id: 'SYN-GRID-9901',
        valid: true,
        games: [{
          id: 'game-valid-1',
          sequenceNumber: 1,
          teams: [
            { id: 't-c9', name: 'Cloud9 Kia', side: 'blue', won: false, money: 2500 },
            { id: 't-tla', name: 'Team Liquid Alienware', side: 'red', won: false, money: 2500 }
          ]
        }]
      }
    }]
  }),
  JSON.stringify({
    id: 'env-005',
    correlationId: 'corr-005',
    occurredAt: '2026-08-15T19:06:10.000Z',
    seriesId: 'SYN-GRID-9901',
    sequenceNumber: 5,
    events: [
      { id: 'ev-b1', type: 'team-banned-character', actor: { type: 'team', id: 't-c9', state: { name: 'Cloud9 Kia' } }, action: 'banned', target: { type: 'character', id: 'Sejuani', state: { name: 'Sejuani' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-b2', type: 'team-banned-character', actor: { type: 'team', id: 't-tla', state: { name: 'Team Liquid Alienware' } }, action: 'banned', target: { type: 'character', id: 'Rumble', state: { name: 'Rumble' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p1', type: 'team-picked-character', actor: { type: 'team', id: 't-c9', state: { name: 'Cloud9 Kia' } }, action: 'picked', target: { type: 'character', id: 'Maokai', state: { name: 'Maokai' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p2', type: 'team-picked-character', actor: { type: 'team', id: 't-tla', state: { name: 'Team Liquid Alienware' } }, action: 'picked', target: { type: 'character', id: 'Varus', state: { name: 'Varus' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p3', type: 'team-picked-character', actor: { type: 'team', id: 't-tla', state: { name: 'Team Liquid Alienware' } }, action: 'picked', target: { type: 'character', id: 'KSante', state: { name: 'KSante' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p4', type: 'team-picked-character', actor: { type: 'team', id: 't-c9', state: { name: 'Cloud9 Kia' } }, action: 'picked', target: { type: 'character', id: 'Orianna', state: { name: 'Orianna' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p5', type: 'team-picked-character', actor: { type: 'team', id: 't-c9', state: { name: 'Cloud9 Kia' } }, action: 'picked', target: { type: 'character', id: 'Ashe', state: { name: 'Ashe' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p6', type: 'team-picked-character', actor: { type: 'team', id: 't-tla', state: { name: 'Team Liquid Alienware' } }, action: 'picked', target: { type: 'character', id: 'XinZhao', state: { name: 'XinZhao' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p7', type: 'team-picked-character', actor: { type: 'team', id: 't-tla', state: { name: 'Team Liquid Alienware' } }, action: 'picked', target: { type: 'character', id: 'Taliyah', state: { name: 'Taliyah' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p8', type: 'team-picked-character', actor: { type: 'team', id: 't-c9', state: { name: 'Cloud9 Kia' } }, action: 'picked', target: { type: 'character', id: 'Gnar', state: { name: 'Gnar' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p9', type: 'team-picked-character', actor: { type: 'team', id: 't-c9', state: { name: 'Cloud9 Kia' } }, action: 'picked', target: { type: 'character', id: 'Braum', state: { name: 'Braum' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } },
      { id: 'ev-p10', type: 'team-picked-character', actor: { type: 'team', id: 't-tla', state: { name: 'Team Liquid Alienware' } }, action: 'picked', target: { type: 'character', id: 'Rell', state: { name: 'Rell' } }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1' }] } }
    ]
  }),
  JSON.stringify({
    id: 'env-006',
    correlationId: 'corr-006',
    occurredAt: '2026-08-15T19:16:15.000Z',
    seriesId: 'SYN-GRID-9901',
    sequenceNumber: 6,
    events: [
      { id: 'ev-g1', type: 'player-completed-slayVoidGrub', actor: { type: 'player', id: 'p-blaber', state: { teamId: 't-c9', position: { x: 4920, y: 10440 } } }, action: 'completed', target: { type: 'slayVoidGrub', id: 'vg-1' }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1', clock: { currentSeconds: 375 } }] } },
      { id: 'ev-g2', type: 'player-completed-slayVoidGrub', actor: { type: 'player', id: 'p-blaber', state: { teamId: 't-c9', position: { x: 4960, y: 10480 } } }, action: 'completed', target: { type: 'slayVoidGrub', id: 'vg-2' }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1', clock: { currentSeconds: 390 } }] } },
      { id: 'ev-g3', type: 'player-completed-slayVoidGrub', actor: { type: 'player', id: 'p-blaber', state: { teamId: 't-c9', position: { x: 4990, y: 10430 } } }, action: 'completed', target: { type: 'slayVoidGrub', id: 'vg-3' }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1', clock: { currentSeconds: 405 } }] } },
      { id: 'ev-d1', type: 'player-completed-slayDragon', actor: { type: 'player', id: 'p-umti', state: { teamId: 't-tla', position: { x: 9840, y: 4410 } } }, action: 'completed', target: { type: 'slayDragon', id: 'dr-1' }, includesFullState: false, seriesState: { id: 'SYN-GRID-9901', games: [{ id: 'game-valid-1', clock: { currentSeconds: 430 } }] } }
    ]
  }),
  JSON.stringify({
    id: 'env-007',
    correlationId: 'corr-007',
    occurredAt: '2026-08-15T19:38:00.000Z',
    seriesId: 'SYN-GRID-9901',
    sequenceNumber: 7,
    events: [{
      id: 'ev-end',
      type: 'team-won-game',
      actor: { type: 'team', id: 't-c9', state: { name: 'Cloud9 Kia' } },
      action: 'won',
      target: { type: 'game', id: 'game-valid-1' },
      includesFullState: true,
      seriesState: {
        id: 'SYN-GRID-9901',
        valid: true,
        finished: true,
        games: [{
          id: 'game-valid-1',
          sequenceNumber: 1,
          clock: { currentSeconds: 1860 },
          teams: [
            { id: 't-c9', name: 'Cloud9 Kia', side: 'blue', won: true, money: 59400 },
            { id: 't-tla', name: 'Team Liquid Alienware', side: 'red', won: false, money: 52100 }
          ]
        }]
      }
    }]
  })
].join('\n');
