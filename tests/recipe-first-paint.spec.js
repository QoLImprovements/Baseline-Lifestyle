const catalogue = require('./support/catalogue-routes.cjs');
const {test,expect}=require('@playwright/test');

// Hold all external application code and the account bootstrap until the
// first-paint assertions have been made. A test which only waits for 'load'
// would miss the original blank recipe and ingredient index replacement.
async function withPausedRuntime(page,navigate,inspect){
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  const runtimeRequest=url=>/\.js$/i.test(url.pathname) || (url.pathname.endsWith('/favourites.php') && url.searchParams.has('bootstrap'));
  const handler=async route=>{
    await gate;
    await route.continue();
  };
  // Intercept only runtime requests; the HTML and styles must load normally.
  await page.route(runtimeRequest,handler);
  let result;
  try{
    await navigate();
    result=await inspect();
  } finally {
    release();
    // Wait for the paused handlers and full load before removing interception.
    // Otherwise a refresh can race a previously continued request.
    try {
      await page.waitForLoadState('load');
    } finally {
      await page.unrouteAll({behavior:'wait'});
    }
  }
  return result;
}
async function typography(locator){
  return locator.evaluate(node=>{
    // Computed CSS is available during parsing; FontFaceSet.ready may wait
    // for document completion while the external runtime is intentionally held.
    const css=getComputedStyle(node);
    return {font:css.fontFamily,size:css.fontSize,weight:css.fontWeight,line:css.lineHeight,text:node.textContent.trim()};
  });
}
// Playwright's toBeVisible() accepts opacity:0. Check the entire selected
// section directly so a route fade cannot pass as a visible first paint.
async function expectStaticPaint(section){
  const style=await section.evaluate(node=>{
    const css=getComputedStyle(node);
    return {animation:css.animationName,opacity:css.opacity,transform:css.transform};
  });
  expect(style).toEqual({animation:'none',opacity:'1',transform:'none'});
}
async function initialControls(page){
  return page.locator('.bl-homebar-inner button:visible, #ingredientFilter:visible').evaluateAll(nodes=>nodes.map(node=>{
    const rect=node.getBoundingClientRect(), css=getComputedStyle(node);
    return [node.id,rect.x,rect.y,rect.width,rect.height,css.paddingLeft,css.textAlign,css.fontSize,css.opacity];
  }));
}
async function recipePaint(card){
  const rows = card.locator('.recipe-ingredient-row:visible');
  await expect(rows.first()).toBeVisible();
  const failures = await rows.evaluateAll(items => items.flatMap(row => {
    const quantity = row.querySelector('.recipe-ingredient-quantity');
    const name = row.querySelector('.recipe-ingredient-name');
    const aligned = quantity && name && getComputedStyle(quantity).textAlign === 'right' &&
      getComputedStyle(name).textAlign === 'left';
    return aligned && getComputedStyle(row).display === 'grid' &&
      getComputedStyle(row.parentElement).listStyleType === 'none' ? [] : [row.textContent.trim()];
  }));
  expect(failures, 'Ingredient rows must be bulletless with aligned quantities and names').toEqual([]);
  await expect(card.locator('ol.recipe-method-steps:visible').first()).toHaveCSS('list-style-type','none');
  return typography(card.locator('.recipe-title-row h3'));
}
const routes=[
  {url:'/baseline-food-approach/recipes/creamy-maris-piper-peanut-potato-bake',id:'#r13'},
  {url:'/baseline-natural-skincare/recipes/comfort-barrier-balm',id:'#r12'}
];
for(const viewport of [{width:1366,height:900},{width:768,height:1024},{width:390,height:844}]){
  test.describe(viewport.width+'px first paint',()=>{
    test.use({viewport});
    for(const {url,id} of routes){
      test('recipe card and final chrome exist before external JS, including refresh: '+url,async({page})=>{
        const card=page.locator('#recipes '+id);
        const inspect=async()=>{
          await expect(card).toBeVisible();
          await expectStaticPaint(page.locator('#recipes'));
          await expect(page.locator('#system')).toBeHidden();
          await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
          await expect(card.locator('.recipe-viewbar > .recipe-subtabs')).toBeVisible();
          await expect(card.locator('.recipe-viewbar > .recipe-adjustments-toggle')).toBeVisible();
          await expect(card.locator('.recipe-title-row > .fav-btn')).toHaveCount(1);
          return recipePaint(card);
        };
        const before=await withPausedRuntime(page,()=>page.goto(url,{waitUntil:'commit'}),inspect);
        await expect(card).toHaveAttribute('data-recipe-tools-ready','1');
        await expectStaticPaint(page.locator('#recipes'));
        expect(await recipePaint(card)).toEqual(before);
        const refreshed=await withPausedRuntime(page,()=>page.reload({waitUntil:'commit'}),inspect);
        expect(refreshed).toEqual(before);
        await expect(card).toHaveAttribute('data-recipe-tools-ready','1');
        await expectStaticPaint(page.locator('#recipes'));
        expect(await recipePaint(card)).toEqual(before);
      });
    }
    for(const {url,slugs} of [{url:'/baseline-food-approach/recipes',slugs:catalogue.food},{url:'/baseline-natural-skincare/recipes',slugs:catalogue.skincare}]){
      test('complete recipe overview is present before scripts and after refresh: '+url,async({page})=>{
        const overview=page.locator('#recipes-landing');
        const inspect=async()=>{
          await expect(overview).toBeVisible();
          await expectStaticPaint(page.locator('#recipes'));
          const links = overview.locator('a.recipe-open:visible');
          await expect(links).toHaveCount(slugs.length);
          expect(await links.evaluateAll(nodes => nodes.map(link => link.pathname).sort()))
            .toEqual(slugs.map(slug => url + '/' + slug));
          await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(0);
          await expect(page.locator('#system')).toBeHidden();
          return typography(overview.locator('a.recipe-open').first());
        };
        const before=await withPausedRuntime(page,()=>page.goto(url,{waitUntil:'commit'}),inspect);
        await expectStaticPaint(page.locator('#recipes'));
        expect(await typography(overview.locator('a.recipe-open').first())).toEqual(before);
        expect(await withPausedRuntime(page,()=>page.reload({waitUntil:'commit'}),inspect)).toEqual(before);
        await expectStaticPaint(page.locator('#recipes'));
        expect(await typography(overview.locator('a.recipe-open').first())).toEqual(before);
      });
    }
    test('ingredient cards are already complete and keep identical heading typography through boot and refresh',async({page})=>{
      const requests=[];
      page.on('request',request=>{
        const p=new URL(request.url()).pathname;
        if(/\/systems\/baseline-food-approach\/recipes\/[^/]+\.html$|\/baseline-food-approach\/ingredient-library\/[^/]+$/.test(p)) requests.push(p);
      });
      const card=page.locator('#ingredients #ing-almonds');
      const inspect=async()=>{
        await expect(card).toBeVisible();
        await expectStaticPaint(page.locator('#ingredients'));
        await expect(page.locator('#ingredients .food-ingredient-record')).toHaveCount(catalogue.ingredients.length);
        await expect(page.locator('#ingredients .ingredient-index-card')).toHaveCount(0);
        await expect(card.locator('.ingredient-detail-section')).toHaveCount(4);
        return [await typography(card.locator('h3')),await initialControls(page)];
      };
      const before=await withPausedRuntime(page,()=>page.goto('/baseline-food-approach/ingredient-library',{waitUntil:'commit'}),inspect);
      await expect(page.locator('html')).not.toHaveAttribute('data-initial-section','ingredients');
      await expectStaticPaint(page.locator('#ingredients'));
      expect([await typography(card.locator('h3')),await initialControls(page)]).toEqual(before);
      expect(await withPausedRuntime(page,()=>page.reload({waitUntil:'commit'}),inspect)).toEqual(before);
      await expect(page.locator('html')).not.toHaveAttribute('data-initial-section','ingredients');
      await expectStaticPaint(page.locator('#ingredients'));
      expect([await typography(card.locator('h3')),await initialControls(page)]).toEqual(before);
      expect(requests).toEqual([]);
      // A filtered deep link must not flash every ingredient on its first paint.
      await withPausedRuntime(page,()=>page.goto('/baseline-food-approach/ingredient-library?filter=r5#ing-mushrooms',{waitUntil:'commit'}),async()=>{
        await expect(page.locator('#ing-mushrooms')).toBeVisible();
        await expectStaticPaint(page.locator('#ingredients'));
        await expect(card).toBeHidden();
        await expect(page.locator('#ingredientFilter')).toHaveValue('r5');
      });
      await expect(page.locator('#ingredientFilter')).toHaveValue('r5');
      await expect(card).toBeHidden();
    });
  });
}

