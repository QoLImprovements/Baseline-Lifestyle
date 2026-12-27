import { versionedAssetUrl } from '../tools/shared-asset-versions.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const require=createRequire(import.meta.url);
const codes=require('../systems/baseline-fitness/js/fitness-routine-codes-v1.js');
const root=new URL('..',import.meta.url);

const plans=[{ planId:7,planJson:{ name:'Pre-Mid Badminton Calisthenics' } }];
const activities=[
  { id:'run',name:'Run',section:'cardio' },
  { id:'badminton',name:'Badminton',section:'sports' }
];
const entities=codes.buildEntities(plans,activities);
const groups=[{ id:'badminton-session',title:'Badminton Session' }];
const assignments={
  'plan:7':'badminton-session',
  'activity:run':'badminton-session',
  'activity:badminton':'badminton-session'
};
const captions={
  'plan:7':'Pre-Mid Badminton Calisthenics · Session 2\nReverse Lunges - 91/91/91',
  'activity:run':'Run - 30m',
  'activity:badminton':'Badminton - 2hrs'
};

test('category codes identify Calisthenics, Cardio and Sports entries',()=>{
  assert.equal(codes.entityCode('plan:7',entities),'CL1');
  assert.equal(codes.entityCode('activity:run',entities),'C1');
  assert.equal(codes.entityCode('activity:badminton',entities),'S1');
  assert.equal(codes.groupCode('badminton-session',groups),'G1');
  assert.equal(codes.compactDuration(120),'2hrs');
});

test('completed activities remain separate until every Routine Group member is complete',()=>{
  const markers=codes.completionMarkers({
    entities,groups,assignments,captions,
    completedKeys:['activity:run','activity:badminton']
  });
  assert.deepEqual(markers.map((marker) => marker.code),['C1','S1']);
  assert.deepEqual(markers.map((marker) => marker.target),['entity:activity:run','entity:activity:badminton']);
  assert.match(markers[1].caption,/Badminton - 2hrs/);
});

test('the group code appears only after Calisthenics is confirmed too',()=>{
  const markers=codes.completionMarkers({
    entities,groups,assignments,captions,
    completedKeys:['plan:7','activity:run','activity:badminton']
  });
  assert.equal(markers.length,1);
  assert.equal(markers[0].code,'G1');
  assert.equal(markers[0].target,'group:badminton-session');
  assert.match(markers[0].caption,/Reverse Lunges - 91\/91\/91/);
  assert.match(markers[0].caption,/Badminton - 2hrs/);
});

