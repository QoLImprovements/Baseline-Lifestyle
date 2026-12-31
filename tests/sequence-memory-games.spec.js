const {test,expect}=require('@playwright/test');

const { expectCatalogue } = require('./support/browser-fixtures.cjs');

async function openHub(page){
  await page.route('**/systems/baseline-recreation/api/games_data.php**',route=>
    route.fulfill({status:401,contentType:'application/json',body:JSON.stringify({ok:false,error:'not_logged_in'})})
  );
  await page.goto('/baseline-recreation/games',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
  await expect(page.locator('#games')).toHaveClass(/active/);
  await page.waitForFunction(()=>Boolean(globalThis.BaselinePathRecall&&globalThis.BaselineCombatSequence));
}
async function playObservedSequence(page,id){
  const root=page.locator('#'+id+'Panel');
  await expect(root).toBeVisible();
  await expect(root.locator('[data-sequence-tab]')).toHaveCount(5);
  await expect(root.locator('[data-sequence-xp-fill]')).toHaveCount(1);
  await expect(root.locator('[data-games-music-quick]')).toHaveCount(1);
  await expect(root.locator('[data-games-settings]')).toHaveCount(1);
  await page.evaluate(slug=>{
    const panel=document.getElementById(slug+'Panel');
    const board=panel.querySelector('[data-sequence-board]');
    const recorded=[];
    let last=null;
    const observer=new MutationObserver(()=>{
      const current=board.querySelector('[data-sequence-choice].is-lit')?.getAttribute('data-sequence-choice')||null;
      if(current!==null&&last!==current)recorded.push(current);
      last=current;
    });
    observer.observe(board,{childList:true,subtree:true});
    window.__recallObserved={recorded,observer};
  },id);
  await root.locator('[data-sequence-start]').click();
  await expect(root.locator('.sequence-status')).toContainText('Your turn',{timeout:17000});
  const sequence=await page.evaluate(()=>window.__recallObserved.recorded.slice());
  expect(sequence).toHaveLength(id==='pathRecall'?5:3);
  for(const choice of sequence)await root.locator('[data-sequence-choice="'+choice+'"]').click();
  await expect(root.locator('.sequence-status')).toContainText('Sequence complete');
  const profile=await page.evaluate(slug=>
    (slug==='pathRecall'?window.BaselinePathRecall:window.BaselineCombatSequence).getProfile(),
    id
  );
  expect(profile.roundsWon).toBe(1);
  expect(profile.roundsPlayed).toBe(1);
  expect(profile.totalCorrect).toBe(sequence.length);
  expect(profile.bank).toBeGreaterThan(0);
  expect(profile.xp).toBeGreaterThan(0);
  await root.locator('[data-sequence-tab="round"]').click();
  await expect(root.locator('[data-sequence-view="round"]')).toBeVisible();
  await expect(root.locator('.sequence-answer')).toBeVisible();
  await root.locator('[data-sequence-tab="progress"]').click();
  await expect(root.locator('[data-sequence-view="progress"]')).toContainText('Rounds completed');
  await root.locator('[data-sequence-tab="skills"]').click();
  await expect(root.locator('[data-sequence-skills]')).toContainText('Focus');
  await root.locator('[data-sequence-tab="tiers"]').click();
  await expect(root.locator('[data-sequence-tiers]')).toContainText('Starter');
  await root.locator('[data-sequence-tab="game"]').click();
  return profile;
}
for(const [name,id,app] of [['Path Recall','pathRecall','pathrecall'],['Combat Sequence','combatSequence','combatsequence']]){
  test(name+' opens from Core Games, plays a sequence and saves Rank/Bank',async({page})=>{
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await openHub(page);
    const slug=id==='pathRecall'?'path-recall':'combat-sequence';
    const rows=page.locator('[data-game-extension-overview-row="'+slug+'"]');
    await expect(rows).toHaveCount(1);
    await expect(rows).toBeVisible();
    await rows.locator('button[data-open-game-extension]').click();
    await expect(page).toHaveURL(new RegExp('/games/'+slug+'$'));
    const profile=await playObservedSequence(page,id);
    const stored=await page.evaluate(app=>window.BaselineGameStorage.getProfile(app),app);
    expect(stored.roundsWon).toBe(profile.roundsWon);
    await page.locator('#'+id+'Panel [data-close-game-extension]').first().click();
    await expect(page).toHaveURL(/\/baseline-recreation\/games$/);
    await expect(page.locator('#gamesOverviewCard')).toBeVisible();
    expect(errors).toEqual([]);
  });
}
test('Core Games overview has one canonical row and order for every game',async({page})=>{
  await openHub(page);
  const list=page.locator('#gamesList');
  const actions=['data-open-game-extension','data-open-darts-focused','data-open-badminton-focused','data-select-game'];
  await expectCatalogue(list,actions.map(name=>'['+name+']').join(','),'.game-row');
  for(const action of actions) await expect(list.locator('button['+action+']').first()).toBeVisible();
  const cards=list.locator('[data-game-card]');
  const count=await cards.count();
  await expect(cards.locator('.game-row.recreation-catalogue-row')).toHaveCount(count);
  await expect(cards.locator('.game-row-info-button.bl-info-button')).toHaveCount(count);
  const ids=()=>cards.evaluateAll(nodes=>nodes.map(card=>card.dataset.gameCard));
  const order=['detectword','make24','pairs','ruleshift','trackcoin','path-recall','combat-sequence','block-grid','colour-sort','darts-focused','badminton-focused','ninja'];
  expect(await ids()).toEqual(order);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY && globalThis.BaselineBlockGrid && globalThis.BaselineColourSort && globalThis.DartsFocusedGames);
  await expect(cards).toHaveCount(order.length);
  expect(await ids()).toEqual(order);
  await expect(cards.locator('.recreation-catalogue-rank')).toHaveText(order.map(()=>/^Player Rank \d+$/));
  const names=await page.locator('#gamesList [data-game-card]').evaluateAll(nodes=>
    nodes.filter(node=>node.closest('.games-list')).map(node=>node.querySelector('.game-row h3')?.textContent?.trim()).filter(Boolean)
  );
  for(const value of ['Pairs','Detect The Word','Make The Number','Rule Shift','Track the Coin','Path Recall','Combat Sequence','Block Grid','Colour Sort'])expect(names).toContain(value);
  for(const id of ['path-recall','combat-sequence','block-grid','colour-sort'])await expect(page.locator('#gamesList [data-game-extension-overview-row="'+id+'"]')).toHaveCount(1);
});
test('Path Recall mobile fullscreen is usable and can exit',async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();
  await openHub(page);
  await page.locator('[data-open-game-extension="path-recall"]:visible').first().click();
  const game=page.locator('#pathRecallPanel [data-sequence-view="game"]');
  await game.locator('[data-sequence-fullscreen]').click();
  await expect(game).toHaveClass(/recreation-mobile-pseudo-fullscreen/);
  await expect(game.locator('[data-sequence-start]')).toBeVisible();
  // A hidden parent with visibility alone allowed site controls to reappear
  // over the fullscreen tab bar. Click the actual tabs, not a synthetic event.
  await expect(page.locator('.bl-homebar')).toBeHidden();
  await game.locator('[data-fullscreen-window-tab="round"]').click();
  await expect(game.locator('[data-fullscreen-window-tab="round"]')).toHaveAttribute('aria-selected','true');
  await game.locator('[data-fullscreen-window-tab="game"]').click();
  await expect(game.locator('[data-fullscreen-window-tab="game"]')).toHaveAttribute('aria-selected','true');
  await page.keyboard.press('Escape');
  await expect(game).not.toHaveClass(/recreation-mobile-pseudo-fullscreen/);
  await context.close();
});


