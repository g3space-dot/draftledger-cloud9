import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGridFeedText } from '../src/engine/gridParser.js';
import { SAMPLE_GRID_JSONL } from '../src/data/syntheticDataset.js';

test('parseGridFeedText extracts valid game and removes rolled-back abandoned game', () => {
  const { games, diagnostics } = parseGridFeedText(SAMPLE_GRID_JSONL);

  assert.equal(diagnostics.format, 'grid-jsonl-envelope');
  assert.equal(diagnostics.sessionsFound, 1);
  assert.equal(diagnostics.rolledBackGamesRemoved, 1);
  assert.equal(diagnostics.invalidSessionsSkipped, 0);
  assert.equal(games.length, 1);

  const g = games[0];
  assert.equal(g.seriesId, 'SYN-GRID-9901');
  assert.equal(g.blueTeam, 'Cloud9 Kia');
  assert.equal(g.redTeam, 'Team Liquid Alienware');
  assert.equal(g.winner, 'Cloud9 Kia');
  assert.deepEqual(g.draft.blueBans, ['Sejuani']);
  assert.deepEqual(g.draft.redBans, ['Rumble']);
  assert.equal(g.draft.bluePicks.length, 5);
  assert.equal(g.draft.redPicks.length, 5);
  assert.equal(g.macro.grubsBlue, 3);
  assert.equal(g.macro.drakesRed, 1);
  assert.equal(g.macro.objectiveEvents.length, 4);
});

test('parseGridFeedText splits multi-session feeds and skips invalid sessions (AGENTS.md caveat)', () => {
  const multiSession = [
    // Session 1: valid
    JSON.stringify({
      seriesId: '2885343',
      sequenceNumber: 1,
      occurredAt: '2026-02-01T18:00:00Z',
      events: [{
        type: 'grid-started-feed',
        includesFullState: true,
        seriesState: {
          id: '2885343',
          valid: true,
          games: [{
            id: 'g-s1-1',
            sequenceNumber: 1,
            teams: [
              { id: 't1', name: 'Team Liquid Alienware', side: 'blue', won: true, money: 55000 },
              { id: 't2', name: 'Cloud9 Kia', side: 'red', won: false, money: 48000 }
            ]
          }]
        }
      }]
    }),
    // Session 2: restarts sequenceNumber at 1 and ends valid: false
    JSON.stringify({
      seriesId: '2885343',
      sequenceNumber: 1,
      occurredAt: '2026-02-03T18:00:00Z',
      events: [{
        type: 'grid-started-feed',
        includesFullState: true,
        seriesState: {
          id: '2885343',
          valid: false,
          games: [{
            id: 'g-s2-bad',
            sequenceNumber: 1,
            teams: [
              { id: 't1', name: 'Team Liquid Alienware', side: 'blue', won: false, money: 1000 },
              { id: 't2', name: 'Cloud9 Kia', side: 'red', won: false, money: 1000 }
            ]
          }]
        }
      }]
    })
  ].join('\n');

  const res = parseGridFeedText(multiSession);
  assert.equal(res.diagnostics.sessionsFound, 2);
  assert.equal(res.diagnostics.invalidSessionsSkipped, 1);
  assert.equal(res.games.length, 1);
  assert.equal(res.games[0].winner, 'Team Liquid Alienware');
});

test('parseGridFeedText handles team-!picked-character reversal events', () => {
  const feed = [
    JSON.stringify({
      seriesId: 'S-REV',
      sequenceNumber: 1,
      events: [{
        type: 'series-started-game',
        includesFullState: true,
        seriesState: {
          id: 'S-REV',
          valid: true,
          games: [{
            id: 'g1',
            sequenceNumber: 1,
            teams: [
              { id: 'b', name: 'Cloud9 Kia', side: 'blue', won: true },
              { id: 'r', name: 'FlyQuest', side: 'red', won: false }
            ]
          }]
        }
      }]
    }),
    JSON.stringify({
      seriesId: 'S-REV',
      sequenceNumber: 2,
      events: [
        { type: 'team-picked-character', actor: { id: 'b' }, target: { id: 'Azir' }, seriesState: { games: [{ id: 'g1' }] } },
        { type: 'team-!picked-character', actor: { id: 'b' }, target: { id: 'Azir' }, seriesState: { games: [{ id: 'g1' }] } },
        { type: 'team-picked-character', actor: { id: 'b' }, target: { id: 'Orianna' }, seriesState: { games: [{ id: 'g1' }] } }
      ]
    })
  ].join('\n');

  const res = parseGridFeedText(feed);
  assert.deepEqual(res.games[0].draft.bluePicks, ['Orianna']);
});
