import {versionedAssetUrl} from '../tools/shared-asset-versions.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const core=read('systems/baseline-recreation/js/baseline-recreation-core.js');
const puzzles=read('systems/baseline-recreation/puzzles/shared/js/puzzles-library.js');
const registry=read('systems/baseline-recreation/puzzles/shared/js/puzzles-registry.js');
const html=read('systems/baseline-recreation/baseline-recreation.html');
const css=read('systems/baseline-recreation/css/recreation-hub-coherence.css');

test('Puzzle metadata and progress events use the shared rank source',()=>{
  assert.doesNotMatch(registry, /meta:'9 jigsaws|meta:'Many generated layouts'/);
  assert.match(puzzles,/baseline:crossnumber-progress/);
  assert.match(puzzles,/baseline:jigsaw-progress/);
});

test('A single late-loaded stylesheet owns card geometry, palette, type and progress layout',()=>{
  assert.ok(html.includes(versionedAssetUrl('/systems/baseline-recreation/css/recreation-hub-coherence.css')));
  assert.match(css,/#gamesList,#puzzlesList,#jigsawsList,#conceptsList/);
  assert.match(css,/font-family:var\(--font\)!important/);
  assert.match(css,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)!important/);
  assert.match(css,/max-width:760px/);
  assert.match(css,/max-width:540px/);
});

test('fullscreen frames persist independently of idle and active play, and the keypad has independent text controls',()=>{
  assert.match(core,/classList\.add\('recreation-framed-fullscreen'\)/);
  assert.match(css,/recreation-framed-fullscreen[^\n]+::after\{/);
  assert.match(css,/grid-template-columns:repeat\(var\(--fullscreen-tab-count,5\),minmax\(0,1fr\)\)/);
  for(const slug of ['block-grid','colour-sort']){
    const src=readFileSync(new URL('../systems/baseline-recreation/games/'+slug+'/js/'+slug+'.js',import.meta.url),'utf8');
    assert.match(src,/recreation-extension-idle/);
    assert.match(src,/root\.classList\.toggle\('recreation-idle-root', !active\)/);
    assert.match(src,/BaselineFullscreenTabs\?\.sync\?\.\(APP\)/);
  }
});


test('extension idle geometry never overrides a hidden Game card after Round navigation',()=>{
  const selector = css.match(/([^{}]+\.recreation-idle-root[^{}]*?)\{\s*display:flex!important;flex-direction:column!important;/);
  assert.ok(selector, 'the existing idle layout rule remains the owner');
  assert.match(selector[1], /#blockGridGameCard/);
  assert.match(selector[1], /#colourSortGameCard/);
  assert.match(selector[1], /\.recreation-idle-root:not\(\[hidden\]\)/);
});
