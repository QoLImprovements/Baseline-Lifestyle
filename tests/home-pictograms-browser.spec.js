const { expectHomeCard } = require('./support/browser-fixtures.cjs');
const { test, expect } = require('@playwright/test');

const systems = [
  ['food', '#000000'],
  ['massage', '#ffffff'],
  ['skin', '#000000'],
  ['fitness', '#ffffff'],
  ['badminton', '#000000'],
  ['recreation', '#ffffff']
];

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'mobile', width: 390, height: 844 }
]) {
  test('homepage SVG artwork and borders contrast on ' + viewport.name, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.locator('.home-intro')).toHaveCount(0);
    await expect(page.locator('.system-lane')).toHaveCount(6);
    await expect(page.locator('#blProtectedKey')).toHaveCount(1);
    await expect(page.locator('#bl-auth-toggle')).toHaveCount(1);

    for (const [system, hex] of systems) {
      const card = page.locator('.system-lane--' + system + ' > .card');
      await expect(card.locator('.system-separator')).toHaveCount(0);
      const rgb = hex === '#ffffff' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)';
      await expectHomeCard(card, system, rgb);
      await expect(card).toHaveCSS('background-image', /linear-gradient/);
    }

    if (viewport.width <= 900) {
      const sizes = await page.locator('.system-lane > .card').evaluateAll(cards =>
        cards.map(card => ({
          height: card.getBoundingClientRect().height,
          scrollHeight: card.scrollHeight,
          clientHeight: card.clientHeight
        }))
      );
      expect(sizes).toHaveLength(6);
      const heights = sizes.map(size => size.height);
      expect(Math.max(...heights) - Math.min(...heights), viewport.name + ' uniform system card heights').toBeLessThanOrEqual(1);
      for (const size of sizes) {
        expect(size.scrollHeight, viewport.name + ' full description visible').toBeLessThanOrEqual(size.clientHeight + 1);
      }
    }

    const runnerHead = page.locator('.system-lane--fitness .pictogram-fill');
    await expect(runnerHead).toHaveCount(2);
    for(const head of await runnerHead.all()){
      await expect(head).toBeVisible();
      expect(await head.evaluate(el => getComputedStyle(el).fill)).toBe('rgb(255, 255, 255)');
    }
  });
}
