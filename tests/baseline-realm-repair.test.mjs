import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=relativePath=>readFile(path.join(root,relativePath),'utf8');
const realm='systems/baseline-recreation/games/baseline-realm';

test('focused Basecamp services remain purposeful and Basecamp-owned',async()=>{
  const [controller,basecamp]=await Promise.all([
    read(`${realm}/basecamp/js/basecamp-controller.js`),
    read(`${realm}/basecamp/css/basecamp.css`)
  ]);
  for(const service of ['storage','merchant','campfire-rest','party-preparation']) assert.ok(controller.includes(`'${service}'`),service);
  assert.match(controller,/data-basecamp-service/);
  assert.doesNotMatch(controller,/basecampService === 'workshop'/);
  assert.match(basecamp,/\.realm-drawer\[data-basecamp-service\]/);
});

test('Exploration begins with Rowan and provides a safe route back to camp',async()=>{
  const [data,engine,game]=await Promise.all([
    read(`${realm}/exploration/data/meridian-grove.js`),
    read(`${realm}/exploration/js/jrpg-engine.js`),
    read(`${realm}/exploration/js/exploration-jrpg.js`)
  ]);
  assert.match(data,/INITIAL_PARTY_IDS = Object\.freeze\(\['rowan'\]\)/);
  assert.match(engine,/INITIAL_PARTY_IDS\.map/);
  assert.match(game,/data-jrpg-action="return-basecamp">Return to Basecamp/);
  assert.match(game,/data-jrpg-action="abandon">Abandon Route/);
});

test('Realm audio stops outside the game and Ninja cooldown remains readable',async()=>{
  const [entry,audio,runtime,ninja,ninjaCss]=await Promise.all([
    read(`${realm}/shared/js/realm-entry.js`),
    read(`${realm}/shared/js/realm-audio-service.js`),
    read(`${realm}/ninja-training/js/ninja-training-runtime.js`),
    read(`${realm}/ninja-training/js/ninja-training-scene.js`),
    read(`${realm}/ninja-training/css/ninja-training.css`)
  ]);
  assert.match(entry,/if \(!active\) audioService\?\.pauseAll\?\.\(\)/);
  assert.match(audio,/pauseAll\(\)[\s\S]*?resumeAll\(\)/);
  assert.match(runtime,/--cooldown-progress/);
  assert.match(ninja,/classList\.add\('is-entering'\)/);
  assert.match(ninjaCss,/#ninjaShurikenBtn:disabled\{[\s\S]*?opacity:\.28!important/);
  assert.match(ninjaCss,/inset:0 0 0 var\(--cooldown-progress,0%\)!important/);
});
