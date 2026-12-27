import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=process.env.BASELINE_REPO_ROOT?path.resolve(process.env.BASELINE_REPO_ROOT):path.resolve(here,'..');
const read=relative=>fs.readFileSync(path.join(root,relative),'utf8');

const guard=read('systems/baseline-recreation/js/baseline-recreation-guard.js');
const storageUi=read('systems/baseline-recreation/js/games-server-storage-ui.js');
const loader=read('systems/baseline-recreation/js/baseline-recreation-loader.js');
const core=read('systems/baseline-recreation/js/baseline-recreation-core.js');
const html=read('systems/baseline-recreation/baseline-recreation.html');
const gamesApi=read('systems/baseline-recreation/api/games_data.php');
const savedData=read('sitewide/api/saved_data.php');
const tactical=read('systems/baseline-recreation/games/baseline-realm/tactical-operations/js/tactical-operations-scene.js');
const exploration=read('systems/baseline-recreation/games/baseline-realm/exploration/js/exploration-jrpg.js');
const explorationIntegrity=read('systems/baseline-recreation/games/baseline-realm/exploration/js/exploration-jrpg-state-integrity.js');
const ninja=read('systems/baseline-recreation/games/baseline-realm/ninja-training/js/ninja-training-runtime.js');
const dartsStorage=read('systems/baseline-recreation/games/darts-focused/js/darts-focused-storage.js');
const badmintonProfile=read('systems/baseline-recreation/games/badminton-focused/js/badminton-focused-profile.js');
const registry=read('systems/baseline-recreation/js/games-registry.js');
const puzzlesRegistry=read('systems/baseline-recreation/puzzles/shared/js/puzzles-registry.js');
const jigsaw=read('systems/baseline-recreation/puzzles/the-weight-of-coherence/js/weight-of-coherence.js');

function runGuard({status=401,payload={ok:false,error:'signed_out'}}={}){
  class FakeXHR{
    open(method,url){this.method=method;this.url=url;}
    setRequestHeader(){}
    send(){this.status=status;this.responseText=JSON.stringify(payload);}
  }
  const listeners={document:{},window:{}};
  const attributes=new Map();
  const timers=new Map();
  let timerId=0;
  const document={
    visibilityState:'visible',
    documentElement:{
      setAttribute(name,value){attributes.set(name,String(value));},
      removeAttribute(name){attributes.delete(name);}
    },
    addEventListener(type,listener){(listeners.document[type]??=[]).push(listener);},
    dispatchEvent(){}
  };
  const context={
    XMLHttpRequest:FakeXHR,
    document,
    CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail;}},
    fetch:async()=>({ok:false,status:503,json:async()=>({ok:false,error:'unavailable'})}),
    setTimeout(callback,delay){const id=++timerId;timers.set(id,{callback,delay});return id;},
    clearTimeout(id){timers.delete(id);},
    addEventListener(type,listener){(listeners.window[type]??=[]).push(listener);},
    console
  };
  context.window=context;
  vm.runInNewContext(guard,context,{filename:'baseline-recreation-guard.js'});
  return{context,listeners,attributes,timers};
}

test('storage authority is loaded before the normal Recreation runtimes',()=>{
  const guardIndex=html.indexOf('/systems/baseline-recreation/js/baseline-recreation-guard.js');
  const coreIndex=html.indexOf('/systems/baseline-recreation/js/baseline-recreation-core.js');
  const modulesIndex=html.indexOf('/systems/baseline-recreation/js/baseline-recreation.js');
  assert.ok(guardIndex>-1&&coreIndex>guardIndex&&modulesIndex>coreIndex);
});

test('Recreation production runtime has no browser persistence authority',()=>{
  for(const [name,source] of [
    ['guard',guard],['core',core],['tactical',tactical],['exploration',exploration],
    ['exploration integrity',explorationIntegrity],['ninja',ninja],
    ['darts storage',dartsStorage],['badminton profile',badmintonProfile]
  ]){
    assert.doesNotMatch(source,/\b(?:localStorage|sessionStorage|indexedDB)\b/,name+' must not use browser persistence');
  }
  assert.doesNotMatch(guard,/Storage\.prototype|nativeGet|nativeSet|nativeRemove/);
});

