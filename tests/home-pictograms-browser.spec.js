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
      const frame = card.locator('.system-pictogram');
      const svg = frame.locator('svg');
      await expect(frame).toHaveCount(2);
      await expect(card.locator('.system-separator')).toHaveCount(0);
      for(const icon of await svg.all()){
        await expect(icon).toBeVisible();
        await expect(icon).toHaveAttribute('data-pictogram', system);
      }
      await expect(card).toHaveCount(1);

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