test('Alt+F can fullscreen only the visible game window, never the Recreation page',async({page})=>{
  await openHub(page);
  await page.evaluate(()=>{
    const targets=[];
    window.__recreationAltFFullscreenTargets=targets;
    Element.prototype.requestFullscreen=function(){
      targets.push(this.id||this.tagName);
      return Promise.resolve();
    };
  });
  const altF=selector=>page.locator(selector).first().evaluate(node=>
    node.dispatchEvent(new KeyboardEvent('keydown',{key:'f',altKey:true,bubbles:true,cancelable:true}))
  );

  // No game is active: neither the page nor an invisible game may fullscreen.
  await altF('#gamesOverviewCard');
  expect(await page.evaluate(()=>window.__recreationAltFFullscreenTargets)).toEqual([]);

  await page.locator('[data-select-game="pairs"]:visible').first().click();
  await expect(page.locator('#pairsPanel')).toHaveClass(/is-active/);
  await altF('#pairsGameCard');
  expect(await page.evaluate(()=>window.__recreationAltFFullscreenTargets)).toEqual(['pairsGameCard']);

  // An extension taking over must not trigger the previous core game's shortcut.
  await page.locator('#pairsPanel [data-select-game=""]').first().click();
  await page.locator('[data-open-game-extension="path-recall"]:visible').first().click();
  await expect(page.locator('#pathRecallPanel')).toHaveClass(/is-active/);
  await altF('#pathRecallGameCard');
  expect(await page.evaluate(()=>window.__recreationAltFFullscreenTargets)).toEqual(['pairsGameCard','pathRecallGameCard']);

  await page.locator('#pathRecallPanel [data-close-game-extension]').first().click();
  await page.locator('[data-open-game-extension="block-grid"]:visible').first().click();
  await expect(page.locator('#blockGridPanel')).toHaveClass(/is-active/);
  await altF('#blockGridGameCard');
  expect(await page.evaluate(()=>window.__recreationAltFFullscreenTargets)).toEqual(['pairsGameCard','pathRecallGameCard','blockGridGameCard']);
});


test('Both sequence games use the canonical bottom dock: plus over A, Settings over Music/Fullscreen',async({page})=>{
  await openHub(page);
  for(const slug of ['path-recall','combat-sequence']){
    await page.locator('[data-open-game-extension="'+slug+'"]:visible').first().click();
    const panel=page.locator('#'+(slug==='path-recall'?'pathRecall':'combatSequence')+'Panel');
    const dock=panel.locator('.sequence-game-actions.game-window-actions.game-common-actions.recreation-unified-controls');
    for (const [control,row,column] of [
      ['start-new-game-toggle','1','1'], ['auto-next-toggle','2','1'],
      ['games-settings-trigger','1','4'], ['games-music-quick-toggle','2','3'],
      ['game-fullscreen-toggle','2','4']
    ]) {
      const button=dock.locator(':scope > .'+control);
      await expect(button).toHaveCount(1);
      await expect(button).toBeVisible();
      await expect(button).toHaveCSS('grid-row-start',row);
      await expect(button).toHaveCSS('grid-column-start',column);
    }
    await expect(panel.locator('[data-sequence-board] ~ .game-specific-actions.sequence-specific-actions ~ .sequence-game-actions')).toHaveCount(1);
    const positions=await panel.evaluate(el=>{
      const rect=selector=>el.querySelector(selector).getBoundingClientRect();
      return {
        play:rect('[data-sequence-board]').bottom,
        dock:rect('.sequence-game-actions').top,
        new:rect('.start-new-game-toggle'),
        auto:rect('.auto-next-toggle'),
        settings:rect('.games-settings-trigger'),
        music:rect('.games-music-quick-toggle'),
        fullscreen:rect('.game-fullscreen-toggle'),
        specific:rect('.sequence-specific-actions')
      };
    });
    expect(positions.dock).toBeGreaterThanOrEqual(positions.play-2);
    expect(positions.specific.top).toBeGreaterThanOrEqual(positions.play-2);
    expect(positions.new.top).toBeLessThan(positions.auto.top);
    expect(Math.abs(positions.new.left-positions.auto.left)).toBeLessThan(4);
    expect(positions.settings.top).toBeLessThan(positions.music.top);
    expect(positions.music.top).toBeCloseTo(positions.fullscreen.top,0);
    expect(positions.music.left).toBeLessThan(positions.fullscreen.left);
    await expect(dock.locator('.game-fullscreen-toggle svg path')).toHaveAttribute('d','M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5');
    await panel.locator('[data-close-game-extension]').first().click();
  }
});