// Whole-section entrance fades were also present in these independent CSS
// owners. Check the rendered section, not only Playwright visibility.
for(const viewport of [{width:1366,height:900},{width:768,height:1024},{width:390,height:844}]){
  test.describe('Other system first paint '+viewport.width+'px',()=>{
    test.use({viewport});
    for(const family of ['baseline-fitness','baseline-massage','baseline-badminton-session']){
      test('System content is opaque through navigation and refresh: '+family,async({page})=>{
        const section=page.locator('#system');
        const inspect=async()=>{
          await expect(section).toBeVisible();
          await expectStaticPaint(section);
        };
        await withPausedRuntime(page,()=>page.goto('/'+family+'/system',{waitUntil:'commit'}),inspect);
        await inspect();
        await withPausedRuntime(page,()=>page.reload({waitUntil:'commit'}),inspect);
        await inspect();
      });
    }
    test('Skincare Routine Log starts with a real local date',async({page})=>{
      const inspect=async()=>{
        await expect(page.locator('#routineLogDate')).toBeVisible();
        const today=await page.evaluate(()=>{
          const d=new Date();
          return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
        });
        await expect(page.locator('#routineLogDate')).toHaveValue(today);
        await expect(page.locator('#routineLogDate')).toHaveAttribute('max',today);
      };
      await withPausedRuntime(page,()=>page.goto('/baseline-natural-skincare/my-routine/log',{waitUntil:'commit'}),inspect);
      await inspect();
      await withPausedRuntime(page,()=>page.reload({waitUntil:'commit'}),inspect);
      await inspect();
    });
  });
}

