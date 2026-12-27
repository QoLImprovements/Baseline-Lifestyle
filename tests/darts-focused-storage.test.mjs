import test from 'node:test';
import assert from 'node:assert/strict';
import { memoryStorage, gameProfileAuthority } from './support/focused-game-profile-fixtures.mjs';

import {
  DARTS_STORAGE_KEY,
  DARTS_LEGACY_STORAGE_KEY,
  loadDartsProfile,
  persistDartsProfile
} from '../systems/baseline-recreation/games/darts-focused/js/darts-focused-storage.js';

test('Darts fixture storage reads the stable legacy key without silently creating a primary copy',()=>{
  assert.equal(DARTS_STORAGE_KEY,'__bl_darts_focused_v1__');
  assert.equal(DARTS_LEGACY_STORAGE_KEY,'__bl_darts_focused_v2__');
  const legacy={version:3,app:'dartsfocused',selectedGame:'target-lock',level:4,xp:8,custom:{},stats:{}};
  const storage=memoryStorage({[DARTS_LEGACY_STORAGE_KEY]:JSON.stringify(legacy)});
  const profile=loadDartsProfile({storage});

  assert.equal(profile.selectedGame,'target-lock');
  assert.equal(storage.dump()[DARTS_STORAGE_KEY],undefined);
  assert.ok(storage.dump()[DARTS_LEGACY_STORAGE_KEY]);
});

test('Darts explicitly injected compatibility storage mirrors both existing keys',()=>{
  const storage=memoryStorage();
  const profile=loadDartsProfile({storage});
  profile.selectedGame='route-recovery';

  const saved=persistDartsProfile(profile,{storage});
  assert.equal(saved.ok,true);
  assert.equal(JSON.parse(storage.dump()[DARTS_STORAGE_KEY]).selectedGame,'route-recovery');
  assert.equal(JSON.parse(storage.dump()[DARTS_LEGACY_STORAGE_KEY]).selectedGame,'route-recovery');
});

test('Darts normal runtime delegates its profile to the shared account authority',t=>{
  const authority=gameProfileAuthority(t,{selectedGame:'target-lock'});
  const profile=loadDartsProfile();
  assert.equal(profile.selectedGame,'target-lock');
  assert.deepEqual(authority.loads,['dartsfocused']);
  profile.selectedGame='route-recovery';
  assert.equal(persistDartsProfile(profile).ok,false,'signed-out readiness is not a confirmed save');
  assert.deepEqual(authority.temporary.map(({app,profile})=>[app,profile.selectedGame]),[['dartsfocused','route-recovery']]);
  assert.deepEqual(authority.saves.map(({app,profile})=>[app,profile.selectedGame]),[['dartsfocused','route-recovery']]);
  authority.setCanSave(true);
  profile.selectedGame='sequence-recall';
  assert.equal(persistDartsProfile(profile).ok,true);
  assert.equal(authority.saves.at(-1).app,'dartsfocused');
  assert.equal(authority.saves.at(-1).profile.selectedGame,'sequence-recall');
});
