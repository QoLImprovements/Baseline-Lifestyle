const { test, expect } = require('@playwright/test');

const { fulfillJson, expectCatalogue } = require('./support/browser-fixtures.cjs');

async function stubGames(page){
  const profiles={};
  const profileFor=(app)=>app==='ninja'
    ? {app:'ninja',coins:0,spirit:0,level:1,xp:0,stage:1,enemyHp:50,highestStage:1,totalKills:0,currentStreak:0,bestStreak:0,cleanWinStreak:0,bossesDefeated:0,totalCoinsEarned:0,prestigeCount:0,prestigeEarnedTotal:0,upgrades:{},spiritShop:{},lastSeenAt:Date.now(),bonusCache:{},offlineSummary:''}
    : {app,level:1,xp:0,bank:0,coins:0,skillPoints:1,skills:{}};
  await page.route('**/systems/baseline-recreation/api/games_data.php**',async route=>{
    const request=route.request(); let body={}; try{body=request.postDataJSON();}catch(_e){}
    if(request.method()==='GET') return fulfillJson(route,{ok:true,profiles});
    if(body.app&&body.profile) profiles[body.app]=body.profile;
    if(body.action==='migrate_missing') Object.assign(profiles,body.profiles||{});
    return fulfillJson(route,{ok:true,app:body.app||'',profile:body.app?profiles[body.app]||null:null,profiles});
  });
  await page.route('**/systems/baseline-recreation/api/games_profile.php**',async route=>{
    const url=new URL(route.request().url()); const app=url.searchParams.get('app')||'pairs';
    if(!profiles[app]) profiles[app]=profileFor(app);
    return fulfillJson(route,{ok:true,app,profile:profiles[app]});
  });
}

test('Diet Log exact inner view and date survive refresh and history',async({page})=>{
  await page.goto('/baseline-food-approach/diet-log',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#dietLogApp')).not.toHaveAttribute('inert','');
  await page.locator('#dietLogDate').fill('2026-10-01');
  await page.locator('#dietLogDate').dispatchEvent('change');
  await page.locator('#dietViewBtnBreakdown').click();
  await expect(page).toHaveURL(/view=breakdown/);
  await expect(page).toHaveURL(/date=2026-10-01/);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('#dietViewBreakdown')).toBeVisible();
  await expect(page.locator('#dietLogDate')).toHaveValue('2026-10-01');
  await expect(page.locator('#dietLogApp')).not.toHaveAttribute('inert','');
  await page.locator('#dietViewBtnHealth').click();
  await page.goBack();
  await expect(page.locator('#dietViewBreakdown')).toBeVisible();
});

test('Massage Library category survives refresh Back and Forward',async({page})=>{
  await page.goto('/baseline-massage/library',{waitUntil:'domcontentloaded'});
  await page.locator('#massageLibraryTabs [data-library-category="Body Areas"]').click();
  await expect(page).toHaveURL(/library-category=body-areas/);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('#massageLibraryTabs [data-library-category="Body Areas"]')).toHaveAttribute('aria-selected','true');
  await page.locator('#massageLibraryTabs [data-library-category="Massage Feelings / Themes"]').click();
  await page.goBack();
  await expect(page.locator('#massageLibraryTabs [data-library-category="Body Areas"]')).toHaveAttribute('aria-selected','true');
  await page.goForward();
  await expect(page.locator('#massageLibraryTabs [data-library-category="Massage Feelings / Themes"]')).toHaveAttribute('aria-selected','true');
});

test('Massage planner mode survives refresh and history',async({page})=>{
  await page.goto('/baseline-massage/planner',{waitUntil:'domcontentloaded'});
  await page.locator('[data-planner-mode="focused"]').click();
  await expect(page).toHaveURL(/planner-mode=focused/);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('[data-planner-mode="focused"]')).toHaveAttribute('aria-selected','true');
  await page.locator('[data-planner-mode="advanced"]').click();
  await page.goBack();
  await expect(page.locator('[data-planner-mode="focused"]')).toHaveAttribute('aria-selected','true');
});

