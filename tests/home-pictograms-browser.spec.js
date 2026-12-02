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

    await expect(page.locator('.home-intro')).toBeVisible();
    await expect(page.locator('.system-lane')).toHaveCount(6);
    await expect(page.locator('#blProtectedKey')).toHaveCount(1);
    await expect(page.locator('#bl-auth-toggle')).toHaveCount(1);

    for (const [system, hex] of systems) {
      const card = page.locator('.system-lane--' + system + ' > .card');
      const frame = card.locator('.system-pictogram');
      const svg = frame.locator('svg');
      await expect(card).toHaveCount(1);
      await expect(svg).toHaveAttribute('data-pictogram', system);
      await expect(svg).toBeVisible();

      const visual = await card.evaluate(element => {
        const pictogram = element.querySelector('.system-pictogram');
        const svgElement = pictogram.querySelector('svg');
        const rect = svgElement.getBoundingClientRect();
        return {
          cardBorder: getComputedStyle(element).borderTopColor,
          frameBorder: getComputedStyle(pictogram).borderTopColor,
          iconStroke: getComputedStyle(svgElement).stroke,
          width: rect.width,
          height: rect.height,
          background: getComputedStyle(element).backgroundImage
        };
      });
      const rgb = hex === '#ffffff' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)';
      expect(visual.cardBorder, system + ' card border').toBe(rgb);
      expect(visual.frameBorder, system + ' pictogram frame').toBe(rgb);
      expect(visual.iconStroke, system + ' pictogram stroke').toBe(rgb);
      expect(visual.width).toBeGreaterThan(20);
      expect(visual.height).toBeGreaterThan(20);
      expect(visual.background).toContain('linear-gradient');
    }

    const runnerHead = page.locator('.system-lane--fitness .pictogram-fill');
    await expect(runnerHead).toBeVisible();
    expect(await runnerHead.evaluate(el => getComputedStyle(el).fill)).toBe('rgb(255, 255, 255)');
  });
}