test('calendar compositor uses actual completed session identities, grouped markers and captions',async()=>{
  const source=await readFile(new URL('sitewide/js/baseline-routine-coherence-v12.js',root),'utf8');
  // Execute the actual pure compositor helpers without booting the account or DOM.
  const names=['fitnessState','fitnessPlans','fitnessGroups','completionDate','fitnessActivityCaption','fitnessPlanCaption','fitnessMarkers','removeLegacyCalendarPayload','calendarMarkers'];
  const declarations=names.map(name=>{
    const start=source.indexOf('  function '+name+'(');
    assert.ok(start>=0,name);
    const end=source.indexOf('\n  }',start);
    assert.ok(end>start,name);
    return source.slice(start,end+4);
  });
  const date='2027-01-01';
  const exercises=[{name:'Reverse Lunges'},{name:'Plank'}];
  const plan={planId:7,planJson:{name:'Calisthenics',items:exercises},sessions:[
    {status:'planned',sessionIndex:3,completedAt:date},
    {status:'done',sessionIndex:5,completedAt:'2026-12-31'},
    {status:'done',session_index:2,completed_at:date+'T12:00:00Z'},
    {status:'done',sessionIndex:4,completedAt:date+'T15:00:00Z'},
  ]};
  const activity={id:'badminton',name:'Badminton',activityId:'badminton',section:'sports'};
  const activityDefinition={metrics:[{key:'durationMinutes',label:'Duration',unit:'minutes'}]};
  const calls=[];
  const global={
    BASELINE_fitnessRoutine:{getState:()=>({activities:[activity],logs:{[date]:{badminton:{completed:true,metrics:{durationMinutes:120}},missing:{completed:true}}}})},
    BASELINE_fitnessPlans:{getPlans:()=>[plan]},
    BASELINE_FITNESS_ROUTINE_GROUPS:{getState:()=>({groups,assignments:{'plan:7':'badminton-session','activity:badminton':'badminton-session'}})},
    BASELINE_FITNESS_ACTIVITY_CATALOGUE:{ACTIVITY_BY_ID:new Map([['badminton',activityDefinition]])},
    BASELINE_fitnessRoutineCodes:codes,
    BASELINE_FITNESS_DEBUG:{workForSession(items,index){
      assert.equal(items,exercises);
      calls.push(index);
      return [{unit:'reps',item:items[0],values:[index*10,index*10+1]},{unit:'seconds',item:items[1],hold:index*15}];
    }}
  };
  const removed=[];
  let wrap;
  const day={dataset:{calendarDate:date},querySelector(selector){
    if (selector===':scope>.bl-routine-calendar-markers') return wrap||null;
    return {remove(){removed.push(selector);}};
  },appendChild(node){wrap=node;}};
  const document={createElement(tag){assert.equal(tag,'span');return {dataset:{},remove(){wrap=null;}};}};
  const context=vm.createContext({global,document,app:'fitness',$$:()=>[day],esc:String});
  const render=vm.runInContext(declarations.join('\n')+'\ncalendarMarkers',context);
  render({});
  assert.deepEqual(calls,[2,4]);
  assert.ok(wrap);
  assert.match(wrap.innerHTML,/data-routine-summary-target="group:badminton-session"/);
  assert.match(wrap.innerHTML,/data-caption="Badminton Session\nCalisthenics · Session 2\nReverse Lunges - 20\/21\nPlank - 30s\nCalisthenics · Session 4\nReverse Lunges - 40\/41\nPlank - 60s\nBadminton - 2hrs"/);
  assert.doesNotMatch(wrap.innerHTML,/Session [35]| title=/);
  assert.match(wrap.innerHTML,/>G1<\/span>/);
  assert.ok(removed.includes(':scope>b'));
  // Losing the completed plan must show the actual individual activity code.
  plan.sessions=plan.sessions.filter(session=>session.status==='planned'||session.completedAt==='2026-12-31');
  calls.length=0;
  render({});
  assert.deepEqual(calls,[]);
  assert.match(wrap.innerHTML,/data-routine-summary-target="entity:activity:badminton"/);
  assert.match(wrap.innerHTML,/>S1<\/span>/);
  assert.doesNotMatch(wrap.innerHTML,/Session|>G1</);
});

test('Routine Log Open Plan delegates to canonical selected-plan continuity',async()=>{
  const source=await readFile(new URL('systems/baseline-fitness/js/fitness-multiple-plans.js',root),'utf8');
  const log=await readFile(new URL('systems/baseline-fitness/js/fitness-routine-log-v1.js',root),'utf8');
  const structure=await readFile(new URL('systems/baseline-fitness/js/fitness-routine-structure-v4.js',root),'utf8');
  assert.match(log,/BASELINE_fitnessPlans\?\.openPlan\?\.\(Number\(open.dataset.fitnessLogOpenPlan/);
  assert.match(source,/async function openPlan\(planId\)[\s\S]*?await setSelectedPlanId\(id\)[\s\S]*?if\(owner!=='guest'&&!saved\)return;[\s\S]*?activateTopView\?\.\('plan',true\)[\s\S]*?await global.BASELINE_fitnessWorkout\?\.reloadSelectedPlan/);
  assert.match(structure,/\/baseline-fitness\/my-routine/);
});

test('the routine code owner loads before groups and the calendar compositor',async()=>{
  const page=await readFile(new URL('systems/baseline-fitness/baseline-fitness.html',root),'utf8');
  const codesIndex=page.indexOf('fitness-routine-codes-v1.js');
  const groupsIndex=page.indexOf('fitness-routine-groups-v2.js');
  const calendarIndex=page.indexOf('baseline-routine-coherence-v12.js');
  assert.ok(codesIndex>=0 && groupsIndex>codesIndex && calendarIndex>groupsIndex);
  assert.match(page,/fitness-routine-codes-v1\.js\?v=[^"\x27\s&]+/);
  assert.ok(page.includes(versionedAssetUrl('/systems/baseline-fitness/css/fitness-routine-workspace.css')));
});
