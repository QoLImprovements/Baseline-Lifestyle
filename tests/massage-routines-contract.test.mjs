import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { versionedAssetUrl } from '../tools/shared-asset-versions.mjs';
import {ruleBlocks} from './support/css-rules.mjs';

const html=fs.readFileSync('systems/baseline-massage/baseline-massage.html','utf8');
const js=fs.readFileSync('systems/baseline-massage/js/massage-routines.js','utf8');
const css=fs.readFileSync('systems/baseline-massage/css/baseline-massage.css','utf8');
const shared=fs.readFileSync('sitewide/js/baseline-shared.js','utf8');
const htaccess=fs.readFileSync('.htaccess','utf8');
const staticServer=fs.readFileSync('tests/support/production-static-server.cjs','utf8');
const styleRules=ruleBlocks(css);
const scope='body[data-app="massage"] #routines ';
// Compare the effective declaration for the same selector and condition, not
// the presence of a superseded override or a particular explanatory comment.
// Cross-selector cascade and actual responsive geometry remain browser contracts.
function declaration(selector,property,context=''){
  let selected;
  for(const rule of styleRules){
    if(rule.context!==context||!rule.selector.split(',').some(part=>part.trim()===selector))continue;
    const value=rule.declarations[property];
    if(value&&(!selected?.important||value.important)) selected=value;
  }
  assert.ok(selected,selector+' '+property+' in '+context);
  return selected.value.replace(/\s*!important$/i,'');
}
const routine=(selector,property,context)=>declaration(scope+selector,property,context);

test('Massage Routines has one canonical route, dropdown and runner',()=>{
  assert.match(shared,/planner:'planner', routines:'routines'/);
  assert.match(htaccess,/baseline-massage\/\(system\|library\|planner\|routines\)/);
  assert.match(staticServer,/baseline-massage\\\/\(\?:system\|library\|planner\|routines\)/);
  assert.match(html,/data-target="routines"/);
  assert.match(html,/<section class="section" id="routines">/);
  assert.match(html,/id="massageRoutineSelect"/);
  assert.match(html,/value="partner-full-body-60"/);
  assert.match(html,/id="massageRoutineRunner" hidden/);
  assert.match(html,/js\/massage-routines\.js/);
  assert.match(js,/new URLSearchParams\(window\.location\.search\)\.get\('massage-plan'\)/);
});

test('all 60 minutes are categorised into ordered, named techniques',()=>{
  const timings=[...js.matchAll(/\{from:(\d+),to:(\d+),phase:'[^']+',title:'[^']+'/g)]
    .map(m=>({from:Number(m[1]),to:Number(m[2])}));
  const cueLists=[...js.matchAll(/,cues:(\[\[.*\]\])\},?$/gm)].map(m=>JSON.parse(m[1]));
  const allowed=new Set(['Effleurage','Petrissage','Friction','Compression','Tapotement','Vibration','Assisted Stretching','Transition']);
  assert.equal(timings.length,9);
  assert.equal(cueLists.length,9);
  assert.ok(cueLists.flat().length>=60);
  cueLists.forEach((cues,index)=>{
    const duration=timings[index].to-timings[index].from;
    assert.equal(cues[0][0],0);
    cues.forEach((cue,j)=>{
      assert.equal(cue.length,7);
      assert.ok(typeof cue[6]==='string' && cue[6].length>3);
      assert.ok(cue[0]>=0 && cue[0]<duration);
      if(j) assert.ok(cue[0]>cues[j-1][0]);
      assert.ok(allowed.has(cue[1]));
      assert.ok(cue[2].length>3 && cue[3].length>12);
      if(cue[4]===null) assert.ok(['Assisted Stretching','Transition'].includes(cue[1]));
      else {
        assert.match(cue[4],/^[1-7]–[1-7]$/);
        const [lower,upper]=cue[4].split('–').map(Number);
        assert.ok(lower<=upper && upper<=7);
        assert.ok(!['Assisted Stretching','Transition'].includes(cue[1]));
      }
      assert.ok(cue[5]===null || /°.*[1-3]–[1-3]\/10/.test(cue[5]));
      assert.doesNotMatch(cue[3],/\b\d+\s*[–-]\s*\d+\s*s\b|first two minutes|next two minutes/i);
    });
  });
  assert.equal(cueLists[0].length,6);
  assert.equal(cueLists[0][2][6],'Pectoral Muscles');
  assert.equal(cueLists[0][3][6],'Pectoral Muscles');
  assert.ok(cueLists[5].some(c=>c[1]==='Compression' && /finger crawling with thumb walking/i.test(c[2])));
  assert.equal(cueLists[5].filter(c=>c[1]==='Tapotement').length,4);
  assert.ok(cueLists[5].some(c=>c[2]==='Cupping'));
  assert.ok(cueLists[5].some(c=>c[2]==='Hacking'));
  assert.doesNotMatch(js,/relevant muscle bellies|support one arm|0–30s/);
});

