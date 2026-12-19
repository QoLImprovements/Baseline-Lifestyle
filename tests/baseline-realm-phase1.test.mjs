import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultRealmSave } from '../systems/baseline-recreation/games/baseline-realm/shared/js/realm-model.js';
import { RealmInventoryService } from '../systems/baseline-recreation/games/baseline-realm/shared/js/realm-inventory-service.js';
import { RealmStateService } from '../systems/baseline-recreation/games/baseline-realm/shared/js/realm-state-service.js';
import { RealmWorkshopService } from '../systems/baseline-recreation/games/baseline-realm/workshop/js/workshop-service.js';
import { BasecampController } from '../systems/baseline-recreation/games/baseline-realm/basecamp/js/basecamp-controller.js';
import { legacyProfileFromRealmSave, migrateLegacyNinjaProfile } from '../systems/baseline-recreation/games/baseline-realm/shared/js/realm-save-adapter.js';
import { loadExpedition, commitExpedition, refreshSharedEquipment } from '../systems/baseline-recreation/games/baseline-realm/exploration/js/expedition-realm-state.js';
import * as grove from '../systems/baseline-recreation/games/baseline-realm/exploration/js/jrpg-engine.js';

function harness() {
  let save = createDefaultRealmSave();
  let commits = 0;
  const getSave = () => save;
  const setSave = (next) => { save = next; commits++; };
  const inventory = new RealmInventoryService({getSave,setSave});
  const workshop = new RealmWorkshopService({inventoryService:inventory});
  const realm = new RealmStateService({getSave,setSave,inventoryService:inventory,workshopService:workshop});
  return { inventory, workshop, realm, getSave, commits:()=>commits, setSave };
}

test('Meridian battle rewards and progress commit together; reload cannot grant victory twice', () => {
  const h = harness();
  const state = grove.createInitialState(123);
  grove.startBattle(state, ['galesprout']);
  state.battle.enemies[0].hp = 1;
  state.battle.activeActorIndex = 0;
  assert.equal(grove.executePartyCommand(state,0,'attack',{targetIndex:0},()=>0).ok,true);
  const rewards = grove.resolveVictory(state,()=>0);
  assert.ok(rewards.coins > 0);
  const commits = h.commits();
  assert.equal(commitExpedition(h.inventory,state,rewards,'victory').ok,true);
  assert.equal(h.commits(),commits+1);
  assert.equal(h.getSave().realm.wallet.coins,rewards.coins);
  assert.equal(h.getSave().realm.inventory.materials.healing_herb,rewards.materials.glowseed);
  assert.equal(h.getSave().realm.party.characters.rowan.xp,state.party[0].xp);
  // Exercise the actual legacy-wrapper round trip used by the server profile.
  h.setSave(migrateLegacyNinjaProfile(legacyProfileFromRealmSave(h.getSave())));
  const resumed = grove.normaliseState(loadExpedition(h.inventory, grove.createInitialState(456)));
  assert.equal(resumed.routeSeed,123);
  assert.equal(resumed.battle.victory,true);
  assert.deepEqual(resumed.battle.rewards,rewards);
  assert.equal(grove.resolveVictory(resumed),null);
  assert.equal(resumed.inventory.coins,state.inventory.coins);
  grove.finishBattle(resumed);
  commitExpedition(h.inventory,resumed,{coins:0,materials:{}},'continue');
  assert.equal(h.getSave().realm.wallet.coins,rewards.coins);
  assert.equal(h.getSave().realm.inventory.materials.healing_herb,rewards.materials.glowseed);
});

test('withdrawing from or losing an elite or boss battle never opens the route', () => {
  for (const [kind, enemy] of [['elite','mossbound-custodian'],['boss','hollow-hart']]) {
    const state = grove.createInitialState(123);
    grove.startBattle(state,[enemy],kind);
    grove.finishBattle(state);
    assert.equal(state.flags.eliteDefeated,false);
    assert.equal(state.flags.bossDefeated,false);
    assert.equal(state.zoneComplete,false);
    grove.startBattle(state,[enemy],kind);
    state.battle.enemies[0].hp=0;
    grove.resolveVictory(state,()=>0);
    grove.finishBattle(state);
    assert.equal(kind==='elite'?state.flags.eliteDefeated:state.flags.bossDefeated,true);
  }
});

test('legacy expedition imports without replaying historic rewards and new route does not replace shared stock', () => {
  const h = harness();
  const legacy = grove.createInitialState(41);
  legacy.inventory.coins = 345;
  legacy.inventory.materials.glowseed = 12;
  assert.equal(loadExpedition(h.inventory,legacy),legacy);
  h.inventory.add('materials','healing_herb',2);
  commitExpedition(h.inventory,legacy,{},'migration');
  assert.equal(h.getSave().realm.wallet.coins,0);
  assert.equal(h.getSave().realm.inventory.materials.healing_herb,2);
  assert.equal(loadExpedition(h.inventory,grove.createInitialState(42)).routeSeed,41);
  assert.equal(h.getSave().realm.meridianGrove.inventory.coins,345);
  commitExpedition(h.inventory,grove.createInitialState(43),{},'new-route');
  assert.equal(h.getSave().realm.inventory.materials.healing_herb,2);
});