async function browseToSymbolicPoster(page,id){
  const gallery=page.locator('#jigsawsList');
  await expect(gallery.locator('#jigsawPosterImage')).toBeVisible();
  await expect(gallery.getByRole('button',{name:'Animals',exact:true})).toHaveAttribute('aria-pressed','true');
  await gallery.getByRole('button',{name:'Symbolic',exact:true}).click();
  const select=gallery.locator('button[data-jigsaw-id]');
  await expect(select).toHaveCount(1);
  const total=await page.evaluate(()=>globalThis.BaselinePuzzlesRegistry.jigsaws.filter(item=>item.group==='Symbolic').length);
  for(let i=1;i<total && await select.getAttribute('data-jigsaw-id')!==id;i++){
    await gallery.locator('[data-poster-step="1"]').click();
  }
  await expect(select).toHaveAttribute('data-jigsaw-id',id);
  await expect(gallery.locator('[data-poster-title]')).toHaveText('Tears Without Witness');
  const story=await page.evaluate(id=>globalThis.BaselinePuzzlesRegistry.findJigsaw(id).description,id);
  await expect(gallery.locator('[data-poster-description]')).toHaveText(story);
  const art=await gallery.locator('#jigsawPosterImage').boundingBox();
  const button=await select.boundingBox();
  expect(button.y).toBeGreaterThanOrEqual(art.y+art.height-1);
  expect(Math.abs(button.x+button.width/2-art.x-art.width/2)).toBeLessThan(2);
}

test('Puzzles exact non-default jigsaw survives Back and Forward',async({page})=>{
  test.setTimeout(90000);
  await stubGames(page);
  await page.goto('/baseline-recreation/puzzles',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(globalThis.BaselinePuzzlesLibrary));
  await expectCatalogue(page.locator('#puzzlesList'),'[data-puzzle-type]','.puzzle-library-row');
  await page.locator('[data-puzzle-type="jigsaws"]').click();
  await expect(page).toHaveURL(/\/baseline-recreation\/puzzles\/jigsaws$/);
  const id='tears-without-witness';
  await browseToSymbolicPoster(page,id);
  await page.locator('#jigsawsList button[data-jigsaw-id="'+id+'"]').click();
  expect(new URL(page.url()).pathname).toBe('/baseline-recreation/puzzles/jigsaws/'+id);
  await expect(page.locator('#weightCoherencePuzzle')).toHaveAttribute('data-jigsaw-id',id);
  await expect(page.locator('#weightCoherenceTitle')).toHaveText('Tears Without Witness');
  // A separate test reloads every registered jigsaw directly. This test
  // exercises browser history without a redundant same-URL full navigation.
  await page.goBack({waitUntil:'domcontentloaded'});
  await expect.poll(()=>page.evaluate(()=>globalThis.BaselinePuzzlesLibrary?.getView())).toBe('jigsaws');
  await page.goForward({waitUntil:'domcontentloaded'});
  await expect.poll(()=>page.evaluate(()=>globalThis.BaselinePuzzlesLibrary?.getJigsaw())).toBe(id);
  await expect(page.locator('#weightCoherencePuzzle')).toHaveAttribute('data-jigsaw-id',id);
});

