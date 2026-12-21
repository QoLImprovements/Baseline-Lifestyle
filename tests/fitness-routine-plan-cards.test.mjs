import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';

const url=path=>new URL(`../${path}`,import.meta.url);
const read=path=>readFileSync(url(path),'utf8');
const workspace=read('systems/baseline-fitness/js/fitness-routine-workspace-v2.js');
const css=read('systems/baseline-fitness/css/fitness-routine-workspace.css');

test('workspace creates the final Plan shell directly',()=>{
  assert.match(workspace,/data-fitness-routine-view="plan"/);
  assert.match(workspace,/data-fitness-plan-card=/);
  assert.match(workspace,/data-fitness-routine-panel=/);
  assert.equal(existsSync(url('systems/baseline-fitness/js/fitness-routine-workspace.js')),false);
});

test('Plan navigation stays in the current document',()=>{
  assert.doesNotMatch(workspace,/location\.assign/);
});

test('one canonical Fitness Routine stylesheet owns native details styling',()=>{
  assert.match(css,/\.fitness-routine-plan-panels/);
  assert.match(css,/\.fitness-routine-plan-card>summary/);
  assert.match(css,/\.fitness-routine-plan-card\[open\]>summary::after/);
  assert.match(css,/\.fitness-routine-plan-card:not\(\[open\]\)>\.fitness-routine-plan-card-body\{display:none!important\}/);
});