test('gathered materials craft equipment that affects exploration and camp rest restores actual expedition HP and MP', () => {
  const h = harness();
  const state = grove.createInitialState(42);
  state.party[0].hp=37;
  state.party[0].mp=4;
  commitExpedition(h.inventory,state,{},'return');
  // The precise recipe is intentionally seeded independently of random drops.
  for (const [id,n] of Object.entries({iron_ore:2,hard_wood:1,leather_strip:1})) h.inventory.add('materials',id,n);
  assert.equal(h.workshop.craft('blacksmith_field_knife').ok,true);
  const id=Object.keys(h.getSave().realm.inventory.equipment)[0];
  assert.equal(h.realm.transferEquipment({characterId:'rowan',instanceId:id,slot:'weapon'}).ok,true);
  const camp=new BasecampController({stateService:h.realm});
  camp.notice=()=>{};
  camp.renderRest=()=>{};
  camp.restParty();
  const next=refreshSharedEquipment(grove.normaliseState(loadExpedition(h.inventory,null)),h.inventory);
  assert.equal(next.party[0].hp,next.party[0].maxHp);
  assert.equal(next.party[0].mp,next.party[0].maxMp);
  assert.equal(next.party[0].sharedEquipment.weapon.itemId,'field_knife');
  assert.equal(grove.derivedStats(next.party[0]).attack,next.party[0].attack+2);
  assert.equal(h.realm.transferEquipment({characterId:'rowan',slot:'weapon',direction:'unequip'}).ok,true);
  refreshSharedEquipment(next,h.inventory);
  assert.equal(grove.derivedStats(next.party[0]).attack,next.party[0].attack+5);
});

test('inventory repeated consumptions fail atomically and cannot create items from insufficient stock', () => {
  const h = harness();
  h.inventory.add('materials','iron_ore',3);
  const result=h.inventory.transact({
    consume:[{bucket:'materials',id:'iron_ore',amount:2},{bucket:'materials',id:'iron_ore',amount:2}],
    produce:[{bucket:'materials',id:'moonsteel_shard',amount:1}]
  });
  assert.equal(result.ok,false);
  assert.equal(h.inventory.quantity('materials','iron_ore'),3);
  assert.equal(h.inventory.quantity('materials','moonsteel_shard'),0);
  assert.equal(result.save.realm.inventory.materials.iron_ore,3);
});

test('invalid battle targets cannot spend MP or supplies', () => {
  const state=grove.createInitialState(42);
  grove.startBattle(state,['galesprout']);
  state.battle.activeActorIndex=0;
  const mp=state.party[0].mp;
  const supplies=state.inventory.items['field-tonic'];
  assert.equal(grove.executePartyCommand(state,0,'ability',{abilityId:'sundering-arc',targetIndex:99}).ok,false);
  assert.equal(state.party[0].mp,mp);
  assert.equal(grove.executePartyCommand(state,0,'item',{itemId:'field-tonic',targetIndex:99}).ok,false);
  assert.equal(state.inventory.items['field-tonic'],supplies);
});

test('all points of interest on 300 generated stage maps can be reached from the entrance', async () => {
  const { TILE_LEGEND } = await import('../systems/baseline-recreation/games/baseline-realm/exploration/data/meridian-grove.js');
  for(let seed=0;seed<100;seed++) for(let stage=0;stage<3;stage++) {
    const map=grove.generateStageMap(stage,seed), seen=new Set(), queue=[[map.start.x,map.start.y]];
    while(queue.length) {
      const [x,y]=queue.pop(), key=x+','+y;
      if(seen.has(key) || !TILE_LEGEND[map.tiles[y]?.[x]]?.passable) continue;
      seen.add(key);
      queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
    }
    for(let y=0;y<map.height;y++) for(let x=0;x<map.width;x++) {
      if(TILE_LEGEND[map.tiles[y][x]]?.poi) assert.ok(seen.has(x+','+y),`unreachable stage ${stage}, seed ${seed}, tile ${x},${y}`);
    }
  }
});

test('D-pad left and right work even while the analogue axes are centred', async () => {
  const { explorationDirection } = await import('../systems/baseline-recreation/games/baseline-realm/exploration/js/expedition-realm-state.js');
  const pad = (button,axes=[0,0]) => ({buttons:Array.from({length:16},(_,i)=>({pressed:i===button})),axes});
  assert.deepEqual(explorationDirection(pad(14)),[-1,0]);
  assert.deepEqual(explorationDirection(pad(15)),[1,0]);
  assert.deepEqual(explorationDirection(pad(12)),[0,-1]);
  assert.deepEqual(explorationDirection(pad(13)),[0,1]);
  assert.deepEqual(explorationDirection(pad(-1,[0.8,0])),[1,0]);
  assert.equal(explorationDirection(pad(-1,[0.1,0.1])),null);
});

test('starting or abandoning a route retains character growth, supplies and equipment', () => {
  const previous=grove.createInitialState(100);
  grove.applyExperience(previous.party[0],150);
  previous.inventory.items['field-tonic']=1;
  previous.inventory.equipment['sunsteel-edge']=1;
  previous.inventory.coins=123;
  previous.totalBattles=7;
  previous.totalSteps=91;
  previous.stageIndex=2;
  previous.zoneComplete=true;
  const next=grove.restartRoute(previous,101);
  assert.deepEqual(next.inventory,previous.inventory);
  assert.equal(next.party[0].level,previous.party[0].level);
  assert.equal(next.party[0].xp,previous.party[0].xp);
  assert.equal(next.totalBattles,7);
  assert.equal(next.totalSteps,91);
  assert.equal(next.stageIndex,0);
  assert.equal(next.zoneComplete,false);
  assert.equal(next.battle,null);
  assert.equal(next.routeSeed,101);
});
