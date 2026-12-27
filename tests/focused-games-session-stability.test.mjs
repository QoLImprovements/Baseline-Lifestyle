import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('Ninja Training invalidates delayed shuriken hits when leaving the training scene', () => {
  const ninja = fs.readFileSync(new URL('../systems/baseline-recreation/games/baseline-realm/ninja-training/js/ninja-training-runtime.js', import.meta.url),'utf8');
  assert.match(ninja,/let ninjaShurikenVolleyToken = 0/);
  assert.match(ninja,/const volleyToken = \+\+ninjaShurikenVolleyToken/);
  assert.match(ninja,/volleyToken !== ninjaShurikenVolleyToken \|\| realmView !== 'training'/);
  assert.match(ninja,/if\(realmView === 'training' && nextView !== 'training'\)/);
  assert.match(ninja,/ninjaShurikenVolleyToken \+= 1/);
  assert.match(ninja,/ninjaShurikenVolleyActive = false/);
});
