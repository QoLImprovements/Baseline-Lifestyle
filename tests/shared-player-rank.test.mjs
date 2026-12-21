import test from 'node:test';
import assert from 'node:assert/strict';
import { playerRankRow } from '../systems/baseline-recreation/js/game-extension-support.mjs';

test('rank row follows the shared progression curve and caps display at 100%', () => {
  const profile = Object.freeze({level:1,xp:30});
  const row = playerRankRow(profile);
  assert.match(row,/Player Rank 1</);
  assert.match(row,/width:50%/);
  assert.match(row,/30 \/ 60 XP/);
  assert.match(playerRankRow({level:1,xp:90}),/width:100%/);
  assert.doesNotMatch(row,/stat-pill/);
});
