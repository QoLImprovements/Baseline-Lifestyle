const { test, expect } = require('@playwright/test');

const PATH='/baseline-fitness/workout-routine';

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

test('My Body sits between My Plan and Exercise Library and supports routed subtabs', async ({ page }) => {
  await page.goto('/baseline-fitness/system', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(document.querySelector('.tab[data-target="my-body"]')));

  const labels=await page.locator('.tabs .tab').allTextContents();
  expect(labels).toEqual(['System','My Workout','My Body','Exercise Library','Achievements']);

  await page.getByRole('button',{name:'My Body',exact:true}).click();
  await expect(page).toHaveURL(/\/baseline-fitness\/my-body$/);
  await expect(page.locator('#my-body')).toHaveClass(/active/);
  await expect(page.getByRole('button',{name:'Overall Summary',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Body Profile',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Connected Services',exact:true})).toBeVisible();
});

test('Body Profile calculates and saves BMI and BMR', async ({ page }) => {
  await page.goto('/baseline-fitness/my-body', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(document.querySelector('#bodyProfileForm')));
  await page.getByRole('button',{name:'Body Profile',exact:true}).click();
  await page.locator('#bodyAge').fill('40');
  await page.locator('#bodySex').selectOption('male');
  await page.locator('#bodyActivity').selectOption('moderate');
  await page.locator('#bodyHeight').fill('180');
  await page.locator('#bodyWeight').fill('80');
  await page.locator('#bodyWaist').fill('85');
  await page.locator('#bodyHips').fill('95');
  await page.getByRole('button',{name:'Save Body Profile',exact:true}).click();
  await expect(page.locator('#bodyProfileStatus')).toHaveText(/Body profile (save queued|saved|preview only)\./);
  await page.getByRole('button',{name:'Overall Summary',exact:true}).click();
  await expect(page.locator('#bodyOverallSummary')).toContainText('24.7');
  await expect(page.locator('#bodyOverallSummary')).toContainText('1730');
});

test('Garmin is presented as a full-sync connected service without claiming a live connection', async ({ page }) => {
  await page.goto('/baseline-fitness/my-body', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(document.querySelector('#connectGarminBtn')));
  await page.getByRole('button',{name:'Connected Services',exact:true}).click();
  await expect(page.locator('#my-body')).toContainText('Import available activity history');
  await expect(page.locator('#my-body')).toContainText('Automatically sync future Garmin activities');
  await expect(page.getByRole('button',{name:'Connection unavailable',exact:true})).toBeDisabled();
  await expect(page.locator('#my-body')).toContainText('Planned integration');
});

test('every rep set increases by one between sessions', async ({ page }) => {
  await page.goto(PATH, { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_FITNESS_DEBUG));

  const sessions=await page.evaluate(() => {
    const values=globalThis.BASELINE_FITNESS_DEBUG.progressedSetValues;
    return [values(10,3,1),values(10,3,2),values(10,3,3)];
  });

  expect(sessions[1].map((value,index)=>value-sessions[0][index])).toEqual([1,1,1]);
  expect(sessions[2].map((value,index)=>value-sessions[1][index])).toEqual([1,1,1]);

  await page.locator('#sessions').fill('3');
  await page.locator('#genBtn').click();
  const cards=page.locator('#planOut .session-card');
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText(sessions[0].join(' / '));
  await expect(cards.nth(1)).toContainText(sessions[1].join(' / '));
  await expect(cards.nth(2)).toContainText(sessions[2].join(' / '));
});

test('side plank appears in plans as separate left and right exercises', async ({ page }) => {
  await page.goto(PATH, { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_FITNESS_DEBUG));
  const row=page.locator('.ex-row').first();
  await row.locator('.ex-select').selectOption('Elbow Side Plank');
  await row.locator('.ex-baseline').fill('66');
  await page.locator('#sessions').fill('1');
  await page.locator('#genBtn').click();
  await expect(page.locator('#planOut')).toContainText('Elbow Plank Left - (66)');
  await expect(page.locator('#planOut')).toContainText('Elbow Plank Right - (66)');
  await expect(page.locator('#planOut')).not.toContainText('Elbow Side Plank');
});

test('exercise information is optional, updates with the dropdown, and can stay open', async ({ page }) => {
  await page.goto(PATH, { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_FITNESS_DEBUG));

  await expect(page.locator('#exerciseDetails')).toHaveCount(0);
  const row=page.locator('.ex-row').first();
  const info=row.locator('.exercise-info-button');
  const caption=row.locator('.exercise-caption');
  await expect(info).toBeVisible();
  await info.click();
  await expect(info).toHaveAttribute('aria-expanded','true');
  await expect(caption).toContainText('Good for:');
  await expect(caption).toContainText('How:');

  await row.locator('.ex-select').selectOption({label:'Squats'});
  await expect(caption).toContainText('Leg strength');
  await expect(info).toHaveAttribute('aria-expanded','true');

  await page.locator('#sessions').click();
  await expect(info).toHaveAttribute('aria-expanded','false');
});

test('My Plan remains responsive after Fitness DOM updates', async ({ page }) => {
  const pageErrors=[];
  page.on('pageerror',error=>pageErrors.push(error.message));

  await page.goto('/baseline-fitness/system', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_FITNESS_DEBUG&&globalThis.BASELINE_fitnessVoice));

  const build = await page.evaluate(() => globalThis.BASELINE_fitnessVoice.BUILD);
  expect(build).toBeTruthy();
  await expect(page.locator('html')).toHaveAttribute('data-baseline-fitness-voice-adapter',build);
  await expect(page.locator('#voiceWorkoutTitle')).toHaveText('Voice workout');
  await expect(page.locator('#voiceWorkoutModal')).toHaveAttribute('aria-labelledby','voiceWorkoutTitle');
  await expect(page.getByRole('button',{name:'Voice settings'})).toHaveCount(1);
  await expect(page.locator('#voiceListeningStatus')).toHaveCount(0);

  await page.evaluate(() => {
    for(let index=0;index<25;index+=1){
      const probe=document.createElement('div');
      probe.dataset.fitnessMutationProbe=String(index);
      document.body.appendChild(probe);
      probe.remove();
    }
  });

  await page.getByRole('button',{name:'My Workout',exact:true}).click();
  await expect(page).toHaveURL(/\/baseline-fitness\/my-plan$/);
  await expect(page.locator('#my-plan')).toHaveClass(/active/);
  await expect(page.locator('#myPlanGeneratorWrap')).toBeVisible();

  await page.waitForTimeout(250);
  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(() => 6*7)).toBe(42);
});

test('End Voice Workout exits the website function without a browser prompt', async ({ page }) => {
  await page.goto('/baseline-fitness/system', { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => Boolean(globalThis.BASELINE_fitnessVoice));

  await page.evaluate(() => {
    globalThis.__fitnessConfirmCalls=0;
    globalThis.confirm=()=>{
      globalThis.__fitnessConfirmCalls+=1;
      return true;
    };
    const modal=document.getElementById('voiceWorkoutModal');
    if(modal) modal.hidden=false;
    document.body.classList.add('voice-workout-active');
  });

  await page.locator('#endVoiceWorkoutBtn').click();
  expect(await page.evaluate(() => globalThis.__fitnessConfirmCalls)).toBe(0);
  await expect(page.locator('#voiceWorkoutModal')).toBeHidden();
});