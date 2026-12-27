import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const url = path => new URL(`../${path}`, import.meta.url);
const read = path => readFileSync(url(path), 'utf8');

const groups = read('systems/baseline-natural-skincare/js/skincare-routine-sitewide-v5.js');
const groupApi = read('systems/baseline-natural-skincare/api/routine_groups.php');
const coherence = read('sitewide/js/baseline-routine-coherence-v12.js');
const css = read('systems/baseline-natural-skincare/css/skincare-routine-sitewide-v4.css');

test('group settings and effective schedule have one direct owner, not optional overrides', () => {
  assert.match(groups,/<span>Group time<\/span><select data-group-field=\"timeOfDay\"/);
  assert.match(groups,/<span>Group frequency<\/span><select data-group-field=\"frequencyMode\"/);
  assert.doesNotMatch(groups,/Set time for this group|Set “How often” for this group|data-group-title|groupSettingEnabled|applyTime|applyFrequency/);
  assert.doesNotMatch(groupApi,/applyTime|applyFrequency/);
  assert.match(groups,/copy\.frequency=MODEL\.normaliseFrequency\(group\.frequency\)/);
  assert.match(groups,/copy\.timeOfDay=group\.timeOfDay/);
  assert.match(groups,/if \(group\.frequency\.mode!=='days'\) return ''/);
  assert.match(groups,/if \(group\.frequency\.mode!=='weekly'\) return ''/);
  assert.match(groups,/frequency:\{ mode:'daily',days:\[\],timesPerWeek:1 \}/);
});

test('a grouped routine step cannot expose its own time, frequency, days or weekly count', () => {
  assert.match(groups,/if \(frequencyField\) frequencyField\.hidden=Boolean\(group\)/);
  assert.match(groups,/if \(timeField\) timeField\.hidden=Boolean\(group\)/);
  assert.match(groups,/if \(days\) days\.hidden=Boolean\(group\) \|\| itemFrequency\.mode!=='days'/);
  assert.match(groups,/if \(weekly\) weekly\.hidden=Boolean\(group\) \|\| itemFrequency\.mode!=='weekly'/);
  assert.doesNotMatch(css,/\.routine-group-setting/);
});

test('Skincare Summary uses stable group identities and a stable full-library preview', () => {
  const groupsAt=coherence.indexOf('optgroup label="My Routine — Routine Groups"');
  const individualAt=coherence.indexOf('optgroup label="My Routine — Routine Steps"');
  const catalogueAt=coherence.indexOf('\${libraryOptions}',individualAt);
  assert.ok(groupsAt>=0 && individualAt>groupsAt && catalogueAt>individualAt);
  assert.match(groups,/data-summary-group=\"\$\{esc\(group\.id\)\}\"/);
  assert.match(groups,/data-summary-group=\"individual\"/);
  assert.match(coherence,/const stableId=String\(section\.dataset\.summaryGroup \|\| ''\)/);
  assert.match(coherence,/visible=stableId===value\.slice\(6\)/);
  assert.match(coherence,/actions:actions\.slice\(\).sort/);
  assert.match(coherence,/Routine Library — \$/);
  assert.match(coherence,/value="catalogue:\$\{esc\(action.id\)\}/);
  assert.doesNotMatch(coherence,/!ownedActionIds\.has/);
  assert.match(coherence,/preview\.dataset\.signature===signature/);
  assert.match(coherence,/target\.closest\?\.\('\.bl-routine-summary-catalogue'\)/);
});
