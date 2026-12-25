import test from 'node:test';
import assert from 'node:assert/strict';
import { SYNTHETIC_GAMES } from '../src/data/syntheticDataset.js';
import { analyzeTeamScouting, listTeams } from '../src/engine/macroEngine.js';
import { createFearlessSeries, loadFearlessPreset } from '../src/engine/fearlessEngine.js';
import { buildCoachPrepSheet, formatDataSourceBanner } from '../src/engine/prepSheet.js';

test('listTeams detects Cloud9 Kia and all 3 opponents from synthetic bundle', () => {
  const teams = listTeams(SYNTHETIC_GAMES);
  const names = teams.map((t) => t.name);
  assert.ok(names.includes('Cloud9 Kia'));
  assert.ok(names.includes('Team Liquid Alienware'));
  assert.ok(names.includes('FlyQuest'));
  assert.ok(names.includes('Shopify Rebellion'));
});

test('analyzeTeamScouting quantifies Fearless G1-2 vs G3-5 drop-off and generates How to Win insights', () => {
  const tla = analyzeTeamScouting(SYNTHETIC_GAMES, 'Team Liquid Alienware');
  assert.ok(tla.sampleSize >= 8);
  assert.ok(tla.g12Stats.n > 0);
  assert.ok(tla.g35Stats.n > 0);
  assert.ok(tla.howToWinInsights.length >= 3);
  assert.equal(tla.macroSummary.objectivePriority, 'Bot-Side Dragon Stacking');

  const fly = analyzeTeamScouting(SYNTHETIC_GAMES, 'FlyQuest');
  assert.equal(fly.macroSummary.objectivePriority, 'Top-Side Voidgrub Stacking');
  assert.ok(fly.macroSummary.avgGrubs >= 4.0);
});

test('formatDataSourceBanner strictly separates synthetic smoke samples from official local GRID feeds', () => {
  const base = formatDataSourceBanner({ dataSourceKind: 'synthetic', totalGames: 22, baseSyntheticCount: 22 });
  assert.equal(base.isOfficialGrid, false);
  assert.match(base.bannerText, /SYNTHETIC SAMPLE PACK · 22 GAMES/);
  assert.doesNotMatch(base.bannerText, /OFFICIAL GRID FEED|GRID FEED LOADED/);

  const smoke = formatDataSourceBanner({ dataSourceKind: 'synthetic_smoke', totalGames: 23, baseSyntheticCount: 22, smokeCount: 1 });
  assert.equal(smoke.isOfficialGrid, false);
  assert.equal(smoke.bannerText, 'SYNTHETIC SAMPLE PACK · 23 GAMES (22 base + 1 smoke)');
  assert.doesNotMatch(smoke.bannerText, /OFFICIAL GRID FEED|GRID FEED LOADED/);

  const official = formatDataSourceBanner({ dataSourceKind: 'official_grid', totalGames: 5 });
  assert.equal(official.isOfficialGrid, true);
  assert.equal(official.bannerText, 'OFFICIAL GRID FEED (LOCAL ONLY) · 5 GAMES');
});

test('buildCoachPrepSheet outputs complete Markdown and structured JSON briefing with Heuristic Priority Score & provenance', () => {
  const series = createFearlessSeries({ format: 'Bo5', opponentName: 'Team Liquid Alienware' });
  loadFearlessPreset(series, SYNTHETIC_GAMES, 3);
  const sheet = buildCoachPrepSheet({
    series,
    historicalGames: SYNTHETIC_GAMES,
    dataSourceKind: 'synthetic_smoke',
    baseSyntheticCount: 22,
    smokeCount: 1
  });

  assert.match(sheet.markdown, /DraftLedger — Fearless Draft & Macro Prep Sheet/);
  assert.match(sheet.markdown, /Independent hackathon prototype for Cloud9 × JetBrains/);
  assert.match(sheet.markdown, /SYNTHETIC SAMPLE PACK · 22 GAMES \(22 base \+ 1 smoke\)/);
  assert.match(sheet.markdown, /Heuristic Priority Score \(Synthetic Example · n=22\)/);
  assert.match(sheet.markdown, /Fearless Locked Pool/);
  assert.match(sheet.markdown, /How to Win/);
  assert.equal(sheet.json.isOfficialGrid, false);
  assert.equal(sheet.json.gameNumber, 3);
  assert.equal(sheet.json.evaluation.fearlessLockedCount, 20);
});
