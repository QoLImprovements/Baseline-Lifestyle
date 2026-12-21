const fs = require('node:fs');
const { test, expect } = require('@playwright/test');

test('live Hostinger homepage renders six mirrored pictogram pairs with correct desktop and mobile colours', async ({ page }) => {
  const consoleErrors = [];
  page.on('pageerror', error => consoleErrors.push('pageerror: ' + error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push('console: ' + message.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  const response = await page.goto('https://baselinelifestyle.org/?homepage_release_check='+encodeURIComponent(process.env.GITHUB_SHA || 'manual'), { waitUntil: 'networkidle' });
  expect(response.status(), 'Hostinger homepage HTTP status').toBe(200);
  await expect(page.locator('.system-lane')).toHaveCount(6);

  const stylesheet = await page.locator('link[rel="stylesheet"][href*="baseline-home.css"]').getAttribute('href');
  const expected = fs.readFileSync('index.html','utf8').match(/href="([^"]*baseline-home\.css\?v=[^"]+)"/)?.[1];
  expect(expected).toBeTruthy();
  expect(stylesheet).toBe(expected);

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
      await expect(frame).toHaveCount(2);
      await expect(lane.locator('.system-separator')).toHaveCount(0);
      for(const icon of await svg.all()){
        await expect(icon).toBeVisible();
        await expect(icon).toHaveAttribute('data-pictogram', system);
      }
      await expect(card).toBeVisible();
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
      const heights = await page.locator('.system-lane > .card').evaluateAll(cards =>
        cards.map(card => card.getBoundingClientRect().height)
      );
      expect(heights).toHaveLength(6);
      expect(Math.max(...heights) - Math.min(...heights), 'live uniform mobile card heights').toBeLessThanOrEqual(1);
    }
    const fitnessFills = await page.locator('.system-lane--fitness .pictogram-fill').evaluateAll(es => es.map(e=>getComputedStyle(e).fill));
    expect(fitnessFills, viewport.name+' white runner heads').toEqual(['rgb(255, 255, 255)','rgb(255, 255, 255)']);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width,viewport.name+' no horizontal overflow').toBeLessThanOrEqual(viewport.width+1);
  }

  expect(consoleErrors, 'Live homepage browser console errors').toEqual([]);
});