test('signed-out play is temporary page memory and never a browser save',async()=>{
  const {context,timers}=runGuard();
  let posts=0;
  context.fetch=async()=>{posts++;throw new Error('signed-out play must not write');};
  assert.equal(context.BaselineGameStorage.canPlay(),true);
  assert.equal(context.BaselineGameStorage.canSave(),false);
  assert.equal(context.BaselineGameStorage.getStatus(),'signed-out');
  assert.equal(context.BaselineGameStorage.getProfile('pairs'),null);
  assert.equal(context.BaselineGameStorage.setTemporaryProfile('pairs',{level:2}),true);
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,2);
  assert.equal(await context.BaselineGameStorage.saveProfile('pairs',{level:3}),false);
  assert.equal(await context.BaselineGameStorage.saveProfile('pairs',{level:4},{immediate:true}),false);
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,4);
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),0);
  assert.equal(posts,0);
  assert.equal(timers.size,0);
  assert.equal(runGuard().context.BaselineGameStorage.getProfile('pairs'),null,
    'a new page must not inherit the temporary guest profile');
});

test('authenticated bootstrap exposes only server profiles as the live starting state',()=>{
  const {context}=runGuard({
    status:200,
    payload:{ok:true,accountId:7,profiles:{pairs:{level:4}},revisions:{pairs:9}}
  });
  assert.equal(context.BaselineGameStorage.isAuthenticated(),true);
  assert.equal(context.BaselineGameStorage.canSave(),true);
  assert.equal(context.BaselineGameStorage.getStatus(),'ready');
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,4);
  const copy=context.BaselineGameStorage.getProfile('pairs');
  copy.level=99;
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,4,'callers receive a copy, not the server-authority object');
});

test('server profile writes are revision protected and conflicts stop later saving',()=>{
  assert.match(guard,/expectedRevision:revisionFor\(key\)/);
  assert.match(guard,/response\.status===409&&data\.error==='revision_conflict'/);
  assert.match(guard,/state\.status='conflict'/);
  assert.match(guard,/state\.canSave=false/);
  assert.match(gamesApi,/bl_resource_required_revision_from_input\(\$payload\)/);
  assert.doesNotMatch(guard,/migrate_missing|importGuestProfile|getImportCandidates|legacyOwner/);
});

