import { versionedAssetUrl } from '../tools/shared-asset-versions.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const app=fs.readFileSync(new URL('../systems/baseline-fitness/js/baseline-fitness-app.js',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('../systems/baseline-fitness/baseline-fitness.html',import.meta.url),'utf8');

test('completed workout refreshes canonical plan state before Routine Log renders',() => {
  const capture=app.indexOf('const completedSession = { planId:current.planId, sessionIndex:context.sessionIndex, completionDate };');
  const refresh=app.indexOf('await global.BASELINE_fitnessPlans?.refresh?.();',capture);
  const render=app.indexOf('global.BASELINE_fitnessRoutine?.render?.();',refresh);
  const event=app.indexOf("baseline:fitness-workout-completed",render);
  assert.ok(capture>=0,'completed session identity must be captured before current progress advances');
  assert.ok(refresh>capture,'shared plan cache must refresh after completion');
  assert.ok(render>refresh,'Routine Log must render only after refreshed plan state is available');
  assert.ok(event>render,'completion event must describe the captured completed session after the refreshed render');
});

test('attribution fix is cache-busted so browsers cannot keep the stale completion runtime',() => {
  assert.ok(html.includes(versionedAssetUrl('/systems/baseline-fitness/js/baseline-fitness-app.js')));
});
