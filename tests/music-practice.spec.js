const {test,expect} = require('@playwright/test');
const path = require('node:path');
test.use({hasTouch:true});

async function serveMusic(page) {
  // Isolate playback from the access gate and external audio. No live session.
  await page.route('**/*',route=>{
    const url = new URL(route.request().url());
    if (url.origin!=='http://127.0.0.1:4173') return route.abort();
    const file = url.pathname==='/baseline-music/system'
      ? '/systems/baseline-music/baseline-music.html' : url.pathname;
    if (!/^\/(systems\/baseline-music|sitewide)\/.+\.(html|css|js)$/.test(file)) return route.abort();
    return route.fulfill({path:path.join(__dirname,'..',file)});
  });
}
test.beforeEach(async ({page})=>serveMusic(page));

async function centre(locator) {
  const b = await locator.boundingBox();
  return [b.x+b.width/2,b.y+b.height/2];
}
async function hold(page,at,to) {
  await page.mouse.move(...at);
  await page.mouse.down();
  await expect(page.locator('#holdRing')).toBeVisible();
  await expect(page.locator('#holdRing')).toBeHidden();
  if (to) await page.mouse.move(...to,{steps:6});
  await page.mouse.up();
}
async function checkBalance(page) {
  const sizes = await page.locator('.player-controls button:visible').evaluateAll(buttons=>
    buttons.map(button=>[button.offsetWidth,button.offsetHeight].join('x')));
  expect(sizes).toHaveLength(6);
  expect((await page.locator('.timeline').boundingBox()).height).toBe((await page.locator('#perform').boundingBox()).height);
  expect(new Set(sizes).size).toBe(1);
  const middle = (await centre(page.locator('.player-controls')))[0];
  for (const id of ['clock','position']) {
    expect(Math.abs((await centre(page.locator('#'+id)))[0]-middle)).toBeLessThan(1);
  }
  const left = await centre(page.locator('#backLibrary'));
  const right = await centre(page.locator('#expand'));
  expect(Math.abs((left[0]+right[0])/2-middle)).toBeLessThan(1);
  expect(Math.abs(left[1]-right[1])).toBeLessThan(1);
}

test('Landscape practice keeps the score visible and cues both hands',async ({page})=>{
  await page.setViewportSize({width:740,height:360});
  await page.goto('/baseline-music/system?piece=valse-lente-op-33');
  await expect(page.locator('#showKeys')).toBeVisible();
  await page.locator('#expand').click();
  await page.locator('#showKeys').click();
  await checkBalance(page);
  await expect(page.locator('#keys .white')).toHaveCount(52);
  await expect(page.locator('#keys .black')).toHaveCount(36);
  await page.locator('#controlsToggle').click();
  await expect(page.locator('#keyboard')).toBeVisible();
  await page.locator('#sound').click();
  await page.locator('#controlsToggle').click();
  const left = await centre(page.locator('.abcjs-bar.abcjs-v0').nth(1));
  const right = await centre(page.locator('.abcjs-bar.abcjs-v0').nth(2));
  await hold(page,[(left[0]+right[0])/2,left[1]+36]);
  await expect(page.locator('#passageLabel')).toHaveText('From bar 3');
  await expect(page.locator('#keyboard')).toBeVisible();
  await expect(page.locator('#notation')).toBeInViewport();
  const position = page.locator('#position');
  const cue = Number(await position.inputValue());
  expect(cue).toBeGreaterThan(0);
  for (const side of ['left','right']) {
    const key = page.locator('#keys [data-hand='+side+']').first();
    await expect(key).toHaveText(/^[1-5]$/);
    const finger = Number(await key.textContent());
    await expect(page.locator('.hand.'+side+' circle').nth(finger-1)).toHaveClass(/used/);
  }
  const play = page.locator('#perform');
  await expect(play).toHaveAccessibleName('Play');
  await expect(play.locator('.play-icon')).toBeVisible();
  await play.click();
  await expect(play.locator('.cancel-icon')).toBeVisible();
  await expect(play).toHaveAttribute('title','Cancel');
  await expect(page.locator("#audioMessage")).toContainText("Starting in");
  await expect.poll(async ()=>Number(await position.inputValue()),{timeout:8500}).toBeGreaterThan(cue);
  await expect(play.locator('.pause-icon')).toBeVisible();
  await expect(play).toHaveAttribute('title','Pause');
  await expect(play.locator('.play-icon')).toBeHidden();
  await play.click();
  await expect(play).toHaveAccessibleName('Resume');
  await expect(play.locator('.play-icon')).toBeVisible();
  await expect(play.locator('.pause-icon')).toBeHidden();
  await page.locator('#rewind').click();
  await expect(page.locator('#keys [data-hand]')).toHaveCount(0);
  const note = page.locator('#notation .abcjs-note').nth(2);
  await page.locator('#clearPassage').click();
  const head = note.locator('.abcjs-notehead').first();
  await head.tap();
  await expect(page.locator('#passage')).toBeHidden();
  await hold(page,await centre(head));
  expect(Number(await position.inputValue())).toBeCloseTo(Number(await note.getAttribute('data-onset')),1);
  await expect(note).toHaveClass(/sounding/);
});

