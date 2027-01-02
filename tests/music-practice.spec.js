const {test,expect} = require('@playwright/test');
const path = require('node:path');
test.use({hasTouch:true});

test.beforeEach(async ({page})=>{
  // Isolate playback from the access gate and external audio. No live session.
  await page.route('**/*',route=>{
    const url = new URL(route.request().url());
    if (url.origin!=='http://127.0.0.1:4173') return route.abort();
    const file = url.pathname==='/baseline-music/system'
      ? '/systems/baseline-music/baseline-music.html' : url.pathname;
    if (!/^\/(systems\/baseline-music|sitewide)\/.+\.(html|css|js)$/.test(file)) return route.abort();
    return route.fulfill({path:path.join(__dirname,'..',file)});
  });
});

test('Landscape practice keeps the score visible and cues both hands',async ({page})=>{
  await page.setViewportSize({width:740,height:360});
  await page.goto('/baseline-music/system');
  await page.locator('#showKeys').click();
  await expect(page.locator('#keys .white')).toHaveCount(52);
  await expect(page.locator('#keys .black')).toHaveCount(36);
  await page.locator('#controlsToggle').click();
  await page.locator('#sound').click();
  await page.locator('#bar').selectOption({label:'Bar 3'});
  await expect(page.locator('#keyboard')).toBeVisible();
  await expect(page.locator('#notation')).toBeInViewport();
  const position = page.locator('#position');
  const cue = Number(await position.inputValue());
  expect(cue).toBeGreaterThan(0);
  for (const side of ['left','right']) {
    await expect(page.locator('#keys [data-hand='+side+']').first()).toHaveText(/^[1-5]$/);
  }
  await page.locator('#perform').click();
  await expect.poll(async ()=>Number(await position.inputValue())).toBeGreaterThan(cue);
  await page.locator('#perform').click();
  await page.locator('#rewind').click();
  await expect(page.locator('#keys [data-hand]')).toHaveCount(0);
  const note = page.locator('#notation .abcjs-note').nth(2);
  await note.tap();
  expect(Number(await position.inputValue())).toBeCloseTo(Number(await note.getAttribute('data-onset')),1);
  await expect(note).toHaveClass(/sounding/);
});

test('Complexity stays on one line and the keyboard follows the selected instrument',async ({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('/baseline-music/system?piece=eyes-on-me&instrument=clarinet&level=14&scale=30');
  await page.locator('#controlsToggle').click();
  await expect(page.locator('#showKeys')).toBeHidden();
  await expect(page.locator('#level option:checked')).toHaveText('14');
  expect((await page.locator('#level').boundingBox()).height).toBe((await page.locator('#instrument').boundingBox()).height);
  await page.locator('#instrument').selectOption('piano');
  await page.locator('#hands').selectOption('left');
  await page.locator('#showKeys').click();
  await page.setViewportSize({width:1280,height:800});
  await page.locator('#bar').selectOption({label:'Bar 2'});
  await expect(page.locator('#keys [data-hand=left]').first()).toBeVisible();
  await expect(page.locator('#keys [data-hand=right]')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#hands')).toHaveValue('left');
});
