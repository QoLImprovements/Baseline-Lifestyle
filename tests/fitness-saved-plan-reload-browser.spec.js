const { test, expect } = require('@playwright/test');

const { fulfillJson, chooseExercise, saveTwoSessionPlan, openFitnessPlanCard } = require('./support/browser-fixtures.cjs');

function isoOffset(days) {
  const date = new Date();
  date.setHours(12,0,0,0);
  date.setDate(date.getDate()+days);
  return date.toISOString().slice(0,10);
}

async function diagnosticState(page, phase) {
  const state = await page.evaluate(() => {
    const section = document.querySelector('#my-plan');
    const shell = document.querySelector('.fitness-routine-shell');
    const calisthenics = document.querySelector('[data-fitness-routine-panel="calisthenics"]');
    const saved = document.querySelector('#myPlanSavedWrap');
    const generator = document.querySelector('#myPlanGeneratorWrap');
    const activeSubview = document.querySelector('.fitness-routine-subtabs [data-fitness-routine-view][aria-selected="true"]');
    const activePlanSubview = document.querySelector('details[data-fitness-plan-card][open]');
    const styles = (element) => {
      if (!element) return null;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return { hidden:Boolean(element.hidden), display:style.display, visibility:style.visibility, width:Math.round(rect.width), height:Math.round(rect.height) };
    };
    return {
      href:location.href,
      readyState:document.readyState,
      initialTab:document.documentElement.getAttribute('data-initial-fitness-tab'),
      section:Boolean(section), sectionState:styles(section), shell:Boolean(shell), shellState:styles(shell),
      calisthenics:Boolean(calisthenics), calisthenicsState:styles(calisthenics),
      saved:Boolean(saved), savedState:styles(saved), generator:Boolean(generator), generatorState:styles(generator),
      activeSubview:activeSubview?.dataset.fitnessRoutineView || '',
      activePlanSubview:activePlanSubview?.dataset.fitnessPlanCard || '',
      flags:{
        workspace:Boolean(window.__BASELINE_FITNESS_ROUTINE_WORKSPACE_V2__),
        structure:Boolean(window.__BASELINE_FITNESS_ROUTINE_STRUCTURE_V6__),
        coherence:Boolean(window.__BASELINE_ROUTINE_COHERENCE_V12__),
        policy:Boolean(window.__BASELINE_FITNESS_LIVE_POLICY_V4__),
        app:Boolean(window.BASELINE_FITNESS_DEBUG),
        routineApi:Boolean(window.BASELINE_fitnessRoutine)
      }
    };
  });
  console.log(`FITNESS_SAVE_RELOAD_${phase}=${JSON.stringify(state)}`);
  return state;
}