test('focused games use the explicit Games server authority while test storage remains injectable',()=>{
  assert.match(dartsStorage,/BaselineGameStorage/);
  assert.match(dartsStorage,/storage=null/);
  assert.match(dartsStorage,/saveProfile\?\.\('dartsfocused'/);
  assert.match(badmintonProfile,/BaselineGameStorage/);
  assert.match(badmintonProfile,/storage=null/);
  assert.match(badmintonProfile,/saveProfile\?\.\('badmintonfocused'/);
});

test('Baseline Realm signed-out state is memory-only and signed-in state uses account services',()=>{
  assert.match(tactical,/let temporarySave=null/);
  assert.match(tactical,/temporarySave=clone\(data\)/);
  assert.match(tactical,/inventoryService\?\.transact/);
  assert.match(exploration,/BaselineGameStorage\?\.getProfile\?\.\('meridiangrove'\)/);
  assert.match(exploration,/BaselineGameStorage\?\.saveProfile\?\.\('meridiangrove',this\.state\)/);
  assert.match(ninja,/BaselineGameStorage\?\.getProfile\?\.\('dartsfocused'\)/);
  assert.match(ninja,/BaselineGameStorage\?\.getProfile\?\.\('badmintonfocused'\)/);
});

test('storage presentation accurately describes server saving and temporary unsigned play',()=>{
  assert.match(storageUi,/Game and puzzle progress is stored on the server/);
  assert.match(storageUi,/Temporary play is active/);
  assert.match(storageUi,/Progress from this temporary session is not saved/);
  assert.doesNotMatch(storageUi,/browser save|Import/);
});

test('storage layer does not become a second controller for game interactions',()=>{
  const {listeners}=runGuard();
  assert.equal(listeners.document.click,undefined);
  assert.equal(listeners.document.submit,undefined);
  assert.equal(listeners.document.keydown,undefined);
  assert.doesNotMatch(guard,/stopImmediatePropagation|installStorageGate|fallbackBound/);
});

test('Baseline Realm play loop runs independently of saving availability',()=>{
  assert.match(core,/restoreSavedCoreRounds\(\);[\s\S]*?applyOfflineNinjaProgress\(\)/);
  assert.match(core,/safeRenderAll\(\);\s*startNinjaLoop\(\)/);
  assert.doesNotMatch(core,/if\s*\(\s*(?:progressAllowed|canSave\(\))\s*\)\s*(?:applyOfflineNinjaProgress|startNinjaLoop)/);
});

test('all persistent games and jigsaws have distinct physical file mappings and registered storage authority',()=>{
  const apiStart=gamesApi.indexOf('function bl_game_data_file_apps()');
  const mapStart=savedData.indexOf('function bl_saved_game_files()');
  assert.ok(apiStart>=0&&mapStart>=0,'both game authority lists must be present');
  const declared=gamesApi.slice(apiStart,gamesApi.indexOf('}',apiStart));
  const mapped=savedData.slice(mapStart,savedData.indexOf('];',mapStart));
  const apps=[...declared.matchAll(/'([^']+)'/g)].map(match=>match[1]);
  const fileByApp=new Map([...mapped.matchAll(/'([^']+)'\s*=>\s*'([^']+)'/g)].map(match=>[match[1],match[2]]));
  const expected={
    pairs:'pairs.json',
    detectword:'detect-word.json',
    make24:'make-24.json',
    trackcoin:'track-coin.json',
    ruleshift:'rule-shift.json',
    pathrecall:'path-recall.json',
    combatsequence:'combat-sequence.json',
    crossnumber:'crossnumber.json',
    ninja:'baseline-realm.json',
    blockgrid:'block-grid.json',
    coloursort:'colour-sort.json',
    dartsfocused:'darts-focused.json',
    badmintonfocused:'badminton-focused.json',
    hubsettings:'recreation-settings.json',
    weightcoherence:'weight-of-coherence.json',
    unheardsignal:'the-unheard-signal.json',
    tearswithoutwitness:'tears-without-witness.json',
    movedalong:'moved-along.json',
    moonbearswitness:'the-moon-bears-witness.json',
    pantherjigsaw:'black-panther.json',
    bearjigsaw:'bear.json',
    foxjigsaw:'fox.json',
    elephantsjigsaw:'elephants.json',
    zebrajigsaw:'zebras.json',
    meridiangrove:'meridian-grove.json'
  };
  for(const [app,filename] of Object.entries(expected)){
    assert.ok(apps.includes(app),app+' must be accepted by the persistent Games API');
    assert.equal(fileByApp.get(app),filename,app+' must retain its existing saved-data file');
  }
  for(const app of apps)assert.ok(fileByApp.has(app),app+' breaks file-backed Games bootstrap without a mapping');
  assert.equal(new Set(apps.map(app=>fileByApp.get(app))).size,apps.length,
    'persistent apps must never share a physical save file');
  assert.match(gamesApi,/non_persistent_app/);
  assert.match(registry,/profileApp:'dartsfocused'/);
  assert.match(registry,/profileApp:'badmintonfocused'/);
  assert.match(registry,/persistentApps:storageApps/);
  assert.match(guard,/BASELINE_GAMES_REGISTRY\?\.persistentApps\?\.\(\)/);
  assert.match(guard,/\['pairs'[\s\S]*?'crossnumber'[\s\S]*?'hubsettings'\]/);
  for(const app of ['weightcoherence','unheardsignal','pantherjigsaw','bearjigsaw']){
    assert.ok(puzzlesRegistry.includes("app:'"+app+"'"));
  }
});

test('Recreation settings use the same server storage authority as game progress',()=>{
  assert.match(registry,/['"]hubsettings['"]/);
  assert.doesNotMatch(read('systems/baseline-recreation/js/games-music.js'),/\b(?:localStorage|sessionStorage|indexedDB)\b/);
  assert.match(read('systems/baseline-recreation/js/games-music.js'),/getProfile\?\.\('hubsettings'\)/);
  assert.match(read('systems/baseline-recreation/js/games-music.js'),/saveProfile\?\.\('hubsettings'/);
});

test('Cross Number uses the shared server storage authority and has a saved-data resource',()=>{
  assert.match(registry,/['"]crossnumber['"]/);
  assert.match(storageUi,/#crossnumberPanel > \.puzzle-library-toolbar/);
});

test('jigsaws use the shared server storage authority and expose save state in the puzzle player',()=>{
  assert.match(jigsaw,/BaselineGameStorage/);
  assert.match(jigsaw,/setTemporaryProfile\?\.\(APP,payload\)/);
  assert.match(jigsaw,/saveProfile\?\.\(APP,payload/);
  assert.match(storageUi,/#jigsawPlayerCard > \.puzzle-library-toolbar/);
  assert.match(storageUi,/Game and puzzle progress is stored on the server and linked to your Baseline Lifestyle login/);
});

test('immediate saves replace queued drafts without cancelling another app or posting stale data',async()=>{
  const {context,timers,listeners}=runGuard({status:200,payload:{ok:true,accountId:7,
    profiles:{pairs:{level:4},detectword:{level:2}},revisions:{pairs:9,detectword:3}}});
  const writes=[];
  context.fetch=async(_url,options)=>{
    const payload=JSON.parse(options.body);
    writes.push(payload);
    return {ok:true,status:200,json:async()=>({ok:true,revision:payload.expectedRevision+1,profile:payload.profile})};
  };
  const storage=context.BaselineGameStorage;
  assert.equal(await storage.saveProfile('pairs',{level:5}),true);
  assert.equal(await storage.saveProfile('pairs',{level:6}),true);
  assert.equal(await storage.saveProfile('detectword',{level:3}),true);
  assert.equal(writes.length,0,'debounced writes must wait');
  assert.equal(timers.size,2,'one queued write per app');
  assert.equal(await storage.saveProfile('pairs',{level:7},{immediate:true}),true);
  assert.equal(timers.size,1,'immediate save cancels only the same app queue');
  assert.deepEqual(writes.map(({app,expectedRevision,profile})=>[app,expectedRevision,profile.level]),
    [['pairs',9,7]]);
  for (const [id,{callback}] of [...timers]) { timers.delete(id); callback(); }
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(writes.map(({app,expectedRevision,profile})=>[app,expectedRevision,profile.level]),
    [['pairs',9,7],['detectword',3,3]]);
  listeners.window.pagehide[0]();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(writes.length,2,'page exit must not flush a superseded draft');
  assert.equal(storage.getProfile('pairs').level,7);
  assert.equal(storage.getUnsavedCount(),0);
});

test('failed authenticated writes retain the latest local progress and retry with the original revision',async()=>{
  const {context}=runGuard({status:200,payload:{ok:true,accountId:7,profiles:{pairs:{level:4}},revisions:{pairs:9}}});
  const writes=[];
  context.fetch=async(_url,options)=>{
    writes.push(JSON.parse(options.body));
    return writes.length===1
      ?{ok:false,status:503,json:async()=>({ok:false,error:'games_data_failed'})}
      :{ok:true,status:200,json:async()=>({ok:true,revision:10,profile:{level:6}})};
  };
  assert.equal(await context.BaselineGameStorage.saveProfile('pairs',{level:5},{immediate:true}),false);
  assert.equal(context.BaselineGameStorage.canSave(),false);
  assert.equal(context.BaselineGameStorage.getStatus(),'unavailable');
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),1);
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,5);
  // Even while saving is stopped, subsequent play must update the recoverable draft.
  assert.equal(await context.BaselineGameStorage.saveProfile('pairs',{level:6},{immediate:true}),false);
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,6);
  assert.equal(await context.BaselineGameStorage.retryFailedSaves(),true);
  assert.equal(context.BaselineGameStorage.getStatus(),'ready');
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),0);
  assert.equal(context.BaselineGameStorage.canSave(),true);
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,6);
  assert.equal(writes.length,2);
  assert.equal(writes[0].expectedRevision,9);
  assert.equal(writes[1].expectedRevision,9);
  assert.equal(writes[1].profile.level,6);
});

test('conflicted writes stay unsaved and cannot overwrite another session on retry',async()=>{
  const {context}=runGuard({status:200,payload:{ok:true,accountId:7,profiles:{pairs:{level:4}},revisions:{pairs:9}}});
  let posted=0;
  context.fetch=async()=>{posted++;return{ok:false,status:409,json:async()=>({ok:false,error:'revision_conflict'})};};
  assert.equal(await context.BaselineGameStorage.saveProfile('pairs',{level:7},{immediate:true}),false);
  assert.equal(context.BaselineGameStorage.getStatus(),'conflict');
  assert.equal(context.BaselineGameStorage.canSave(),false);
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),1);
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,7);
  assert.equal(await context.BaselineGameStorage.retryFailedSaves(),false);
  assert.equal(posted,1,'retry must not silently overwrite a newer server revision');
});