test('Jigsaw catalogue keeps interactive nodes and player clicks never reopen the puzzle',async({page})=>{
  await stubGames(page);
  await page.goto('/baseline-recreation/puzzles/jigsaws',{waitUntil:'domcontentloaded'});
  await browseToSymbolicPoster(page,'tears-without-witness');
  const button=page.locator('#jigsawsList button[data-jigsaw-id="tears-without-witness"]');
  await expect(button).toBeVisible();
  await button.evaluate(node=>{
    window.__jigsawCatalogueButton=node;
    document.dispatchEvent(new CustomEvent('baseline:jigsaw-progress'));
    document.dispatchEvent(new CustomEvent('baseline:game-storage'));
  });
  expect(await button.evaluate(node=>node===window.__jigsawCatalogueButton)).toBe(true);
  await button.click();
  await expect(page.locator('#weightCoherencePuzzle')).toHaveAttribute('data-jigsaw-id','tears-without-witness');
  await page.evaluate(()=>{
    window.__jigsawSelectEvents=0;
    document.addEventListener('baseline:jigsaw-select',()=>window.__jigsawSelectEvents++);
  });
  const current=page.url();
  await page.locator('#weightCoherenceTitle').click();
  const story=page.locator('#weightCoherenceStory');
  await expect(story.locator('p')).toBeHidden();
  await story.locator('summary').click();
  await expect(story.locator('p')).toBeVisible();
  expect(await page.evaluate(()=>window.__jigsawSelectEvents)).toBe(0);
  expect(page.url()).toBe(current);
});

test('every registered jigsaw restores its rendered selection after a real refresh',async({page})=>{
  test.setTimeout(120000); // Multiple full jigsaw images and real reloads need more than the per-test default.
  await stubGames(page);
  await page.goto('/baseline-recreation/puzzles',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(globalThis.BaselinePuzzlesRegistry?.jigsaws?.length));
  const jigsaws=await page.evaluate(()=>globalThis.BaselinePuzzlesRegistry.jigsaws.map(item=>({id:item.id,title:item.title})));
  for(const item of jigsaws){
    await page.goto('/baseline-recreation/puzzles/jigsaws/'+encodeURIComponent(item.id),{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.documentElement.hasAttribute('data-weight-of-coherence-jigsaw'));
    await expect(page.locator('#weightCoherencePuzzle')).toHaveAttribute('data-jigsaw-id',item.id);
    await expect(page.locator('#weightCoherenceTitle')).toHaveText(item.title);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.documentElement.hasAttribute('data-weight-of-coherence-jigsaw'));
    await expect(page.locator('#weightCoherencePuzzle')).toHaveAttribute('data-jigsaw-id',item.id);
    await expect(page.locator('#weightCoherenceTitle')).toHaveText(item.title);
  }
});

test('Puzzles Jigsaws and Crossnumber views survive refresh',async({page})=>{
  await stubGames(page);
  await page.goto('/baseline-recreation/puzzles/jigsaws',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(globalThis.BaselinePuzzlesLibrary));
  await expect.poll(()=>page.evaluate(()=>globalThis.BaselinePuzzlesLibrary.getView())).toBe('jigsaws');
  await page.reload({waitUntil:'domcontentloaded'});
  await expect.poll(()=>page.evaluate(()=>globalThis.BaselinePuzzlesLibrary?.getView())).toBe('jigsaws');

  await page.goto('/baseline-recreation/puzzles/crossnumber',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(globalThis.BaselinePuzzlesLibrary));
  await expect.poll(()=>page.evaluate(()=>globalThis.BaselinePuzzlesLibrary.getView())).toBe('crossnumber');
  await page.reload({waitUntil:'domcontentloaded'});
  await expect.poll(()=>page.evaluate(()=>globalThis.BaselinePuzzlesLibrary?.getView())).toBe('crossnumber');
});
test('Fitness routine Week Month calendar state survives refresh',async({page})=>{
  await page.goto('/baseline-fitness/my-routine/log',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(document.querySelector('[data-calendar-view="week"]')));
  await page.locator('[data-calendar-view="week"]').click();
  await expect(page).toHaveURL(/calendar-view=week/);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('[data-calendar-view="week"]')).toHaveAttribute('aria-selected','true');
});

