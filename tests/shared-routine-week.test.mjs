import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const personal = read('systems/baseline-natural-skincare/js/skincare-routine-model.js');
const fitness = read('systems/baseline-fitness/js/fitness-routine-workspace-v2.js');
const shared = read('sitewide/js/baseline-routine-system.js');

test('Fitness, Personal Care counts and the calendar share all seven week starts', () => {
  const context = vm.createContext({
    Date, document:{addEventListener(){},documentElement:{setAttribute(){}}}
  });
  vm.runInContext(personal,context);
  const model = context.BASELINE_SKINCARE_ROUTINE_MODEL;
  assert.equal(model.weekBounds('2027-01-01').start,'2026-12-28');
  vm.runInContext(shared,context);
  const ui = context.BASELINE_RoutineSystem;
  // Exercise the private workspace adapter without booting the account controller.
  const adapter = fitness.match(/function weekBounds\(value\) \{[\s\S]*?\n  \}/)[0];
  const fitnessWeek = vm.runInContext(
    '(global,localDate,isoDate)=>(' + adapter + ')',context
  )(context,ui.localDate,ui.isoDate);
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  for (const [index,startDay] of days.entries()) {
    ui.writeSettings({startDay});
    for (const date of ['2027-01-01','2026-03-29','2026-10-25']) {
      const cal = ui.weekBounds(date);
      const fit = fitnessWeek(date);
      const care = model.weekBounds(date);
      assert.equal(cal.start.getDay(),index);
      assert.equal(fit.start,ui.isoDate(cal.start));
      assert.equal(fit.end,ui.isoDate(cal.end));
      assert.equal(fit.startDate.getTime(),cal.start.getTime());
      assert.equal(fit.endDate.getTime(),cal.end.getTime());
      assert.equal(care.start,fit.start);
      assert.equal(care.end,fit.end);
      for (const offset of [-1,0,6,7]) {
        const day = new Date(cal.start);
        day.setDate(day.getDate()+offset);
        const logs = {[ui.isoDate(day)]:{a:{completed:true}}};
        assert.equal(model.completedCountForWeek('a',date,logs),Number(offset===0||offset===6));
      }
    }
  }
});

test('Training overview uses the same first day for current and previous weeks', () => {
  class FixedDate extends Date {
    constructor(...args) { super(...(args.length ? args : [2027,0,1,12])); }
  }
  const source = read('systems/baseline-fitness/js/fitness-routine-summary-v2.js');
  const overview = source.match(/function weeklyTrainingOverview\(\) \{[\s\S]*?\n  \}/)[0];
  const context = vm.createContext({
    Date:FixedDate, document:{addEventListener(){},documentElement:{setAttribute(){}}}
  });
  vm.runInContext(shared,context);
  const ui = context.BASELINE_RoutineSystem;
  const render = vm.runInContext('(global,routineState,esc)=>(' + overview + ')',context)(
    context,()=>({}),String
  );
  for (const startDay of ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']) {
    ui.writeSettings({startDay});
    const {start} = ui.weekBounds(new FixedDate());
    const before = new FixedDate(start);
    before.setDate(before.getDate()-1);
    context.BASELINE_FITNESS_WORKOUT_RECORDS = {getAll:()=>[
      {status:'done',section:'sports',date:ui.isoDate(start),durationMinutes:25},
      {status:'done',section:'sports',date:ui.isoDate(before),durationMinutes:40}
    ]};
    const html = render();
    assert.ok(html.includes('1 completed sessions'));
    assert.ok(html.includes('25 minutes (where entered)'));
    assert.equal(html.split('<strong>1 sessions</strong>').length-1,2);
  }
});