test('Complexity stays on one line and the keyboard follows the selected instrument',async ({page})=>{
  await page.addInitScript(()=>{ Element.prototype.requestFullscreen=undefined; });
  await page.setViewportSize({width:360,height:800});
  await page.goto('/baseline-music/system?piece=eyes-on-me&instrument=clarinet&level=14&scale=30');
  await page.locator('#controlsToggle').click();
  await expect(page.locator('#showKeys')).toBeVisible();
  await expect(page.locator('#level option:checked')).toHaveText('14');
  expect((await page.locator('#level').boundingBox()).height).toBe((await page.locator('#instrument').boundingBox()).height);
  await page.locator('#instrument').selectOption('piano');
  await page.locator('#hands').selectOption('left');
  await expect(page.locator('#showKeys')).toBeVisible();
  await page.locator('#expand').click();
  await page.getByRole('button',{name:'Key guide'}).click();
  await expect(page.locator('#keyboard')).toBeVisible();
  await expect(page.locator('#keys span')).toHaveCount(88);
  await checkBalance(page);
  const left = await centre(page.locator('.hand.left svg'));
  const right = await centre(page.locator('.hand.right svg'));
  expect(Math.abs((left[0]+right[0])/2-(await centre(page.locator('.timeline')))[0])).toBeLessThan(1);
  await expect(page.locator("#leftDigits")).toHaveCSS("display","inline");
  await page.setViewportSize({width:820,height:390});
  await expect(page.locator('#keyboard')).toBeVisible();
  const head = page.locator('.abcjs-notehead').first();
  await head.evaluate(el=>el.scrollIntoView({block:'center'}));
  await hold(page,await centre(head));
  await expect(page.locator('#keys [data-hand=left]').first()).toBeVisible();
  await expect(page.locator('#keys [data-hand=right]')).toHaveCount(0);
  await page.locator('#expand').click();
  await expect(page.locator('#keyboard')).toBeVisible();
  await page.reload();
  await expect(page.locator('#hands')).toHaveValue('left');
});

