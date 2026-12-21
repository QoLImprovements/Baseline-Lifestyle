import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const root = new URL('../systems/baseline-natural-skincare/', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const sandbox = {URL};
vm.runInNewContext(read('js/skincare-routine-model.js'), sandbox);
const model = sandbox.BASELINE_SKINCARE_ROUTINE_MODEL;
const base = 'https://example.org/baseline-natural-skincare/';

test('Personal Care resolves explicit views before legacy and bare routes', () => {
  for (const view of ['log','summary','plan','public']) {
    const path = 'my-routine/' + view.toUpperCase() + '/?routine-view=plan';
    assert.equal(model.requestedRoutineView(new URL(path,base)),view);
  }
  for (const [path,expected] of [
    ['my-routine','log'],['my-routine/?routine-view=summary','summary'],
    ['system#tab=routine','log'],['recipes',''],['system?routine-view=bad',''],
    ['my-routine/unknown',''],['ingredient-library',''],['system?routine-view=public','public']
  ]) assert.equal(model.requestedRoutineView(new URL(path,base)),expected,path);
});

test('Personal Care loads the model before both route consumers', () => {
  const page = read('baseline-natural-skincare.html');
  const modelIndex = page.indexOf('/js/skincare-routine-model.js?');
  assert.ok(modelIndex >= 0);
  for (const file of ['skincare-routine-enhancements.js','skincare-routine.js']) {
    assert.ok(page.indexOf('/js/'+file+'?') > modelIndex);
    assert.match(read('js/'+file),/MODEL\.requestedRoutineView\(global.location\)/);
  }
});
