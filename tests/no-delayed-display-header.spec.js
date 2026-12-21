const { blockExternalScripts, openStaticRoute } = require('./support/browser-fixtures.cjs');
const { test, expect } = require('@playwright/test');

test('primary header controls are visible before external JavaScript runs', async ({ page }) => {
  await blockExternalScripts(page);

  async function expectSharedControls() {
    await expect(page.locator('#blProtectedKey')).toBeVisible();
    const account = page.locator('#bl-auth-toggle');
    await expect(account).toBeVisible();
    await expect(account).toHaveAccessibleName('Account');
    await expect(account.locator('.bl-btn-label')).toHaveText('Account');
  }

  for (const pathname of [
    '/baseline-food-approach/system',
    '/baseline-natural-skincare/system',
    '/baseline-fitness/system',
    '/baseline-badminton-session/system',
    '/baseline-recreation/system',
    '/baseline-massage/system'
  ]) {
    await openStaticRoute(page, pathname);
    await expectSharedControls();
    await expect(page.locator('#bl-beats-toggle')).toBeVisible();
    // Voice is a Fitness workout feature, not an exposed sitewide header control.
    await expect(page.locator('#bl-voice-toggle')).toBeHidden();
  }

  await openStaticRoute(page, '/home/1');
  await expectSharedControls();
  await expect(page.locator('#bl-voice-toggle')).toHaveCount(0);

  await openStaticRoute(page, '/home/2');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#homeScroll')).toBeVisible();
  await expect(page.locator('#badmintonView')).toHaveCount(0);
  await expect(page.locator('#systemsView')).toHaveCount(0);
});