test('Fitness saves, summarises, reloads and creates another plan without unstable text', async ({ page }) => {
  let savedPlan = null;
  const pageErrors = [];
  const failedRequests = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('requestfailed', (request) => failedRequests.push({ url:request.url(), error:request.failure()?.errorText || '' }));

  await page.route('**/*', async (route) => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;
    if (pathname.endsWith('/auth_providers.php')) return fulfillJson(route, { ok:true, providers:{ password:true, google:false } });
    if (pathname.endsWith('/me.php')) return fulfillJson(route, { ok:true, authed:true, name:'Release Test', email:'release@example.test', user:{ name:'Release Test', email:'release@example.test' } });
    if (pathname.endsWith('/get_plan.php')) return fulfillJson(route, savedPlan
      ? { ok:true, hasPlan:true, planId:41, planJson:savedPlan, sessions:[], progress:null }
      : { ok:true, hasPlan:false });
    if (pathname.endsWith('/list_plans.php')) return fulfillJson(route, savedPlan
      ? { ok:true, plans:[{ planId:41, name:'Calisthenics Plan 1', planJson:savedPlan, sessions:[], progress:{ done:0, total:Number(savedPlan.sessions || 2) } }] }
      : { ok:true, plans:[] });
    if (pathname.endsWith('/save_plan.php')) {
      const payload = request.postDataJSON();
      savedPlan = payload.planJson;
      return fulfillJson(route, { ok:true, planId:41 });
    }
    if (pathname.endsWith('/list_profiles.php')) return fulfillJson(route, { ok:true, profiles:[] });
    if (pathname.endsWith('/achievements.php')) return fulfillJson(route, { ok:true, achievements:[] });
    if (pathname.endsWith('/voice_settings.php')) return fulfillJson(route, { ok:true, revision:1, settings:{} });
    if (pathname.endsWith('/fitness_state.php')) return fulfillJson(route, { ok:true, revision:1, profile:null, activeWorkout:null, progressionHistory:{ outcomes:[], failures:[] }, selectedPlanId:savedPlan ? 41 : 0 });
    if (pathname.endsWith('/routine_state.php')) return fulfillJson(route, { ok:true, hasRoutine:false, visibility:'private', activities:[], logs:{} });
    if (pathname.endsWith('/routine_groups.php')) return fulfillJson(route, { ok:true, hasState:false, groups:[], assignments:{} });
    if (pathname.includes('/api/')) return fulfillJson(route, { ok:true });
    return route.continue();
  });

  await page.goto('/baseline-fitness/my-plan', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_FITNESS_DEBUG));
  await page.locator('.tab[data-target="my-plan"]').click();
  await page.locator('[data-fitness-routine-view="plan"]').click();
  await openFitnessPlanCard(page,'calisthenics');
  await expect(page.locator('#myPlanGeneratorWrap')).toBeVisible();

  await chooseExercise(page, 'Knee Push-Ups');
  await saveTwoSessionPlan(page, () => savedPlan);
  await diagnosticState(page, 'BEFORE_RELOAD');

  await page.reload({ waitUntil:'domcontentloaded' });
  await expect(page.locator('#myPlanSavedWrap .calisthenics-saved-plan-summary')).toContainText('Progress: 0/2');
  const after = await diagnosticState(page, 'AFTER_RELOAD');

  expect(after.href).toMatch(/\/baseline-fitness\/my-routine\/plan$/);
  expect(after.activeSubview).toBe('plan');
  expect(['','calisthenics']).toContain(after.activePlanSubview);
  expect(after.flags.workspace).toBe(true);
  expect(after.flags.structure).toBe(true);
  expect(after.flags.coherence).toBe(true);
  expect(after.flags.policy).toBe(true);
  expect(pageErrors).toEqual([]);
  expect(failedRequests).toEqual([]);
  await openFitnessPlanCard(page,'calisthenics');
  await expect(page.locator('#myPlanSavedWrap')).toBeVisible();
  await expect(page.locator('#myPlanSavedWrap .calisthenics-saved-plan-summary')).toContainText('Progress: 0/2');

  await page.locator('[data-fitness-routine-view="summary"]').click();
  const planCard = page.locator('#fitnessExerciseSummary .fitness-exercise-summary-item', { hasText:'Knee Push-Ups' });
  await expect(planCard).toBeVisible();
  await expect(planCard).toContainText('Knee Push-Ups');
  await expect(planCard).not.toContainText('Everyday activities this supports');
  await expect(planCard).not.toContainText('What this exercise develops');
  await expect(planCard).not.toContainText('How to perform it');

  const stability = await planCard.evaluate(async (card) => {
    const title = card.querySelector('strong');
    if (!title) return { mutations:-1, text:'', xSpread:999, ySpread:999, widthSpread:999 };
    let mutations = 0;
    const observer = new MutationObserver((records) => { mutations += records.length; });
    observer.observe(title, { childList:true, subtree:true, characterData:true });
    const samples = [];
    for (let index=0; index<24; index+=1) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const rect = title.getBoundingClientRect();
      samples.push({ x:rect.x, y:rect.y, width:rect.width });
    }
    await new Promise((resolve) => setTimeout(resolve,250));
    observer.disconnect();
    const spread = (key) => Math.max(...samples.map((sample) => sample[key])) - Math.min(...samples.map((sample) => sample[key]));
    return { mutations, text:title.textContent, xSpread:spread('x'), ySpread:spread('y'), widthSpread:spread('width') };
  });
  expect(stability.mutations).toBe(0);
  expect(stability.xSpread).toBeLessThanOrEqual(1);
  expect(stability.ySpread).toBeLessThanOrEqual(1);
  expect(stability.widthSpread).toBeLessThanOrEqual(1);


  const filter = page.locator('#fitnessSummaryGroupFilter');
  await expect(filter).toHaveCount(1);
  await expect(page.locator('[data-fitness-routine-panel="summary"] .bl-routine-summary-filter')).toHaveCount(1);
  await expect(filter.locator('optgroup[label="Calisthenic Plans"] option')).toHaveCount(1);
  await expect(filter.locator('option[value^="exercise:"]')).toHaveCount(0);
  await filter.selectOption('entity:plan:41');
  await expect(planCard).toBeVisible();
  await expect(planCard.locator('.fitness-summary-exercise-card')).toHaveCount(savedPlan.items.length);
  const libraryOption = filter.locator('optgroup[label^="Exercise Library"] option').filter({ hasText:'Knee Push-Ups' });
  await expect(libraryOption).toHaveCount(1);
  await filter.selectOption(await libraryOption.getAttribute('value'));
  const preview = page.locator('#fitnessExerciseSummary .fitness-summary-library-preview');
  await expect(preview).toBeVisible();
  await expect(preview).toContainText('Knee Push-Ups');
  await expect(planCard).toBeHidden();
  await filter.selectOption('all');
  await expect(preview).toHaveCount(0);
  await expect(planCard).toBeVisible();
  await expect(page).toHaveURL(/\/baseline-fitness\/my-routine\/summary$/);

  // Check layout rather than requiring a particular CSS selector, fraction or !important.
  const grid = planCard.locator('.fitness-summary-exercise-card .bl-routine-summary-grid').first();
  const originalViewport = page.viewportSize();
  if (originalViewport) {
    try {
      await page.setViewportSize({ width:1280, height:900 });
      await expect.poll(()=>grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(2);
      await page.setViewportSize({ width:390, height:844 });
      await expect.poll(()=>grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(1);
    } finally {
      await page.setViewportSize(originalViewport);
    }
  }

  await page.locator('[data-fitness-routine-view="plan"]').click();
  await openFitnessPlanCard(page,'calisthenics');
  const createButton = page.locator('#createCalisthenicsPlan');
  await expect(createButton).toBeVisible();
  await createButton.click();
  await expect(page).toHaveURL(/\/baseline-fitness\/my-routine\/plan$/);
  await openFitnessPlanCard(page,'calisthenics');
  await expect(page.locator('#myPlanGeneratorWrap')).toBeVisible();
  const browserPersistence = await page.evaluate(() => ({
    local:localStorage.length,
    session:sessionStorage.length
  }));
  expect(browserPersistence).toEqual({ local:0, session:0 });
});