test('Account game saving recovers after an API failure and survives a complete page reload',async({page})=>{
  // Keep the mock account session consistent with the mocked Games API.
  // Otherwise the real /me.php may say signed-out and issue a second bootstrap.
  await page.route('**/sitewide/api/me.php**',route=>route.fulfill({
    status:200,contentType:'application/json',
    body:JSON.stringify({ok:true,authed:true,user:{id:42,name:'Test Account'},name:'Test Account',email:'test@example.invalid'})
  }));
  const profiles={};
  const revisions={};
  let failedPathWrite=false;
  let allowPathRecovery=false;
  let successfulPathWrites=0;
  await page.route('**/systems/baseline-recreation/api/games_data.php**',async route=>{
    const request=route.request();
    const send=(status,data)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
    if(request.method()==='GET')return send(200,{
      ok:true,authed:true,accountId:42,profiles,revisions
    });
    const data=request.postDataJSON();
    if(data?.action!=='save')return send(400,{ok:false,error:'invalid_action'});
    // Hold the simulated outage until the test deliberately permits recovery.
    // Otherwise the automatic retry can succeed before the status assertion polls.
    if(data.app==='pathrecall'&&!allowPathRecovery){
      failedPathWrite=true;
      return send(503,{ok:false,error:'temporary_unavailable'});
    }
    const current=revisions[data.app]||0;
    if(data.expectedRevision!==current)return send(409,{ok:false,error:'revision_conflict'});
    revisions[data.app]=current+1;
    profiles[data.app]=data.profile;
    if(data.app==='pathrecall')successfulPathWrites++;
    return send(200,{ok:true,app:data.app,profile:data.profile,revision:revisions[data.app]});
  });
  await page.goto('/baseline-recreation/games',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY&&globalThis.BaselinePathRecall);
  await page.locator('[data-open-game-extension="path-recall"]:visible').first().click();
  await page.locator('#pathRecallPanel [data-sequence-start]').click();
  // Trigger an explicit immediate write as well as the game-side debounced save.
  // This deterministically awaits the mocked failure before checking recovery.
  await page.evaluate(async()=>{
    const profile=globalThis.BaselinePathRecall.getProfile();
    await globalThis.BaselineGameStorage.saveProfile('pathrecall',profile,{immediate:true});
  });
  await page.waitForFunction(()=>globalThis.BaselineGameStorage.getStatus()==='unavailable',null,{timeout:12000});
  expect(await page.evaluate(()=>globalThis.BaselineGameStorage.getUnsavedCount())).toBeGreaterThan(0);
  const unsaved=await page.evaluate(()=>globalThis.BaselineGameStorage.getProfile('pathrecall'));
  expect(unsaved.roundsPlayed).toBe(1);
  expect(failedPathWrite).toBe(true);
  allowPathRecovery=true;
  await page.locator('#pathRecallPanel [data-save-status-icon]').first().click();
  await expect.poll(()=>successfulPathWrites,{timeout:12000}).toBeGreaterThanOrEqual(1);
  await page.waitForFunction(()=>globalThis.BaselineGameStorage.getStatus()==='ready' && !globalThis.BaselineGameStorage.getUnsavedApps().includes('pathrecall'),null,{timeout:12000});
  const diagnostic=await page.evaluate(()=>({
    status:globalThis.BaselineGameStorage.getStatus(),
    lastError:globalThis.BaselineGameStorage.getLastError(),
    unsavedApps:globalThis.BaselineGameStorage.getUnsavedApps(),
    canSave:globalThis.BaselineGameStorage.canSave()
  }));
  console.log('SAVED GAME DIAGNOSTIC',JSON.stringify({diagnostic,successfulPathWrites,failedPathWrite}));
  expect(diagnostic.status).toBe('ready');
  expect(diagnostic.unsavedApps).not.toContain('pathrecall');
  expect(successfulPathWrites).toBeGreaterThanOrEqual(1);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY&&globalThis.BaselineGameStorage?.canSave());
  const restored=await page.evaluate(()=>globalThis.BaselineGameStorage.getProfile('pathrecall'));
  expect(restored.roundsPlayed).toBe(1);
});


