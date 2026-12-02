const { test, expect } = require('@playwright/test');

test('live Hostinger homepage renders six visible pictograms with correct desktop and mobile colours', async ({ page }) => {
  const consoleErrors = [];
  page.on('pageerror', error => consoleErrors.push('pageerror: ' + error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push('console: ' + message.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  const response = await page.goto('https://baselinelifestyle.org/?homepage_release_check=20261202_2', { waitUntil: 'networkidle' });
  expect(response.status(), 'Hostinger homepage HTTP status').toBe(200);
  await expect(page.locator('.system-lane')).toHaveCount(6);

  const stylesheet = await page.locator('link[rel="stylesheet"][href*="baseline-home.css"]').getAttribute('href');
  expect(stylesheet).toContain('HOME_MOBILE_UNIFORM_CARDS_20261202_1');

  for (const viewport of [{name:'desktop',width:1440,height:900},{name:'mobile',width:390,height:844}]) {
    await page.setViewportSize({width:viewport.width,height:viewport.height});
    for (const [system,colour] of [
      ['food','rgb(0, 0, 0)'],
      ['massage','rgb(255, 255, 255)'],
      ['skin','rgb(0, 0, 0)'],
      ['fitness','rgb(255, 255, 255)'],
      ['badminton','rgb(0, 0, 0)'],
      ['recreation','rgb(255, 255, 255)']
    ]) {
      const lane = page.locator('.system-lane--' + system);
      const card = lane.locator('.card');
      const frame = lane.locator('.system-pictogram');
      const svg = frame.locator('svg');
      await expect(card).toBeVisible();
      await expect(svg).toBeVisible();
      await expect(svg).toHaveAttribute('data-pictogram', system);
      const actual = await card.evaluate(card => {
        const frame = card.querySelector('.system-pictogram');
        const svg = frame.querySelector('svg');
        return {
          border: getComputedStyle(card).borderTopColor,
          frame: getComputedStyle(frame).borderTopColor,
          stroke: getComputedStyle(svg).stroke,
          width: svg.getBoundingClientRect().width,
          height: svg.getBoundingClientRect().height
        };
      });
      expect(actual.border, viewport.name+' '+system+' card border').toBe(colour);
      expect(actual.frame, viewport.name+' '+system+' frame').toBe(colour);
      expect(actual.stroke, viewport.name+' '+system+' SVG').toBe(colour);
      expect(actual.width).toBeGreaterThan(20);
      expect(actual.height).toBeGreaterThan(20);
    }
    if (viewport.width <= 900) {
      const heights = await page.locator('.system-lane > .card').evaluateAll(cards =>
        cards.map(card => card.getBoundingClientRect().height)
      );
      expect(heights).toHaveLength(6);
      expect(Math.max(...heights) - Math.min(...heights), 'live uniform mobile card heights').toBeLessThanOrEqual(1);
    }
    const fitnessFill = await page.locator('.system-lane--fitness .pictogram-fill').evaluate(e => getComputedStyle(e).fill);
    expect(fitnessFill, viewport.name+' white runner head').toBe('rgb(255, 255, 255)');
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width,viewport.name+' no horizontal overflow').toBeLessThanOrEqual(viewport.width+1);
  }

  expect(consoleErrors, 'Live homepage browser console errors').toEqual([]);
});
