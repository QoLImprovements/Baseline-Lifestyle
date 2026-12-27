import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const fitness=require('../systems/baseline-fitness/js/baseline-fitness-app.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('systems/baseline-fitness/baseline-fitness.html');
const app=read('systems/baseline-fitness/js/baseline-fitness-app.js');
const workspace=read('systems/baseline-fitness/js/fitness-routine-workspace-v2.js');
const summary=read('systems/baseline-fitness/js/fitness-routine-summary-v2.js');
const bridge=read('systems/baseline-fitness/js/fitness-saved-data-bridge.js');
const state=read('systems/baseline-fitness/api/fitness_state.php');
test('main Fitness tab says My Workout without breaking saved URLs',()=>{
  assert.match(html,/data-target="my-plan">My Workout<\/button>/);
  assert.match(workspace,/topTab\.textContent = 'My Workout'/);
  assert.match(html,/my-routine\\\/plan/);
});
test('exercise ordering separates straight and alternating sets',()=>{
  const a={item:{name:'Knee Push-Ups',laterality:'bilateral'},unit:'reps',values:[5,6]};
  const b={item:{name:'Squats',laterality:'bilateral'},unit:'reps',values:[10,11]};
  assert.deepEqual(fitness.executionSteps([a,b]).map(x=>x.exercise),['Knee Push-Ups','Squats','Knee Push-Ups','Squats']);
  assert.deepEqual(fitness.executionSteps([a,b],'straight').map(x=>x.exercise),['Knee Push-Ups','Knee Push-Ups','Squats','Squats']);
  assert.match(html,/id="executionOrder"/);
});
test('working targets are independent from maximum baselines',()=>{
  const item={exercise:'Knee Push-Ups',baseline:20,sets:3,progressionMode:'straight-sets',repIncrease:1,workingPercent:70};
  const def=fitness.EXERCISES.find(x=>x.name===item.exercise);
  assert.deepEqual(fitness.planSetValues(item,def,1),[14,14,14]);
  assert.deepEqual(fitness.planSetValues({...item,workingPercent:80},def,1),[16,16,16]);
  const hold=fitness.workForSession([{exercise:'Elbow Plank',baseline:40,workingPercent:50}],1)[0];
  assert.equal(hold?.hold,20);
});
test('timed results use achieved duration rather than forced success',()=>{
  assert.match(app,/Number\(achieved\) >= Number\(step\.target\) \? 'success' : 'failed'/);
  assert.match(app,/Below target/);
});
test('workout calendar includes calisthenics and distinct activity statuses',()=>{
  assert.match(workspace,/getPlansForDate\?\.\(date\)/);
  assert.match(workspace,/partial','skipped','rescheduled/);
  assert.match(read('systems/baseline-fitness/api/routine_state.php'),/'status'=>!empty\(\$raw\['completed'\]\)/);
});
test('Body Trends uses real server-backed dated snapshots',()=>{
  assert.match(html,/data-body-view="trends">Body Trends/);
  assert.match(read('.htaccess'),/my-body\/\(profile\|trends\|services\)/);
  assert.match(bridge,/getBodyHistory/);
  assert.match(state,/'bodyHistory'=>array_values/);
  assert.match(state,/\$history\[\] = \['date'=>\$date,'profile'=>\$profile\]/);
});
test('summary and achievements integrate all activity categories',()=>{
  assert.match(summary,/weeklyTrainingOverview/);
  assert.match(summary,/const completedPlans=unified\?unified\.filter/);
  assert.match(app,/Two activity categories/);
  assert.match(app,/getBodyHistory\?\.\(\)/);
});
test('library offers exercise technique and starts a plan',()=>{
  assert.match(app,/item\.family===group/);
  assert.match(app,/data-fitness-library-use/);
  assert.match(app,/Common error:/);
});

test('recovery, maintenance and reassessment are optional explicit plan rules',()=>{
  const empty=fitness.normaliseTrainingLoad({});
  assert.equal(empty.deloadEvery,0);
  assert.equal(empty.maintenanceEvery,0);
  assert.equal(empty.reassessEvery,0);
  const config={deloadEvery:4,deloadPercent:70,maintenanceEvery:6,reassessEvery:8};
  assert.equal(fitness.isRecoverySession(config,4),true);
  assert.equal(fitness.isRecoverySession(config,5),false);
  assert.equal(fitness.isMaintenanceSession(config,6),true);
  assert.equal(fitness.isBaselineCheckIn(config,8),true);
  assert.equal(fitness.applyTrainingLoad(20,config,4),14);
  assert.equal(fitness.applyTrainingLoad(20,config,3),20);
  assert.equal(fitness.normaliseTrainingLoad({deloadEvery:4,deloadPercent:5}).deloadPercent,70);
  const def=fitness.EXERCISES.find(x=>x.name==='Knee Push-Ups');
  const item={exercise:'Knee Push-Ups',baseline:20,sets:3,progressionMode:'straight-sets',workingPercent:80,repIncrease:1};
  assert.deepEqual(fitness.planSetValues(item,def,4),[19,19,19]);
  assert.deepEqual(fitness.planSetValues(item,def,4,config),[13,13,13]);
  assert.deepEqual(fitness.planSetValues(item,def,3,config),[18,18,18]);
  assert.match(read('systems/baseline-fitness/js/fitness-live-policy-v1.js'),/outcome\.maintenance===true\?0:/);
  assert.match(read('systems/baseline-fitness/api/fitness_state.php'),/\$record\['maintenance'\] = !empty\(\$raw\['maintenance'\]\)/);
});

test('one read-only workout model preserves source identity and counts only completed sessions',()=>{
  const model=require('../systems/baseline-fitness/js/fitness-workout-records-v1.js');
  const oldPlans=globalThis.BASELINE_fitnessPlans,oldRoutine=globalThis.BASELINE_fitnessRoutine,oldLinked=globalThis.BASELINE_FITNESS_LINKED_BADMINTON;
  try{
    globalThis.BASELINE_fitnessPlans={getPlans:()=>[{planId:2,planJson:{name:'Strength'},sessions:[{sessionIndex:1,status:'done',completedAt:'2026-11-08T12:00:00Z'},{sessionIndex:2,status:'rescheduled',scheduledDate:'2026-11-09'}]}]};
    globalThis.BASELINE_fitnessRoutine={getState:()=>({activities:[{id:'yoga1',section:'other',name:'Yin Yoga'}],logs:{'2026-11-08':{yoga1:{completed:true,metrics:{durationMinutes:'60'}}}}})};
    globalThis.BASELINE_FITNESS_LINKED_BADMINTON={getAll:()=>[{date:'2026-11-08',games:4}]};
    const rows=model.getAll();
    assert.equal(rows.length,4);
    assert.equal(model.completedCount('2026-11-08'),3);
    assert.equal(model.completedCount('2026-11-09'),0);
    assert.deepEqual(new Set(rows.map(row=>row.source)),new Set(['calisthenics','fitness-routine','baseline-badminton-session']));
    assert.equal(rows.find(row=>row.source==='fitness-routine').durationMinutes,60);
    assert.equal(model.completedBetween('2026-11-08','2026-11-08').length,3);
  } finally{
    globalThis.BASELINE_fitnessPlans=oldPlans;
    globalThis.BASELINE_fitnessRoutine=oldRoutine;
    globalThis.BASELINE_FITNESS_LINKED_BADMINTON=oldLinked;
  }
});

test('rescheduled activity retains a validated future date and is due on the target date',()=>{
  const workspace=read('systems/baseline-fitness/js/fitness-routine-workspace-v2.js');
  const api=read('systems/baseline-fitness/api/routine_state.php');
  assert.match(workspace,/data-fitness-rescheduled-to/);
  assert.match(workspace,/records\?\.\[id\]\?\.status==='rescheduled'/);
  assert.match(workspace,/field === 'rescheduledTo'/);
  assert.match(api,/'rescheduledTo'=>\$rescheduledTo/);
  assert.match(api,/\$rescheduledTo <= \$date/);
});

test('calendar uses one workout-history scan rather than repeating it for every day',()=>{
  const code=read('systems/baseline-fitness/js/fitness-routine-workspace-v2.js');
  assert.match(code,/const completionCounts = new Map\(\)/);
  assert.match(code,/const unified=global\.BASELINE_FITNESS_WORKOUT_RECORDS\?\.getAll\?\.\(\)/);
  assert.match(code,/calendarDayButton\(date,true,completionCounts\)/);
  assert.match(code,/calendarDayButton\(date, date\.getMonth\(\) === month\.getMonth\(\),completionCounts\)/);
});

test('Fitness Saved Data serialises overlapping writes, confirms profile saves and stops on conflicts',async()=>{
  const {runInNewContext}=require('node:vm');
  const writes=[],events=[],timers=new Map();
  let nextTimer=0;
  let hold=Promise.withResolvers();
  let profileResponse=Promise.withResolvers();
  let revision=0;
  const account={profile:null,bodyHistory:[],activeWorkout:null,progressionHistory:{outcomes:[],failures:[]},selectedPlanId:0};
  const fetch=async(_url,options={})=>{
    if(options.method!=='POST')return{status:200,json:async()=>({ok:true,revision,...account})};
    const body=JSON.parse(options.body);
    writes.push([body.action,body.expectedRevision]);
    if(body.expectedRevision!==revision)return{status:409,json:async()=>({ok:false,error:'revision_conflict',revision})};
    if(body.action==='save_progression_history'){
      await hold.promise;
      account.progressionHistory=body.progressionHistory;
    }
    if(body.action==='save_selected_plan')account.selectedPlanId=body.selectedPlanId;
    if(body.action==='save_profile'){
      await profileResponse.promise;
      account.profile=body.profile;
    }
    revision+=1;
    return{status:200,json:async()=>({ok:true,revision,...account})};
  };
  const doc={documentElement:{removeAttribute(){},setAttribute(){}},querySelector(){return null;},getElementById(){return null;},dispatchEvent(event){events.push(event.type);},addEventListener(){}};
  const win={BASELINE_auth:{get:()=>({authed:true,name:'Test Account'}),onChange(){}},addEventListener(){},clearTimeout(id){timers.delete(id);},setTimeout(fn){const id=++nextTimer;timers.set(id,fn);return id;}};
  class CustomEvent{constructor(type,details){this.type=type;this.detail=details?.detail;}}
  runInNewContext(read('systems/baseline-fitness/js/fitness-saved-data-bridge.js'),{window:win,document:doc,CustomEvent,fetch});
  const settle=async()=>{for(let i=0;i<20;i+=1)await Promise.resolve();};
  await settle();
  const bridge=win.BASELINE_FITNESS_SAVED_DATA;
  assert.equal(bridge.enabled,true);
  const first=bridge.saveProgressionHistory({outcomes:[],failures:[]});
  const second=bridge.saveSelectedPlanId(0);
  await settle();
  assert.deepEqual(writes,[['save_progression_history',0]],'the next write must wait for the first accepted revision');
  hold.resolve();
  const outcomes=await Promise.all([first,second]);
  assert.deepEqual(outcomes.map(value=>value.ok),[true,true]);
  assert.deepEqual(writes,[['save_progression_history',0],['save_selected_plan',1]]);
  assert.equal(revision,2);
  assert.equal(bridge.saveBlocked,false);
  assert.equal(bridge.saveProfile({heightCm:175}),true);
  assert.equal(events.includes('baseline:fitness-profile-saved'),false);
  assert.equal(timers.size,1);
  for(const fn of timers.values())fn();
  await settle();
  assert.deepEqual(writes.at(-1),['save_profile',2]);
  assert.equal(events.includes('baseline:fitness-profile-saved'),false,'pending server response must not report success');
  profileResponse.resolve();
  await settle();
  assert.equal(events.filter(type=>type==='baseline:fitness-profile-saved').length,1);
  assert.equal(bridge.getProfile().heightCm,175);
  assert.equal(revision,3);
  revision=4; // concurrent external change made the local revision stale
  const conflict=await bridge.saveSelectedPlanId(0);
  assert.equal(conflict.ok,false);
  assert.equal(conflict.error,'revision_conflict');
  assert.equal(bridge.saveBlocked,true);
  assert.deepEqual(writes.at(-1),['save_selected_plan',3]);
  const completedWrites=writes.length;
  assert.equal(await bridge.saveSelectedPlanId(1),null);
  assert.equal(await bridge.saveProgressionHistory({outcomes:[],failures:[]}),null);
  assert.equal(writes.length,completedWrites,'blocked state must not retry or send further writes');
  assert.match(app,/baseline:fitness-profile-saved/);
  assert.match(app,/Body profile saved\./);
});