test('A dragged passage and two separate holds include the last note and clear cleanly',async ({page})=>{
  await page.setViewportSize({width:800,height:440});
  await page.goto('/baseline-music/system?piece=valse-lente-op-33');
  await page.locator('#expand').click();
  await expect(page.locator('#expand')).toHaveAttribute('aria-pressed','true');
  await page.locator('#notation svg').waitFor({state:'visible'});
  await page.locator('.abcjs-notehead').first().waitFor({state:'visible'});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const notes = page.locator('.abcjs-note.abcjs-v0');
  const first = notes.nth(1), last = notes.nth(3);
  const point = note=>centre(note.locator('.abcjs-notehead').first());
  const slider = page.locator('#position');
  const whole = await slider.getAttribute('max');
  for (const drag of [true,false]) {
    await hold(page,await point(first),drag ? await point(last) : null);
    if (!drag) await hold(page,await point(last));
    await expect(page.locator('.passage-grip')).toHaveCount(2);
    await expect(slider).toHaveAttribute('min',await first.getAttribute('data-onset'));
    await expect(slider).toHaveAttribute('max',await last.getAttribute('data-release'));
    const endGrip = page.locator('.passage-grip[data-side=to]');
    await page.mouse.move(...await centre(endGrip));
    await page.mouse.down();
    await page.mouse.move(...await point(notes.nth(2)),{steps:5});
    await page.mouse.up();
    await expect(slider).toHaveAttribute('max',await notes.nth(2).getAttribute('data-release'));
    await page.locator('#clearPassage').click();
    await expect(slider).toHaveAttribute('max',whole);
    await expect(slider).toHaveAttribute('min','0');
  }
});

test('Dense music fills the available width without changing its playback length',async ({page})=>{
  await page.setViewportSize({width:390,height:760});
  await page.goto('/baseline-music/system');
  await expect(page.locator('#library a[href*="piece=find-your-way"]')).toHaveCount(0);
  await expect(page.locator('#reader')).toBeHidden();
  await page.locator('#library a[href*="piece=spinach-rag"]').click();
  await expect(page.locator('#pieceTitle')).toHaveText('Spinach Rag');
  await expect(page.locator('#showKeys')).toBeVisible();
  const title = await page.locator('#pieceTitle').boundingBox();
  const controls = await page.locator('#transport').boundingBox();
  expect(title.y).toBeGreaterThanOrEqual(controls.y+controls.height);
  const duration = Number(await page.locator('#position').getAttribute('max'));
  for (const width of [390,320,740]) {
    await page.setViewportSize({width,height:760});
    await expect.poll(()=>page.locator('#notation').evaluate(el=>{
      const lines = [...el.querySelectorAll('.abcjs-staff.abcjs-v0')];
      return Math.min(...lines.map(line=>line.getBoundingClientRect().width/el.clientWidth));
    })).toBeGreaterThan(.9);
    await expect(page.locator('.abcjs-bar.abcjs-v0')).toHaveCount(50);
    expect(Number(await page.locator('#position').getAttribute('max'))).toBeCloseTo(duration,3);
  }
  await page.goto('/baseline-music/system?piece=find-your-way');
  await expect(page.locator('#missingScore')).toBeVisible();
  await expect(page.locator('#reader')).toBeHidden();
});