test('Focused sports docks keep fullscreen and music physically separate',async({page})=>{
  await openHub(page);
  for(const [name,rootId] of [['Darts Focused','dartsGameCard'],['Badminton Focused','badmintonGameCard']]){
    await page.getByRole('button',{name:'Open '+name,exact:true}).click();
    const root=page.locator('#'+rootId);
    const dock=root.locator('.focused-game-dock');
    const mode=dock.getByRole('button',{name:'Full Screen',exact:true});
    await expect(mode).toBeVisible();
    const geometry=await dock.evaluate(el=>{
      const rect=selector=>{const r=el.querySelector(selector).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
      return {newGame:rect('.start-new-game-toggle'),auto:rect('.focused-auto-icon'),music:rect('.games-music-quick-toggle'),full:rect('.focused-fullscreen-icon')};
    });
    expect(geometry.newGame.bottom).toBeLessThanOrEqual(geometry.auto.top);
    expect(geometry.music.right).toBeLessThanOrEqual(geometry.full.left);
    await mode.click();
    await expect(dock.getByRole('button',{name:'Exit Full Screen',exact:true})).toBeVisible();
    await dock.getByRole('button',{name:'Exit Full Screen',exact:true}).click();
    await expect(mode).toBeVisible();
    await page.locator('.tabs [data-target="games"]').click();
    await expect(page.locator('#gamesOverviewCard')).toBeVisible();
  }
});


// Visual regressions reported 17 December: don't assert only that a root
// exists; assert that the actual rendered board and right tab rail fit.
test('Core fullscreen idle frames and adjustable word keyboard remain usable',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  const games=[['pairs','pairsGameCard','#pairsBoard'],['detect-the-word','wordGameCard','#wordBoard'],['make-the-number','make24GameCard','#make24Board'],['block-grid','blockGridGameCard','.recreation-extension-idle'],['colour-sort','colourSortGameCard','.recreation-extension-idle']];
  for(const [route,id,board] of games){
    await page.goto('/baseline-recreation/games/'+route,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
    const root=page.locator('#'+id);
    await expect(root).toBeVisible();
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root).toHaveClass(/recreation-framed-fullscreen/);
    const tabbar=root.locator('.game-fullscreen-window-tabbar');
    await expect(tabbar).toBeVisible();
    const [play,rail]=await Promise.all([root.locator(board).boundingBox(),tabbar.boundingBox()]);
    console.log('FULLSCREEN GEOMETRY',route,JSON.stringify({play,rail,root:await root.evaluate(el=>({display:getComputedStyle(el).display,columns:getComputedStyle(el).gridTemplateColumns,fullscreen:!!document.fullscreenElement,idle:el.classList.contains('recreation-idle-root')}))}));
    expect(play.width,route+' board width').toBeGreaterThan(500);
    expect(rail.x,route+' board and sidebar must not overlap').toBeGreaterThanOrEqual(play.x+play.width-2);
    expect(rail.x+rail.width).toBeLessThanOrEqual(1440);
    const frame=await root.evaluate(el=>getComputedStyle(el,'::after').borderTopWidth);
    expect(frame).not.toBe('0px');
    if(route==='detect-the-word'||route==='make-the-number'){
      await root.locator('[data-desktop-keypad-toggle]').click();
      const keypad=root.locator('.mobile-game-keypad');
      await expect(keypad).toBeVisible();
      const key=keypad.locator('.mobile-game-key').first();
      const increase=keypad.locator('[data-keypad-text-step="1"]');
      const decrease=keypad.locator('[data-keypad-text-step="-1"]');
      const fontSize=()=>key.evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
      const medium=await fontSize();
      await increase.click();
      await expect(keypad).toHaveAttribute('data-keypad-text-size','2');
      const large=await fontSize();
      expect(large).toBeGreaterThan(medium);
      await increase.click();
      await expect(increase).toBeDisabled();
      expect(await fontSize()).toBeGreaterThan(large);
      for(const step of ['2','1','0']){
        await decrease.click();
        await expect(keypad).toHaveAttribute('data-keypad-text-size',step);
      }
      await expect(decrease).toBeDisabled();
      expect(await fontSize()).toBeLessThan(medium);
      await increase.click();
      await expect(keypad).toHaveAttribute('data-keypad-text-size','1');
      expect(await fontSize()).toBe(medium);
    }
    await tabbar.getByRole('tab',{name:'Tiers',exact:true}).click();
    await expect(root.locator('.game-fullscreen-window-pane')).toBeVisible();
    await tabbar.getByRole('tab',{name:'Game',exact:true}).click();
    if(route==='block-grid'||route==='colour-sort'){
      await root.locator('.start-new-game-toggle').click();
      await expect(root.locator(route==='block-grid'?'.block-grid-board':'.colour-sort-board')).toBeVisible();
      await expect(root.locator('.game-fullscreen-window-tabbar')).toBeVisible();
      await expect(root).not.toHaveClass(/recreation-idle-root/);
    }
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root.locator('.game-fullscreen-window-tabbar')).toHaveCount(0);
  }
});