test('older save acknowledgements never rewind newer in-memory game progress',async()=>{
  const {context}=runGuard({status:200,payload:{ok:true,accountId:7,profiles:{pairs:{level:4}},revisions:{pairs:9}}});
  let replyFirst;
  const writes=[];
  context.fetch=async(_url,options)=>{
    const payload=JSON.parse(options.body);
    writes.push(payload);
    if(writes.length===1)return new Promise(resolve=>{replyFirst=resolve;});
    return{ok:true,status:200,json:async()=>({ok:true,revision:11,profile:payload.profile})};
  };
  const first=context.BaselineGameStorage.saveProfile('pairs',{level:5},{immediate:true});
  const second=context.BaselineGameStorage.saveProfile('pairs',{level:6},{immediate:true});
  await Promise.resolve();await Promise.resolve();
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,6);
  assert.equal(typeof replyFirst,'function');
  assert.deepEqual(writes.map(({expectedRevision,profile})=>[expectedRevision,profile.level]),[[9,5]],
    'a later save must not post until the first revision is acknowledged');
  replyFirst({ok:true,status:200,json:async()=>({ok:true,revision:10,profile:{level:5}})});
  await first;
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,6);
  await second;
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,6);
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),0);
  assert.deepEqual(writes.map(({expectedRevision,profile})=>[expectedRevision,profile.level]),[[9,5],[10,6]]);
});