async function installSavedPlanRoutes(page, planJson, sessions) {
  const progress = { done:0, total:sessions.length, nextIndex:1, startDate:planJson.startDate };
  let activeWorkout = null;
  let fitnessRevision = 3;
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const pathname = url.pathname;
    if (pathname.endsWith('/auth_providers.php')) return fulfillJson(route,{ ok:true,providers:{ password:true,google:false } });
    if (pathname.endsWith('/me.php')) return fulfillJson(route,{ ok:true,authed:true,name:'Workout Test',email:'workout@example.test',user:{ name:'Workout Test',email:'workout@example.test' } });
    if (pathname.endsWith('/get_plan.php')) return fulfillJson(route,{ ok:true,hasPlan:true,planId:51,planJson,sessions,progress });
    if (pathname.endsWith('/list_plans.php')) return fulfillJson(route,{ ok:true,plans:[{ planId:51,name:'Calisthenics Plan 1',planJson,sessions,progress,createdAt:Date.now() }] });
    if (pathname.endsWith('/routine_state.php')) return fulfillJson(route,{ ok:true,hasRoutine:false,visibility:'private',activities:[],logs:[] });
    if (pathname.endsWith('/routine_groups.php')) return fulfillJson(route,{ ok:true,hasState:false,groups:[],assignments:{} });
    if (pathname.endsWith('/achievements.php')) return fulfillJson(route,{ ok:true,achievements:[] });
    if (pathname.endsWith('/voice_settings.php')) return fulfillJson(route,{ ok:true,revision:1,settings:{} });
    if (pathname.endsWith('/fitness_state.php')) {
      if (request.method() === 'POST') {
        const payload = request.postDataJSON();
        if (payload.action === 'save_active_workout') activeWorkout = payload.activeWorkout || null;
        if (payload.action === 'clear_active_workout') activeWorkout = null;
        fitnessRevision += 1;
      }
      return fulfillJson(route,{ ok:true,revision:fitnessRevision,profile:null,activeWorkout,progressionHistory:{ outcomes:[], failures:[] },selectedPlanId:51 });
    }
    if (pathname.includes('/api/')) return fulfillJson(route,{ ok:true });
    return route.continue();
  });
}

