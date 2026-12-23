const { test, expect } = require('@playwright/test');

test('digital entry is independent of account autofill', async ({page}) => {
  await page.route('**/sitewide/api/protected_access.php', route =>
    route.fulfill({json: {ok:false, error:'incorrect_code'}}));
  for (const url of ['/', '/baseline-fitness/system', '/baseline-massage/system']) {
    await page.goto(url);
    const key = page.locator('#blProtectedKey');
    await expect(key).toHaveCount(1);
    await key.click();
    const input = page.getByLabel('Digital code', {exact:true});
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute('type', 'text');
    await expect(input).toHaveAttribute('inputmode', 'numeric');
    await expect(input).toHaveAttribute('autocomplete', 'off');
    await expect(page.locator('#blProtectedAccessForm input[type=password]')).toHaveCount(0);
    await input.fill('0a09');
    await expect(input).toHaveValue('009');
    await input.press('Enter');
    await expect(page.locator('#blProtectedAccessStatus')).toContainText('not recognised');
    await expect(input).toHaveValue('');
    await input.press('Escape');
    await expect(input).toBeHidden();
  }
  for (const id of ['massageTypeFilter','massageTechniqueFilter']) {
    await expect(page.locator('#'+id+' option').first()).toHaveText('Show All');
  }
});
