// The shared utility owns calendar arithmetic, not system-specific group state.
// Keep these tests tied to the current directly loaded owners, not retired loaders.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=path=>fs.readFileSync(new URL('../'+path, import.meta.url),'utf8');
const shared=read('sitewide/js/baseline-routine-system.js');
const coherence=read('sitewide/js/baseline-routine-coherence-v12.js');
const css=read('sitewide/css/baseline-routine-system.css');
const skinPage=read('systems/baseline-natural-skincare/baseline-natural-skincare.html');
const skinGroups=read('systems/baseline-natural-skincare/js/skincare-routine-sitewide-v5.js');
const fitnessPage=read('systems/baseline-fitness/baseline-fitness.html');
const fitnessGroups=read('systems/baseline-fitness/js/fitness-routine-groups-v2.js');
const workspace=read('systems/baseline-fitness/js/fitness-routine-workspace-v2.js');
const plans=read('systems/baseline-fitness/js/fitness-multiple-plans.js');

test('shared calendar ordering defaults to Monday and respects an owner-specific start day', () => {
  const context={document:{documentElement:{setAttribute(){}},addEventListener(){},dispatchEvent(){}},CustomEvent:class {}};
  vm.runInNewContext(shared,context);
  const calendar=context.BASELINE_RoutineSystem;
  assert.equal(calendar.startDayIndex(),1);
  assert.equal(calendar.orderedDays()[0],'Monday');
  calendar.writeSettings({startDay:'Sunday'},'alice');
  assert.equal(calendar.startDayIndex('alice'),0);
  assert.equal(calendar.orderedDays(undefined,'alice')[0],'Sunday');
  assert.equal(calendar.orderedDays(undefined,'bob')[0],'Monday');
  calendar.writeSettings({startDay:'invalid'},'alice');
  assert.equal(calendar.startDayIndex('alice'),1);
});

test('Skincare group schedule and grouped steps share a single effective schedule', () => {
  assert.match(skinGroups, /data-group-field="timeOfDay"/);
  assert.match(skinGroups, /data-group-field="frequencyMode"/);
  assert.match(skinGroups, /copy\.timeOfDay=group\.timeOfDay/);
  assert.match(skinGroups, /copy\.frequency=MODEL\.normaliseFrequency\(group\.frequency\)/);
  assert.match(coherence, /skinRoutineSummaryFilter/);
  assert.match(coherence, /data-routine-summary-target/);
});

test('Fitness groups own assignments and revisioned persistence; activities own weekly goals', () => {
  assert.match(fitnessGroups, /function cleanAssignments/);
  assert.match(fitnessGroups, /expectedRevision:state.revision/);
  assert.match(fitnessGroups, /state.saveInFlight/);
  assert.match(fitnessGroups, /baseline:fitness-routine-groups-updated/);
  assert.match(workspace, /Minimum times each week/);
  assert.match(workspace, /Maximum times each week/);
});

test('Calisthenics plan creation uses the canonical selected-plan structure', () => {
  assert.match(plans, /function createPlan\(\)[\s\S]*?activateTopView\?\.\('plan',true\)[\s\S]*?startNewPlan\?\.\(\)/);
});

test('shared settings layout supports hidden state and narrow screens', () => {
  assert.match(css, /\.bl-routine-group-settings-panel\[hidden\]\{display:none!important\}/);
  assert.match(css, /\.bl-routine-group-settings-panel\{grid-template-columns:1fr\}/);
});

test('both systems load shared primitives before their group owner and shared composition', () => {
  for(const [page,owner] of [[skinPage,'skincare-routine-sitewide-v5.js'],[fitnessPage,'fitness-routine-groups-v2.js']]){
    const first=page.indexOf('baseline-routine-system.js');
    const groups=page.indexOf(owner);
    const last=page.indexOf('baseline-routine-coherence-v12.js');
    assert.ok(first>=0 && groups>first && last>groups);
    assert.doesNotMatch(page,/baseline-routine-groups-settings\.js/);
  }
});

test('shared live composition coalesces mutations and listens to owner events', () => {
  assert.match(coherence, /if \(!frame\) frame=global.requestAnimationFrame\(patch\)/);
  assert.match(coherence, /if \(!patching && mutations.some\(relevantMutation\)\) schedule\(\)/);
  assert.match(coherence, /baseline:skincare-routine-updated/);
  assert.match(coherence, /baseline:fitness-routine-groups-updated/);
});
