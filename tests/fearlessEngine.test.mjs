import test from 'node:test';
import assert from 'node:assert/strict';
import { SYNTHETIC_GAMES } from '../src/data/syntheticDataset.js';
import {
  applyDraftAction,
  canSelectChampion,
  createFearlessSeries,
  DRAFT_SEQUENCE,
  evaluateDraftState,
  getFearlessLockedSet,
  loadFearlessPreset,
  recommendNextActions,
  undoDraftAction
} from '../src/engine/fearlessEngine.js';

test('20-step draft sequence enforces standard pro pick/ban order and undo', () => {
  const series = createFearlessSeries({ format: 'Bo5', opponentName: 'Team Liquid Alienware' });
  assert.equal(DRAFT_SEQUENCE.length, 20);

  const step0 = applyDraftAction(series, 'Sejuani', 0);
  assert.equal(step0.label, 'BB1');
  assert.equal(series.games[0].blueBans[0], 'Sejuani');

  // Cannot select duplicate champion in same game
  const dup = canSelectChampion(series, 'Sejuani', 0);
  assert.equal(dup.ok, false);

  // Undo restores slot
  undoDraftAction(series, 0);
  assert.equal(series.games[0].blueBans[0], null);
  assert.equal(canSelectChampion(series, 'Sejuani', 0).ok, true);
});

test('Fearless Draft locks all 10 Game 1 picked champions out of Game 2, and 30 out of Game 4', () => {
  const series = createFearlessSeries({ format: 'Bo5', opponentName: 'Team Liquid Alienware' });
  loadFearlessPreset(series, SYNTHETIC_GAMES, 4);

  const lockedG2 = getFearlessLockedSet(series, 1);
  const lockedG3 = getFearlessLockedSet(series, 2);
  const lockedG4 = getFearlessLockedSet(series, 3);

  assert.equal(lockedG2.size, 10);
  assert.equal(lockedG3.size, 20);
  assert.equal(lockedG4.size, 30);

  // Any champion picked in Game 1 must be blocked in Game 4
  const g1FirstPick = series.games[0].bluePicks[0];
  const check = canSelectChampion(series, g1FirstPick, 3);
  assert.equal(check.ok, false);
  assert.match(check.reason, /Fearless Draft/i);
});

test('evaluateDraftState and recommendNextActions produce valid bounded win probabilities and deltas', () => {
  const series = createFearlessSeries({ format: 'Bo5', opponentName: 'FlyQuest' });
  loadFearlessPreset(series, SYNTHETIC_GAMES, 3);

  const evalRes = evaluateDraftState(series, SYNTHETIC_GAMES, 2);
  assert.ok(evalRes.blueWinProb > 0 && evalRes.blueWinProb < 100);
  assert.equal(Number((evalRes.blueWinProb + evalRes.redWinProb).toFixed(1)), 100);
  assert.equal(evalRes.blueHeuristicScore, evalRes.blueWinProb);
  assert.equal(evalRes.totalSampleSize, SYNTHETIC_GAMES.length);
  assert.ok(evalRes.blueSampleSize > 0 && evalRes.redSampleSize > 0);
  assert.equal(evalRes.fearlessLockedCount, 20);

  const recs = recommendNextActions(series, SYNTHETIC_GAMES, 2, 5);
  assert.equal(recs.length, 5);
  // Recommendations must never include globally locked champions
  const locked = getFearlessLockedSet(series, 2);
  for (const r of recs) {
    assert.equal(locked.has(r.championId), false);
    assert.equal(typeof r.winDelta, 'number');
    assert.equal(typeof r.champSampleSize, 'number');
    assert.ok(r.teamSampleSize > 0);
  }
});