test('weekly-count workout is immediately startable and has no unlock date', async ({ page }) => {
  const future = isoOffset(11);
  const planJson = {
    version:9,
    name:'Calisthenics Plan 1',
    startDate:future,
    frequency:'1x',
    scheduleMode:'weekly-count',
    flexibleWeekly:true,
    sessions:2,
    lengthMode:'sessions',
    items:[{ exercise:'Elbow Plank',baseline:90,progressionType:'timed-hold' }],
    days:[]
  };
  const sessions = [
    { session_index:1,scheduled_date:future,status:'planned',completed_at:null },
    { session_index:2,scheduled_date:isoOffset(18),status:'planned',completed_at:null }
  ];
  await installSavedPlanRoutes(page,planJson,sessions);
  await page.goto('/baseline-fitness/my-routine',{ waitUntil:'domcontentloaded' });
  await page.locator('[data-fitness-routine-view="plan"]').click();
  await openFitnessPlanCard(page,'calisthenics');
  await expect(page.locator('#myPlanSavedWrap')).toBeVisible();
  const start = page.locator('#startWorkoutBtn');
  await expect(start).toBeEnabled();
  await expect(page.locator('html')).toHaveAttribute('data-flex-weekly-count','true');
  await expect(page.locator('#myPlanStatus')).not.toContainText(/unlock|scheduled for later/i);
  await expect(page.locator('#currentWorkoutOut .session-plan-meta .badge').first()).toBeHidden();
  await start.click();
  await expect(page.locator('#startWorkoutBtn')).toHaveText('Continue Workout');
  await expect(page.locator('#fitnessStartEarlyPrompt')).toBeHidden();
});

test('specific-weekday future workout offers Start Early Yes or No', async ({ page }) => {
  const future = isoOffset(11);
  const futureDate = new Date(`${future}T12:00:00`);
  const weekday = futureDate.toLocaleDateString('en-GB',{ weekday:'long' });
  const planJson = {
    version:9,
    name:'Calisthenics Plan 1',
    startDate:future,
    frequency:'1x',
    scheduleMode:'specific-days',
    sessions:1,
    lengthMode:'sessions',
    items:[{ exercise:'Elbow Plank',baseline:90,progressionType:'timed-hold' }],
    days:[weekday]
  };
  const sessions = [{ session_index:1,scheduled_date:future,status:'planned',completed_at:null }];
  await installSavedPlanRoutes(page,planJson,sessions);
  await page.goto('/baseline-fitness/my-routine',{ waitUntil:'domcontentloaded' });
  await page.locator('[data-fitness-routine-view="plan"]').click();
  await openFitnessPlanCard(page,'calisthenics');
  const start = page.locator('#startWorkoutBtn');
  await expect(start).toBeEnabled();
  await start.click();
  const prompt = page.locator('#fitnessStartEarlyPrompt');
  await expect(prompt).toBeVisible();
  await expect(prompt).toContainText('Start Early?');
  await prompt.locator('[data-start-early="no"]').click();
  await expect(prompt).toBeHidden();
  await start.click();
  await prompt.locator('[data-start-early="yes"]').click();
  await expect(prompt).toBeHidden();
  await expect(page.locator('#startWorkoutBtn')).toHaveText('Continue Workout');
});


