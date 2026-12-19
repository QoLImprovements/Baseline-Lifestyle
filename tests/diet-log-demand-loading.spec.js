const { test, expect } = require('@playwright/test');

test('Food catalogue downloads only on Diet Log activation and is reused', async ({ page }) => {
  const bundleRequests = [];
  page.on('request', request => {
    if (decodeURIComponent(new URL(request.url()).pathname).includes('/food-library/runtime/')) {
      bundleRequests.push(request.url());
    }
  });
  await page.route('**/systems/baseline-food-approach/api/food_data.php', route =>
    route.fulfill({status:401,contentType:'application/json',body:JSON.stringify({ok:false,error:'not_logged_in'})}));
  await page.goto('/baseline-food-approach/system', { waitUntil:'load' });
  await expect(page.locator('#system')).toHaveClass(/active/);
  expect(bundleRequests).toHaveLength(0);

  await page.getByRole('button',{name:'Recipes',exact:true}).click();
  await expect(page.locator('#recipes')).toHaveClass(/active/);
  expect(bundleRequests).toHaveLength(0);

  await page.getByRole('button',{name:'Diet Log',exact:true}).click();
  await expect(page.locator('#dietLogApp')).not.toHaveAttribute('inert','', { timeout:30000 });
  await expect(page.locator('#dietLogLoadStatus')).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.BASELINE_DIET_FOOD_LIBRARY?.length || 0)).toBeGreaterThan(100);
  await expect(page.locator('#dietLogDate')).not.toHaveValue('');
  expect(bundleRequests.length).toBeGreaterThan(80);
  expect(new Set(bundleRequests).size).toBe(bundleRequests.length);
  const firstLoadCount = bundleRequests.length;

  await page.getByRole('button',{name:'Recipes',exact:true}).click();
  await page.getByRole('button',{name:'Diet Log',exact:true}).click();
  await expect(page.locator('#dietLogDate')).not.toHaveValue('');
  expect(bundleRequests.length).toBe(firstLoadCount);
});