test('timer shows exact current-section time and highlights one section silently',()=>{
  assert.match(js,/performance\.now\(\)-startedAt/);
  assert.match(js,/window\.setInterval\(\(\)=>render\(\),200\)/);
  assert.match(js,/const sectionRemaining=Math\.max\(0,section\.end-stepSecond\)/);
  assert.match(js,/sectionClock\.textContent=format\(sectionRemaining\)/);
  assert.match(js,/row\.className='routine-section-row is-live'/);
  assert.match(js,/row\.setAttribute\('aria-current','step'\)/);
  assert.match(js,/viewport\.replaceChildren\(row\)/);
  assert.equal(routine('.routine-sections','overflow'),'visible');
  assert.match(css,/\.routine-section-row\.is-live/);
  assert.match(html,/id="massageRoutineSectionClock"/);
  assert.match(html,/id="massageRoutineSectionCounter"/);
  assert.match(html,/id="massageRoutineNextTitle"/);
  assert.doesNotMatch(html,/Massage plan steps/i);
  assert.match(html,/id="massageRoutineQuickPause"/);
  assert.match(html,/id="massageRoutineReset"/);
  assert.match(html,/id="massageRoutinePrevious"/);
  assert.match(html,/id="massageRoutineNext"/);
  assert.doesNotMatch(js,/(?:new\s+Audio\s*\(|speechSynthesis|\.play\s*\(|\.vibrate\s*\(|AudioContext|OscillatorNode)/);
});

test('procedure and step navigation are paired, with no start dropdowns',()=>{
  assert.match(js,/const PROCEDURE_STARTS = STEPS\.flatMap/);
  assert.match(js,/previousProcedureBtn\.addEventListener\('click'/);
  assert.match(js,/nextProcedureBtn\.addEventListener\('click'/);
  assert.match(js,/quickPauseBtn\.addEventListener\('click'/);
  assert.match(js,/pause\(\);jumpTo\(second\)/);
  assert.match(js,/function buildFullRoutine\(\)/);
  assert.match(js,/section\.family|procedure\.family/);
  assert.match(js,/section\.technique|procedure\.technique/);
  assert.match(html,/id="massageRoutinePreviousProcedure"/);
  assert.match(html,/id="massageRoutineNextProcedure"/);
  assert.match(html,/class="routine-labelled-nav routine-step-nav"/);
  assert.match(html,/class="routine-labelled-nav routine-procedure-nav"/);
  assert.match(html,/id="massageRoutineFullDetails"/);
  assert.match(html,/id="massageRoutineFullList"/);
  assert.match(html,/View Full Routine/);
  assert.doesNotMatch(html,/id="massageRoutineStartStep"|id="massageRoutineStartProcedure"/);
  assert.doesNotMatch(html,/class="routine-safety"|class="routine-silent-note"/);
});

test('terminology is consistent and labels are legible',()=>{
  const cues=[...js.matchAll(/,cues:(\[\[.*\]\])\},?$/gm)].map(m=>JSON.parse(m[1]));
  assert.deepEqual(cues[0].slice(0,2).map(c=>c[2]),['Superficial effleurage','Picking up']);
  for(const cue of cues.flat()){
    assert.doesNotMatch(cue[2],/\bpalmar\b/i);
    assert.ok(!cue[2].endsWith(' '+cue[1]), 'category must not repeat in technique');
  }
  assert.match(css,/\.routine-select-display\{/);
  assert.match(css,/overflow-wrap:anywhere/);
});

test('settings, fullscreen, circular minimal mode and compact player are functional',()=>{
  assert.match(html,/id="massageRoutineSettings"/);
  assert.match(html,/id="massageRoutineMinimal"/);
  assert.match(html,/id="massageRoutineFullscreen"/);
  assert.match(html,/id="massageRoutineMinimalClock"/);
  assert.match(html,/id="massageRoutineMinimalTime"/);
  assert.match(html,/id="massageRoutineMinimalName"/);
  assert.match(js,/function setMinimal\(enabled\)/);
  assert.doesNotMatch(js,/localStorage|sessionStorage|indexedDB/);
  assert.match(js,/minimalClock\.style\.setProperty\('--routine-clock-progress'/);
  assert.match(js,/routine-fullscreen/);
  assert.match(css,/conic-gradient\(/);
  assert.match(css,/\.routine-minimal/);
  assert.match(css,/@media\(max-width:650px\)/);
});



test('each procedure has pressure and an optional stretch with the active countdown',()=>{
  assert.match(js,/pressure:cue\[4\]/);
  assert.match(js,/stretch:cue\[5\]/);
  assert.match(js,/minimalPressure\.textContent=section\.pressure\?'Pressure '/);
  assert.match(js,/minimalStretch\.textContent=section\.stretch/);
  assert.match(js,/className='routine-section-metrics'/);
  assert.match(js,/className='routine-section-pressure'/);
  assert.match(js,/className='routine-section-stretch'/);
  assert.match(html,/id="massageRoutineMinimalPressure"/);
  assert.match(html,/id="massageRoutineMinimalStretch"/);
  assert.equal(routine('.routine-section-row .routine-section-instruction','font-size'),'clamp(17px,3.1vw,23px)');
  assert.equal(routine('.routine-minimal-active p','font-size'),'18px');
  assert.doesNotMatch(css,/max-height:calc\(100svh - 132px\)/);
  assert.match(css,/#massageRoutineRunner:not\(\.routine-fullscreen\)\{[\s\S]*?max-height:none;[\s\S]*?overflow:visible;/);
  assert.match(css,/\.routine-labelled-nav\{[\s\S]*?grid-template-columns/);
});


test('procedure card is automatic-only while fullscreen has a full routine viewer',()=>{
  assert.match(html,/id="massageRoutineTimeline" role="list" aria-label="Timed procedures automatically advance/);
  assert.doesNotMatch(html,/id="massageRoutineTimeline"[^>]*tabindex/);
  assert.match(js,/rows=\[row\]/);
  assert.match(js,/fullDetails\.addEventListener\('toggle'/);
  assert.match(js,/Back to Massage Player/);
  assert.equal(routine('#massageRoutineRunner.routine-fullscreen .routine-sections','overflow'),'visible');
  assert.equal(routine('#massageRoutineRunner.routine-fullscreen .routine-full-plan[open] .routine-full-list','overflow-y'),'auto');
  assert.equal(routine('#massageRoutineRunner.routine-fullscreen .routine-current-step','flex'),'1 1 300px');
  assert.equal(routine('#massageRoutineRunner.routine-fullscreen .routine-summary .routine-timer strong','font-size'),'clamp(51px,9vmin,78px)');

});


test('consolidated body-area hierarchy preserves 68 procedures and a continuous 60-minute schedule',()=>{
  const steps=[...js.matchAll(/\{from:(\d+),to:(\d+),phase:'([^']+)',title:'([^']+)',detail:'[^']+',cues:(\[\[.*\]\])\}/g)]
    .map(m=>({from:Number(m[1]),to:Number(m[2]),phase:m[3],title:m[4],cues:JSON.parse(m[5])}));
  assert.equal(steps.length,9);
  assert.equal(steps.reduce((sum,step)=>sum+step.cues.length,0),68);
  steps.forEach((step,index)=>{
    assert.ok(step.to>step.from);
    if(index>0) assert.equal(step.from,steps[index-1].to);
  });
  assert.equal(steps[0].phase,'Face-up');
  assert.equal(steps[4].phase,'Transition');
  assert.equal(steps[5].phase,'Face-down');
  assert.deepEqual(steps.map(s=>[s.from,s.to]),[
    [0,480],[480,840],[840,1260],[1260,1680],[1680,1740],
    [1740,2700],[2700,3300],[3300,3540],[3540,3600]
  ]);
  assert.equal(steps[0].cues.length,6);
  assert.equal(steps[3].cues.length,12);
  assert.equal(steps[5].cues.length,14);
  assert.equal(steps[7].cues.length,12);
  assert.match(steps[0].title,/chest.*shoulders/i);
  assert.match(steps[3].title,/face-up/i);
  assert.match(steps[4].title,/face-down/i);
  assert.match(steps[8].title,/back/i);
});

test('step and procedure navigation flank the definitive labels with accessible arrows',()=>{
  const stepBlock=html.match(/<div class="routine-labelled-nav routine-step-nav"[\s\S]*?<\/div>\s*<\/div>/);
  const procedureBlock=html.match(/<div class="routine-labelled-nav routine-procedure-nav"[\s\S]*?<\/div>\s*<\/div>/);
  assert.ok(stepBlock);
  assert.ok(procedureBlock);
  assert.match(stepBlock[0],/id="massageRoutinePrevious"/);
  assert.match(stepBlock[0],/id="massageRoutineCurrentTitle"/);
  assert.match(stepBlock[0],/id="massageRoutineNext"/);
  assert.match(procedureBlock[0],/id="massageRoutinePreviousProcedure"/);
  assert.doesNotMatch(procedureBlock[0],/id="massageRoutineMinimalFamily"/);
  assert.match(procedureBlock[0],/id="massageRoutineMinimalName"/);
  assert.match(procedureBlock[0],/id="massageRoutineNextProcedure"/);
  assert.match(html,/aria-label="Previous step"/);
  assert.match(html,/aria-label="Next procedure"/);
  assert.doesNotMatch(html,/class="routine-navigation"/);
  assert.match(css,/\.routine-minimal-clock-face > strong\{[\s\S]*?font-size:clamp\(68px,16vw,108px\)/);
  assert.match(css,/\.routine-minimal-clock-face > small\{[\s\S]*?font-size:clamp\(15px,3\.1vw,21px\)/);
});


test('Minimal dial fits the window, has no duplicate label, and massage strokes use precise terms',()=>{
  assert.doesNotMatch(html,/PROCEDURE LEFT|STEP · BODY AREA|PROCEDURE · TECHNIQUE/);
  assert.match(css,/routine-minimal-clock-face > strong\{[\s\S]*?font-size:clamp\(39px,11vw,54px\)/);
  assert.match(css,/routine-minimal-clock-face > small\{[\s\S]*?font-size:clamp\(12px,3\.1vw,15px\)/);
  const steps=[...js.matchAll(/,cues:(\[\[.*\]\])\},?$/gm)].map(m=>JSON.parse(m[1]));
  const names=steps.flat().map(c=>c[2]);
  assert.equal(steps.length,9);
  assert.equal(names.length,68);
  assert.ok(!names.some(n=>/\bglide\b|\bbroad palm\b/i.test(n)));
  assert.ok(!steps.flat().some(c=>c[1]==='Passive Movement'));
  assert.ok(!steps.flat().some(c=>c[1]==='Repositioning'));
  assert.equal(steps[0][4][2],'Picking up');
  assert.equal(steps[0][4][6],'Anterior Deltoids');
  assert.equal(steps[0][5][2],'Circular friction');
  assert.equal(steps[0][5][6],'Anterior Deltoids');
  assert.match(js,/title:'Chest & Shoulders'/);
  assert.match(js,/title:'Back & Shoulders'/);
  assert.match(js,/upper trapezius/);
});

test('full-width responsive card and one active procedure have no repeated category or area',()=>{
  assert.equal(routine('.focus-stack','grid-template-columns'),'minmax(0,1fr)');
  assert.equal(routine('.routine-sections','height'),'auto');
  assert.equal(routine('.routine-sections','overflow'),'visible');
  assert.match(js,/function buildSections\(\)/);
  assert.match(js,/row\.querySelector\('\.routine-section-name'\)\.textContent=section\.technique/);
  assert.match(js,/minimalName\.textContent=section\.area\+' — '\+section\.family/);
  assert.match(js,/minimalTechnique\.textContent=section\.technique/);
  assert.match(html,/id="massageRoutineMinimalTechnique"/);
  assert.doesNotMatch(html,/id="massageRoutineMinimalFamily"/);
  assert.doesNotMatch(js,/scrollToCurrent|\.routine-section-remaining/);
  const groups=[...js.matchAll(/,cues:(\[\[.*\]\])\},?$/gm)].map(m=>JSON.parse(m[1]));
  assert.equal(groups.length,9);
  assert.equal(groups.flat().length,68);
  assert.equal(groups[0][2][6],'Pectoral Muscles');
  assert.equal(groups[0][2][1],'Petrissage');
  assert.equal(groups[0][2][2],'Circular kneading');
  assert.match(groups[0][2][3],/repeat on the right/i);
});


test('body-area pressure levels are reviewed for all procedures, distinct from stretch intensity',()=>{
  const steps=[...js.matchAll(/\{from:(\d+),to:(\d+),phase:'[^']+',title:'[^']+',detail:'[^']+',cues:(\[\[.*\]\])\}/g)]
    .map(m=>({from:Number(m[1]),to:Number(m[2]),cues:JSON.parse(m[3])}));
  assert.equal(steps.length,9);
  const all=steps.flatMap(st=>st.cues);
  assert.equal(all.length,68);
  const familyPressure={};
  for(const cue of all){
    familyPressure[cue[1]]??=new Set();
    familyPressure[cue[1]].add(cue[4]);
    if(cue[1]==='Petrissage'){
      assert.ok(['3–4','3–5','4–6','5–7'].includes(cue[4]),'kneading pressure must be tailored to region and stretch');
    }
    if(cue[1]==='Tapotement')assert.ok(['1–2','2–4','3–5'].includes(cue[4]));
    if(cue[1]==='Compression')assert.ok(['3–5','4–6'].includes(cue[4]));
    if(cue[1]==='Assisted Stretching'||cue[1]==='Transition')assert.equal(cue[4],null);
    if(cue[5]!==null)assert.match(cue[5],/\/10$/);
  }
  assert.deepEqual([...familyPressure.Petrissage].sort(),['3–4','3–5','4–6','5–7']);
  assert.ok(familyPressure.Effleurage.has('2–3')&&familyPressure.Effleurage.has('4–5'));
  assert.deepEqual([...familyPressure.Friction],['3–4']);
  assert.match(js,/minimalPressure\.hidden=!section\.pressure/);
  assert.match(js,/pressure\.hidden=!section\.pressure/);
  assert.match(js,/metrics\.hidden=!procedure\.pressure&&!procedure\.stretch/);
});

test('massage continues through gentle stretching without separate five-second pectoral transitions',()=>{
  const steps=[...js.matchAll(/\{from:(\d+),to:(\d+),phase:'[^']+',title:'[^']+',detail:'[^']+',cues:(\[\[.*\]\])\}/g)]
    .map(m=>({from:Number(m[1]),to:Number(m[2]),cues:JSON.parse(m[3])}));
  let shortPositions=0,longMassageStretch=0;
  for(const st of steps){
    st.cues.forEach((cue,index)=>{
      const end=index+1<st.cues.length?st.cues[index+1][0]:st.to-st.from;
      assert.ok(end>cue[0],'each procedure has positive duration');
      if(cue[1]==='Assisted Stretching'){
        assert.ok(end-cue[0]<=8,'positioning must be brief');
        shortPositions++;
      }
      if(cue[5]!==null&&['Petrissage','Friction'].includes(cue[1])&&end-cue[0]>=20)longMassageStretch++;
    });
  }
  assert.ok(shortPositions>=8);
  assert.ok(longMassageStretch>=8);
  const chest=steps[0].cues;
  assert.deepEqual(chest.map(c=>c[0]),[0,60,120,240,360,420]);
  assert.deepEqual(chest.map(c=>c[1]),['Effleurage','Petrissage','Petrissage','Friction','Petrissage','Friction']);
  assert.deepEqual(chest.map(c=>c[2]),['Superficial effleurage','Picking up','Circular kneading','Circular friction','Picking up','Circular friction']);
  for(const i of [2,3]){
    assert.equal(chest[i][6],'Pectoral Muscles');
    assert.equal(chest[i][4],'3–4');
    assert.match(chest[i][5],/30–90°/);
    assert.match(chest[i][3],/left|each arm/i);
    assert.match(chest[i][3],/right|each arm/i);
  }
  assert.ok(chest.every(c=>c[1]!=='Assisted Stretching'),'arm positioning remains part of massage instructions');
});

test('all five Swedish massage categories plus sports compression occur in the full 60-minute plan',()=>{
  const steps=[...js.matchAll(/,cues:(\[\[.*\]\])\},?$/gm)].map(m=>JSON.parse(m[1]));
  const all=steps.flat();
  assert.equal(steps.length,9);
  assert.equal(all.length,68);
  const categories=new Set(all.map(c=>c[1]));
  for(const category of ['Effleurage','Petrissage','Friction','Tapotement','Vibration','Compression','Assisted Stretching']){
    assert.ok(categories.has(category),category+' must be represented');
  }
  const back=steps[5];
  assert.deepEqual(back.filter(c=>c[1]==='Tapotement').map(c=>c[2]),[
    'Cupping','Beating (loose fist)','Hacking','Fingertip tapping'
  ]);
  const taps=back.map((c,i)=>({cue:c,index:i})).filter(x=>x.cue[1]==='Tapotement');
  for(const {cue,index} of taps){
    const end=index===back.length-1?960:back[index+1][0];
    const duration=end-cue[0];
    assert.ok(duration>=10 && duration<=25,'tapotement is brief, not sustained for minutes');
    assert.equal(cue[6],'Upper Back');
    assert.ok(/away|clear|never|not bone|not spine/i.test(cue[3]),'percussion requires precise safe location');
    assert.ok(['1–2','2–4','3–5'].includes(cue[4]));
  }
  assert.deepEqual(taps.map(x=>x.cue[0]),[500,520,540,560]);
  assert.equal(back[9][1],'Vibration');
  assert.equal(back[9][0],575);
});

test('full-plan strokes prepare each region once, without consecutive effleurage on the same area',()=>{
  const steps=[...js.matchAll(/,cues:(\[\[.*\]\])\},?$/gm)].map(m=>JSON.parse(m[1]));
  for(const [stepIndex,cues] of steps.entries()){
    for(let i=1;i<cues.length;i++){
      assert.ok(cues[i-1][1]!=='Effleurage'||cues[i][1]!=='Effleurage',
        'consecutive effleurage in step '+(stepIndex+1)+' procedure '+(i+1));
    }
  }
  assert.deepEqual(steps[3].filter(c=>c[5]!==null&&c[1]!=='Assisted Stretching').map(c=>c[1]),[
    'Petrissage','Friction','Petrissage','Friction'
  ]);
  assert.deepEqual(steps[7].filter(c=>c[5]!==null&&c[1]!=='Assisted Stretching').map(c=>c[1]),[
    'Petrissage','Friction','Petrissage','Friction'
  ]);
  const instructions=steps.flat().map(c=>c[3]);
  assert.ok(!instructions.some(x=>/strokes during|relevant muscle bellies|first two minutes/i.test(x)));
});


test('tapotement is included for both thighs, both glutes and posterior thighs without displacing supported stretch massage',()=>{
  const steps=[...js.matchAll(/\{from:(\d+),to:(\d+),phase:'[^']+',title:'[^']+',detail:'[^']+',cues:(\[\[.*\]\])\}/g)]
    .map(m=>({from:Number(m[1]),to:Number(m[2]),cues:JSON.parse(m[3])}));
  assert.equal(steps.length,9);
  assert.equal(steps.flatMap(s=>s.cues).length,68);
  const expected=[
    [2,75,15,'Right Quadriceps','Cupping'],
    [2,90,15,'Right Quadriceps','Hacking'],
    [2,285,15,'Left Quadriceps','Cupping'],
    [2,300,15,'Left Quadriceps','Hacking'],
    [6,85,20,'Right Glute','Cupping'],
    [6,105,15,'Right Glute','Beating (loose fist)'],
    [6,205,20,'Left Glute','Cupping'],
    [6,225,15,'Left Glute','Beating (loose fist)'],
    [6,400,20,'Right Hamstring','Cupping'],
    [6,580,20,'Left Hamstring','Cupping']
  ];
  for(const [i,start,duration,area,technique] of expected){
    const st=steps[i];
    const p=st.cues.findIndex(c=>c[0]===start);
    assert.ok(p>=0,'missing tapotement: '+area+' '+technique);
    const cue=st.cues[p],end=p+1<st.cues.length?st.cues[p+1][0]:st.to-st.from;
    assert.equal(cue[1],'Tapotement');
    assert.equal(cue[2],technique);
    assert.equal(cue[6],area);
    assert.equal(end-cue[0],duration);
    assert.equal(cue[5],null,'tapotement not during assisted stretching');
    assert.ok(['2–4','3–5'].includes(cue[4]));
    assert.ok(/avoid|clear|away|stopping above/i.test(cue[3]),'avoid vulnerable areas');
  }
  assert.equal(steps[2].cues.length,8);
  assert.equal(steps[6].cues.length,10);
  assert.deepEqual(steps[6].cues.map(c=>c[1]),[
    'Petrissage','Tapotement','Tapotement',
    'Petrissage','Tapotement','Tapotement',
    'Petrissage','Tapotement','Petrissage','Tapotement'
  ]);
  assert.equal(steps[3].cues.length,12);
  assert.deepEqual(steps[3].cues.filter(c=>c[5]!==null&&['Petrissage','Friction'].includes(c[1])).map(c=>c[1]),[
    'Petrissage','Friction','Petrissage','Friction'
  ]);
  assert.equal(steps[7].cues.length,12);
  assert.equal(steps[8].to,3600);
});




test('Massage Routines and System use identical full grid-width cards on desktop and mobile',()=>{
  assert.equal(routine('.massage-routines-card','width'),'100%');
  assert.equal(routine('.massage-routines-card','max-width'),'none');
  assert.equal(routine('.massage-routines-card','justify-self'),'stretch');
  assert.equal(routine('.massage-routines-card','margin'),'0');
  assert.ok(html.includes(versionedAssetUrl('/systems/baseline-massage/css/baseline-massage.css')),'Massage base CSS must use the exact content-derived version');
  assert.match(html,/class="card system-card"/);
  assert.match(html,/class="card massage-routines-card"/);
});

test('Massage player uses the current warm palette, not superseded intermediate declarations',()=>{
  const list=declaration('body[data-app="massage"] section#system .system-list','background');
  const note=declaration('body[data-app="massage"] section#system .system-note-block','background');
  // Corresponding computed values for the current player are also protected
  // in massage-routines-browser.spec.js.
  assert.equal(routine('.routine-current-step','background'),'#d7ad86');
  assert.equal(routine('.routine-section-row.is-live','background'),'#edccab');
  assert.equal(routine('.routine-timer','background'),'#dfb995');
  assert.equal(routine('.routine-arrow','background'),'#e8c29c');
  assert.equal(routine('.routine-arrow','color'),'#321d11');
  assert.equal(routine('.routine-full-plan','background'),list);
  assert.equal(routine('.routine-full-step','background'),note);
});
