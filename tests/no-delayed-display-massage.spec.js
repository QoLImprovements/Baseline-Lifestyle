const { blockExternalScripts, openStaticRoute } = require('./support/browser-fixtures.cjs');
const { test, expect } = require('@playwright/test');

test('Massage library and planner shells exist before external JavaScript runs', async ({ page }) => {
  await blockExternalScripts(page);

  await openStaticRoute(page, '/baseline-massage/library');
  await expect(page.locator('#library')).toBeVisible();
  await expect(page.locator('#system')).toBeHidden();
  await expect(page.locator('#massageLibraryTabs .library-tab')).toHaveCount(4);
  await expect(page.locator('#libraryTechniqueControls')).toBeVisible();
  await expect(page.locator('#massageLibraryGrid .library-card')).toHaveCount(45);
  await expect(page.locator('#massageLibraryGrid .library-card').first()).toBeVisible();

  await openStaticRoute(page, '/baseline-massage/planner');
  await expect(page.locator('#planner')).toBeVisible();
  await expect(page.locator('[data-planner-panel="provider"]')).toBeVisible();
  await expect(page.locator('#providerSessionLength')).toBeVisible();
  await expect(page.locator('#providerMassageStyle')).toBeVisible();
  await expect(page.locator('#providerMassageTheme option')).toHaveCount(6);
  await expect(page.locator('#focusedMassageTheme option')).toHaveCount(6);
  await expect(page.locator('#massageTheme option')).toHaveCount(6);
  await expect(page.locator('#massageAreaLayout [data-area-check]')).toHaveCount(25);
});
