import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const url=path=>new URL(`../${path}`,import.meta.url);
const read=path=>readFileSync(url(path),'utf8');

const summary=read('systems/baseline-fitness/js/fitness-routine-summary-v2.js');
const structure=read('systems/baseline-fitness/js/fitness-routine-structure-v4.js');
const page=read('systems/baseline-fitness/baseline-fitness.html');

function summaryFixture() {
  // The owner renders real option and card markup; no production helper is replaced.
  // This narrow DOM stand-in captures markup and selection. The browser suite
  // independently exercises actual visibility, layout and duplicate controls.
  let options=[], selected, markup='', preview='';
  const handlers=new Map();
  const select={
    id:'fitnessSummaryGroupFilter',
    closest:()=>null,
    get options(){return options;},
    get selectedOptions(){return selected?[selected]:[];},
    get value(){return selected?.value || '';},
    set value(value){selected=options.find(option=>option.value===value);},
    set innerHTML(html){
      this.markup=html;
      options=Array.from(html.matchAll(/<option value="([^"]+)" data-filter-key="([^"]+)">([^<]*)<\/option>/g),match=>({
        value:match[1],dataset:{filterKey:match[2]},label:match[3],
        set selected(value){if(value)selected=this;}
      }));
      selected=options[0];
    }
  };
  const target={
    get innerHTML(){return markup;},
    set innerHTML(html){markup=html;preview='';},
    querySelector:()=>preview?{remove(){preview='';}}:null,
    querySelectorAll:()=>[],
    insertAdjacentHTML(position,html){assert.equal(position,'beforeend');preview=html;}
  };
  const panel={querySelector:selector=>selector==='#fitnessExerciseSummary'?target:null,
    querySelectorAll:selector=>selector==='#fitnessSummaryGroupFilter'?[select]:[]};
  const document={documentElement:{dataset:{app:'fitness'}},readyState:'complete',
    querySelector(selector){return selector.includes('routine-panel')?panel:selector==='#fitnessExerciseSummary'?target:selector==='#fitnessSummaryGroupFilter'?select:null;},
    addEventListener(name,callback){handlers.set(name,callback);}
  };
  const sports=[
    ['Badminton','racket','rallies'],
    ['Football','teamSport','teamwork'],
    ['Cricket','batBall','striking'],
    ['Archery','precision','accuracy'],
    ['Kayaking','waterSport','propulsion'],
    ['Skiing','winterSport','terrain']
  ];
  const activities=[
    {id:'running',name:'Running',section:'cardio',group:'Endurance',metricProfile:'running'},
    {id:'yoga',name:'Yoga',section:'other',group:'Mobility',metricProfile:'yoga'},
    {id:'mobility',name:'Mobility',section:'other',group:'Mobility',metricProfile:'mobility'},
    ...sports.map(([name,metricProfile])=>({id:name.toLowerCase(),name,section:'sports',group:'Sport',metricProfile})),
  ].map(activity=>({...activity,metrics:[{label:'Duration',unit:'min'}]}));
  const exercises=[
    {name:'Push-ups',family:'Push-ups',unit:'reps',goodFor:'Push strength',how:'Controlled lowering'},
    {name:'Elbow Plank',family:'Planks',unit:'seconds',goodFor:'Trunk control',how:'Steady position'},
    {name:'Squat',family:'Squats',unit:'reps'}
  ];
  const plans=[
    {planId:7,planJson:{name:'Foundation',items:[{exercise:'Push-ups',progressionMode:'straight-sets',repIncrease:1},{exercise:'Elbow Plank',progressionMode:'timed-hold'}]},sessions:[{status:'done'},{status:'planned'}]},
    {planId:9,planJson:{name:'Accessory',items:[{exercise:'Squat'}]},sessions:[]}
  ];
  const savedActivities=activities.map(definition=>({id:definition.id,activityId:definition.id,name:definition.name,section:definition.section,frequency:{mode:'weekly',timesPerWeek:2}}));
  const groups={loaded:true,groups:[{id:'mixed',title:'Mixed training'}],assignments:{'plan:7':'mixed','activity:yoga':'mixed'}};
  const global={document,BASELINE_RoutineSystem:{},BASELINE_fitnessRoutine:{getState:()=>({activities:savedActivities,logs:{}})},
    BASELINE_fitnessPlans:{getPlans:()=>plans},BASELINE_FITNESS_ROUTINE_GROUPS:{getState:()=>groups},
    BASELINE_FITNESS_EXERCISE_CATALOGUE:{EXERCISES:exercises},
    BASELINE_FITNESS_ACTIVITY_CATALOGUE:{ACTIVITIES:activities,ACTIVITY_BY_ID:new Map(activities.map(activity=>[activity.id,activity]))},
    addEventListener(){},requestAnimationFrame(){return 1;},cancelAnimationFrame(){}};
  vm.runInNewContext(summary,{window:global});
  const owner=global.BASELINE_fitnessRoutineSummary;
  owner.render();
  return {owner,select,sports,plans,exercises,activities,get markup(){return markup;},get preview(){return preview;},
    choose(value){select.value=value;assert.equal(select.value,value);handlers.get('change')({target:select});}};
}

