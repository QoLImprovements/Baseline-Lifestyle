const { test, expect } = require('@playwright/test');

const { fulfillJson, openFitnessPlanCard, chooseExercise } = require('./support/browser-fixtures.cjs');

async function openGenerator(page) {
  await page.goto('/baseline-fitness/my-routine/plan', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_FITNESS_DEBUG));
  await openFitnessPlanCard(page, 'calisthenics');
  await expect(page.locator('#myPlanGeneratorWrap')).toBeVisible();
}

test('Fitness exposes a working in-page account control', async ({ page }) => {
  await page.goto('/baseline-fitness/system', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_FITNESS_DEBUG));
  const button=page.locator('#fitnessAccountBtn');
  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page.locator('#bl-auth-flyout')).toBeVisible();
});

test('Fitness tabs remain stationary on hover', async ({ page }) => {
  await page.goto('/baseline-fitness/system', { waitUntil:'domcontentloaded' });
  const tab=page.getByRole('button',{name:'My Workout',exact:true});
  await expect(tab).toBeVisible();
  const before=await tab.boundingBox();
  await tab.hover();
  await page.waitForTimeout(150);
  const after=await tab.boundingBox();
  expect(before).not.toBeNull();
  expect(after).not.toBeNull();
  expect(Math.abs(after.y-before.y)).toBeLessThan(0.1);
});

test('My Body sits between My Workout and Exercise Library and exposes its routed subtabs', async ({ page }) => {
  await page.goto('/baseline-fitness/system', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(document.querySelector('.tab[data-target="my-body"]')));

  const labels=await page.locator('.tabs .tab').allTextContents();
  expect(labels).toEqual(['System','My Workout','My Body','Exercise Library','Achievements']);

  await page.getByRole('button',{name:'My Body',exact:true}).click();
  await expect(page).toHaveURL(/\/baseline-fitness\/my-body$/);
  await expect(page.locator('#my-body')).toHaveClass(/active/);
  await expect(page.getByRole('tab',{name:'Overall Summary',exact:true})).toBeVisible();
  await expect(page.getByRole('tab',{name:'Body Profile',exact:true})).toBeVisible();
  await expect(page.getByRole('tab',{name:'Connected Services',exact:true})).toBeVisible();
  await expect(page.getByRole('tab',{name:'Body Trends',exact:true})).toBeVisible();
});