// Compare authored text, not just opacity or final screenshots. Record every
// intermediate replacement, even if another writer restores the original.
for (const family of ['food-approach','natural-skincare','fitness','massage','badminton-session','recreation']) {
  test('System copy remains stable during startup and reload: '+family,async({page})=>{
    const recreation=family==='recreation';
    const hiddenSaves=[];
    if(recreation){
      await page.context().route('**/me.php*',route=>route.fulfill({json:{ok:true,authed:true,name:'Test player'}}));
      page.on('request',request=>{
        if(request.method()==='POST' && request.url().includes('games_data.php')){
          const app=request.postDataJSON().app;
          if(['weightcoherence','dartsfocused'].includes(app)) hiddenSaves.push(app);
        }
      });
    }
    async function inspect(){
      await expect(page.locator('#system')).toBeVisible();
      await expect(page.locator('#system p').first()).toBeVisible();
      await expectStaticPaint(page.locator('#system'));
      await page.evaluate(()=>{
        const system=document.querySelector('#system');
        const copy=[...system.querySelectorAll('h2,p')].filter(el=>el.offsetWidth && el.textContent.trim());
        const original=copy.map(el=>el.textContent);
        const changes=[];
        const observer=new MutationObserver(records=>{
          for(const record of records){
            const el=copy.find(node=>node.contains(record.target));
            if(el && (record.type==='characterData'||record.removedNodes.length)) changes.push(el.textContent.slice(0,90));
          }
        });
        observer.observe(system,{subtree:true,childList:true,characterData:true});
        const note=document.querySelector('#authStateNote');
        const messages=[];
        if(note) new MutationObserver(records=>{
          for(const record of records) messages.push([...record.addedNodes].map(node=>node.textContent).join(''));
        }).observe(note,{childList:true});
        window.readSystemText=()=>({changes,messages,stable:copy.every((el,i)=>el.isConnected&&el.textContent===original[i])});
      });
    }
    for(const reload of [false,true]){
      await withPausedRuntime(page,()=>reload?page.reload({waitUntil:'commit'}):page.goto('/baseline-'+family+'/system',{waitUntil:'commit'}),inspect);
      if(recreation){
        await expect(page.locator('html')).toHaveAttribute('data-baseline-recreation-core','ready');
        await expect(page.locator('#authStateNote')).toContainText('Account saving is available.');
        expect(hiddenSaves).toEqual([]);
        await expect(page.locator('#bankValue')).toHaveText(/[0-9]/);
        await expect(page.locator('#gamesSummaryWrap details').first()).toBeVisible();
      }
      await expectStaticPaint(page.locator('#system'));
      const trace=await page.evaluate(()=>window.readSystemText());
      expect(trace.changes).toEqual([]);
      expect(trace.stable).toBe(true);
      if(recreation) expect(trace.messages).toEqual([expect.stringContaining('Account saving is available.')]);
    }
  });
}