// The board itself (not merely its outer fullscreen element) must fill the
// play territory. Measure the cards, dock and both frame edges in active play.
for(const viewport of [{width:1280,height:800},{width:1920,height:1080}]){
  test('Pairs active board fills fullscreen at '+viewport.width+'×'+viewport.height,async({page})=>{
    await page.setViewportSize(viewport);
    await page.goto('/baseline-recreation/games/pairs',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
    const root=page.locator('#pairsGameCard');
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root).toHaveClass(/recreation-framed-fullscreen/);
    await root.locator('.start-new-game-toggle').click();
    await expect(root.locator('.memory-card')).toHaveCount(12);
    const geom=await root.evaluate(el=>{
      const rect=elem=>{const r=elem.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
      const cards=[...el.querySelectorAll('.memory-card')].map(rect);
      const bounds={x:Math.min(...cards.map(r=>r.x)),y:Math.min(...cards.map(r=>r.y)),right:Math.max(...cards.map(r=>r.right)),bottom:Math.max(...cards.map(r=>r.bottom))};
      const board=rect(el.querySelector('#pairsBoard')),rail=rect(el.querySelector('.game-fullscreen-window-tabbar'));
      const dock=rect(el.querySelector('.game-window-actions.game-common-actions'));
      const before=getComputedStyle(el,'::before'),after=getComputedStyle(el,'::after'),outer=getComputedStyle(el);
      return {board,rail,dock,bounds,cards,xp:rect(el.querySelector('.game-live-xp')),frames:{firstRight:parseFloat(before.right),secondLeft:parseFloat(after.left),outerBorder:outer.borderTopWidth,borderBefore:before.borderTopWidth,borderAfter:after.borderTopWidth}};
    });
    console.log('ACTIVE PAIRS GEOMETRY',viewport.width,JSON.stringify(geom));
    expect(geom.board.height).toBeGreaterThan(viewport.height*.94);
    expect(geom.bounds.right-geom.bounds.x).toBeGreaterThan(geom.board.width*.93);
    expect(geom.bounds.bottom-geom.bounds.y).toBeGreaterThan(geom.board.height*.93);
    expect(geom.board.right).toBeLessThan(geom.rail.x);
    expect(geom.dock.bottom).toBeLessThan(viewport.height-8);
    expect(geom.dock.x).toBeGreaterThan(geom.board.right);
    expect(geom.dock.right).toBeLessThan(viewport.width-8);
    expect(geom.xp.right).toBeLessThanOrEqual(viewport.width-16);
    expect(geom.xp.x).toBeGreaterThan(geom.board.right);
    expect(geom.frames.outerBorder).toBe('0px');
    expect(geom.frames.borderBefore).toBe('1px');
    expect(geom.frames.borderAfter).toBe('1px');
    expect(geom.frames.secondLeft-(viewport.width-geom.frames.firstRight)).toBeGreaterThanOrEqual(9);
    const first=root.locator('.memory-card').first();
    const firstId=await first.getAttribute('data-card');
    const partnerId=(firstId.startsWith('a-')?'b-':'a-')+firstId.slice(2);
    await first.click();
    await expect(first).toHaveClass(/is-open/);
    const artwork=await first.evaluate(card=>{
      const front=card.querySelector('.memory-card-front');
      const range=document.createRange();range.selectNodeContents(front);
      const glyph=range.getBoundingClientRect(),box=card.getBoundingClientRect();
      return {font:parseFloat(getComputedStyle(front).fontSize),shortSide:Math.min(box.width,box.height),glyphWidth:glyph.width,cardWidth:box.width};
    });
    console.log('PAIRS ARTWORK',viewport.width,JSON.stringify(artwork));
    expect(artwork.font).toBeGreaterThan(artwork.shortSide*.58);
    expect(artwork.font).toBeLessThan(artwork.shortSide*.74);
    expect(artwork.glyphWidth).toBeLessThanOrEqual(artwork.cardWidth);
    await root.locator('[data-card="'+partnerId+'"]').click();
    await expect(root.locator('.memory-card.is-matched')).toHaveCount(2);
    const matched=await root.locator('.memory-card.is-matched').first().evaluate(card=>({opacity:getComputedStyle(card).opacity,outline:getComputedStyle(card).outlineStyle,frontOpacity:getComputedStyle(card.querySelector('.memory-card-front')).opacity}));
    expect(matched).toEqual({opacity:'1',outline:'none',frontOpacity:'1'});
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root.locator('.game-fullscreen-window-tabbar')).toHaveCount(0);
  });
}