test('Skincare routine Week Month calendar state survives refresh',async({page})=>{
  await page.goto('/baseline-natural-skincare/my-routine/log',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(document.querySelector('[data-skincare-calendar-view="week"]')));
  await page.locator('[data-skincare-calendar-view="week"]').click();
  await expect(page).toHaveURL(/calendar-view=week/);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('[data-skincare-calendar-view="week"]')).toHaveAttribute('aria-selected','true');
});

test('Fitness My Plan subviews survive client history',async({page})=>{
  await page.goto('/baseline-fitness/my-plan',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.hasAttribute('data-baseline-fitness-runtime'));
  const completed=page.locator('[data-plan-view="completed"]');
  const future=page.locator('[data-plan-view="future"]');
  await completed.evaluate((button)=>button.click());
  await expect(page).toHaveURL(/\/baseline-fitness\/my-plan\/completed$/);
  await expect(completed).toHaveAttribute('aria-selected','true');
  await future.evaluate((button)=>button.click());
  await expect(page).toHaveURL(/\/baseline-fitness\/my-plan\/future$/);
  await expect(future).toHaveAttribute('aria-selected','true');
  await page.goBack();
  await expect(page).toHaveURL(/\/baseline-fitness\/my-plan\/completed$/);
  await expect(completed).toHaveAttribute('aria-selected','true');
});

test('Badminton Game Plan subviews survive refresh',async({page})=>{
  await page.goto('/baseline-badminton-session/game-plan',{waitUntil:'domcontentloaded'});
  await page.locator('[data-gameplan-tab="attendance"]').click();
  await expect(page).toHaveURL(/gameplan-view=attendance/);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('[data-gameplan-tab="attendance"]')).toHaveAttribute('aria-selected','true');
});