test('the directly loaded Fitness Summary is the sole content and filter owner',()=>{
  assert.match(page,/fitness-routine-summary-v2\.js/);
  assert.doesNotMatch(page,/fitness-routine-summary-v1\.js/);
  assert.equal(existsSync(url('systems/baseline-fitness/js/fitness-routine-summary-v1.js')),false);
  assert.doesNotMatch(structure,/function renderSummary\s*\(|function renderSummaryFilter\s*\(/);
  assert.match(structure,/BASELINE_fitnessRoutineSummary\?\.render/);
});

test('saved groups and plans are whole selectable units, followed by all activity categories and complete libraries',()=>{
  const fixture=summaryFixture();
  const groupLabels=Array.from(fixture.select.markup.matchAll(/<optgroup label="([^"]+)"/g),match=>match[1]);
  assert.deepEqual(groupLabels.slice(0,5),['Groups','Calisthenic Plans','Cardio','Sports','Other Fitness Activities']);
  assert.ok(groupLabels.slice(5).every(label=>label.startsWith('Exercise Library — ')||label.startsWith('Activity Library — ')));
  assert.ok(groupLabels.some(label=>label.startsWith('Exercise Library — ')));
  assert.ok(groupLabels.some(label=>label.startsWith('Activity Library — ')));
  const values=fixture.select.options.map(option=>option.value);
  assert.equal(values[0],'all');
  assert.equal(fixture.select.options[0].label,'All My Workout');
  assert.deepEqual(values.filter(value=>value.startsWith('group:')),['group:mixed']);
  assert.deepEqual(values.filter(value=>value.startsWith('entity:plan:')),['entity:plan:9','entity:plan:7']);
  assert.equal(values.filter(value=>value.startsWith('entity:activity:')).length,fixture.activities.length);
  assert.equal(values.filter(value=>value.startsWith('library-exercise:')).length,fixture.exercises.length);
  assert.equal(values.filter(value=>value.startsWith('library-activity:')).length,fixture.activities.length);
  assert.equal(values.length,1+1+2+fixture.activities.length*2+fixture.exercises.length);
  assert.doesNotMatch(fixture.markup,/Individual Routine Steps|not assigned to a Routine Group|Routine Group ·/);
  for(const label of ['Calisthenics','Cardio','Sports','Other Fitness Activities']) assert.match(fixture.markup,new RegExp(`<h3>${label}</h3>`));
});

test('rendered plans contain their complete comprehensive exercise cards and badges',()=>{
  const {markup}=summaryFixture();
  const plan=markup.slice(markup.indexOf('data-v4-entity="plan:7"'),markup.indexOf('data-v4-entity="activity:yoga"'));
  assert.match(plan,/<span>C1<\/span><strong>Foundation<\/strong>/);
  assert.match(plan,/<span>R1<\/span><strong>Push-ups<\/strong>/);
  assert.match(plan,/<span>H1<\/span><strong>Elbow Plank<\/strong>/);
  assert.equal((plan.match(/fitness-summary-exercise-card bl-routine-summary-card/g)||[]).length,2);
  assert.equal((plan.match(/bl-routine-summary-grid/g)||[]).length,3);
  for(const value of ['Category','Pushups','Benefits / purpose:','Technique:','Progression:','Push strength','Controlled lowering','1/2 sessions completed']) assert.ok(plan.includes(value),value);
  assert.doesNotMatch(plan,/<dt>Movement<\/dt>/);
});

test('each rendered sport has its profile, practical role and standard card hierarchy',()=>{
  const {markup,sports}=summaryFixture();
  for(const [index,[name,,focus]] of sports.entries()){
    const start=markup.indexOf(`data-v4-entity="activity:${name.toLowerCase()}"`);
    assert.ok(start>=0,name);
    const card=markup.slice(start,markup.indexOf('</article>',start)+10);
    assert.ok(card.includes(`<span>S${index+1}</span><strong>${name}</strong>`),name);
    for(const text of ['bl-routine-summary-grid','Workout / skill focus','Muscle involvement','Benefits and practical role','Duration (min)']) assert.ok(card.includes(text),`${name}: ${text}`);
    assert.match(card,new RegExp(focus,'i'),name);
  }
  assert.match(markup,/<span>A1<\/span><strong>Running<\/strong>/);
  assert.match(markup,/<span>O1<\/span><strong>Yoga<\/strong>/);
});

test('owned entries remain in the alphabetised libraries and transient selection renders the correct preview',()=>{
  const fixture=summaryFixture();
  const exerciseOptions=fixture.select.options.filter(option=>option.value.startsWith('library-exercise:'));
  assert.deepEqual(exerciseOptions.map(option=>option.label),['H · Elbow Plank','R · Push-ups','R · Squat']);
  const activityOptions=fixture.select.options.filter(option=>option.value.startsWith('library-activity:'));
  assert.deepEqual(activityOptions.filter(option=>option.label.startsWith('S · ')).map(option=>option.label),['S · Archery','S · Badminton','S · Cricket','S · Football','S · Kayaking','S · Skiing']);
  fixture.choose(exerciseOptions[1].value);
  assert.match(fixture.preview,/Exercise Library/);
  assert.match(fixture.preview,/Push-ups/);
  fixture.owner.render();
  assert.equal(fixture.owner.selectedFilter(),exerciseOptions[1].value);
  assert.match(fixture.preview,/Push-ups/);
  fixture.choose(activityOptions.find(option=>option.label==='S · Badminton').value);
  assert.match(fixture.preview,/Activity Library/);
  assert.match(fixture.preview,/Badminton/);
  assert.doesNotMatch(fixture.preview,/Push-ups/);
  fixture.choose('entity:plan:7');
  assert.equal(fixture.preview,'');
  fixture.choose('all');
  assert.equal(fixture.preview,'');
  assert.doesNotMatch(summary,/localStorage|sessionStorage|searchParams/);
  assert.match(structure,/'routine-view','routine-plan','routine-filter','routine-date','new-plan'\]\.forEach\(\(key\)=>url\.searchParams\.delete\(key\)\)/);
});

test('Summary directly links the consolidated workspace stylesheet',()=>{
  assert.match(page,/fitness-routine-workspace\.css\?v=[\w-]+/);
  assert.doesNotMatch(page,/fitness-routine-summary-v2\.css/);
  assert.equal(existsSync(url('systems/baseline-fitness/css/fitness-routine-summary-v2.css')),false);
});