test('Active game content stays inside the fullscreen workspace',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  const games=[
    ['detect-the-word','wordGameCard','#wordBoard','.word-box--active'],
    ['make-the-number','make24GameCard','#make24Board','.formula-box'],
    ['track-the-coin','trackCoinGamePanel','#trackCoinBoard','.trackcoin-cup'],
    ['rule-shift','ruleShiftGameCard','#ruleShiftBoard','.ruleshift-token'],
    ['path-recall','pathRecallGameCard','[data-sequence-board]','.sequence-grid'],
    ['combat-sequence','combatSequenceGameCard','[data-sequence-board]','.sequence-moves'],
    ['block-grid','blockGridGameCard','.block-grid-play-cluster','.block-grid-board'],
    ['colour-sort','colourSortGameCard','.colour-sort-board','.colour-sort-glass']
  ];
  for(const [route,id,surface,content] of games){
    await page.goto('/baseline-recreation/games/'+route,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
    const root=page.locator('#'+id);
    await expect(root).toBeVisible();
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root).toHaveClass(/recreation-framed-fullscreen/);
    await root.locator('.start-new-game-toggle').click();
    await expect(root.locator(content).first()).toBeVisible();
    const canvas=await root.locator(surface).boundingBox();
    const rail=await root.locator('.game-fullscreen-window-tabbar').boundingBox();
    const target=await root.locator(content).first().boundingBox();
    console.log('ACTIVE FULLSCREEN CONTENT',route,JSON.stringify({canvas,rail,target}));
    expect(canvas.height,route+' workspace height').toBeGreaterThan(600);
    expect(canvas.x+canvas.width,route+' sidebar overlap').toBeLessThanOrEqual(rail.x+2);
    expect(target.x,route+' left boundary').toBeGreaterThanOrEqual(canvas.x-2);
    expect(target.x+target.width,route+' right boundary').toBeLessThanOrEqual(canvas.x+canvas.width+2);
    if(route!=='track-the-coin'){
      expect(target.y,route+' top boundary').toBeGreaterThanOrEqual(canvas.y-2);
      expect(target.y+target.height,route+' bottom boundary').toBeLessThanOrEqual(canvas.y+canvas.height+2);
    }
    // A larger board is not sufficient: artwork/cues must also fit and grow.
    const cueSelectors={
      'detect-the-word':'.letter-cell',
      'make-the-number':'#make24ExpressionInput',
      'track-the-coin':'.trackcoin-cup',
      'rule-shift':'.ruleshift-token .ruleshift-shape',
      'path-recall':'.sequence-cell > span',
      'combat-sequence':'.sequence-movement-icon',
      'block-grid':'.block-grid-piece-cell.is-filled',
      'colour-sort':'.colour-sort-segment'
    };
    // Sequence previews replace the cue nodes. Resolve and measure the current
    // node in the same browser task so a detached SVG cannot report zero size.
    const selector=cueSelectors[route];
    await expect(root.locator(selector).first()).toBeAttached();
    const cue=await root.evaluate((panel,selector)=>{
      const el=panel.querySelector(selector);
      const r=el.getBoundingClientRect(),parent=el.parentElement.getBoundingClientRect(),cs=getComputedStyle(el);
      return {width:r.width,height:r.height,font:parseFloat(cs.fontSize),parentWidth:parent.width,parentHeight:parent.height};
    },selector);
    console.log('ACTIVE ARTWORK',route,JSON.stringify(cue));
    if(route==='detect-the-word')expect(cue.font).toBeGreaterThanOrEqual(cue.width*.4);
    if(route==='make-the-number')expect(cue.font).toBeGreaterThanOrEqual(24);
    if(route==='track-the-coin')expect(cue.width).toBeGreaterThan(100);
    if(route==='rule-shift'){
      expect(cue.width).toBeGreaterThan(20);
      expect(cue.width).toBeLessThanOrEqual(cue.parentWidth);
      expect(cue.height).toBeLessThanOrEqual(cue.parentHeight);
    }
    if(route==='path-recall')expect(cue.font).toBeGreaterThan(cue.parentWidth*.45);
    if(route==='combat-sequence')expect(cue.width).toBeGreaterThan(75);
    if(route==='block-grid')expect(cue.width).toBeGreaterThan(21);
    if(route==='colour-sort')expect(cue.font).toBeGreaterThan(20);
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root.locator('.game-fullscreen-window-tabbar')).toHaveCount(0);
  }
});

test('Cross Numbers fullscreen uses more than the legacy 44px cell cap',async({page})=>{
  await page.setViewportSize({width:1920,height:1080});
  await page.goto('/baseline-recreation/puzzles/crossnumber',{waitUntil:'domcontentloaded'});
  const root=page.locator('#crossnumberGamePanel');
  await expect(root).toBeVisible();
  await root.locator('.start-new-game-toggle').click();
  await expect(root.locator('.crossnumber-number-cell').first()).toBeVisible();
  await root.locator('.game-fullscreen-toggle').click();
  await expect(root).toHaveClass(/recreation-framed-fullscreen/);
  await expect.poll(()=>root.locator('.crossnumber-number-cell').first().evaluate(e=>e.getBoundingClientRect().width)).toBeGreaterThan(44);
  const board=await root.locator('.crossnumber-board').boundingBox();
  const area=await root.locator('.crossnumber-board-scroll').boundingBox();
  console.log('CROSSNUMBER FULLSCREEN FIT',JSON.stringify({board,area}));
  expect(board.width).toBeLessThanOrEqual(area.width+2);
  expect(board.height).toBeLessThanOrEqual(area.height+2);
  await root.locator('.game-fullscreen-toggle').click();
  await expect(root.locator('.game-fullscreen-window-tabbar')).toHaveCount(0);
});

test('Focused sports active artwork scales without stretching',async({page})=>{
  await page.setViewportSize({width:1920,height:1080});
  await openHub(page);
  await page.getByRole('button',{name:'Open Darts Focused',exact:true}).click();
  await page.locator('[data-darts-game="target-lock"]').click();
  const darts=page.locator('#dartsGameCard');
  const dartsImage=darts.locator('.darts-visual-intro__art img');
  await expect(dartsImage).toBeVisible();
  await darts.locator('.focused-game-dock').getByRole('button',{name:'Full Screen',exact:true}).click();
  const d=await dartsImage.boundingBox();
  expect(d.width).toBeGreaterThan(270);
  expect(Math.abs(d.width-d.height)).toBeLessThan(2);
  await darts.locator('[data-start-target-lock]').click();
  const board=darts.locator('.darts-real-board');
  await expect(board).toBeVisible();
  const b=await board.boundingBox();
  expect(b.width).toBeGreaterThan(400);
  expect(Math.abs(b.width-b.height)).toBeLessThan(2);
  await darts.locator('.focused-game-dock').getByRole('button',{name:'Exit Full Screen',exact:true}).click();
  await page.locator('.tabs [data-target="games"]').click();
  await page.getByRole('button',{name:'Open Badminton Focused',exact:true}).click();
  await page.locator('[data-badminton-game="shuttle-first"]').click();
  const badminton=page.locator('#badmintonGameCard');
  const shuttle=badminton.locator('.badminton-shuttle');
  await expect(shuttle).toBeVisible();
  await badminton.locator('.focused-game-dock').getByRole('button',{name:'Full Screen',exact:true}).click();
  const size=await shuttle.evaluate(el=>({width:parseFloat(getComputedStyle(el).width),height:parseFloat(getComputedStyle(el).height)}));
  expect(size.width).toBeGreaterThan(55);
  expect(size.height).toBeCloseTo(size.width,1);
  await badminton.locator('.focused-game-dock').getByRole('button',{name:'Exit Full Screen',exact:true}).click();
});