test('Recreation inner panels survive refresh',async({page})=>{
  await stubGames(page);
  await page.goto('/baseline-recreation/games/pairs',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
  await page.locator('[data-pairs-panel="pairsSkillCard"]').first().click();
  await expect(page).toHaveURL(/[?&]panel=pairsSkillCard/);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
  await expect(page.locator('#pairsSkillCard')).toBeVisible();
});

test('Concept detail route survives refresh without Puzzles taking URL ownership',async({page})=>{
  await stubGames(page);
  await page.goto('/baseline-recreation/concepts/stroop-effect',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
  await expect(page).toHaveURL(/\/baseline-recreation\/concepts\/stroop-effect$/);
  await expect(page.locator('[data-target="concepts"]')).toHaveAttribute('aria-selected','true');
  await expect(page.locator('#conceptsOverviewCard')).toBeHidden();
  await expect(page.locator('#conceptStroopEffect')).toBeVisible();

  const art=page.locator('[data-stroop-comparison-art]');
  await expect(page.locator('[data-stroop-mode="incongruent"]')).toHaveAttribute('aria-pressed','true');
  await expect(art).toHaveAttribute('src',/stroop-effect\.webp/);

  await page.locator('[data-stroop-mode="congruent"]').click();
  await expect(page.locator('[data-stroop-mode="congruent"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-stroop-mode="incongruent"]')).toHaveAttribute('aria-pressed','false');
  await expect(art).toHaveAttribute('src',/stroop-effect-congruent\.webp/);

  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
  await expect(page).toHaveURL(/\/baseline-recreation\/concepts\/stroop-effect$/);
  await expect(page.locator('#conceptsOverviewCard')).toBeHidden();
  await expect(page.locator('#conceptStroopEffect')).toBeVisible();

  await page.locator('[data-target="concepts"]').click();
  await expect(page).toHaveURL(/\/baseline-recreation\/concepts$/);
  await expect(page.locator('#conceptsOverviewCard')).toBeVisible();
  await expect(page.locator('#conceptStroopEffect')).toBeHidden();
  await expectCatalogue(page.locator('#conceptsList'),'[data-open-concept]','.concept-card',false);
  await page.locator('#conceptsList button[data-open-concept="stroop-effect"]').click();
  await expect(page.locator('#conceptStroopEffect')).toBeVisible();
});

test('Block Grid and Colour Sort nested tabs survive refresh',async({page})=>{
  await stubGames(page);
  await page.goto('/baseline-recreation/games/block-grid',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(globalThis.BaselineBlockGrid) && globalThis.BASELINE_RECREATION_CORE_READY===true);
  await expect(page.locator('#blockGridPanel')).toHaveClass(/is-active/);
  const gameCard=page.locator('#blockGridGameCard');
  const roundCard=page.locator('#blockGridRoundCard');
  await expect(gameCard.locator('.recreation-extension-idle')).toBeVisible();
  await page.locator('[data-block-tab="round"]').click();
  await expect(roundCard).toBeVisible();
  await expect(gameCard).toHaveCount(1);
  await expect(gameCard).toBeHidden();
  await page.locator('[data-block-tab="game"]').click();
  await expect(gameCard.locator('.recreation-extension-idle')).toBeVisible();
  await expect(roundCard).toBeHidden();
  const blockTiers=page.locator('[data-block-tab="tiers"]');
  await expect(blockTiers).toBeVisible();
  await blockTiers.click();
  const expectTiers=async()=>{
    await expect(page.locator('#blockGridModesCard')).toBeVisible();
    await expect(blockTiers).toHaveAttribute('aria-pressed','true');
    await expect(page).toHaveURL('/baseline-recreation/games/block-grid?view=tiers');
  };
  await expectTiers();
  await page.reload({waitUntil:'domcontentloaded'});
  await expectTiers();

  await page.goto('/baseline-recreation/games/colour-sort',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(globalThis.BaselineColourSort) && globalThis.BASELINE_RECREATION_CORE_READY===true);
  await expect(page.locator('#colourSortPanel')).toHaveClass(/is-active/);
  const colourTiers=page.locator('[data-colour-tab="tiers"]');
  await expect(colourTiers).toBeVisible();
  await colourTiers.click();
  await expect(page).toHaveURL(/[?&]view=tiers/);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('#colourSortLevelsCard')).toBeVisible();
  await expect(page).toHaveURL('/baseline-recreation/games/colour-sort?view=tiers');

  await page.goto('/baseline-recreation/games/block-grid?view=tiers',{waitUntil:'domcontentloaded'});
  await expectTiers();
  const modes=page.locator('#blockGridModesCard');
  await expect(modes.locator('.board-tier-list button.tier-btn[data-block-mode][aria-pressed="true"]')).toBeVisible();
  await expect(modes.locator('.block-grid-mode-list')).toHaveCount(0);
  await page.locator('[data-block-tab="skills"]').click();
  await expect(page.locator('#blockGridSkillsCard')).toBeVisible();
  await expect(page.locator('#blockGridSkillsCard')).not.toContainText('Score-based progression');
  await page.locator('[data-block-tab="progress"]').click();
  await expect(page.locator('#blockGridProgressCard')).toBeVisible();
  await expect(page.locator('#blockGridProgressCard')).toContainText('Score-based progression: 10 score points = 1 XP');
});

test('shared keyboard synchronisation settles after another game updates',async({page})=>{
  await stubGames(page);
  await page.goto('/baseline-recreation/games/detect-the-word',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
  // The SVG used to be destroyed and replaced after every observer callback,
  // causing a permanent animation-frame/DOM-mutation feedback loop.
  const icon=page.locator('#wordGameCard [data-desktop-keypad-toggle="detectword"] svg');
  await expect(icon).toHaveCount(1);
  await icon.evaluate(node=>{
    window.__sharedKeypadIcon=node;
    const marker=document.createElement('span');
    document.getElementById('games').append(marker);
    marker.remove();
  });
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
  expect(await icon.evaluate(node=>node===window.__sharedKeypadIcon)).toBe(true);
});

test('Baseline Realm exact scene survives refresh',async({page})=>{
  await stubGames(page);
  await page.goto('/baseline-recreation/games/baseline-realm?scene=ninja-training',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(globalThis.BaselineRealmHost?.sceneRouter));
  await expect.poll(()=>page.evaluate(()=>globalThis.BaselineRealmHost.sceneRouter.getCurrentSceneId())).toBe('ninja-training');
  await page.evaluate(()=>globalThis.BaselineRealmHost.sceneRouter.navigate('workshop'));
  await expect(page).toHaveURL(/[?&]scene=workshop/);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Boolean(globalThis.BaselineRealmHost?.sceneRouter));
  await expect.poll(()=>page.evaluate(()=>globalThis.BaselineRealmHost.sceneRouter.getCurrentSceneId())).toBe('workshop');
});


test('all Games Hub game routes refresh in place without a different-page history hop',async({page})=>{
  test.setTimeout(180000);
  await stubGames(page);
  await page.addInitScript(()=>{
    globalThis.__recreationRouteWrites=[];
    for(const method of ['pushState','replaceState']){
      const original=history[method];
      history[method]=function(state,title,url){
        if(url!=null){
          globalThis.__recreationRouteWrites.push({method,path:new URL(url,location.href).pathname});
        }
        return original.apply(this,arguments);
      };
    }
  });
  const slugs=[
    'pairs','detect-the-word','make-the-number','track-the-coin','rule-shift',
    'path-recall','combat-sequence','block-grid','colour-sort',
    'darts-focused','badminton-focused','baseline-realm'
  ];
  for(const slug of slugs){
    const pathname='/baseline-recreation/games/'+slug;
    await page.goto(pathname,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
    expect(new URL(page.url()).pathname).toBe(pathname);
    await expect(page.locator('#gamesOverviewCard')).toBeHidden();
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
    expect(new URL(page.url()).pathname).toBe(pathname);
    await expect(page.locator('#gamesOverviewCard')).toBeHidden();
    await expect(page.locator('html')).not.toHaveAttribute('data-route-booting','true');
    const detours=await page.evaluate(expected=>(
      globalThis.__recreationRouteWrites||[]
    ).filter(entry=>entry.path!==expected),pathname);
    expect(detours,slug+' navigated through a different page before restoring').toEqual([]);
  }
});

test('nested Recreation game refresh keeps target hidden until its runtime opens',async({page})=>{
  test.setTimeout(180000);
  await stubGames(page);
  const routedGames=[
    ['path-recall','pathRecallPanel'],
    ['combat-sequence','combatSequencePanel'],
    ['block-grid','blockGridPanel'],
    ['colour-sort','colourSortPanel'],
    ['darts-focused','dartsFocusedPanel'],
    ['badminton-focused','badmintonFocusedPanel']
  ];
  for(const [slug,panelId] of routedGames){
    const path='/baseline-recreation/games/'+slug;
    await page.goto(path,{waitUntil:'domcontentloaded'});
    await expect(page.locator('#'+panelId)).toBeVisible();
    const modulePattern=new RegExp('/games/'+slug+'/js/'+slug+'\\.js(?:\\?|$)');
    let unblock=null;
    let requested=null;
    const pendingRequest=new Promise(resolve=>{requested=resolve;});
    const interceptor=async route=>{
      requested();
      await new Promise(resolve=>{unblock=resolve;});
      await route.continue();
    };
    await page.route(modulePattern,interceptor);
    try{
      await page.reload({waitUntil:'commit'});
      await pendingRequest;
      await page.waitForFunction(()=>Boolean(document.getElementById('gamesOverviewCard')));
      await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
      await expect(page.locator('html')).toHaveAttribute('data-route-booting','true');
      await expect(page.locator('#gamesOverviewCard')).toBeHidden();
      await expect(page.locator('#'+panelId)).toBeHidden();
      const masked=await page.locator('#games > .grid').evaluate(node=>getComputedStyle(node).visibility);
      expect(masked,slug+' revealed a different game before the routed runtime').toBe('hidden');
    }finally{
      unblock?.();
      await page.unroute(modulePattern,interceptor);
    }
    await expect(page.locator('#'+panelId)).toBeVisible();
    await expect(page.locator('#gamesOverviewCard')).toBeHidden();
    await expect(page.locator('html')).not.toHaveAttribute('data-route-booting','true');
    expect(new URL(page.url()).pathname).toBe(path);
  }
});

test('Recreation tabs do not retain the initial route CSS lock',async({page})=>{
  await stubGames(page);
  await page.goto('/baseline-recreation/games/combat-sequence',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#combatSequencePanel')).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-route-booting','true');
  await page.locator('.tabs [data-target="puzzles"]').click();
  await expect(page.locator('#puzzles')).toBeVisible();
  await expect(page.locator('#games')).toBeHidden();
  await expect(page).toHaveURL(/\/baseline-recreation\/puzzles$/);
  await page.locator('.tabs [data-target="system"]').click();
  await expect(page.locator('#system')).toBeVisible();
  await expect(page.locator('#puzzles')).toBeHidden();
  await page.locator('.tabs [data-target="games"]').click();
  await expect(page.locator('#games')).toBeVisible();
  await expect(page.locator('#system')).toBeHidden();
  await expect(page).toHaveURL(/\/baseline-recreation\/games$/);
  await expect(page.locator('#gamesOverviewCard')).toBeVisible();
  await page.locator('[data-open-game-extension="path-recall"]').click();
  await expect(page.locator('#pathRecallPanel')).toBeVisible();
  await page.locator('.tabs [data-target="games"]').click();
  await expect(page).toHaveURL(/\/baseline-recreation\/games$/);
  await expect(page.locator('#gamesOverviewCard')).toBeVisible();
  await expect(page.locator('#pathRecallPanel')).toBeHidden();
});

test('nested puzzle refresh never paints its overview before the selected puzzle',async({page})=>{
  await stubGames(page);
  const path='/baseline-recreation/puzzles/jigsaws/black-panther';
  await page.goto(path,{waitUntil:'domcontentloaded'});
  await expect(page.locator('#jigsawPlayerCard')).toBeVisible();
  const pattern=/\/puzzles\/shared\/js\/puzzles-library\.js(?:\?|$)/;
  let unblock=null;
  let requested=null;
  const pending=new Promise(resolve=>{requested=resolve;});
  const interceptor=async route=>{requested();await new Promise(resolve=>{unblock=resolve;});await route.continue();};
  await page.route(pattern,interceptor);
  try{
    await page.reload({waitUntil:'commit'});
    await pending;
    await page.waitForFunction(()=>Boolean(document.getElementById('puzzlesOverviewCard')));
    await expect(page.locator('html')).toHaveAttribute('data-route-booting','true');
    await expect(page.locator('#puzzlesOverviewCard')).toBeHidden();
  }finally{
    unblock?.();
    await page.unroute(pattern,interceptor);
  }
  await expect(page.locator('#jigsawPlayerCard')).toBeVisible();
  await expect(page.locator('#puzzlesOverviewCard')).toBeHidden();
  await expect(page.locator('#weightCoherencePuzzle')).toHaveAttribute('data-jigsaw-id','black-panther');
  expect(new URL(page.url()).pathname).toBe(path);
  // An unrecognised puzzle URL must fall back to Jigsaws, not a masked blank screen.
  await page.goto('/baseline-recreation/puzzles/jigsaws/not-a-registered-jigsaw',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#jigsawsPanel')).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-route-booting','true');
  await expect(page).toHaveURL(/\/baseline-recreation\/puzzles\/jigsaws$/);
  await page.goto('/baseline-recreation/puzzles/crossnumber',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#crossnumberPanel')).toBeVisible();
  await expect(page.locator('#puzzlesOverviewCard')).toBeHidden();
  await expect(page.locator('html')).not.toHaveAttribute('data-route-booting','true');
});