test('Recreation guest never sees an account-save claim or unavailable warning',async({page})=>{
  await page.route('**/games_data.php*',route=>route.fulfill({status:401,json:{ok:false,error:'not_logged_in'}}));
  await page.addInitScript(()=>{
    window.accountMessages=[];
    new MutationObserver(records=>{
      for(const record of records) if(record.target.id==='authStateNote'){
        window.accountMessages.push([...record.addedNodes].map(node=>node.textContent).join(''));
      }
    }).observe(document,{subtree:true,childList:true});
  });
  await page.goto('/baseline-recreation/system');
  await expect(page.locator('#authStateNote')).toContainText('Temporary play is active.');
  await expect(page.locator('#gamesSummaryWrap details').first()).toBeVisible();
  expect(await page.evaluate(()=>window.accountMessages)).toEqual([expect.stringContaining('Temporary play is active.')]);
});

function observeVisibleCopy(){
  const seen=new Map();
  window.changed=[];
  function sample(){
    for(const node of document.querySelectorAll('h1,h2,h3,p,.tab,summary,[role=status],.inline-note')){
      if(!node.offsetWidth || !node.offsetHeight)continue;
      // A streamed paragraph can span several frames. A sibling
      // (including whitespace) proves its closing tag has been parsed.
      // Keep sampling completed paragraphs even while scripts are held.
      if(document.readyState==='loading' && node.tagName==='P' && !node.nextSibling && !node.parentNode.nextSibling)continue;
      const key=node.id||node;
      const value=node.innerText.trim().replace(/\s+/g,' ');
      if(!value)continue;
      if(seen.has(key) && seen.get(key)!==value && window.changed.length<8)window.changed.push([node.id||node.tagName,seen.get(key).slice(0,65),value.slice(0,65)]);
      seen.set(key,value);
    }
    if(performance.now()<5000)requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}

test('refresh observer distinguishes streamed paragraphs from visible rewrites',async({page})=>{
  await page.addInitScript(observeVisibleCopy);
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  await page.route('**/hold-parser.js',async route=>{
    await gate;
    await route.fulfill({contentType:'application/javascript',body:''});
  });
  await page.route('**/streamed-copy',route=>route.fulfill({
    contentType:'text/html',
    body:'<p id="complete">Initial</p><p id="stream"><strong>Heading:</strong><script src="/hold-parser.js"></script> body</p><hr>'
  }));
  const frames=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  try{
    await page.goto('/streamed-copy',{waitUntil:'commit'});
    await expect(page.locator('#stream')).toHaveText('Heading:');
    await frames();
    await page.locator('#complete').evaluate(node=>node.textContent='During load');
    await frames();
  }finally{release();}
  await page.waitForLoadState('load');
  await frames();
  await page.locator('#stream').evaluate(node=>node.textContent='Changed');
  await frames();
  expect(await page.evaluate(()=>window.changed)).toEqual([
    ['complete','Initial','During load'],
    ['stream','Heading: body','Changed']
  ]);
});

const sections={
 'home':'/',
 'food-approach':'recipes ingredient-library diet-log',
 'natural-skincare':'recipes ingredient-library skin-support-system my-routine/log my-routine/summary my-routine/plan my-routine/public',
 'fitness':'library exercise-library achievements my-routine/log my-routine/summary my-routine/public my-routine/plan my-body/profile my-body/trends my-body/services my-plan/completed my-plan/future',
 'massage':'library planner routines',
 'badminton-session':'game-plan ratings-standings players-pairs session-history',
 'recreation':'games puzzles concepts games/pairs games/detect-the-word games/make-the-number games/track-the-coin games/rule-shift games/path-recall games/combat-sequence games/block-grid games/colour-sort games/darts-focused games/badminton-focused games/baseline-realm puzzles/crossnumber puzzles/jigsaws'
};
for(const [family,paths] of Object.entries(sections)){
  test('Check refresh across '+family,async({page})=>{
    test.setTimeout(150000);
    await page.addInitScript(observeVisibleCopy);
    for(const slug of paths.split(' ')){
      const url=family==='home'?'/':'/baseline-'+family+'/'+slug;
      for(const reload of [false,true]){
        const response=reload?await page.reload():await page.goto(url);
        expect(response.ok(),url).toBeTruthy();
        await page.waitForTimeout(500);
        const diff=await page.evaluate(()=>window.changed);
        expect.soft(diff,url+(reload?' on reload':' on arrival')).toEqual([]);
      }
    }
  });
}

test('Opening the default jigsaw from the catalogue starts and saves a playable board',async({page})=>{
  const profiles={};
  await page.route('**/me.php*',route=>route.fulfill({json:{ok:true,authed:true,name:'Test player'}}));
  await page.route('**/games_data.php*',route=>{
    if(route.request().method()==='GET') return route.fulfill({json:{ok:true,authed:true,accountId:'test',profiles}});
    const {app,profile}=route.request().postDataJSON();
    profiles[app]=profile;
    return route.fulfill({json:{ok:true,app,profile}});
  });
  await page.goto('/baseline-recreation/puzzles/jigsaws');
  expect(profiles.weightcoherence).toBeUndefined();
  const gallery=page.locator('#jigsawsList');
  await gallery.getByRole('button',{name:'Symbolic',exact:true}).click();
  // Browse backwards from the first poster, wrapping to the final title.
  await gallery.locator('[data-poster-step="-1"]').click();
  await expect(gallery.locator('[data-poster-title]')).toHaveText('The Weight of Coherence');
  expect(profiles.weightcoherence).toBeUndefined();
  await gallery.locator('button[data-jigsaw-id="weight-of-coherence"]').click();
  await expect.poll(()=>profiles.weightcoherence?.started).toBe(true);
  const board=profiles.weightcoherence;
  expect(board.order.length).toBeGreaterThan(0);
  await page.reload();
  await expect(page.locator('#weightCoherencePuzzle')).toBeVisible();
  expect(await page.evaluate(()=>window.BaselineGameStorage.getProfile('weightcoherence').order)).toEqual(board.order);
});

test('Recreation keeps its overview visible between shared navigation and the core', async ({page})=>{
  let release, started;
  const hold=new Promise(resolve=>{ release=resolve; });
  const requested=new Promise(resolve=>{ started=resolve; });
  await page.route('**/games_data.php*',route=>route.fulfill({status:401,json:{ok:false,error:'not_logged_in'}}));
  await page.route('**/baseline-recreation-core.js*',async route=>{
    started();
    await hold;
    await route.continue();
  });
  await page.addInitScript(()=>{
    window.summarySnapshots=[];
    new MutationObserver(records=>{
      for(const record of records) if(record.target.id==='gamesSummaryWrap' && record.addedNodes.length){
        window.summarySnapshots.push([...record.addedNodes].map(node=>node.dataset?.summary));
      }
    }).observe(document,{subtree:true,childList:true});
  });
  try{
    await page.goto('/baseline-recreation/system',{waitUntil:'commit'});
    await requested;
    await page.waitForFunction(()=>typeof window.BASELINE_selectTab==='function');
    await expect(page.locator('#system .recreation-overview')).toBeVisible({timeout:2500});
  }finally{ release(); }
  await expect(page.locator('#gamesSummaryWrap details').first()).toBeVisible();
  const first=await page.evaluate(()=>window.summarySnapshots[0]);
  expect(first).toEqual(expect.arrayContaining(['crossnumber','jigsaws']));
  await page.locator('.tab[data-target="games"]').click();
  await expect(page.locator('#games')).toBeVisible();
});

test('Fitness account shortcut is present before the controller starts', async ({page})=>{
  const button=page.locator('#fitnessAccountBtn');
  await withPausedRuntime(page,()=>page.goto('/baseline-fitness/system',{waitUntil:'commit'}),async()=>{
    await expect(button).toHaveText('Account');
  });
  await expect(button).toHaveCount(1);
  await button.click();
  await expect(page.locator('#bl-auth-flyout')).toBeVisible();
});

test('Account groups Favorites by application and refreshes the same control',async({page})=>{
  await page.route('**/me.php*',route=>route.fulfill({json:{ok:true,authed:true,name:'Test account'}}));
  const ids={food:['42'],skincare:['42']};
  await page.route('**/favourites.php?app=*',route=>{
    const app=new URL(route.request().url()).searchParams.get('app');
    return route.fulfill({json:{ok:true,ids:ids[app]}});
  });
  await page.goto('/baseline-fitness/system');
  await page.locator('#fitnessAccountBtn').click();
  const account=page.locator('#bl-auth-flyout');
  await expect(account).toBeVisible();
  const favorites=account.locator('select#bl-favorites-select');
  await expect(favorites).toHaveCount(1);
  await expect(account.locator('label[for="bl-favorites-select"]')).toHaveText('Favorites');
  await expect(favorites).toBeEnabled();
  await expect(favorites.locator('optgroup')).toHaveCount(2);
  await expect(favorites.locator('optgroup[label="Food"] option')).toHaveAttribute('value','food:42');
  await expect(favorites.locator('optgroup[label="Personal Care"] option')).toHaveAttribute('value','skincare:42');

  ids.food=[];
  ids.skincare=[];
  await page.evaluate(()=>document.dispatchEvent(new Event('baseline:favs-changed')));
  await expect(favorites.locator('option')).toHaveText(['No favorites saved']);
  await expect(favorites).toBeDisabled();
});

test('Diet Log retains the chosen date and view across startup and refresh', async ({page})=>{
  const check=async()=>{
    await expect(page.locator('#dietLogDate')).toHaveValue('2026-04-09');
    await expect(page.locator('#dietViewBreakdown')).toBeVisible();
    await expect(page.locator('#dietViewBtnBreakdown')).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('#dietViewFood')).toBeHidden();
  };
  for(const reload of [false,true]){
    await withPausedRuntime(page,()=>reload?page.reload({waitUntil:'commit'}):
      page.goto('/baseline-food-approach/diet-log?date=2026-04-09&view=breakdown',{waitUntil:'commit'}),check);
    await page.waitForFunction(()=>window.__BASELINE_DIET_LOG__===true);
    await check();
  }
});