// Regression: the root can fit while its final letter row covers the legend.
// Exercise actual guesses through the form, then resize the completed round.
test('Detect the Word fullscreen reserves space for every guess, legend and result',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:2048,height:1280});
  await page.goto('/baseline-recreation/games/detect-the-word',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true&&globalThis.BASELINE_UK_WORDS?.has);
  const root=page.locator('#wordGameCard');
  await root.locator('.game-fullscreen-toggle').click();
  await root.locator('.start-new-game-toggle').click();
  async function assertFit(label){
    const fit=await root.evaluate(el=>{
      const r=node=>{const a=node.getBoundingClientRect();return {left:a.left,top:a.top,right:a.right,bottom:a.bottom,width:a.width,height:a.height};};
      const box=el.querySelector('.word-box--active');
      const board=el.querySelector('#wordBoard');
      const grid=box.querySelector('.word-grid');
      const legend=box.querySelector('.word-feedback-legend');
      const footer=box.querySelector('.word-entry-stack,.word-result-box');
      const cells=[...grid.querySelectorAll('.letter-cell')].map(r);
      return {board:r(board),box:r(box),grid:r(grid),legend:r(legend),footer:r(footer),cells,
        keypad:el.querySelector('.mobile-game-keypad[aria-hidden="false"]')?r(el.querySelector('.mobile-game-keypad[aria-hidden="false"]')):null};
    });
    console.log('WORD FULLSCREEN FIT',label,JSON.stringify({...fit,cells:[fit.cells[0],fit.cells.at(-1)]}));
    expect(fit.cells.length).toBeGreaterThanOrEqual(18);
    for(const c of fit.cells){
      expect(c.left,label).toBeGreaterThanOrEqual(fit.grid.left-2);
      expect(c.right,label).toBeLessThanOrEqual(fit.grid.right+2);
      expect(c.top,label).toBeGreaterThanOrEqual(fit.grid.top-2);
      expect(c.bottom,label).toBeLessThanOrEqual(fit.legend.top+1);
      expect(Math.abs(c.width-c.height),label).toBeLessThan(2);
    }
    expect(fit.grid.bottom,label).toBeLessThanOrEqual(fit.legend.top+1);
    expect(fit.legend.bottom,label).toBeLessThanOrEqual(fit.footer.top+1);
    expect(fit.footer.bottom,label).toBeLessThanOrEqual(fit.board.bottom-2);
    if(fit.keypad){
      expect(fit.box.right,label).toBeLessThanOrEqual(fit.keypad.left+1);
      expect(fit.keypad.bottom,label).toBeLessThanOrEqual(fit.board.bottom+1);
    }
  }
  for(const viewport of [{width:2048,height:1280},{width:1920,height:1080},{width:1280,height:720}]){
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root.locator('.game-fullscreen-window-tabbar')).toHaveCount(0);
    await page.setViewportSize(viewport);
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root).toHaveClass(/recreation-framed-fullscreen/);
    await assertFit('active '+viewport.width);
    await root.locator('[data-desktop-keypad-toggle]').click();
    await assertFit('keyboard '+viewport.width);
    await root.locator('[data-desktop-keypad-toggle]').click();
  }
  // Deliberately use six different invalid entries: they consume turns
  // deterministically without a chance of accidentally solving early.
  for(const guess of ['zzz','zzx','zzq','qqz','xxz','xzx']){
    await root.locator('#wordGuessInput').fill(guess);
    await root.locator('#wordGuessInput').press('Enter');
  }
  await expect(root.locator('.word-result-box')).toBeVisible();
  for(const viewport of [{width:2048,height:1280},{width:1920,height:1080},{width:1280,height:720}]){
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root.locator('.game-fullscreen-window-tabbar')).toHaveCount(0);
    await page.setViewportSize(viewport);
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root).toHaveClass(/recreation-framed-fullscreen/);
    await assertFit('completed '+viewport.width);
  }
  await root.locator('.game-fullscreen-toggle').click();
  await expect(root.locator('.word-result-box')).toBeVisible();
});

test('Block Grid actual board and tray never overlap in fullscreen',async({page})=>{
  await page.setViewportSize({width:1280,height:720});
  await page.goto('/baseline-recreation/games/block-grid',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
  const root=page.locator('#blockGridGameCard');
  await root.locator('.game-fullscreen-toggle').click();
  await root.locator('.start-new-game-toggle').click();
  for(const viewport of [{width:1280,height:720},{width:1920,height:1080},{width:2048,height:1280}]){
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root.locator('.game-fullscreen-window-tabbar')).toHaveCount(0);
    await page.setViewportSize(viewport);
    await root.locator('.game-fullscreen-toggle').click();
    await expect(root).toHaveClass(/recreation-framed-fullscreen/);
    const board=await root.locator('.block-grid-board').boundingBox();
    const tray=await root.locator('.block-grid-tray-wrap').boundingBox();
    const cluster=await root.locator('.block-grid-play-cluster').boundingBox();
    console.log('BLOCK FULLSCREEN FIT',viewport.width,JSON.stringify({board,tray,cluster}));
    expect(Math.abs(board.width-board.height)).toBeLessThan(3);
    expect(board.y+board.height).toBeLessThanOrEqual(tray.y+1);
    expect(tray.y+tray.height).toBeLessThanOrEqual(cluster.y+cluster.height+1);
  }
});


