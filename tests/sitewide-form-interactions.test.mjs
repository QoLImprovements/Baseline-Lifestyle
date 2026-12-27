import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const shared=fs.readFileSync(new URL('../sitewide/js/baseline-shared.js',import.meta.url),'utf8');
const skincareEntryCss=fs.readFileSync(new URL('../systems/baseline-natural-skincare/css/skincare-routine-workspace-v2.css',import.meta.url),'utf8');
const skincareRoutine=fs.readFileSync(new URL('../systems/baseline-natural-skincare/js/skincare-routine.js',import.meta.url),'utf8');

test('sitewide account forms own Enter submission without a repair or auth-failsafe layer',() => {
  assert.equal(fs.existsSync(new URL('../sitewide/js/baseline-form-interactions.js',import.meta.url)),false);
  assert.equal(fs.existsSync(new URL('../sitewide/js/baseline-auth-failsafe.js',import.meta.url)),false);
  assert.match(shared,/loginForm\.addEventListener\('submit'/);
  assert.match(shared,/signupForm\.addEventListener\('submit'/);
  assert.match(shared,/recoverForm\.addEventListener\('submit'/);
  assert.match(shared,/resetForm\.addEventListener\('submit'/);
});

test('Personal Care typing updates fields in place and rerenders only on change',() => {
  assert.match(skincareRoutine,/root\.addEventListener\('input',[\s\S]*event\.target\.matches\('\[data-field\]'\)\) updateItemField\(event\.target\)/);
  assert.match(skincareRoutine,/root\.addEventListener\('change',[\s\S]*updateItemField\(event\.target\);renderPlan\(\)/);
  assert.doesNotMatch(skincareRoutine,/stopImmediatePropagation\(\)/);
});

test('Personal Care directly loads the routine styles and no retired form repair stylesheet',() => {
  assert.match(skincareEntryCss,/skincare-routine-sitewide-v4\.css/);
  assert.match(skincareEntryCss,/baseline-routine-coherence-v12\.css/);
  assert.equal(fs.existsSync(new URL('../sitewide/css/baseline-form-interactions.css',import.meta.url)),false);
});
