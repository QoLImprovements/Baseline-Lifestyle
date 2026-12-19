import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=path=>fs.readFileSync(new URL('../'+path, import.meta.url),'utf8');
const shared=read('sitewide/js/baseline-routine-system.js');
const skinPage=read('systems/baseline-natural-skincare/baseline-natural-skincare.html');
const skinCoherent=read('systems/baseline-natural-skincare/js/skincare-routine-sitewide-v5.js');
const skinRoutine=read('systems/baseline-natural-skincare/js/skincare-routine.js');
const productLibrary=read('systems/baseline-natural-skincare/js/skincare-product-library.js');
const fitnessPage=read('systems/baseline-fitness/baseline-fitness.html');
const summary=read('systems/baseline-fitness/js/fitness-routine-summary-v2.js');
const app=read('systems/baseline-fitness/js/baseline-fitness-app.js');

test('Skincare uses the shared group, product and expandable routine structure', () => {
  assert.ok(skinPage.indexOf('baseline-routine-system.js')>=0);
  assert.ok(skinPage.indexOf('skincare-routine-sitewide-v5.js')>skinPage.indexOf('baseline-routine-system.js'));
  assert.match(skinRoutine, /Product \/ Recipe<\/span><select[^>]+data-field="productSelection"/);
  assert.match(skinCoherent, /Product \/ Recipe: Choose…/);
  assert.match(skinCoherent, /data-skincare-step-toggle/);
  assert.match(productLibrary, /optgroup label="My Recipes"/);
  assert.match(productLibrary, /optgroup label="UK Product Library"/);
  assert.match(shared, /function setDisclosure/);
});

test('Fitness uses the same structural primitives and comprehensive summary template', () => {
  assert.ok(fitnessPage.indexOf('baseline-routine-system.js')>=0);
  assert.ok(fitnessPage.indexOf('fitness-routine-summary-v2.js')>fitnessPage.indexOf('baseline-routine-system.js'));
  assert.match(summary, /function exerciseCard/);
  assert.match(summary, /bl-fitness-summary-exercise-details/);
  assert.match(summary, /bl-routine-summary-grid/);
  assert.match(summary, /sessions\.filter\(\(session\)=>session\?\.status==='done'\)/);
  assert.match(summary, /Benefits and practical role/);
});

test('Fitness timed holds have one countdown owner and record achieved versus target duration', () => {
  assert.match(fitnessPage, /baseline-fitness-app\.js/);
  assert.doesNotMatch(fitnessPage, /fitness-timed-hold-targets-v2\.js/);
  assert.match(app, /Start Countdown/);
  assert.match(app, /Target complete\. This hold has been recorded\./);
  assert.match(app, /remaining <= 0 && !completed[\s\S]*?clearInterval\(timerInterval\)[\s\S]*?recordStep\('success', step.target\)/);
  assert.match(app, /function closeTimerModal\(\)[\s\S]*?clearInterval\(timerInterval\)/);
  assert.match(app, /step-hold-save[\s\S]*?recordStep\('success', field.value\)/);
  assert.match(app, /status:step.isTimed \? \(Number\(achieved\) >= Number\(step.target\) \? 'success' : 'failed'\)/);
  assert.doesNotMatch(app, /Hold to technical burnout \(guide/);
});
