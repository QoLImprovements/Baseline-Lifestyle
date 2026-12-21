const { test, expect } = require('@playwright/test');

test('Food catalogue downloads only on Diet Log activation and is reused', async ({ page }) => {
  const bundleRequests = [];
  page.on('request', request => {
    if (decodeURIComponent(new URL(request.url()).pathname).includes('/food-library/runtime/')) {
      bundleRequests.push(request.url());
    }
  });
  await page.route('**/systems/baseline-food-approach/api/food_data.php', route =>
    route.fulfill({status:401,contentType:'application/json',body:JSON.stringify({ok:false,error:'not_logged_in'})}));
  await page.goto('/baseline-food-approach/system', { waitUntil:'load' });
  await expect(page.locator('#system')).toHaveClass(/active/);
  expect(bundleRequests).toHaveLength(0);

  await page.getByRole('button',{name:'Recipes',exact:true}).click();
  await expect(page.locator('#recipes')).toHaveClass(/active/);
  expect(bundleRequests).toHaveLength(0);

  await page.getByRole('button',{name:'Diet Log',exact:true}).click();
  await expect(page.locator('#dietLogApp')).not.toHaveAttribute('inert','', { timeout:30000 });
  await expect(page.locator('#dietLogLoadStatus')).toBeEmpty();
  await expect.poll(() => page.evaluate(() => window.BASELINE_DIET_FOOD_LIBRARY?.length || 0)).toBeGreaterThan(100);
  await expect(page.locator('#dietLogDate')).not.toHaveValue('');
  expect(bundleRequests.length).toBeGreaterThan(0);
  expect(new Set(bundleRequests).size).toBe(bundleRequests.length);
  const firstLoadCount = bundleRequests.length;

  await page.getByRole('button',{name:'Recipes',exact:true}).click();
  await page.getByRole('button',{name:'Diet Log',exact:true}).click();
  await expect(page.locator('#dietLogDate')).not.toHaveValue('');
  expect(bundleRequests.length).toBe(firstLoadCount);
});

