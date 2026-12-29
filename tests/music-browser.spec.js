const { test, expect } = require('@playwright/test');
const route = '/baseline-music/system';

for (const width of [390,820,1440]) {
  test('Music library, practice controls and history at ' + width, async ({page}) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({width,height:850});
    await page.goto('/');
    await expect(page.locator('.card--music')).toHaveCount(0);
    if (width <= 900) {
      await page.click('#bl-mobile-actions-toggle');
      await page.locator('#bl-mobile-actions-menu').getByText('Communal',{exact:true}).click();
    } else await page.click('#bl-communal-toggle');
    await page.locator('#bl-communal-menu a[href="/baseline-music/system"]').click();
    await expect(page).toHaveURL(new RegExp(route+'$'));
    await expect(page.locator('#notation svg')).toBeVisible();
    await expect(page.locator('#hands')).toHaveValue('both');
    await expect(page.locator('#bl-pages-toggle')).toContainText('Baseline Music');
    await expect(page.locator('.bl-pages-menu a[href="/baseline-music/system"]')).toHaveCount(0);
    await expect(page.locator('#category option')).toHaveText(['All categories','Christmas','Gospel','Praise','Prayer']);
    await page.selectOption('#category','Christmas');
    await page.fill('#searchMusic','silent');
    if (width < 901) await page.selectOption('#pick','silent-night');
    else await page.locator('#library button').click();
    await expect(page.locator('#pieceTitle')).toHaveText('Silent Night');
    await page.selectOption('#level','9');
    await page.selectOption('#hands','left');
    await expect(page.locator('.abcjs-v1')).toHaveCount(0);
    await page.reload();
    await expect(page.locator('#level')).toHaveValue('9');
    await expect(page.locator('#hands')).toHaveValue('left');
    await page.selectOption('#hands','right');
    await page.goBack();
    await expect(page.locator('#hands')).toHaveValue('left');
    await page.goForward();
    await expect(page.locator('#hands')).toHaveValue('right');
    await page.selectOption('#instrument','clarinet');
    await expect(page.locator('#hands')).toBeHidden();
    await expect(page.locator('#notation svg')).toBeVisible();
    await page.click('#expand');
    await expect(page.locator('#expand')).toHaveText('Exit fullscreen');
    await page.click('#expand');
    await expect(page.locator('#expand')).toHaveText('Fullscreen');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test('Every hymn renders balanced piano and transposed clarinet versions',async ({page})=>{
  await page.goto(route);
  const issues = await page.evaluate(()=>{
    const warnings = [];
    const original = ABCJS.renderAbc;
    ABCJS.renderAbc = function (target,abc,options) {
      const tunes = original(target,abc,options);
      const tune = tunes[0];
      if (tune.warnings || !target.querySelector('svg')) warnings.push([abc,tune.warnings]);
      const wind = document.getElementById('instrument').value === 'clarinet';
      if (wind && tune.lines[0].staff[0].key.root !== 'D') warnings.push('key');
      for (const line of tune.lines) {
        if (line.staff.length !== (wind ? 1 : 2)) warnings.push('staff count');
        const durations = line.staff.map(staff=>staff.voices[0].filter(n=>n.el_type==='note')
          .reduce((n,note)=>n+note.duration,0));
        if (new Set(durations).size !== 1) warnings.push('unequal staves');
      }
      return tunes;
    };
    for (const instrument of ['piano','clarinet']) {
      const control = document.getElementById('instrument');
      control.value = instrument;
      control.onchange();
      const pick = document.getElementById('pick');
      for (const value of [...pick.options].map(o=>o.value)) {
        pick.value = value;
        pick.onchange();
        const level = document.getElementById('level');
        for (const number of [...level.options].map(o=>o.value)) {
          level.value = number;
          level.onchange();
        }
      }
    }
    return warnings.slice(0,2);
  });
  expect(issues).toEqual([]);
});

test('Home and Music have visible navigation before scripts run',async ({browser,baseURL})=>{
  for (const width of [390,1440]) {
    const page = await browser.newPage({baseURL,javaScriptEnabled:false,viewport:{width,height:900}});
    await page.goto('/');
    await expect(page.locator('#bl-communal-menu a[href="/baseline-music/system"]')).toHaveCount(1);
    await page.goto(route);
    await expect(page.locator('.tab')).toHaveText('Music Pieces');
    await expect(page.locator('.tab')).toBeVisible();
    await expect(page.locator('#system')).toHaveCSS('opacity','1');
    await expect(page.locator('#system')).toHaveCSS('transform','none');
    await expect(page.locator('#hymns h2')).toBeVisible();
    await page.close();
  }
});