test('save status describes unconfirmed writes and exposes an in-page retry, not false success',()=>{
  assert.match(storageUi,/Saving game progress/);
  assert.match(storageUi,/Saving paused: another version exists/);
  assert.match(storageUi,/data-games-retry-save/);
  assert.match(storageUi,/recoverConnection/);
  assert.match(storageUi,/Click to save the current game now/);
  assert.match(guard,/getUnsavedCount:unsavedCount/);
});


test('unchanged authenticated account events do not cancel queued game saves',async()=>{
  const {context,listeners}=runGuard({status:200,payload:{ok:true,accountId:7,profiles:{pairs:{level:4}},revisions:{pairs:9}}});
  assert.equal(await context.BaselineGameStorage.saveProfile('pairs',{level:5}),true);
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),1);
  listeners.document['baseline:auth'][0]({detail:{authed:true}});
  assert.equal(context.BaselineGameStorage.canSave(),true);
  assert.equal(context.BaselineGameStorage.getStatus(),'ready');
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,5);
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),1);
});


test('failed account writes schedule automatic recovery and online resumption without weakening conflicts',()=>{
  assert.match(guard,/function scheduleRecovery\(\)/);
  assert.match(guard,/global\.addEventListener\('online'/);
  assert.match(guard,/global\.addEventListener\('pageshow'/);
  assert.match(guard,/retryDelayMs=Math\.min\(30000/);
  assert.match(storageUi,/const saved=Boolean\(state\.canSave && state\.unsavedCount===0\)/);
  assert.match(storageUi,/BaselineGameStorage\?\.flush\?\.\(\)/);
});


test('authenticated save retries automatically when connectivity resumes, preserving the latest draft',async()=>{
  const {context,listeners}=runGuard({status:200,payload:{ok:true,accountId:7,profiles:{pairs:{level:4}},revisions:{pairs:9}}});
  const requests=[];
  context.fetch=async(_url,options)=>{
    const payload=JSON.parse(options.body);
    requests.push(payload);
    if(requests.length===1){
      return{ok:false,status:503,json:async()=>({ok:false,error:'temporarily_unavailable'})};
    }
    return{ok:true,status:200,json:async()=>({ok:true,revision:10,profile:payload.profile})};
  };
  assert.equal(await context.BaselineGameStorage.saveProfile('pairs',{level:5},{immediate:true}),false);
  assert.equal(context.BaselineGameStorage.getStatus(),'unavailable');
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),1);
  // A new gameplay change while the server is down must become the version retried.
  assert.equal(await context.BaselineGameStorage.saveProfile('pairs',{level:6},{immediate:true}),false);
  listeners.window.online[0]();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(context.BaselineGameStorage.getStatus(),'ready');
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),0);
  assert.equal(context.BaselineGameStorage.canSave(),true);
  assert.equal(context.BaselineGameStorage.getProfile('pairs').level,6);
  assert.equal(requests.length,2);
  assert.equal(requests[1].expectedRevision,9);
  assert.equal(requests[1].profile.level,6);
});