test('Key guide stays available on desktop and shows clarinet concert pitch',async ({browser,baseURL})=>{
  const page = await browser.newPage({baseURL,hasTouch:false,viewport:{width:1280,height:800}});
  try {
    await serveMusic(page);
    await page.goto('/baseline-music/system?piece=valse-lente-op-33&instrument=clarinet');
    const guide = page.getByRole('button',{name:'Key guide'});
    await guide.click();
    await checkBalance(page);
    await expect(page.locator('#windGuide')).toBeVisible();
    await expect(page.locator('#pianoGuide')).toBeHidden();
    const head = page.locator('.abcjs-notehead').first();
    await head.evaluate(el=>el.scrollIntoView({block:'center'}));
    await hold(page,await centre(head));
    await expect(page.locator('#keys [data-hand=concert]').first()).toBeVisible();
    for (const width of [820,610,360]) {
      await page.setViewportSize({width,height:800});
      await expect(guide).toBeVisible();
      await expect(page.locator('#keyboard')).toBeVisible();
      expect(await page.locator('#transport').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(2);
    }
    await guide.click();
    await expect(page.locator('#keyboard')).toBeHidden();
  } finally {
    await page.close();
  }
});

test('Library links restore filters after refresh and fullscreen stays flush while scrolling',async ({page})=>{
  await page.setViewportSize({width:390,height:810});
  await page.goto('/baseline-music/system');
  await expect(page.locator('#reader')).toBeHidden();
  await page.selectOption('#category','Classical');
  await page.fill('#searchMusic','valse');
  const entry=page.locator('#library a');
  await expect(entry).toHaveAttribute('href',/piece=valse-lente-op-33/);
  await entry.click();
  await page.reload();
  await expect(page.locator('#hymns')).toBeHidden();
  await page.click('#expand');
  await expect(page.locator('#expand')).toHaveAttribute('aria-pressed','true');
  await page.locator('#reader').evaluate(el=>{el.scrollTop=500;});
  await expect.poll(()=>page.locator('#transport').evaluate(el=>el.getBoundingClientRect().top)).toBe(0);
  await checkBalance(page);
  await page.click('#expand');
  await page.click('#backLibrary');
  await expect(page.locator('#searchMusic')).toHaveValue('valse');
  await expect(page.locator('#category')).toHaveValue('Classical');
  await expect(entry).toHaveCount(1);
  await page.goBack();
  await expect(page.locator('#notation svg')).toBeVisible();
  await page.goForward();
  await expect(page.locator('#reader')).toBeHidden();
});

test('Complexity help fits the touch viewport and closes on a second tap',async({page})=>{
  for(const [width,height] of [[320,780],[740,360]]){
    await page.setViewportSize({width,height});
    await page.goto('/baseline-music/system?piece=tifa-s-theme');
    await page.locator('#controlsToggle').tap();
    const info=page.locator('#complexityInfo'), tip=page.getByRole('tooltip');
    await info.tap();
    await expect(tip).toBeVisible();
    const box=await tip.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(width);
    expect(box.y+box.height).toBeLessThanOrEqual(height);
    await info.tap();
    await expect(tip).toBeHidden();
  }
});

test('Touch fullscreen hides both headers before the browser takes over',async({page})=>{
  await page.setViewportSize({width:390,height:800});
  await page.addInitScript(()=>{
    Element.prototype.requestFullscreen=function(){
      window.atRequest=['.bl-homebar','.hero'].map(selector=>
        document.querySelector(selector).getBoundingClientRect().height);
      return new Promise(resolve=>{ window.finishRequest=resolve; });
    };
  });
  await page.goto('/baseline-music/system?piece=valse-lente-op-33');
  await page.tap('#expand');
  await expect.poll(()=>page.evaluate(()=>window.atRequest)).toEqual([0,0]);
  expect((await page.locator('#reader').boundingBox()).y).toBe(0);
  await expect(page.locator('#expand')).toHaveAttribute('aria-pressed','true');
  await page.evaluate(()=>window.finishRequest());
  await page.tap('#expand');
  await expect(page.locator('.hero')).toBeVisible();
  await expect(page.locator('.bl-homebar')).toBeVisible();
});

test('Opening the touch guide requests landscape and shows both piano hands',async({page})=>{
  await page.setViewportSize({width:390,height:800});
  await page.addInitScript(()=>{
    Element.prototype.requestFullscreen=undefined;
    screen.orientation.lock=async mode=>{window.requestedMode=mode;};
    screen.orientation.unlock=()=>{window.requestedMode='unlocked';};
  });
  await page.goto('/baseline-music/system?piece=valse-lente-op-33');
  await page.tap('#showKeys');
  await expect(page.locator('#expand')).toHaveAttribute('aria-pressed','true');
  await expect.poll(()=>page.evaluate(()=>window.requestedMode)).toBe('landscape');
  await page.setViewportSize({width:800,height:390});
  for(const side of ['left','right']){
    const hand=page.locator('.hand.'+side);
    await expect(hand.locator('svg')).toBeInViewport();
    await expect(hand.locator('b')).toBeVisible();
    await hand.tap();
    await expect(hand).not.toHaveAttribute('title');
    await expect(page.getByRole('tooltip')).toHaveCount(0);
  }
  await page.tap('#showKeys');
  await expect.poll(()=>page.evaluate(()=>window.requestedMode)).toBe('unlocked');
});
