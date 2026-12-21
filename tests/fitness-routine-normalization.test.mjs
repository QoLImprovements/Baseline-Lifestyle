import { requirePhp } from './support/php-prerequisite.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const api = new URL('../systems/baseline-fitness/api/', import.meta.url);

test('both Fitness endpoints use the same routine schedule and text helpers', () => {
  for (const endpoint of ['routine_state.php', 'public_routine_v2.php']) {
    const source = readFileSync(new URL(endpoint, api), 'utf8');
    assert.ok(source.includes("require_once __DIR__ . '/routine_normalization.php';"));
    assert.match(source, /bl_fitness_routine_frequency\(/);
    assert.match(source, /bl_fitness_routine_text\(/);
    assert.doesNotMatch(source, /function bl_(?:public_fitness_v2|fitness_routine)_(?:frequency|text)\(/);
  }
});

test('Fitness schedule keeps bounds, legacy defaults and only approved fields', t => {
  if (!requirePhp(t)) return;
  const result = spawnSync('php', ['-r', `
    function bl_str_len($text) { return strlen($text); }
    require $argv[1];
    $samples = [null, ['mode'=>'unknown','timesPerWeek'=>20],
      ['mode'=>' DAYS ', 'days'=>['Sunday','Sunday',' Monday ','invalid'],
       'timesPerWeekMin'=>3,'timesPerWeekMax'=>2,'timesPerMonth'=>40,'private'=>'omit'],
      ['mode'=>'monthly','timesPerWeekMin'=>0,'timesPerWeekMax'=>8,'timesPerMonth'=>0]];
    echo json_encode(array_map('bl_fitness_routine_frequency', $samples));
  `, fileURLToPath(new URL('routine_normalization.php', api))], {encoding:'utf8'});
  assert.equal(result.status, 0, result.stderr);
  const schedule = (mode,days,min,max,month) => ({
    mode,days,timesPerWeek:min,timesPerWeekMin:min,timesPerWeekMax:max,timesPerMonth:month
  });
  assert.deepEqual(JSON.parse(result.stdout), [
    schedule('weekly',[],1,1,1), schedule('weekly',[],14,14,1),
    schedule('days',['Sunday','Monday'],3,3,31), schedule('monthly',[],1,8,1)
  ]);
});
