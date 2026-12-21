import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const read=path => readFileSync(new URL(`../${path}`,import.meta.url),'utf8');

const runtimes=[
  'sitewide/js/baseline-public-routine-viewonly-v4.js',
  'sitewide/js/baseline-routine-coherence-v12.js',
  'systems/baseline-fitness/js/baseline-fitness-app.js',
  'systems/baseline-fitness/js/fitness-generator-progression-v1.js',
  'systems/baseline-fitness/js/fitness-live-policy-v1.js',
  'systems/baseline-fitness/js/fitness-multiple-plans.js',
  'systems/baseline-fitness/js/fitness-routine-groups-v2.js',
  'systems/baseline-fitness/js/fitness-routine-log-v1.js',
  'systems/baseline-fitness/js/fitness-routine-structure-v4.js',
  'systems/baseline-fitness/js/fitness-routine-summary-v2.js',
  'systems/baseline-fitness/js/fitness-routine-workspace-v2.js',
  'systems/baseline-natural-skincare/js/skincare-routine-enhancements.js',
  'systems/baseline-natural-skincare/js/skincare-routine-sitewide-v5.js',
  'systems/baseline-natural-skincare/js/skincare-routine.js',
  'systems/baseline-recreation/js/baseline-recreation-core.js',
];

for(const path of runtimes){
  test('JavaScript parses in '+path,()=>{
    const file=fileURLToPath(new URL('../'+path,import.meta.url));
    const checked=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
    assert.ifError(checked.error);
    assert.equal(checked.status,0,checked.stderr || checked.stdout);
  });
}

test('Account owns Favorites without legacy selectors, scripts or DOM observation',()=>{
  const shared=read('sitewide/js/baseline-shared.js');
  const start=shared.indexOf('#bl-favorites-select');
  const end=shared.indexOf('baseline:favs-changed',start);
  assert.ok(start>=0 && end>start,'Favorites control subscribes to changes');
  assert.doesNotMatch(shared.slice(start,end),/MutationObserver/);
  assert.doesNotMatch(shared,/bl-favs-food-select|bl-favs-skin-select/);
  assert.equal(existsSync(new URL('../sitewide/js/baseline-unified-favorites-v1.js',import.meta.url)),false);
});
