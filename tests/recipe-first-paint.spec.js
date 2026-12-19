const {test,expect}=require('@playwright/test');

// Hold all external application code and the account bootstrap until the
// first-paint assertions have been made. A test which only waits for 'load'
// would miss the original blank recipe and ingredient index replacement.
async function withPausedRuntime(page,navigate,inspect){
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  const handler=async route=>{
    const url=new URL(route.request().url());
    if(/\.js$/i.test(url.pathname) || (url.pathname.endsWith('/favourites.php') && url.searchParams.has('bootstrap'))) await gate;
    await route.continue();
  };
  await page.route('**/*',handler);
  let result;
  try{
    await navigate();
    result=await inspect();
  } finally {
    release();
    await page.unroute('**/*',handler);
  }
  await page.waitForLoadState('domcontentloaded');
  return result;
}
async function typography(locator){
  return locator.evaluate(node=>{
    const css=getComputedStyle(node);
    return {font:css.fontFamily,size:css.fontSize,weight:css.fontWeight,line:css.lineHeight,text:node.textContent.trim()};
  });
}
const routes=[
  {url:'/baseline-food-approach/recipes/creamy-maris-piper-peanut-potato-bake',id:'#r13'},
  {url:'/baseline-natural-skincare/recipes/comfort-barrier-balm',id:'#r12'}
];
for(const viewport of [{width:1366,height:900},{width:390,height:844}]){
  test.describe(viewport.width+'px first paint',()=>{
    test.use({viewport});
    for(const {url,id} of routes){
      test('recipe card and final chrome exist before external JS, including refresh: '+url,async({page})=>{
        const card=page.locator('#recipes '+id);
        const inspect=async()=>{
          await expect(card).toBeVisible();
          await expect(page.locator('#system')).toBeHidden();
          await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
          await expect(card.locator('.recipe-viewbar > .recipe-subtabs')).toBeVisible();
          await expect(card.locator('.recipe-viewbar > .recipe-adjustments-toggle')).toBeVisible();
          await expect(card.locator('.recipe-title-row > .fav-btn')).toHaveCount(1);
          return typography(card.locator('.recipe-title-row h3'));
        };
        const before=await withPausedRuntime(page,()=>page.goto(url,{waitUntil:'commit'}),inspect);
        await expect(card).toHaveAttribute('data-recipe-tools-ready','1');
        expect(await typography(card.locator('.recipe-title-row h3'))).toEqual(before);
        const refreshed=await withPausedRuntime(page,()=>page.reload({waitUntil:'commit'}),inspect);
        expect(refreshed).toEqual(before);
        await expect(card).toHaveAttribute('data-recipe-tools-ready','1');
        expect(await typography(card.locator('.recipe-title-row h3'))).toEqual(before);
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
        await expect(page.locator('#ingredients .food-ingredient-record')).toHaveCount(50);
        await expect(page.locator('#ingredients .ingredient-index-card')).toHaveCount(0);
        await expect(card.locator('.ingredient-detail-section')).toHaveCount(4);
        return typography(card.locator('h3'));
      };
      const before=await withPausedRuntime(page,()=>page.goto('/baseline-food-approach/ingredient-library',{waitUntil:'commit'}),inspect);
      await expect(page.locator('html')).not.toHaveAttribute('data-initial-section','ingredients');
      expect(await typography(card.locator('h3'))).toEqual(before);
      expect(await withPausedRuntime(page,()=>page.reload({waitUntil:'commit'}),inspect)).toEqual(before);
      await expect(page.locator('html')).not.toHaveAttribute('data-initial-section','ingredients');
      expect(await typography(card.locator('h3'))).toEqual(before);
      expect(requests).toEqual([]);
      // A filtered deep link must not flash every ingredient on its first paint.
      await withPausedRuntime(page,()=>page.goto('/baseline-food-approach/ingredient-library?filter=r5#ing-mushrooms',{waitUntil:'commit'}),async()=>{
        await expect(page.locator('#ing-mushrooms')).toBeVisible();
        await expect(card).toBeHidden();
        await expect(page.locator('#ingredientFilter')).toHaveValue('r5');
      });
      await expect(page.locator('#ingredientFilter')).toHaveValue('r5');
      await expect(card).toBeHidden();
    });
  });
}
