const { expect } = require('@playwright/test');

function fulfillJson(route, payload, status = 200) {
  return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(payload) });
}

// Keep the document and styles available, but prevent external JavaScript
// from replacing the initial server/static rendering during first-paint tests.
function blockExternalScripts(page) {
  return page.route('**/*', route => {
    const pathname = new URL(route.request().url()).pathname;
    if (/\.js$/i.test(pathname)) return route.abort();
    return route.continue();
  });
}

async function openStaticRoute(page, pathname) {
  const response = await page.goto(pathname, { waitUntil: 'load' });
  expect(response, pathname).not.toBeNull();
  expect(response.ok(), pathname + ' returned ' + response.status()).toBe(true);
}

async function chooseExercise(page, name, displayedName = name) {
  const row = page.locator('.ex-row').first();
  const input = row.locator('.ex-search-input');
  await expect(input).toBeVisible();
  await input.fill(name);
  const option = row.locator(`.ex-picker-option[data-exercise-name="${name}"]`);
  await expect(option).toBeVisible();
  await option.click();
  await expect(input).toHaveValue(displayedName);
}

async function saveTwoSessionPlan(page, readSavedPlan) {
  await page.locator('.ex-row').first().locator('.ex-baseline').fill('12');
  await page.locator('#sessions').fill('2');
  await page.locator('#genBtn').click();
  await expect(page.locator('#planOut .session-card')).toHaveCount(2);
  await page.locator('#savePlanBtn').click();
  await expect.poll(() => readSavedPlan()?.sessions).toBe(2);
  await expect(page.locator('#myPlanSavedWrap')).toBeVisible();
}

async function openFitnessPlanCard(page, view) {
  const card=page.locator(`details[data-fitness-plan-card="${view}"]`);
  await expect(card).toBeVisible();
  if (!(await card.evaluate((element) => element.open))) {
    await card.locator(':scope > summary').click();
  }
  await expect(card).toHaveAttribute('open','');
  return card;
}

// Test-local synthetic account data. Keep profile requests isolated from
// the shared static server and preserve current revision/acknowledgement rules.
async function installFocusedGameProfiles(page) {
  const profiles = {};
  await page.route(url => url.pathname === '/api/me.php', route => fulfillJson(route, {
    ok:true, authed:true, name:'Focused Test', email:'focused@example.test',
    user:{ name:'Focused Test', email:'focused@example.test' }
  }));
  return installGameStorage(page, profiles);
}

async function installGameStorage(page, profiles) {
  const revisions = Object.fromEntries(Object.keys(profiles).map(app => [app, 1]));
  await page.route(url => url.pathname === '/systems/baseline-recreation/api/games_data.php', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === 'GET') {
      if (url.searchParams.has('bootstrap')) {
        return fulfillJson(route, { ok:true, authed:true, accountId:7, profiles, revisions });
      }
      const app = url.searchParams.get('app') || '';
      return fulfillJson(route, { ok:true, app, found:Boolean(profiles[app]), profile:profiles[app] || {}, revision:revisions[app] || 0 });
    }
    const body = request.postDataJSON();
    const app = String(body.app || '');
    if (!app || body.action !== 'save' || !body.profile) return fulfillJson(route, {ok:false,error:'invalid_profile'},400);
    if (body.expectedRevision !== (revisions[app] || 0)) return fulfillJson(route, {ok:false,error:'revision_conflict'},409);
    profiles[app] = structuredClone(body.profile);
    revisions[app] = (revisions[app] || 0) + 1;
    return fulfillJson(route, {ok:true,app,profile:profiles[app],revision:revisions[app]});
  });
  return { read:app => structuredClone(profiles[app] || null) };
}

function waitForGameSave(page, app, selectedGame) {
  return page.waitForResponse(response => {
    const request = response.request();
    if (!response.ok() || request.method() !== 'POST' || !new URL(request.url()).pathname.endsWith('/games_data.php')) return false;
    const body = request.postDataJSON();
    return body?.app === app && body.profile?.selectedGame === selectedGame;
  });
}

async function expectHomeCard(card, system, colour) {
  await expect(card).toHaveCount(1);
  await expect(card).toBeVisible();
  await expect(card).toHaveCSS('border-top-color', colour);
  const frames = card.locator('.system-pictogram');
  await expect(frames).toHaveCount(2);
  for (const frame of await frames.all()) {
    await expect(frame).toHaveCSS('border-top-color', colour);
    const icon = frame.locator('svg');
    await expect(icon).toHaveCount(1);
    await expect(icon).toBeVisible();
    await expect(icon).toHaveAttribute('data-pictogram', system);
    await expect(icon).toHaveCSS('stroke', colour);
    const bounds = await icon.boundingBox();
    expect(bounds.width).toBeGreaterThan(20);
    expect(bounds.height).toBeGreaterThan(20);
  }

  const positions=await card.evaluate(el=>{
    const [left,right]=el.querySelectorAll('.system-pictogram');
    const title=el.querySelector('h2').getBoundingClientRect();
    const desc=el.querySelector('p').getBoundingClientRect();
    const shell=el.querySelector('.card-shell').getBoundingClientRect();
    const l=left.getBoundingClientRect(),r=right.getBoundingClientRect();
    return {
      symmetrical:Math.abs((l.left-shell.left)-(shell.right-r.right))<=1,
      titleCentred:Math.abs((title.left+title.right)/2-(shell.left+shell.right)/2)<=1,
      descriptionCentred:Math.abs((desc.left+desc.right)/2-(shell.left+shell.right)/2)<=1,
      stacked:title.bottom<=desc.top+1,
      reflected:getComputedStyle(right.querySelector('svg')).transform==='matrix(-1, 0, 0, 1, 0, 0)'
    };
  });
  expect(positions).toEqual({symmetrical:true,titleCentred:true,descriptionCentred:true,stacked:true,reflected:true});
}

async function expectCatalogue(list, action, cardSelector, ranked = true) {
  const rows = list.locator(cardSelector);
  await expect(rows.first()).toBeVisible();
  for (const row of await rows.all()) {
    await expect(row).toBeVisible();
    await expect(row).toHaveClass(/\brecreation-catalogue-row\b/);
    expect(await row.evaluate(el => el.closest('button,a,[role="button"],[role="link"]') === null)).toBe(true);
    const open = row.locator('button.recreation-catalogue-open');
    await expect(open).toHaveCount(1);
    await expect(open).toHaveAccessibleName(/^Open .+/);
    await expect(open).toBeEnabled();
    await expect(open).toBeVisible();
    expect(await open.evaluate((el, selector) => el.matches(selector), action)).toBe(true);
    if (ranked) await expect(row.locator('.recreation-catalogue-rank')).toHaveText(/^Player Rank \d+$/);
  }
}

async function expectAdjustmentKeys(card) {
  const toggle = card.getByRole('button', { name:/^Adjustments\b/ });
  const panel = card.locator('.recipe-adjustments-panel');
  await expect(toggle).toHaveCount(1);
  await expect(toggle).toHaveText('Adjustments');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();
  await toggle.press('Enter');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(card).toHaveClass(/\brecipe-options-open\b/);
  await expect(panel).toBeVisible();
  await toggle.press('Space');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(card).not.toHaveClass(/\brecipe-options-open\b/);
  await expect(panel).toBeHidden();
}

module.exports = { expectAdjustmentKeys, expectCatalogue, expectHomeCard, fulfillJson, blockExternalScripts, openStaticRoute, chooseExercise, saveTwoSessionPlan, openFitnessPlanCard, installFocusedGameProfiles, installGameStorage, waitForGameSave };