for (const width of [390,768,1440]) {
  test('Personal Care editor keeps its palette and geometry at '+width, async ({page})=>{
    await page.setViewportSize({width,height:800});
    await page.route(url=>url.pathname.endsWith('.js'),route=>route.fulfill({contentType:'application/javascript',body:''}));
    await page.goto('/baseline-natural-skincare/my-routine/log');
    // Build only the editor controls, without writing to an account.
    // Use the real page's stylesheets in their published order.
    await page.evaluate(()=>{
      document.body.innerHTML = '<section id="routine" class="active bl-routine-root" data-routine-bound="1"><div class="card routine-card"><div class="routine-item"><select><option>Choice</option></select><input><textarea></textarea><div class="routine-action-combobox"><div class="routine-action-menu"><div class="routine-action-group-label">Group</div><button class="routine-action-option">Pick</button><div class="routine-action-no-results">No results</div></div></div></div></div></section>';
    });
    const option=page.locator('.routine-action-option');
    await expect(option).toBeVisible();
    const compare=()=>page.evaluate(()=>{
      const base=Array.from(document.styleSheets).find(s=>s.href?.includes('/skincare-routine.css?'));
      const nodes=Array.from(document.querySelectorAll('#routine *'));
      const snapshot=()=>{
        document.body.offsetWidth;
        document.getAnimations().forEach(a=>a.finish());
        return nodes.map(node=>{
          const css=getComputedStyle(node);
          return Object.fromEntries(Array.from(css,k=>[k,css.getPropertyValue(k)]));
        });
      };
      const current=snapshot();
      // Reapply the retired base values below the active workspace layer.
      const old=[
        '#routine .routine-card{overflow:visible}',
        '#routine select{color:var(--ink)}',
        '#routine .routine-action-menu{color:var(--ink);box-shadow:var(--shadow)}',
        '#routine .routine-action-group-label{color:var(--accent-2);font-size:18px}',
        '#routine .routine-action-option{color:var(--ink);font-size:18px}',
        '#routine .routine-action-option:hover,#routine .routine-action-option:focus{background:var(--skin-wash)}',
        '#routine .routine-action-no-results{color:var(--muted);font-size:18px}',
        '#routine .routine-item{padding:14px}'
      ];
      const index=base.cssRules.length;
      try {
        for(const rule of old) base.insertRule(rule,base.cssRules.length);
        const prior=snapshot();
        return current.flatMap((style,i)=>Object.keys(style).filter(k=>style[k]!==prior[i][k]).map(k=>[i,k,prior[i][k],style[k]]));
      } finally {
        while(base.cssRules.length>index) base.deleteRule(index);
      }
    });
    expect(await compare()).toEqual([]);
    await option.focus();
    expect(await compare()).toEqual([]);
    await option.evaluate(el=>{el.blur();el.classList.add('is-keyboard-active');});
    expect(await compare()).toEqual([]);
    await option.evaluate(el=>{el.classList.remove('is-keyboard-active');el.setAttribute('aria-selected','true');});
    expect(await compare()).toEqual([]);
    await option.evaluate(el=>el.removeAttribute('aria-selected'));
    await option.hover();
    expect(await compare()).toEqual([]);
    await page.locator('.routine-action-menu').evaluate(el=>el.hidden=true);
    await expect(option).toBeHidden();
    expect(await compare()).toEqual([]);
  });
}
