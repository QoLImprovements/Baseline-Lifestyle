const { test, expect } = require('@playwright/test');

const { fulfillJson } = require('./support/browser-fixtures.cjs');

function todayIso() {
  return new Date().toISOString().slice(0,10);
}

async function mockAccountApis(page, onFitnessSave) {
  const skincareWrites=[];
  let skincareRevision=7;
  let skincareGroups=[
    { id:'browser-group', title:'Preparation', collapsed:false, applyFrequency:false, applyTime:false, timeOfDay:'anytime' },
    { id:'browser-cleanse-group', title:'Cleanse and Protect', collapsed:false, applyFrequency:false, applyTime:false, timeOfDay:'anytime' }
  ];
  let skincareAssignments={ 'browser-facial-steam':'browser-group', 'browser-oil-cleanse':'browser-cleanse-group' };
  let fitnessRevision=11;
  let fitnessGroups=[];
  let fitnessAssignments={};
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname;
    if (pathname.endsWith('/auth_providers.php')) return fulfillJson(route, { ok:true, providers:{ password:true, google:false } });
    if (pathname.endsWith('/me.php')) return fulfillJson(route, { ok:true, authed:true, name:'Routine Test', email:'routine@example.test', user:{ name:'Routine Test', email:'routine@example.test' }, providers:{ password:true, google:false } });

    if (pathname.endsWith('/routine_state.php') && url.searchParams.get('list') === 'public') {
      return fulfillJson(route, { ok:true, profiles:['Public Peter'] });
    }
    if (pathname.includes('/baseline-natural-skincare/') && pathname.endsWith('/public_routine_v2.php') && url.searchParams.get('name') === 'Public Peter') {
      return fulfillJson(route, {
        ok:true,
        publicRoutine:{
          owner:'Public Peter',
          routine:[{
            id:'public-facial-steam', actionId:'facial-steam', title:'Facial Steam', timeOfDay:'morning',
            frequency:{ mode:'daily', days:[], timesPerWeek:1 }, benefit:'Preparation before later skincare steps.'
          }],
          logs:{ [todayIso()]:{ 'public-facial-steam':{ completed:true, completedAt:new Date().toISOString() } } },
          groups:[{ id:'public-prep', title:'Preparation', applyFrequency:false, applyTime:false }],
          assignments:{ 'public-facial-steam':'public-prep' }
        }
      });
    }
    if (pathname.includes('/baseline-fitness/') && pathname.endsWith('/public_routine_v2.php') && url.searchParams.get('name') === 'Public Peter') {
      return fulfillJson(route, {
        ok:true,
        publicRoutine:{
          owner:'Public Peter',
          plans:[{
            planId:101,
            planJson:{
              name:'Core Calisthenics', scheduleMode:'weekly-count', frequency:'1x', frequencyMin:1, frequencyRangeMax:3, sessions:3,
              items:[{ exercise:'Elbow Plank', baseline:90, sets:1, repIncrease:0, progressionMode:'timed-hold' }]
            },
            sessions:[
              { sessionIndex:1, scheduledDate:'', status:'done', completedAt:new Date().toISOString() },
              { sessionIndex:2, scheduledDate:'', status:'planned', completedAt:null },
              { sessionIndex:3, scheduledDate:'', status:'planned', completedAt:null }
            ]
          }],
          activities:[{
            id:'public-hatha-yoga', activityId:'hatha-yoga', name:'Hatha Yoga', section:'other',
            timeOfDay:'evening', frequency:{ mode:'weekly', days:[], timesPerWeek:1 }, notes:'Mobility and controlled breathing'
          }],
          logs:{ [todayIso()]:{ 'public-hatha-yoga':{ completed:true, completedAt:new Date().toISOString() } } },
          groups:[{ id:'public-recovery', title:'Recovery and Mobility' },{ id:'public-training', title:'Training' }],
          assignments:{ 'activity:public-hatha-yoga':'public-recovery', 'plan:101':'public-training' }
        }
      });
    }
    if (pathname.includes('/baseline-natural-skincare/') && pathname.endsWith('/routine_state.php')) {
      if (route.request().method() === 'POST') skincareRevision += 1;
      return fulfillJson(route, {
        ok:true,
        revision:skincareRevision,
        visibility:'private',
        routine:[{
          id:'browser-facial-steam', actionId:'facial-steam', title:'Facial Steam', timeOfDay:'anytime',
          frequency:{ mode:'daily', days:[], timesPerWeek:1 }, benefitMode:'comprehensive', notes:''
        },{
          id:'browser-oil-cleanse', actionId:'anhydrous-oil-cleanse', title:'Anhydrous Oil Cleanse', timeOfDay:'evening',
          frequency:{ mode:'daily', days:[], timesPerWeek:1 }, benefitMode:'comprehensive', notes:''
        }],
        logs:{},
        groups:skincareGroups,
        assignments:skincareAssignments
      });
    }
    if (pathname.includes('/baseline-natural-skincare/') && pathname.endsWith('/routine_groups.php')) {
      if (route.request().method() === 'POST') {
        const payload=route.request().postDataJSON();
        if (payload.expectedRevision!==skincareRevision) return fulfillJson(route,{ok:false,error:'revision_conflict',revision:skincareRevision},409);
        skincareWrites.push(payload);
        skincareGroups=Array.isArray(payload.groups)?payload.groups:skincareGroups;
        skincareAssignments=payload.assignments && typeof payload.assignments==='object'?payload.assignments:skincareAssignments;
        skincareRevision += 1;
      }
      return fulfillJson(route, { ok:true, revision:skincareRevision, hasState:true, groups:skincareGroups, assignments:skincareAssignments });
    }
    if (pathname.includes('/baseline-fitness/') && pathname.endsWith('/routine_state.php')) {
      return fulfillJson(route, {
        ok:true,
        revision:fitnessRevision,
        visibility:'private',
        activities:[{
          id:'browser-hatha-yoga', activityId:'hatha-yoga', name:'Hatha Yoga', section:'other', timeOfDay:'anytime',
          frequency:{ mode:'weekly', days:[], timesPerWeek:1 }, targetMetrics:{ durationMinutes:30, intensity:'Moderate' }, notes:'Mobility and controlled breathing'
        },{
          id:'browser-easy-run', activityId:'outdoor-running', name:'Easy Run', section:'cardio', timeOfDay:'morning',
          frequency:{ mode:'weekly', days:[], timesPerWeek:1 }, targetMetrics:{ durationMinutes:20 }, notes:'Easy aerobic work'
        }],
        logs:{}
      });
    }
    if (pathname.includes('/baseline-fitness/') && pathname.endsWith('/routine_groups.php')) {
      if (route.request().method() === 'POST') {
        const payload=route.request().postDataJSON();
        if(onFitnessSave) await onFitnessSave(payload);
        fitnessGroups=Array.isArray(payload.groups)?payload.groups:fitnessGroups;
        fitnessAssignments=payload.assignments && typeof payload.assignments==='object'?payload.assignments:fitnessAssignments;
        fitnessRevision += 1;
      }
      return fulfillJson(route, { ok:true, revision:fitnessRevision, hasState:fitnessGroups.length>0, groups:fitnessGroups, assignments:fitnessAssignments });
    }
    if (pathname.includes('/api/')) return fulfillJson(route, { ok:false, error:'not_logged_in' }, 401);
    return route.continue();
  });
  return { skincareWrites };
}

