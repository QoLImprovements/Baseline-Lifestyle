import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const url=path=>new URL(`../${path}`,import.meta.url);
const read=path=>readFileSync(url(path),'utf8');
const workspace=read('systems/baseline-fitness/js/fitness-routine-workspace-v2.js');

test('workspace creates the final Plan shell directly',()=>{
  assert.match(workspace,/data-fitness-plan-card=/);
  assert.match(workspace,/data-fitness-routine-panel=/);
});

test('Plan navigation stays in the current document',()=>{
  assert.doesNotMatch(workspace,/location\.assign/);
});
