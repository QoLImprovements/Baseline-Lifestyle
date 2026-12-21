import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const read=path => readFileSync(new URL(`../${path}`,import.meta.url),'utf8');
test('Recreation core is valid JavaScript',()=>{
  const file=new URL('../systems/baseline-recreation/js/baseline-recreation-core.js',import.meta.url);
  const checked=spawnSync(process.execPath,['--check',file.pathname],{ encoding:'utf8' });
  assert.equal(checked.status,0,checked.stderr || checked.stdout);
});

test('Account owns Favorites without legacy selectors, scripts or DOM observation',()=>{
  const shared=read('sitewide/js/baseline-shared.js');
  const start=shared.indexOf('#bl-favorites-select');
  const end=shared.indexOf('baseline:favs-changed',start);
  assert.ok(start>=0 && end>start,'Favorites control subscribes to changes');
  assert.doesNotMatch(shared.slice(start,end),/MutationObserver/);
  assert.doesNotMatch(shared,/bl-favs-food-select|bl-favs-skin-select/);
  assert.equal(existsSync(new URL('../sitewide/js/baseline-unified-favorites-v1.js',import.meta.url)),false);
});