test('expired login pauses retries and protects unacknowledged game progress',async()=>{
  const {context}=runGuard({status:200,payload:{ok:true,accountId:7,profiles:{pairs:{level:4}},revisions:{pairs:9}}});
  let calls=0;
  context.fetch=async()=>{calls++;return{ok:false,status:401,json:async()=>({ok:false,error:'signed_out'})};};
  assert.equal(await context.BaselineGameStorage.saveProfile('pairs',{level:5},{immediate:true}),false);
  assert.equal(calls,1);
  assert.equal(context.BaselineGameStorage.getStatus(),'signed-out');
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),1);
  assert.equal(context.BaselineGameStorage.isAuthenticated(),false);
});


test('save icon requests an acknowledged server write rather than acting only as a status indicator',async()=>{
  const {context}=runGuard({status:200,payload:{ok:true,accountId:7,profiles:{pairs:{level:4}},revisions:{pairs:9}}});
  const writes=[];
  context.fetch=async(_url,options)=>{const payload=JSON.parse(options.body);writes.push(payload);return{ok:true,status:200,json:async()=>({ok:true,revision:10,profile:payload.profile})};};
  assert.equal(await context.BaselineGameStorage.saveNow('pairs'),true);
  assert.equal(writes.length,1);
  assert.equal(writes[0].app,'pairs');
  assert.equal(writes[0].profile.level,4);
  assert.equal(writes[0].expectedRevision,9);
  assert.equal(context.BaselineGameStorage.getUnsavedCount(),0);
  assert.match(storageUi,/BaselineGameStorage\?\.saveNow\?\.\(app\)/);
  assert.match(guard,/recoverConnection/);
});

test('manual Save identifies the actual clean-route game and its clicked panel',()=>{
  const start=storageUi.indexOf('function saveAppForButton(');
  const declaration=storageUi.slice(start,storageUi.indexOf('\nfunction saveIconSvg',start));
  assert.ok(declaration,'save target resolver exists');
  const context={
    URLSearchParams,
    location:{pathname:'/baseline-recreation/games/detect-the-word',hash:''},
    BASELINE_GAMES_REGISTRY:{
      resolve(slug){
        return {'detect-the-word':{profileApp:'detectword'},'pairs':{profileApp:'pairs'},'combat-sequence':{profileApp:'combatsequence'}}[slug]||null;
      }
    }
  };
  context.globalThis=context;
  vm.runInNewContext(declaration,context);
  const button={closest(selector){return selector==='.game-panel'?null:null;}};
  assert.equal(context.saveAppForButton(button),'detectword','clean-path Save cannot depend on a hash');
  context.location.pathname='/baseline-recreation/games/combat-sequence';
  assert.equal(context.saveAppForButton(button),'combatsequence');
  context.location.pathname='/baseline-recreation/games';
  const panelButton={closest(selector){return selector==='.game-panel'?{id:'pairsPanel'}:null;}};
  assert.equal(context.saveAppForButton(panelButton),'pairs','button must save its own game panel');
  const crossButton={closest(selector){return selector==='#crossnumberPanel'?{}:null;}};
  assert.equal(context.saveAppForButton(crossButton),'crossnumber');
  context.BaselinePuzzlesLibrary={getJigsaw:()=> 'black-panther'};
  context.BaselinePuzzlesRegistry={findJigsaw:()=>({app:'pantherjigsaw'})};
  const jigsawButton={closest(selector){return selector==='#jigsawPlayerCard'?{}:null;}};
  assert.equal(context.saveAppForButton(jigsawButton),'pantherjigsaw');
});