async function expectPublicCompletionReadOnly(result) {
  const checks = result.locator('.bl-public-readonly-check input[type="checkbox"]');
  await expect(checks.first()).toBeDisabled();
  await expect(result.locator('.bl-public-readonly-check input:enabled')).toHaveCount(0);
}

async function expectFullWidthWeekRows(page, selector) {
  const rows = page.locator(selector);
  await expect(rows).toHaveCount(7);
  await expect(rows.first()).toBeVisible();
  const widths = await rows.evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().width)));
  expect(new Set(widths).size).toBe(1);
  expect(widths[0]).toBeGreaterThan(500);
}

test('Skincare uses stable saved groups, one control set and the shared public viewer', async ({ page }) => {
  const { skincareWrites } = await mockAccountApis(page);
  await page.goto('/systems/baseline-natural-skincare/baseline-natural-skincare.html#tab=routine', { waitUntil:'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => ({ local:localStorage.length, session:sessionStorage.length }))).toEqual({ local:0, session:0 });
  await expect(page.locator('#routine')).toHaveClass(/active/);
  await expect(page.locator('html')).not.toHaveAttribute('data-skincare-routine-booting','true');

  const groupSections = page.locator('#routineLogItems > .routine-log-group');
  await expect(groupSections).toHaveCount(2);
  await expect(groupSections.nth(0)).toContainText('Preparation');
  await expect(groupSections.nth(1)).toContainText('Cleanse and Protect');
  await expect(page.locator('#routineLogItems .routine-log-item .bl-v4-number:visible')).toHaveCount(0);

  const groupCheckbox = groupSections.nth(0).locator('[data-routine-group-complete]');
  await expect(groupCheckbox).toBeVisible();
  await expect(groupSections.nth(0).locator('.routine-log-group-head')).not.toContainText(/Complete group/i);

  const checkbox = page.locator('[data-log-complete="browser-facial-steam"]');
  await checkbox.check();
  await expect(page.locator('[data-log-complete="browser-facial-steam"]')).toBeChecked();

  await page.locator('[data-routine-view="plan"]').click();
  const firstPlanGroup = page.locator('.routine-plan-group[data-plan-group="browser-group"]');
  await expect(firstPlanGroup).toBeVisible();
  await expect(firstPlanGroup.locator('.routine-item .bl-v4-number:visible')).toHaveCount(0);
  const groupSettings = firstPlanGroup.locator('[data-plan-group-settings="browser-group"]');
  await groupSettings.click();
  await expect(groupSettings).toHaveAttribute('aria-expanded','true');
  const timeSelect = firstPlanGroup.locator('[data-group-field="timeOfDay"][data-group-id="browser-group"]');
  await expect(timeSelect).toBeVisible();
  await timeSelect.selectOption('evening');
  await expect(timeSelect).toHaveValue('evening');
  await expect.poll(()=>skincareWrites.some(write=>write.groups.some(group=>group.id==='browser-group' && group.timeOfDay==='evening'))).toBe(true);
  const frequencySelect = firstPlanGroup.locator('[data-group-field="frequencyMode"]');
  await frequencySelect.selectOption('weekly');
  const weekly = firstPlanGroup.locator('[data-group-field="timesPerWeek"]');
  await expect(weekly).toBeVisible();
  await weekly.fill('2');
  await weekly.blur();
  await expect.poll(()=>skincareWrites.some(write=>write.groups.some(group=>group.id==='browser-group' && group.frequency.mode==='weekly' && group.frequency.timesPerWeek===2))).toBe(true);
  await expect(firstPlanGroup.locator('[data-group-day]:visible')).toHaveCount(0);

  const groupedStep = firstPlanGroup.locator('[data-routine-item="browser-facial-steam"]');
  const stepToggle = groupedStep.locator('[data-skincare-step-toggle]');
  if (await stepToggle.getAttribute('aria-expanded')!=='true') await stepToggle.click();
  await expect(stepToggle).toHaveAttribute('aria-expanded','true');
  await expect(groupedStep.locator('[data-routine-group-select]')).toBeVisible();
  for(const field of ['timeOfDay','frequencyMode']){
    await expect(groupedStep.locator(`[data-field="${field}"]`)).toBeHidden();
    await expect(groupedStep.locator(`[data-field="${field}"]`)).toBeDisabled();
  }
  await expect(groupedStep.locator('.routine-days')).toBeHidden();
  await expect(groupedStep.locator('.routine-weekly')).toBeHidden();

  const settingsGrid = firstPlanGroup.locator('.routine-plan-group-settings-grid');
  const originalViewport = page.viewportSize();
  if(originalViewport){
    try {
      await page.setViewportSize({width:1280,height:900});
      await expect.poll(()=>settingsGrid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(2);
      await page.setViewportSize({width:390,height:844});
      await expect.poll(()=>settingsGrid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(1);
    } finally { await page.setViewportSize(originalViewport); }
  }

  await page.locator('[data-routine-view="summary"]').click();
  await expect(page.locator('#skinRoutineSummaryFilter')).toHaveCount(1);
  const filter = page.locator('#skinRoutineSummaryFilter');
  await filter.selectOption('group:browser-group');
  await expect(page.locator('#routineSummary .routine-summary-group:visible')).toHaveCount(1);
  await expect(page.locator('#routineSummary .routine-summary-item:visible strong').first()).toHaveText('Facial Steam');
  await expect(page.locator('#routineSummary .routine-summary-item:visible')).toContainText('Evening');
  await expect(page.locator('#routineSummary .routine-summary-item:visible')).toContainText('2× each week');
  const optgroups = await filter.locator('optgroup').evaluateAll(nodes=>nodes.map(node=>node.label));
  expect(optgroups.slice(0,2)).toEqual(['My Routine — Routine Groups','My Routine — Routine Steps']);
  expect(optgroups.slice(2).every(label=>label.startsWith('Routine Library — '))).toBe(true);
  const libraryIds = await filter.locator('option[value^="catalogue:"]').evaluateAll(nodes=>nodes.map(node=>node.value.slice(10)).sort());
  const modelIds = await page.evaluate(()=>window.BASELINE_SKINCARE_ROUTINE_MODEL.ACTIONS.filter(action=>action.id).map(action=>String(action.id)).sort());
  expect(libraryIds).toEqual(modelIds);
  await filter.selectOption('catalogue:facial-steam');
  const preview = page.locator('#routineSummary .bl-routine-summary-catalogue');
  await expect(preview).toBeVisible();
  await expect(preview).toContainText('Facial Steam');
  await expect(preview).toContainText('Routine Library');
  await expect(page.locator('#routineSummary .routine-summary-group:not(.bl-routine-summary-catalogue):visible')).toHaveCount(0);
  await filter.selectOption('item:browser-facial-steam');
  await expect(preview).toHaveCount(0);
  await expect(page.locator('#routineSummary .routine-summary-item:visible strong')).toHaveText('Facial Steam');
  await filter.selectOption('all');
  await expect(page.locator('#routineSummary .routine-summary-item:visible')).toHaveCount(2);

  await page.locator('[data-routine-view="public"]').click();
  await expect(page.locator('#routineVisibility')).toHaveCount(1);
  await expect(page.locator('#publicRoutineName')).toHaveCount(1);
  await page.locator('#publicRoutineName').selectOption('Public Peter');
  await expect(page.locator('#publicRoutineResult .bl-public-routine-viewonly-nav [data-public-view]')).toHaveCount(3);
  await expectPublicCompletionReadOnly(page.locator('#publicRoutineResult'));
  await expect(page.locator('#publicRoutineResult .routine-calendar-card')).toBeVisible();
  await page.locator('#publicRoutineResult [data-public-view="summary"]').click();
  await expect(page.locator('#publicRoutineResult')).toContainText('Benefits and practical role');
  await expect(page.locator('#publicRoutineResult')).toContainText('Facial Steam');

  await page.locator('[data-routine-view="log"]').click();
  await page.reload({ waitUntil:'domcontentloaded' });
  await expect(page.locator('[data-routine-view="log"]')).toHaveAttribute('aria-selected','true');
  await page.locator('[data-skincare-calendar-view="week"]').click();
  await expectFullWidthWeekRows(page, '#routineCalendarGrid.bl-routine-week-list .bl-routine-day-row');
});

test('Fitness uses one four-view structure, grouping, compact Log and faithful public views', async ({ page }) => {
  const release=Promise.withResolvers();
  const writes=[];
  await mockAccountApis(page,async payload=>{
    writes.push(payload);
    if(writes.length===1){
      await release.promise;
    }
  });
  await page.goto('/baseline-fitness/my-routine', { waitUntil:'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => ({ local:localStorage.length, session:sessionStorage.length }))).toEqual({ local:0, session:0 });
  await expect(page.locator('html')).not.toHaveAttribute('data-fitness-routine-booting','true');
  await expect(page).toHaveURL(/\/baseline-fitness\/my-routine/);

  const topTabs = page.locator('.fitness-routine-subtabs > [data-fitness-routine-view]');
  await expect(topTabs).toHaveCount(4);
  expect(await topTabs.allTextContents()).toEqual(['Routine Log','Routine Summary','Routine Plan','Public Routines']);

  const yogaLog = page.locator('.fitness-routine-log-item').filter({ hasText:'Hatha Yoga' });
  const yogaDetails = yogaLog.locator('.fitness-log-details-panel');
  const yogaToggle = yogaLog.locator('[data-fitness-log-details-toggle]');
  await expect(yogaToggle).toBeVisible();
  await expect(yogaDetails).toBeHidden();
  await yogaToggle.click();
  await expect(yogaDetails).toBeVisible();
  await yogaToggle.click();
  await expect(yogaDetails).toBeHidden();

  await page.locator('[data-fitness-routine-view="plan"]').click();
  const planCards = page.locator('details[data-fitness-plan-card]');
  await expect(planCards).toHaveCount(4);
  await expect(page.locator('.fitness-routine-plan-tabs, [data-fitness-plan-view]')).toHaveCount(0);
  expect(await planCards.locator(':scope > summary > span').allTextContents()).toEqual(['Calisthenics','Cardio','Other Fitness Activity','Sports']);

  const otherCard=page.locator('details[data-fitness-plan-card="other"]');
  await otherCard.locator(':scope > summary').click();
  await expect(otherCard).toHaveAttribute('open','');
  await expect.poll(()=>new URL(page.url()).pathname).toBe('/baseline-fitness/my-routine/plan');
  const groupCard = page.locator('details[data-v4-group-card="global"]');
  await expect(groupCard).toBeVisible();
  if (!(await groupCard.evaluate((element) => element.open))) {
    await groupCard.locator(':scope > summary').click();
  }
  await expect(groupCard).toHaveAttribute('open','');
  await groupCard.locator('[data-v4-group-name="global"]').fill('Recovery and Mobility');
  await groupCard.locator('[data-v4-create-group="global"]').click();
  await expect(groupCard.locator('[data-v4-group-select]')).toContainText('1. Recovery and Mobility');

  const activityCard = page.locator('[data-activity-card="browser-hatha-yoga"]');
  await expect(activityCard).toBeVisible();
  await expect(activityCard.locator('.bl-v4-number[data-v4-individual-number]:visible')).toHaveText('2');
  // Hold the group creation response until the user has assigned an activity.
  try {
    await expect.poll(()=>writes.length).toBe(1);
    await groupCard.locator('[data-v4-group-activity]').first().selectOption('activity:browser-hatha-yoga');
  } finally {
    release.resolve();
  }
  await expect.poll(()=>writes[1]?.assignments?.['activity:browser-hatha-yoga']).toBe(writes[0].groups[0].id);
  expect(writes[1].expectedRevision).toBe(writes[0].expectedRevision+1);
  await expect(activityCard.locator('.bl-v4-number[data-v4-individual-number]:visible')).toHaveCount(0);

  await page.locator('[data-fitness-routine-view="log"]').click();
  const savedGroup = page.locator('#fitnessRoutineLogItems > [data-fitness-routine-log-group]').filter({ hasText:'Recovery and Mobility' });
  await expect(savedGroup).toBeVisible();
  await expect(savedGroup.locator('[data-fitness-log-complete="browser-hatha-yoga"]')).toBeVisible();
  await expect(savedGroup.locator('.bl-fitness-log-isolated-number:visible')).toHaveCount(0);
  const ungroupedRun = page.locator('#fitnessRoutineLogItems .bl-fitness-log-individual-item').filter({ hasText:'Easy Run' });
  await expect(ungroupedRun.locator('.bl-fitness-log-isolated-number')).toHaveText('2');
  await page.reload({ waitUntil:'domcontentloaded' });
  await expect(savedGroup.locator('[data-fitness-log-complete="browser-hatha-yoga"]')).toBeVisible();

  await page.locator('[data-fitness-routine-view="summary"]').click();
  const summaryFilter = page.locator('#fitnessSummaryGroupFilter');
  await summaryFilter.selectOption({ label:'G1 · Recovery and Mobility' });
  await expect(page.locator('#fitnessExerciseSummary .fitness-exercise-summary-item:visible')).toHaveCount(1);
  await expect(page.locator('#fitnessExerciseSummary .fitness-exercise-summary-item:visible')).toContainText('Hatha Yoga');
  await expect(page.locator('#fitnessExerciseSummary .fitness-exercise-summary-item:visible')).toContainText('Relevant session measures');

  await page.locator('[data-fitness-routine-view="public"]').click();
  await expect(page.locator('#fitnessRoutineVisibility')).toHaveCount(1);
  await expect(page.locator('#fitnessPublicRoutineName')).toBeEnabled();
  await page.locator('#fitnessPublicRoutineName').selectOption('Public Peter');
  await page.locator('#fitnessViewPublicRoutine').click();
  await expect(page.locator('#fitnessPublicRoutineResult .bl-public-routine-viewonly-nav [data-public-view]')).toHaveCount(3);
  await expectPublicCompletionReadOnly(page.locator('#fitnessPublicRoutineResult'));
  await expect(page.locator('#fitnessPublicRoutineResult .fitness-calendar-card')).toBeVisible();
  await expect(page.locator('#fitnessPublicRoutineResult')).toContainText('Recovery and Mobility');
  await expect(page.locator('#fitnessPublicRoutineResult')).toContainText('Training');
  await page.locator('#fitnessPublicRoutineResult [data-public-view="summary"]').click();
  await expect(page.locator('#fitnessPublicRoutineResult')).toContainText('Benefits and practical role');
  await expect(page.locator('#fitnessPublicRoutineResult')).toContainText('Mobility and controlled breathing');
  await expect(page.locator('#fitnessPublicRoutineResult')).toContainText('Builds progressive bodyweight strength and muscular endurance');
  await page.locator('#fitnessPublicRoutineResult [data-public-view="plan"]').click();
  await expect(page.locator('#fitnessPublicRoutineResult')).toContainText('Core Calisthenics');
  await expect(page.locator('#fitnessPublicRoutineResult')).toContainText('1. Elbow Plank');
  await expect(page.locator('#fitnessPublicRoutineResult')).toContainText('1/3 sessions completed');

  await page.locator('[data-fitness-routine-view="log"]').click();
  await page.reload({ waitUntil:'domcontentloaded' });
  await expect(page.locator('[data-fitness-routine-view="log"]')).toHaveAttribute('aria-selected','true');
  await page.locator('[data-calendar-view="week"]').click();
  await expectFullWidthWeekRows(page, '#fitnessCalendarGrid.week-view > .fitness-calendar-day');
});