test('switching between two saved plans keeps disclosures and selected plan actions working', async ({ page }) => {
  const deleteRequests = [];
  let selectedPlanId = 61;
  let revision = 8;
  const plans = {
    61: {
      version:9,name:'K Pushups & Squats',startDate:isoOffset(-7),frequency:'2x',frequencyMin:2,
      scheduleMode:'weekly-count',flexibleWeekly:true,sessions:2,lengthMode:'sessions',
      items:[{ exercise:'Knee Push-Ups',baseline:12,sets:3,repIncrease:1 }],days:[]
    },
    62: {
      version:9,name:'Pre-Mid Badminton Calisthenics',startDate:isoOffset(-7),frequency:'2x',frequencyMin:2,
      scheduleMode:'weekly-count',flexibleWeekly:true,sessions:2,lengthMode:'sessions',
      items:[{ exercise:'Squats',baseline:20,sets:3,repIncrease:1 }],days:[]
    }
  };
  const sessions = {
    61:[{ session_index:1,scheduled_date:isoOffset(-2),status:'planned',completed_at:null },{ session_index:2,scheduled_date:isoOffset(1),status:'planned',completed_at:null }],
    62:[{ session_index:1,scheduled_date:isoOffset(-1),status:'planned',completed_at:null },{ session_index:2,scheduled_date:isoOffset(2),status:'planned',completed_at:null }]
  };

  await page.route('**/*', async (route) => {
    const request=route.request();
    const pathname=new URL(request.url()).pathname;
    if(pathname.endsWith('/auth_providers.php')) return fulfillJson(route,{ ok:true,providers:{ password:true,google:false } });
    if(pathname.endsWith('/me.php')) return fulfillJson(route,{ ok:true,authed:true,name:'Switch Test',email:'switch@example.test',user:{ name:'Switch Test',email:'switch@example.test' } });
    if(pathname.endsWith('/delete_plan.php')){
      deleteRequests.push({method:request.method(), planId:request.postDataJSON().planId});
      // Simulate a rejected deletion so the same plan must remain editable.
      return fulfillJson(route,{ ok:false, error:'delete_failed' });
    }
    if(pathname.endsWith('/fitness_state.php')){
      if(request.method()==='POST'){
        const payload=request.postDataJSON();
        if(payload.action==='save_selected_plan') selectedPlanId=Number(payload.selectedPlanId)||0;
        revision+=1;
      }
      return fulfillJson(route,{ ok:true,revision,profile:null,activeWorkout:null,progressionHistory:{ outcomes:[],failures:[] },selectedPlanId });
    }
    if(pathname.endsWith('/get_plan.php')){
      const plan=plans[selectedPlanId];
      return fulfillJson(route,{ ok:true,hasPlan:Boolean(plan),planId:selectedPlanId,planJson:plan||null,sessions:sessions[selectedPlanId]||[],progress:{ done:0,total:2,nextIndex:1 } });
    }
    if(pathname.endsWith('/list_plans.php')){
      return fulfillJson(route,{ ok:true,selectedPlanId,revision,plans:Object.entries(plans).map(([id,planJson])=>({
        planId:Number(id),name:planJson.name,planJson,sessions:sessions[id],progress:{ done:0,total:2,nextIndex:1 }
      })) });
    }
    if(pathname.endsWith('/routine_state.php')) return fulfillJson(route,{ ok:true,hasRoutine:false,visibility:'private',activities:[],logs:{} });
    if(pathname.endsWith('/routine_groups.php')) return fulfillJson(route,{ ok:true,hasState:false,groups:[],assignments:{} });
    if(pathname.endsWith('/achievements.php')) return fulfillJson(route,{ ok:true,achievements:[] });
    if(pathname.endsWith('/voice_settings.php')) return fulfillJson(route,{ ok:true,revision:1,settings:{} });
    if(pathname.includes('/api/')) return fulfillJson(route,{ ok:true });
    return route.continue();
  });

  await page.goto('/baseline-fitness/my-routine/plan',{ waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_fitnessPlans?.getPlans?.().length===2));
  await openFitnessPlanCard(page,'calisthenics');
  await expect(page.locator('#calisthenicsPlanSelect')).toHaveValue('61');

  await page.locator('#calisthenicsPlanSelect').selectOption('62');
  await expect.poll(() => selectedPlanId).toBe(62);
  await expect(page.locator('#calisthenicsPlanSelect')).toHaveValue('62');
  await expect(page.locator('#myPlanSavedWrap')).toBeVisible();

  const calisthenics=page.locator('details[data-fitness-plan-card="calisthenics"]');
  if(await calisthenics.evaluate((element)=>element.open)) await calisthenics.locator(':scope > summary').click();
  await expect(calisthenics).not.toHaveAttribute('open','');
  await calisthenics.locator(':scope > summary').click();
  await expect(calisthenics).toHaveAttribute('open','');
  await expect(calisthenics.locator(':scope > .fitness-routine-plan-card-body')).toBeVisible();

  const cardio=page.locator('details[data-fitness-plan-card="cardio"]');
  await cardio.locator(':scope > summary').click();
  await expect(cardio).toHaveAttribute('open','');
  await expect(cardio.locator(':scope > .fitness-routine-plan-card-body')).toBeVisible();

  await openFitnessPlanCard(page,'calisthenics');
  const modal = page.getByRole('dialog', { name:'Delete Plan' });
  const confirmation = modal.locator('#deletePlanConfirmInput');
  const submit = modal.getByRole('button', { name:'Delete Plan' });
  await page.locator('#deletePlanBtn').click();
  await expect(confirmation).toBeFocused();
  await expect(submit).toBeDisabled();
  await confirmation.fill('delete');
  await expect(submit).toBeDisabled();
  await confirmation.fill('DELETE');
  await expect(submit).toBeEnabled();
  await modal.getByRole('button', { name:'Cancel' }).click();
  await expect(modal).toBeHidden();
  await page.locator('#deletePlanBtn').click();
  await expect(confirmation).toHaveValue('');
  await expect(submit).toBeDisabled();
  expect(deleteRequests).toEqual([]);
  await confirmation.fill(' DELETE ');
  await submit.click();
  await expect(modal.locator('#deletePlanStatus')).toContainText('Could not delete');
  expect(deleteRequests).toEqual([{method:'POST', planId:62}]);
  await modal.getByRole('button', { name:'Cancel' }).click();
  await expect(page.locator('#calisthenicsPlanSelect')).toHaveValue('62');
  await page.locator('#editOptionsBtn').click();
  await expect(page.locator('#myPlanGeneratorWrap')).toBeVisible();
});