// A tiny deterministic catalogue for UX/route tests; the test above runs
// against all real catalogue bundles and verifies the actual request count.
const fixtureFood = {
  id:'fixture-apple',name:'Fixture apple',category:'Fruit',subcategory:'Fruit',
  state:'Raw',source:'Test fixture',description:'Synthetic browser fixture',
  basisGrams:100,basisLabel:'100 g',nutritionPerBasis:{energy_kcal:50},
  measures:[{key:'g',label:'g',gramsPerUnit:1}],defaultMeasure:'g'
};
async function stubDiet(page, {accountStatus=401, waitForCatalogue}={}){
  let supplied = false;
  await page.route(url=>decodeURIComponent(url.pathname).includes('/food-library/runtime/'), async route=>{
    if(waitForCatalogue) await waitForCatalogue;
    const js=!supplied ? 'window.BASELINE_DIET_FOOD_LIBRARY.push('+JSON.stringify(fixtureFood)+');' : '';
    supplied = true;
    await route.fulfill({contentType:'application/javascript',body:js});
  });
  await page.route('**/systems/baseline-food-approach/api/food_data.php', route=>route.fulfill({
    status:accountStatus,contentType:'application/json',body:JSON.stringify({ok:false,error:'fixture'})
  }));
}
function today(){
  const now=new Date();
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
async function inspectPending(page,date,view){
  await expect(page.locator('#dietLogDate')).toHaveValue(date);
  await expect(page.locator('#dietLogApp')).toHaveAttribute('inert','');
  await expect(page.locator('#dietLogLoadStatus')).toBeEmpty();
  await expect(page.locator('#dietView'+view)).toBeVisible();
  await expect(page.locator('#dietViewBtn'+view)).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#diet-log .diet-view:visible')).toHaveCount(1);
  const paint=await page.locator('#diet-log').evaluate(node=>{
    const s=getComputedStyle(node);
    return [s.opacity,s.animationName,s.transform];
  });
  expect(paint).toEqual(['1','none','none']);
  expect(await page.locator('#diet-log').evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true);
}
for(const viewport of [{width:1366,height:900},{width:768,height:1024},{width:390,height:844}]){
  test.describe('Diet Log '+viewport.width+'px first paint',()=>{
    test.use({viewport});
    test('day and requested feature are correct before external JS and after refresh',async({page})=>{
      await stubDiet(page);
      const gateSet=async navigate=>{
        let release;
        const gate=new Promise(resolve=>{release=resolve;});
        const matcher=url=>/\.js$/i.test(url.pathname)&&!decodeURIComponent(url.pathname).includes('/food-library/runtime/');
        const handler=async route=>{await gate;await route.continue();};
        await page.route(matcher,handler);
        try{
          await navigate();
          await inspectPending(page,'2026-10-14','Breakdown');
          await expect(page.locator('#dietViewFood')).toBeHidden();
          await expect(page.locator('#dietLogEntries')).toBeEmpty();
          await page.evaluate(() => {
            window.initialDietControls = ['dietLogDate','dietLogSearch','dietLogCategory','dietLogFoodGrid','dietViewHealth']
              .map(id => document.getElementById(id));
          });
        }finally{
          release();
          await page.waitForLoadState('load');
          await page.unroute(matcher,handler);
        }
        await expect(page.locator('#dietLogApp')).not.toHaveAttribute('inert','');
        expect(await page.evaluate(() => window.initialDietControls.every(node =>
          node && node.isConnected && document.getElementById(node.id) === node
        ))).toBe(true);
        await expect(page.locator('#dietLogLoadStatus')).toBeEmpty();
        await expect(page.locator('#dietLogDate')).toHaveValue('2026-10-14');
        await expect(page.locator('#dietViewBreakdown')).toBeVisible();
      };
      await gateSet(()=>page.goto('/baseline-food-approach/diet-log?view=breakdown&date=2026-10-14',{waitUntil:'commit'}));
      await gateSet(()=>page.reload({waitUntil:'commit'}));
    });
  });
}
test('cold catalogue loading retains the real date, validates route date and blocks accidental edits',async({page})=>{
  let release;
  const catalogue=new Promise(resolve=>{release=resolve;});
  await stubDiet(page,{waitForCatalogue:catalogue});
  try{
    await page.goto('/baseline-food-approach/diet-log?date=2026-02-31',{waitUntil:'domcontentloaded'});
    await inspectPending(page,today(),'Food');
    await expect(page.locator('#dietLogSelected')).toContainText('Search and select');
  }finally{
    release();
  }
  await expect(page.locator('#dietLogApp')).not.toHaveAttribute('inert','');
  await expect(page.locator('#dietLogSelected')).toContainText('Search and select');
  await expect(page.locator('[data-diet-save]')).toHaveCount(0);
  await expect(page.locator('#dietLogLoadStatus')).toBeEmpty();
  await page.locator('#dietLogSearch').fill('fixture apple');
  await page.locator('[data-select-food="fixture-apple"]').click();
  await page.locator('#dietSelectedAmount').fill('1234.5');
  await page.locator('#dietSelectedMeal').selectOption('Lunch');
  await expect(page.locator('#dietSelectedAmount')).toHaveValue('1234.5');
  await page.locator('[data-diet-save]').click();
  await expect(page).toHaveURL(/view=breakdown/);
  await expect(page.locator('#dietLogEntries')).toContainText('Fixture apple');
  await page.locator('[data-edit-entry]').click();
  await expect(page).not.toHaveURL(/view=breakdown/);
  await expect(page.locator('#dietSelectedAmount')).toHaveValue('1234.5');
  await page.goBack();
  await expect(page.locator('#dietViewBreakdown')).toBeVisible();
  await page.goForward();
  await expect(page.locator('#dietViewFood')).toBeVisible();
});
test('failed catalogue never exposes interactive partial data',async({page})=>{
  await page.route(url=>decodeURIComponent(url.pathname).includes('/food-library/runtime/'),route=>route.abort());
  await page.route('**/systems/baseline-food-approach/api/food_data.php',route=>
    route.fulfill({status:401,contentType:'application/json',body:'{"ok":false}'}));
  await page.goto('/baseline-food-approach/diet-log');
  await expect(page.locator('#dietLogLoadStatus')).toContainText('could not load');
  await expect(page.locator('#dietLogApp')).toHaveAttribute('inert','');
  await expect(page.locator('#dietLogDate')).toHaveValue(today());
});
test('unavailable saved data never indicates successful saving',async({page})=>{
  await stubDiet(page,{accountStatus:503});
  await page.goto('/baseline-food-approach/diet-log');
  await expect(page.locator('#dietLogLoadStatus')).toContainText('Changes cannot be saved');
  await expect(page.locator('#dietLogApp')).toHaveAttribute('inert','');
});