test('Body Profile calculates and saves BMI and BMR', async ({ page }) => {
  let profile = null;
  let revision = 1;
  await page.route('**/*', async route => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;
    if (pathname.endsWith('/auth_providers.php')) return fulfillJson(route, { ok:true, providers:{ password:true, google:false } });
    if (pathname.endsWith('/me.php')) return fulfillJson(route, { ok:true, authed:true, name:'Body Test', email:'body@example.test', user:{name:'Body Test',email:'body@example.test'} });
    if (pathname.endsWith('/fitness_state.php')) {
      if (request.method() === 'POST') {
        const body = request.postDataJSON();
        expect(body.action).toBe('save_profile');
        expect(body.expectedRevision).toBe(revision);
        profile = body.profile;
        revision++;
      }
      return fulfillJson(route, { ok:true, revision, profile, activeWorkout:null, progressionHistory:{outcomes:[],failures:[]}, selectedPlanId:0 });
    }
    if (pathname.includes('/api/')) return fulfillJson(route, { ok:true });
    return route.continue();
  });
  await page.goto('/baseline-fitness/my-body', { waitUntil:'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => window.BASELINE_FITNESS_SAVED_DATA?.enabled)).toBe(true);
  await page.getByRole('tab',{name:'Body Profile',exact:true}).click();
  await page.locator('#bodyAge').fill('40');
  await page.locator('#bodySex').selectOption('male');
  await page.locator('#bodyActivity').selectOption('moderate');
  await page.locator('#bodyHeight').fill('180');
  await page.locator('#bodyWeight').fill('80');
  await page.locator('#bodyWaist').fill('85');
  await page.locator('#bodyHips').fill('95');
  await page.getByRole('button',{name:'Save Body Profile',exact:true}).click();
  await expect(page.locator('#bodyProfileStatus')).toHaveText('Body profile saved.');
  expect(profile).toEqual(expect.objectContaining({ age:'40', sex:'male', height:'180', weight:'80' }));
  await page.reload();
  await expect(page.locator('#bodyWeight')).toHaveValue('80');
  await page.getByRole('tab',{name:'Overall Summary',exact:true}).click();
  await expect(page.locator('#bodyOverallSummary')).toContainText('24.7');
  await expect(page.locator('#bodyOverallSummary')).toContainText('1730');
});

test('Garmin is presented as a full-sync connected service without claiming a live connection', async ({ page }) => {
  await page.goto('/baseline-fitness/my-body', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(document.querySelector('#connectGarminBtn')));
  await page.getByRole('tab',{name:'Connected Services',exact:true}).click();
  await expect(page.locator('#my-body')).toContainText('Import available activity history');
  await expect(page.locator('#my-body')).toContainText('Automatically sync future Garmin activities');
  await expect(page.getByRole('button',{name:'Connection unavailable',exact:true})).toBeDisabled();
  await expect(page.locator('#my-body')).toContainText('Planned integration');
});

test('every standard rep set increases by one between generated sessions', async ({ page }) => {
  await openGenerator(page);
  await chooseExercise(page, 'Knee Push-Ups');
  const row = page.locator('.ex-row').first();
  await row.locator('.ex-baseline').fill('10');
  await page.locator('#sessions').fill('3');
  await page.locator('#genBtn').click();
  const cards = page.locator('#planOut .session-card');
  await expect(cards).toHaveCount(3);
  const sessions = [];
  for (const card of await cards.all()) {
    const exercise = card.locator('.plan-exercise-row').filter({ hasText:'Knee Push-Ups' });
    await expect(exercise).toBeVisible();
    const match = (await exercise.textContent()).match(/(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)\s*reps/i);
    expect(match).not.toBeNull();
    sessions.push(match.slice(1).map(Number));
  }
  expect(sessions[1].map((value,index)=>value-sessions[0][index])).toEqual([1,1,1]);
  expect(sessions[2].map((value,index)=>value-sessions[1][index])).toEqual([1,1,1]);
});

test('side plank shows the prescribed hold on both sides in the plan', async ({ page }) => {
  await openGenerator(page);
  await chooseExercise(page, 'Elbow Side Plank', 'Elbow Side Plank (L/R)');
  await page.locator('.ex-row').first().locator('.ex-baseline').fill('66');
  await page.locator('#sessions').fill('1');
  await page.locator('#genBtn').click();
  const exercise = page.locator('#planOut .plan-exercise-row').filter({ hasText:'Elbow Side Plank' });
  await expect(exercise).toBeVisible();
  await expect(exercise).toContainText('66');
  await expect(exercise).toContainText('each side');
  // Separate execution steps in the actual workout are covered by
  // fitness-exercise-catalogue.test.mjs, not duplicated in the plan caption.
});

test('exercise Details follow the selected exercise and the picker dismisses on outside interaction', async ({ page }) => {
  await openGenerator(page);
  const row = page.locator('.ex-row').first();
  await expect(row.locator('.exercise-info-button')).toHaveCount(0);
  const details = row.locator('.ex-details-card');
  await expect(details).toBeVisible();
  await expect(details).toContainText('Workout/Muscle Focus');
  await chooseExercise(page, 'Knee Push-Ups');
  await expect(details).toContainText('Chest, triceps');
  await chooseExercise(page, 'Squats');
  await expect(details).toContainText('Quadriceps and glutes');
  await page.locator('#sessions').click();
  await expect(row.locator('.ex-picker-menu')).toBeHidden();
});

test('My Plan remains responsive after Fitness DOM updates', async ({ page }) => {
  const pageErrors=[];
  page.on('pageerror',error=>pageErrors.push(error.message));

  await page.goto('/baseline-fitness/system', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_FITNESS_DEBUG&&globalThis.BASELINE_fitnessVoice));

  const build = await page.evaluate(() => globalThis.BASELINE_fitnessVoice.BUILD);
  expect(build).toBeTruthy();
  await expect(page.locator('html')).toHaveAttribute('data-baseline-fitness-voice-adapter',build);
  await expect(page.locator('#voiceWorkoutTitle')).toHaveText('Voice-Activated Workout');
  await expect(page.locator('#voiceWorkoutModal [role="dialog"]')).toHaveAttribute('aria-labelledby','voiceWorkoutTitle');

  await page.evaluate(() => {
    for(let index=0;index<25;index+=1){
      const probe=document.createElement('div');
      probe.dataset.fitnessMutationProbe=String(index);
      document.body.appendChild(probe);
      probe.remove();
    }
  });

  await page.getByRole('button',{name:'My Workout',exact:true}).click();
  await expect(page.locator('#my-plan')).toHaveClass(/active/);
  await page.locator('[data-fitness-routine-view="plan"]').click();
  await expect(page).toHaveURL(/\/baseline-fitness\/my-routine\/plan$/);
  await openFitnessPlanCard(page, 'calisthenics');
  await expect(page.locator('#myPlanGeneratorWrap')).toBeVisible();

  await page.waitForTimeout(250);
  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(() => 6*7)).toBe(42);
});