// First-time misses reveal information. Only a miss involving a previously
// selected physical card may break a Pairs clean streak.
test('Pairs clean recall streak rewards discovery and only breaks on repeated misses',async({page})=>{
  test.setTimeout(90000);
  await page.setViewportSize({width:1280,height:800});
  await page.goto('/baseline-recreation/games/pairs',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.BASELINE_RECREATION_CORE_READY===true);
  const root=page.locator('#pairsGameCard');
  await root.locator('.game-fullscreen-toggle').click();
  await expect(root).toHaveClass(/recreation-framed-fullscreen/);
  const card=id=>root.locator('[data-card="'+id+'"]');
  const streak=page.locator('#pairsCleanStreakValue');
  const bonus=page.locator('#pairsCleanBonusValue');
  const bank=root.locator('#pairsRoundBankValue');
  async function start(){
    await root.locator('.start-new-game-toggle').click();
    await expect(root.locator('.memory-card')).toHaveCount(12);
    await expect(root.locator('.memory-card.is-open')).toHaveCount(0);
  }
  async function miss(a,b){
    await card(a).click();
    await card(b).click();
    await expect(card(a)).not.toHaveClass(/is-open/);
    await expect(card(b)).not.toHaveClass(/is-open/);
    await expect(card(b)).toBeEnabled();
  }
  async function matchAll(){
    for(let i=0;i<6;i++){
      await card('a-'+i).click();
      await card('b-'+i).click();
    }
    await expect(root.locator('.pairs-result-card')).toBeVisible();
    await expect(root.locator('.memory-card.is-matched')).toHaveCount(12);
  }
  for(let round=1;round<=3;round++){
    await start();
    // On the first round, reveal all 12 cards in six first-time misses;
    // on later rounds reveal two, then recall their locations successfully.
    for(let i=0;i<(round===1?6:2);i+=2){
      await miss('a-'+i,'a-'+(i+1));
      if(round===1)await miss('b-'+i,'b-'+(i+1));
    }
    await expect(streak).toHaveText(String(round-1));
    await expect(bonus).toHaveText('+'+((round-1)*5)+'%');
    await expect(bank).toHaveText('0');
    await matchAll();
    await expect(streak).toHaveText(String(round));
    await expect(bonus).toHaveText('+'+(round*5)+'%');
    await expect(root.locator('.pairs-result-card')).toContainText('Clean Streak Bonus +'+(round*5)+'%');
    await expect(bank).toHaveText(String(Math.round(10*(1+round*.05))));
    console.log('PAIRS CLEAN ROUND',round,await root.locator('.pairs-result-card').innerText());
  }
  await start();
  await miss('a-0','a-1'); // both new: preserve existing clean streak
  await expect(streak).toHaveText('3');
  await miss('a-0','a-2'); // one known, one new: clean bonus breaks, no coin penalty
  await expect(streak).toHaveText('0');
  await expect(bonus).toHaveText('+0%');
  await expect(bank).toHaveText('0');
  await miss('a-1','a-2'); // both known: preserve the existing repeated-miss penalty
  await expect(bank).toHaveText('-1');
  await matchAll();
  await expect(streak).toHaveText('0');
  await expect(root.locator('.pairs-result-card')).toContainText('Clean Streak Bonus +0%');
  await expect(bank).toHaveText('9');
  // A fresh round can start earning the streak again.
  await start();
  await miss('a-0','a-1');
  await matchAll();
  await expect(streak).toHaveText('1');
  await expect(bonus).toHaveText('+5%');
});

test('Block Grid shows one preview and drops the held square under the pointer',async({page})=>{
  await page.setViewportSize({width:1440,height:1100});
  await openHub(page);
  await page.locator('[data-open-game-extension="block-grid"]:visible').first().click();
  const card=page.locator('#blockGridGameCard');
  await card.locator('[data-block-action="new"]').click();
  const piece=card.locator('[data-block-piece]').first();
  const squares=piece.locator('.block-grid-piece-cell.is-filled');
  const target=card.locator('[data-block-cell="4:4"]');
  await squares.last().scrollIntoViewIfNeeded();
  const from=await squares.last().boundingBox();
  const to=await target.boundingBox();
  // Grab near one corner and release near the opposite corner of the target.
  await page.mouse.move(from.x+from.width*.15,from.y+from.height*.15);
  await page.mouse.down();
  const board=await card.locator('[data-block-board]').boundingBox();
  const ghost=page.locator('.block-grid-drag-ghost');
  await page.mouse.move(to.x,board.y+board.height+4);
  await expect(ghost).toBeVisible();
  expect((await ghost.locator('.is-filled').first().boundingBox()).width).toBeCloseTo(from.width,0);
  await page.mouse.move(to.x+to.width*.85,to.y+to.height*.85);
  await expect(target).toHaveClass(/is-preview-valid/);
  await expect(page.locator('.block-grid-drag-ghost')).toBeHidden();
  const preview=await card.locator('.is-preview-valid').evaluateAll(cells=>cells.map(c=>c.dataset.blockCell));
  expect(preview).toHaveLength(await squares.count());
  await page.mouse.up();
  await expect(target).toHaveClass(/is-filled/);
  expect(await card.locator('.block-grid-cell.is-filled').evaluateAll(cells=>cells.map(c=>c.dataset.blockCell))).toEqual(preview);
});
