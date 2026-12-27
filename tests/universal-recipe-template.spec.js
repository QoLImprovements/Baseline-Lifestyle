const { expectAdjustmentKeys } = require('./support/browser-fixtures.cjs');
const { test, expect } = require('@playwright/test');

const foodRecipes = [
  { id:'r1', slug:'tomato-and-herb-almond-pizza-base', title:'Tomato & Herb Almond Pizza Base (Testing)' },
  { id:'r6', slug:'mushroom-and-rosemary-oat-groats-risotto', title:'Mushroom, Sage & Herb Oat Groats' },
  { id:'r5', slug:'creamy-mushroom-sauce', title:'Creamy Mushroom Sauce' },
  { id:'r7', slug:'sattu-balanced-nut-butter-spread-base', title:'Sattu-Balanced Nut Butter Spread Base' },
  { id:'r2', slug:'creamy-stovetop-polenta', title:'Creamy Stovetop Polenta' },
  { id:'r4', slug:'hearty-oat-porridge-with-apple-pear-and-vanilla', title:'Hearty Oat Porridge with Apple, Pear & Vanilla' },
  { id:'r3', slug:'pure-stovetop-chickpea-baked-beans', title:'Chickpea Baked Beans' },
  { id:'r11', slug:'potato-and-carrot-vegan-cheese', title:'Potato & Carrot Vegan Cheese' },
  { id:'r8', slug:'sweet-potato-and-bell-pepper-sauce', title:'Sweet Potato & Bell Pepper Sauce' },
  { id:'r9', slug:'aubergine-and-carrot-sauce', title:'Aubergine & Carrot Sauce' },
  { id:'r10', slug:'tomato-and-red-pepper-sauce', title:'Tomato & Red Pepper Sauce' }
];

async function expectUniversalTabs(card, standardLabel = 'Standard View') {
  const tabs = card.locator('.recipe-subtabs');
  await expect(tabs).toBeVisible();
  await expect(tabs.locator('.recipe-subtab')).toHaveCount(4);
  await expect(tabs.locator('[data-recipe-subtab="standard"]')).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.locator('[data-recipe-subtab="standard"]')).toHaveText(standardLabel);
  await expect(tabs.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected', 'false');
  await expect(tabs.locator('[data-recipe-subtab="guidance"]')).toHaveAttribute('aria-selected', 'false');
  await expect(tabs.locator('[data-recipe-subtab="show-all"]')).toHaveAttribute('aria-selected', 'false');
  await expect(card.locator('h1,h2,h3,h4').filter({ hasText: /^Standard View$/ })).toHaveCount(0);
}

async function expectDirectRecipeFirstPaint(page, url, targetSelector) {
  if (!page.__baselineRecipeFirstPaintAuditInstalled) {
    page.__baselineRecipeFirstPaintAuditInstalled = true;
    await page.addInitScript(() => {
      window.__baselineRecipeFirstPaintAudit = {
        sawSystem:false,
        sawRecipes:false,
        systemVisibleWhileRecipeGuardActive:false,
        recipeGuardSeen:false
      };

      const check = () => {
        const audit = window.__baselineRecipeFirstPaintAudit;
        if (!audit) return;

        const html = document.documentElement;
        const guardActive = html.getAttribute('data-initial-section') === 'recipes';
        if (guardActive) audit.recipeGuardSeen = true;

        const system = document.getElementById('system');
        const recipes = document.getElementById('recipes');

        if (system) {
          audit.sawSystem = true;
          if (guardActive) {
            const style = getComputedStyle(system);
            if (style.display !== 'none' && style.visibility !== 'hidden') {
              audit.systemVisibleWhileRecipeGuardActive = true;
            }
          }
        }
        if (recipes) audit.sawRecipes = true;
      };

      const observer = new MutationObserver(check);
      observer.observe(document, { childList:true, subtree:true, attributes:true });
      document.addEventListener('DOMContentLoaded', check, { once:false });
      requestAnimationFrame(check);
    });
  }

  await page.goto(url, { waitUntil:'load' });
  await expect(page.locator(targetSelector)).toBeVisible();

  const audit = await page.evaluate(() => window.__baselineRecipeFirstPaintAudit);
  expect(audit.sawSystem, url + ' should contain the System section in the shell').toBe(true);
  expect(audit.sawRecipes, url + ' should contain the Recipes section in the shell').toBe(true);
  expect(audit.recipeGuardSeen, url + ' should activate the recipe first-paint guard').toBe(true);
  expect(
    audit.systemVisibleWhileRecipeGuardActive,
    url + ' must never visibly paint System while resolving a direct recipe route'
  ).toBe(false);

  await expect(page.locator('#system')).toBeHidden();
  await expect(page.locator('#recipes')).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-initial-section', 'recipes');
  await expect(page.locator('html')).not.toHaveAttribute('data-initial-recipe-route', '1');
}

async function expectAdjustmentsContract(card) {
  const meta = card.locator('.recipe-meta-row');
  await expect(meta).toBeVisible();
  await expect(meta.locator('.recipe-meta-item')).toHaveCount(1);
  await expect(meta.locator('.recipe-meta-item').filter({ hasText: /^Batch:/ })).toHaveCount(1);
  await expect(meta.locator('.recipe-meta-item').filter({ hasText: /^Yield:/ })).toHaveCount(0);

  const viewbar = card.locator('.recipe-viewbar');
  const tabs = viewbar.locator('.recipe-subtabs');
  const adjustments = viewbar.locator(':scope > .recipe-adjustments-toggle');
  await expect(viewbar).toBeVisible();
  await expect(tabs).toBeVisible();
  await expect(adjustments).toBeVisible();
  await expect(adjustments).toHaveText('Adjustments');
  await expect(adjustments).toHaveAttribute('aria-expanded', 'false');

  const geometry = await card.evaluate(el => {
    const tabs = el.querySelector('.recipe-viewbar > .recipe-subtabs').getBoundingClientRect();
    const adjustments = el.querySelector('.recipe-viewbar > .recipe-adjustments-toggle').getBoundingClientRect();
    return {
      tabsCenter: tabs.top+tabs.height/2,
      tabsRight: tabs.right,
      adjustmentsCenter: adjustments.top+adjustments.height/2,
      adjustmentsLeft: adjustments.left
    };
  });
  expect(Math.abs(geometry.adjustmentsCenter - geometry.tabsCenter)).toBeLessThan(2);
  expect(geometry.adjustmentsLeft).toBeGreaterThanOrEqual(geometry.tabsRight - 1);

  const adjustmentSurface = await adjustments.evaluate(el => ({
    backgroundColor: getComputedStyle(el).backgroundColor,
    backgroundImage: getComputedStyle(el).backgroundImage,
    textDecorationLine: getComputedStyle(el).textDecorationLine,
    afterContent: getComputedStyle(el, '::after').content,
    afterDisplay: getComputedStyle(el, '::after').display,
  }));
  expect(adjustmentSurface.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  expect(adjustmentSurface.backgroundImage).toBe('none');
  expect(adjustmentSurface.textDecorationLine).toBe('none');
  expect(adjustmentSurface.afterContent).toContain('▾');
  expect(adjustmentSurface.afterDisplay).not.toBe('none');
  await expect(card.locator('.recipe-adjustments-row')).toBeHidden();
  await expect(card.locator('.recipe-adjustments-panel')).toBeHidden();
  await expect(card.locator('.recipe-legacy-print-summary')).toBeHidden();

  await adjustments.click();
  await expect(adjustments).toHaveAttribute('aria-expanded', 'true');
  await expect(card.locator('.recipe-adjustments-panel')).toBeVisible();
  await expect(card.locator('.recipe-control-row--batch')).toBeVisible();
  await expect(card.locator('.recipe-control-row--measurement')).toBeVisible();
  await expect(card.locator('.recipe-adjustments-panel .scale-toggle')).toBeVisible();

  await adjustments.click();
  await expect(card.locator('.recipe-adjustments-panel')).toBeHidden();
  await expectAdjustmentKeys(card);
}

test('recipe title favourite and subtab rhythm stay visually consistent', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/protective-touch-balm', { waitUntil:'domcontentloaded' });

  const card = page.locator('#r3');
  const title = card.locator('.recipe-title-row > h3');
  const favourite = card.locator('.recipe-title-row > .fav-btn');
  await expect(title).toBeVisible();
  await expect(favourite).toBeVisible();

  const titleGeometry = await card.evaluate((el) => {
    const heading = el.querySelector('.recipe-title-row > h3');
    const star = el.querySelector('.recipe-title-row > .fav-btn');
    const headingRect = heading.getBoundingClientRect();
    const starRect = star.getBoundingClientRect();
    return {
      titleFontSize: parseFloat(getComputedStyle(heading).fontSize),
      starFontSize: parseFloat(getComputedStyle(star).fontSize),
      titleRight: headingRect.right,
      starLeft: starRect.left
    };
  });
  expect(Math.abs(titleGeometry.starFontSize - titleGeometry.titleFontSize)).toBeLessThan(0.5);
  expect(titleGeometry.starLeft - titleGeometry.titleRight).toBeGreaterThanOrEqual(0);
  expect(titleGeometry.starLeft - titleGeometry.titleRight).toBeLessThan(14);

  const favouriteSurface = await favourite.evaluate((el) => {
    const style = getComputedStyle(el);
    return { backgroundColor:style.backgroundColor, backgroundImage:style.backgroundImage };
  });
  expect(favouriteSurface.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  expect(favouriteSurface.backgroundImage).toBe('none');

  await favourite.hover();
  const favouriteHoverSurface = await favourite.evaluate((el) => {
    const style = getComputedStyle(el);
    return { backgroundColor:style.backgroundColor, backgroundImage:style.backgroundImage };
  });
  expect(favouriteHoverSurface.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  expect(favouriteHoverSurface.backgroundImage).toBe('none');

  const viewbarGeometry = await card.evaluate((el) => {
    const tabs = el.querySelector('.recipe-viewbar > .recipe-subtabs').getBoundingClientRect();
    const adjustments = el.querySelector('.recipe-viewbar > .recipe-adjustments-toggle').getBoundingClientRect();
    return { tabsCenter:tabs.top+tabs.height/2, tabsRight:tabs.right, adjustmentsCenter:adjustments.top+adjustments.height/2, adjustmentsLeft:adjustments.left };
  });
  expect(Math.abs(viewbarGeometry.adjustmentsCenter - viewbarGeometry.tabsCenter)).toBeLessThan(2);
  expect(viewbarGeometry.adjustmentsLeft).toBeGreaterThanOrEqual(viewbarGeometry.tabsRight - 1);

  await card.locator('[data-recipe-subtab="details"]').click();
  await expect(card.locator('.recipe-viewbar')).toBeVisible();
  await expect(card.locator('.recipe-viewbar > .recipe-adjustments-toggle')).toBeHidden();
});

test('recipe sliders always sit immediately above their Ingredients heading', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes', { waitUntil:'domcontentloaded' });

  const violations = await page.locator('#recipes .recipe-page').evaluateAll((cards) => {
    const problems = [];

    cards.forEach((card) => {
      const scopes = [card, ...card.querySelectorAll('.variant-panel')];

      scopes.forEach((scope) => {
        const children = Array.from(scope.children || []);
        const ingredients = children.find((el) =>
          /^H[1-4]$/i.test(el.tagName || '') &&
          /^ingredients\b/i.test(String(el.textContent || '').trim())
        );
        if (!ingredients) return;

        const sliders = children.filter((el) => el.classList && el.classList.contains('glide-controller'));
        sliders.forEach((slider) => {
          if (slider.nextElementSibling !== ingredients) {
            problems.push({
              recipe: card.id || '',
              variant: scope.getAttribute('data-variant-panel') || '',
              slider: slider.getAttribute('aria-label') || ''
            });
          }
        });
      });
    });

    return problems;
  });

  expect(violations).toEqual([]);
});

test('single-group ingredient lists do not show a Main subgroup heading', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/anhydrous-massage-oil-blend', { waitUntil:'domcontentloaded' });

  const card = page.locator('#r6');
  const ingredients = card.locator('.ingredients-list').first();
  await expect(ingredients).toBeVisible();
  await expect(ingredients.locator(':scope > li.ing-subhead')).toHaveCount(0);
  await expect(ingredients).not.toContainText(/^\s*Main\s*$/m);
});

test('direct Food and Skincare recipe routes never paint the System section first', async ({ page }) => {
  await expectDirectRecipeFirstPaint(
    page,
    '/baseline-natural-skincare/recipes/protective-touch-balm',
    '#r3'
  );
  await expectDirectRecipeFirstPaint(
    page,
    '/baseline-food-approach/recipes/hearty-oat-porridge-with-apple-pear-and-vanilla',
    '#r4'
  );
});

for (const recipe of foodRecipes) {
  test(`Food recipe preserves exact selection through refresh Back and Forward: ${recipe.slug}`, async ({ page }) => {
    const url = '/baseline-food-approach/recipes/' + recipe.slug;
    await page.goto(url, { waitUntil:'domcontentloaded' });

    expect(new URL(page.url()).pathname).toBe(url);
    await expect(page.locator('#system')).toBeHidden();
    await expect(page.locator('#recipes')).toBeVisible();
    await expect(page.locator('#' + recipe.id)).toBeVisible();
    await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
    await expect(page.locator('#' + recipe.id + ' h3')).toHaveText(recipe.title);

    await page.reload({ waitUntil:'domcontentloaded' });
    expect(new URL(page.url()).pathname).toBe(url);
    await expect(page.locator('#' + recipe.id)).toBeVisible();
    await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
    await expect(page.locator('#' + recipe.id + ' h3')).toHaveText(recipe.title);

    await page.locator('#' + recipe.id + ' .back-btn').click();
    expect(new URL(page.url()).pathname).toBe('/baseline-food-approach/recipes');
    await expect(page.locator('#recipes-landing')).toBeVisible();

    await page.goBack();
    expect(new URL(page.url()).pathname).toBe(url);
    await expect(page.locator('#' + recipe.id)).toBeVisible();

    await page.goForward();
    expect(new URL(page.url()).pathname).toBe('/baseline-food-approach/recipes');
    await expect(page.locator('#recipes-landing')).toBeVisible();
  });
}

test('former almond pizza recipe URL redirects to the exact current recipe', async ({page})=>{
  await page.goto('/baseline-food-approach/recipes/raw-40-c-almond-flax-pizza-base');
  await expect(page).toHaveURL(/\/baseline-food-approach\/recipes\/tomato-and-herb-almond-pizza-base$/);
  await expect(page.locator('#r1 h3')).toHaveText('Tomato & Herb Almond Pizza Base (Testing)');
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
});

test('Food recipe subtab route state also survives refresh without exposing another recipe', async ({ page }) => {
  await page.goto('/baseline-food-approach/recipes/tomato-and-red-pepper-sauce');
  const card = page.locator('#r10');
  await expect(card).toBeVisible();
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
  await expect(card.locator('[data-recipe-subtab="standard"]')).toHaveAttribute('aria-selected','true');

  await card.locator('[data-recipe-subtab="details"]').click();
  await expect(card.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','true');
  expect(new URL(page.url()).searchParams.get('view')).toBe('details');

  await page.reload();
  await expect(card).toBeVisible();
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
  await expect(card.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','true');
  expect(new URL(page.url()).pathname).toBe('/baseline-food-approach/recipes/tomato-and-red-pepper-sauce');
  expect(new URL(page.url()).searchParams.get('view')).toBe('details');

  await page.goto('/baseline-food-approach/recipes/creamy-mushroom-sauce');
  const next = page.locator('#r5');
  await expect(next).toBeVisible();
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
  await expect(next.locator('[data-recipe-subtab="standard"]')).toHaveAttribute('aria-selected','true');
  expect(new URL(page.url()).searchParams.get('view')).toBeNull();
});

for(const {url,id} of [
  {url:'/baseline-natural-skincare/recipes/protective-touch-balm',id:'#r3'},
  {url:'/baseline-food-approach/recipes/creamy-mushroom-sauce',id:'#r5'}
]){
  test('signed-out favourite caption floats without changing recipe layout: '+url, async ({ page }) => {
    await page.goto(url, { waitUntil:'domcontentloaded' });
    const card = page.locator(id);
    const favourite = card.locator('.recipe-title-row > .fav-btn');
    const batch = card.locator('.recipe-meta-row');
    await expect(favourite).toBeVisible();
    await expect(favourite).toBeEnabled();
    await expect(favourite).toHaveAttribute('aria-busy','false');
    await expect(batch).toBeVisible();

    // Measure within the recipe card: asynchronous content above this card can
    // move the entire card while leaving its own layout unchanged.
    const offset=()=>batch.evaluate(node=>
      node.getBoundingClientRect().top - node.closest('.recipe-page').getBoundingClientRect().top
    );
    const before=await offset();
    await favourite.click();
    await expect(favourite).toHaveAttribute('data-tip', 'log in required to favorite this recipe.');
    await expect(favourite).toHaveClass(/tip-show/);
    await expect(page.locator('#bl-auth-flyout')).toBeHidden();
    await expect(favourite).toHaveCSS('position','relative');
    await expect.poll(()=>favourite.evaluate(button=>{
      const style=getComputedStyle(button,'::after');
      return {content:style.content,position:style.position,opacity:style.opacity,zIndex:style.zIndex};
    })).toEqual({
      content:JSON.stringify('log in required to favorite this recipe.'),
      position:'absolute',opacity:'1',zIndex:'30'
    });
    const after=await offset();
    expect(Math.abs(after - before)).toBeLessThan(1);
  });
}

test('A deliberate recipe open always starts on Recipe even after Details was previously active', async ({ page }) => {
  for (const system of [
    {
      overview:'/baseline-natural-skincare/recipes',
      recipe:'/baseline-natural-skincare/recipes/anhydrous-oil-cleanser',
      id:'#r2'
    },
    {
      overview:'/baseline-food-approach/recipes',
      recipe:'/baseline-food-approach/recipes/tomato-and-red-pepper-sauce',
      id:'#r10'
    }
  ]) {
    await page.goto(system.recipe);
    const card = page.locator(system.id);
    await card.locator('[data-recipe-subtab="details"]').click();
    await expect(card.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','true');
    expect(new URL(page.url()).searchParams.get('view')).toBe('details');

    const back = card.locator('.back-btn').first();
    await expect(back).toBeVisible();
    await back.click();
    await expect(page).toHaveURL(system.overview);

    const link = page.locator('#recipes-landing a.recipe-open[href="' + system.recipe + '"]').first();
    await expect(link).toBeVisible();
    await link.click();

    await expect(page.locator(system.id)).toBeVisible();
    await expect(page.locator(system.id + ' [data-recipe-subtab="standard"]')).toHaveAttribute('aria-selected','true');
    await expect(page.locator(system.id + ' [data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','false');
    expect(new URL(page.url()).searchParams.get('view')).toBeNull();
  }
});

test('Food recipe ingredient links keep clean standalone records through refresh Back and Forward', async ({ page }) => {
  const recipeUrl = '/baseline-food-approach/recipes/creamy-mushroom-sauce';
  const ingredientUrl = '/baseline-food-approach/ingredient-library/white-mushroom';
  async function verifyRecord() {
    await expect(page).toHaveURL(ingredientUrl);
    await expect(page.locator('#ing-mushrooms')).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }
  await page.goto(recipeUrl);
  const mushroom = page.locator('#r5 a.ing-link[data-ingredient="ing-mushrooms"]').first();
  await expect(mushroom).toHaveAttribute('href', ingredientUrl);
  await mushroom.click();
  await verifyRecord();
  await page.goBack();
  await expect(page).toHaveURL(recipeUrl);
  await expect(page.locator('#r5')).toBeVisible();
  await page.goForward();
  await verifyRecord();
  await page.reload();
  await verifyRecord();
});

test('recipe links keep count grammar, named varieties and precise preparation notes', async ({ page }) => {
  // Supply the edge cases before the normal recipe initialisation runs.
  // Only this browser response changes. The authored recipes remain untouched.
  const food = '/baseline-food-approach/recipes/hearty-oat-porridge-with-apple-pear-and-vanilla';
  const examples = [
    ['apple', 'Apple', 2, 'count', 'Apples'],
    ['apple', 'Apples', 1, 'count', 'Apple'],
    ['lemon', 'Lemon', 0.5, 'count', 'Lemon'],
    ['potato', 'Maris Piper Potato', 800, 'g', 'Maris Piper Potatoes'],
    ['almonds', 'Ground Almonds', 64.5, 'g', 'Ground Almonds', 'Almonds (ground)']
  ];
  await page.route('**' + food, async route => {
    const response = await route.fetch();
    const html = await response.text();
    const rows = examples.map(([id, name, amount, unit, , authored = name]) =>
      `<li data-label-example data-method-step="1">
        <span class="amt" data-base-min="${amount}" data-base-max="${amount}" data-base-unit="${unit}">${amount}${unit === 'g' ? ' g' : ''}</span>
        <a class="ing-link" data-ingredient="ing-${id}" data-recipe-name="${name}" href="/baseline-food-approach/ingredient-library/${id}">${authored}</a>
      </li>`).join('');
    const body = html.replace(/(\sid="r4"[^>]*>[\s\S]*?<ul\b[^>]*>)/, '$1' + rows);
    await route.fulfill({ response, body });
  });
  await page.goto(food);
  const rows = page.locator('#r4 [data-label-example]');
  await expect(rows.locator('a.ing-link')).toHaveText(examples.map(row => row[4]));
  await expect(rows.last()).toHaveText('64.5 g Ground Almonds');
  await expect(rows.last().locator('.recipe-ingredient-descriptor')).toHaveCount(0);
  await expect(rows.last().locator('a')).toHaveAttribute('href','/baseline-food-approach/ingredient-library/almonds');

  const balm = '/baseline-natural-skincare/recipes/protective-touch-balm';
  // Exercise both the older inline qualifier and today's adjacent note.
  await page.route('**' + balm, async route => {
    const response = await route.fetch();
    const html = await response.text();
    const body = html.replace('Calendula Oil</a> (infused in sunflower oil)', 'Calendula Oil (infused in sunflower oil)</a>');
    expect(body).not.toBe(html);
    await route.fulfill({ response, body });
  }, { times:1 });
  await page.goto(balm);
  const oil = page.locator('#r3 a.ing-link[data-ingredient="ing-calendula"]');
  for (const version of ['inline', 'adjacent']) {
    if (version === 'adjacent') await page.reload();
    await expect(oil).toHaveText('Calendula Oil');
    await expect(oil).toHaveAttribute('href','/baseline-natural-skincare/ingredient-library/calendula?filter=r3');
    await expect(oil.locator('..')).toHaveText('Calendula Oil (infused in sunflower oil)');
    await expect(oil.locator('..').locator('.recipe-ingredient-descriptor')).toHaveText('(infused in sunflower oil)');
  }
});

test('sub-gram amounts stay precise and zero quantities restore on the same row', async ({ page }) => {
  await page.goto('/baseline-food-approach/recipes/hearty-oat-porridge-with-apple-pear-and-vanilla');
  const card = page.locator('#r4');
  await expect(card.locator('.method-amt').first()).toBeVisible();
  const result = await card.evaluate(recipe => {
    const measure = recipe.querySelector('select.measure-select');
    const source = recipe.querySelector('li[data-method-tag-key]');
    const row = document.createElement('li');
    row.dataset.methodStep = '1';
    const amount = document.createElement('span');
    amount.className = 'amt';
    const link = document.createElement('a');
    link.className = 'ing-link';
    row.append(amount, ' ', link);
    source.after(row);
    function update(mode, unit, value) {
      Object.assign(amount.dataset, { baseUnit:unit, baseMin:String(value), baseMax:String(value) });
      measure.value = mode;
      measure.dispatchEvent(new Event('change', { bubbles:true }));
      return amount.textContent;
    }
    link.dataset.ingredient = 'ing-vitamin-e';
    link.textContent = 'Vitamin E';
    const amounts = ['standard', 'weight'].map(mode => [
      mode, update(mode, 'g', 0.5), update(mode, 'kg', 0.0005)
    ]);
    link.dataset.ingredient = 'ing-chicory-root-inulin';
    link.textContent = 'Chicory-Root Inulin';
    const state = () => ({
      connected:row.isConnected, hidden:row.hidden, aria:row.getAttribute('aria-hidden'),
      marked:row.getAttribute('data-recipe-zero-hidden'), tagged:row.hasAttribute('data-method-tag-key')
    });
    update('standard', 'g', 0);
    const zero = state();
    update('standard', 'g', 2);
    return { amounts, zero, restored:state() };
  });
  expect(result.amounts).toEqual([['standard','0.5 g','0.5 g'],['weight','0.5 g','0.5 g']]);
  expect(result.zero).toEqual({connected:true,hidden:true,aria:'true',marked:'1',tagged:false});
  expect(result.restored).toEqual({connected:true,hidden:false,aria:null,marked:null,tagged:true});
});

test('method tags preserve quantity context and pair alternatives in the rendered recipe', async ({ page }) => {
  const cases = [
    ['500 g Sweet Potato (peeled and diced, cooked weight)',['500 g'],'Peel and dice the sweet potato.',{text:'500 g Sweet Potato (cooked weight)',quantities:['500 g']}],
    ['8–10 Tomatoes (medium)',['8–10'],'Chop the tomatoes.',{text:'8–10 Tomatoes',quantities:['8–10']}],
    ['800 g Maris Piper Potato (sliced 2–3 mm thick)',['800 g'],'Wash the potatoes and slice evenly to 2–3 mm.',{text:'800 g Maris Piper Potato',quantities:['800 g']}],
    ['800 g Maris Piper Potato (sliced 2–3 mm thick)',['800 g'],'Slice evenly to 3–4 mm.',{text:'800 g Maris Piper Potato',quantities:['800 g']}],
    ['53 g Water (cold)',['53 g'],'Mix with cold water.',{text:'53 g Water',quantities:['53 g']}],
    ['½ tsp Cinnamon (ground, optional)',['½ tsp'],'Stir in cinnamon.',{text:'½ tsp Cinnamon (optional)',quantities:['½ tsp']}],
    ['300 g Mung Beans (weighed dry, rinsed)',['300 g'],'Weigh the mung beans dry, rinse them.',{text:'300 g Mung Beans',quantities:['300 g']}],
    ['8 tsp Lemon Juice (divide equally between portions at serving)',['8 tsp'],'Divide the measured lemon juice equally between the portions at serving.',{text:'8 tsp Lemon Juice',quantities:['8 tsp']}],
    ['200 g Peas (thawed)',['200 g'],'Cook the peas.',{text:'200 g Peas',quantities:['200 g']}],
    ['70 g Cashews (weighed before soaking) or 2½ tbsp Cashew Butter',['70 g','2½ tbsp'],'Weigh the cashews before soaking.',{text:'70 g Cashews or 2½ tbsp Cashew Butter',quantities:['70 g','2½ tbsp']}],
    ['0–15 g Water (as needed)',['0–15 g'],'Mix.',{text:'0–15 g Water (as needed)',quantities:['0–15 g']}],
    ['1.8 L Water',['1.8 L'],'Cook.',{text:'1.8 L Water',quantities:['1.8 L']}],
    ['3.6 litres Water',['3.6 litres'],'Cook.',{text:'3.6 litres Water',quantities:['3.6 litres']}],
    ['82.4 g Lemon Juice',['82.4 g'],'Serve.',{text:'82.4 g Lemon Juice',quantities:['82.4 g']}],
    ['1920–2400 g (16–20 × Tomatoes) Tomatoes (medium)',['1920–2400 g (16–20 × Tomatoes)'],'Cook.',{text:'1920–2400 g Tomatoes',quantities:['1920–2400 g']}],
    ['300 g (2 × Red pepper) Red Pepper',['300 g (2 × Red pepper)'],'Cook.',{text:'300 g Red Pepper',quantities:['300 g']}],
    ['90 ml (2 × Lemons) Lemon Juice',['90 ml (2 × Lemons)'],'Serve.',{text:'90 ml Lemon Juice',quantities:['90 ml']}],
    ['Sea Salt, to taste',[],'Season.',{text:'Sea Salt, to taste',quantities:[]}],
    ['2 tbsp Tahini (100%, roasted unhulled)',['2 tbsp'],'Stir in the roasted unhulled tahini.',{text:'2 tbsp Tahini',quantities:['2 tbsp']}],
    ['64.5 g Almonds (ground)',['64.5 g'],'Mix.',{text:'64.5 g Ground Almonds',quantities:['64.5 g']}],
    ['10 g Linseed (ground)',['10 g'],'Mix.',{text:'10 g Ground Linseed',quantities:['10 g']}],
    ['½ cup Polenta (cornmeal)',['½ cup'],'Prepare polenta.',{text:'½ cup Polenta',quantities:['½ cup']}],
    ['25.5 g Apricot Kernel Oil',['25.5 g'],'Incorporate oils.',[ {value:'25.5 g',name:'Apricot Kernel Oil'} ]],
    ['0.5 g Vitamin E (tocopherol)',['0.5 g'],'Incorporate vitamin E.',[ {value:'0.5 g',name:'Vitamin E'} ]],
    ['500 g Sweet Potato (cooked weight)',['500 g'],'Cook.',[ {value:'500 g',name:'Sweet Potato (cooked weight)'} ]],
    ['70 g Cashews or 2½ tbsp Cashew Butter',['70 g','2½ tbsp'],'Cook.',[ {value:'70 g',name:'Cashews'},{value:'or 2½ tbsp',name:'Cashew Butter'} ]],
    ['1920–2400 g (16–20 × Tomatoes) Tomatoes (medium)',['1920–2400 g (16–20 × Tomatoes)'],'Cook.',[ {value:'1920–2400 g',name:'Tomatoes'} ]],
    ['0.75 g (a pinch) Sea Salt',['0.75 g (a pinch)'],'Season.',[ {value:'0.75 g',name:'Sea Salt'} ]],
    ['15 g (1 tbsp) Tahini',['15 g (1 tbsp)'],'Stir.',[ {value:'15 g',name:'Tahini'} ]],
    ['2 g (¼ tsp) Sea Salt or 1 g (a pinch) Sea Salt',['2 g (¼ tsp)','1 g (a pinch)'],'Season.',[ {value:'2 g',name:'Sea Salt'},{value:'or 1 g',name:'Sea Salt'} ]],
    ['Sea Salt, to taste',[],'Season.',[ {value:'',name:'Sea Salt, to taste'} ]],
    ['4 tbsp Cornflour or Cassava Flour',['4 tbsp'],'Mix.',[ {value:'4 tbsp',name:'Cornflour or Cassava Flour'} ]],
  ];
  await page.goto('/baseline-food-approach/recipes/hearty-oat-porridge-with-apple-pear-and-vanilla');
  const card = page.locator('#r4');
  await expect(card.locator('.method-amt').first()).toBeVisible();
  // Vary one ingredient and its step in the browser only. The selected method's
  // full text affects which preparation notes are redundant, so isolate each case.
  const results = await card.evaluate((recipe, inputs) => {
    const ingredient = recipe.querySelector('li[data-method-tag-key]');
    const list = recipe.querySelector('.method-amt').closest('ol');
    const step = document.createElement('li');
    list.replaceChildren(step);
    const source = document.createElement('li');
    source.dataset.methodStep = '1';
    ingredient.after(source);
    const measure = recipe.querySelector('select.measure-select');
    return inputs.map(([display, amounts, method]) => {
      step.textContent = method;
      source.replaceChildren();
      let cursor = 0;
      for (const amount of amounts) {
        const start = display.indexOf(amount, cursor);
        if (start < 0) throw new Error('Missing amount in fixture: ' + display);
        const span = document.createElement('span');
        span.className = 'amt';
        span.textContent = amount;
        source.append(display.slice(cursor, start), span);
        cursor = start + amount.length;
      }
      source.append(display.slice(cursor));
      measure.dispatchEvent(new Event('change', { bubbles:true }));
      const tags = [...step.querySelectorAll('.method-amt')].filter(tag =>
        tag.dataset.methodIngredientKey === source.dataset.methodTagKey);
      if (tags.length !== 1) throw new Error('Expected one method tag for ' + display);
      const [tag] = tags;
      return {
        text:tag.textContent,
        quantities:[...tag.querySelectorAll('.method-amt-quantity')].map(node => node.textContent),
        rows:[...tag.querySelectorAll('.method-amt-line')].map(line => ({
          value:line.querySelector('.method-amt-value')?.textContent || '',
          name:line.querySelector('.method-amt-name')?.textContent || ''
        }))
      };
    });
  }, cases.map(row => row.slice(0, 3)));
  cases.forEach(([display, , method, expected], index) => {
    const { text, quantities, rows } = results[index];
    expect(Array.isArray(expected) ? rows : { text, quantities }, display + ' / ' + method).toEqual(expected);
  });
});

test('every visible Food and Skincare ingredient source receives exactly one first-use method tag', async ({ page }) => {
  for (const url of ['/baseline-natural-skincare/recipes', '/baseline-food-approach/recipes']) {
    await page.goto(url);
    const cards = page.locator('.recipe-page.recipe-universal-template');
    await expect.poll(async () => cards.count()).toBeGreaterThan(0);

    const audit = await cards.evaluateAll(items => items.map(card => {
      const scope = card.querySelector('.variant-panel:not([hidden])') || card;
      const headings = Array.from(scope.querySelectorAll('h2,h3,h4'));
      const ingredients = headings.find(h => /^ingredients\b/i.test((h.textContent || '').trim()));
      const method = headings.find(h => /^method\b/i.test((h.textContent || '').trim()));
      if (!ingredients || !method) {
        return { id:card.id, title:card.querySelector('h3')?.textContent?.trim() || '', error:'missing visible Ingredients/Method heading' };
      }

      const follows = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      const sectionFor = (li) => {
        let title = 'Ingredients';
        for (const heading of headings) {
          if (heading === ingredients || heading === method) continue;
          if (follows(ingredients, heading) && follows(heading, li)) title = (heading.textContent || '').trim();
        }
        return title;
      };
      const candidate = (li) => {
        if (li.classList.contains('ing-subhead')) return false;
        if (li.hidden || String(li.getAttribute('aria-hidden') || '').toLowerCase() === 'true') return false;
        const section = sectionFor(li);
        if (/^(ingredient roles?|roles?|nutrition|serving ideas?|body\s*&?\s*sensory notes?|storage|notes?|comedogenic considerations?)\b/i.test(section)) return false;
        if (li.dataset.methodStep) return true;
        if (li.querySelector('.amt,.thickness-swap,a.ing-link')) return true;
        const raw = (li.textContent || '').replace(/\s+/g,' ').trim();
        return /\d/.test(raw) && /(?:\b(?:g|kg|ml|l|tbsp|tsp|cups?|drops?|pinch(?:es)?|cloves?|grams?|millilit(?:er|re)s?)\b|%)/i.test(raw);
      };

      const sources = Array.from(scope.querySelectorAll('li')).filter(li =>
        follows(ingredients, li) &&
        follows(li, method) &&
        !li.closest('ol') &&
        candidate(li)
      );
      const pills = Array.from(scope.querySelectorAll('.method-amt[data-method-ingredient-key]'));
      const pillsByKey = new Map();
      pills.forEach(pill => {
        const key = pill.dataset.methodIngredientKey || '';
        if (!pillsByKey.has(key)) pillsByKey.set(key, []);
        pillsByKey.get(key).push(pill);
      });

      const misplaced = [];
      for (const source of sources) {
        const pill = pillsByKey.get(source.dataset.methodTagKey)?.[0];
        const step = pill?.closest('ol > li');
        if (!step || !pill.closest('[data-method-amounts="first-use"]')) {
          misplaced.push(source.dataset.methodTagKey);
          continue;
        }
        const list = step.parentElement;
        const methodId = list.dataset.recipeMethodPanel;
        const assigned = (methodId && source.getAttribute('data-method-step-' + methodId)) || source.dataset.methodStep;
        if (!assigned) continue;
        const actual = [...list.querySelectorAll(':scope > li')].indexOf(step) + 1;
        if (!assigned.split(',').map(Number).includes(actual)) {
          misplaced.push({ key: source.dataset.methodTagKey, assigned, actual });
        }
      }

      const inactiveTaggedSources = Array.from(card.querySelectorAll('.variant-panel[hidden] [data-method-tag-key]'))
        .map(li => (li.textContent || '').trim());

      return {
        id:card.id,
        title:card.querySelector('h3')?.textContent?.trim() || '',
        misplaced,
        sourceCount:sources.length,
        pillCount:pills.length,
        missingSourceKeys:sources.filter(li => !li.dataset.methodTagKey).map(li => (li.textContent || '').trim()),
        wrongPillCounts:sources
          .filter(li => li.dataset.methodTagKey && pillsByKey.get(li.dataset.methodTagKey)?.length !== 1)
          .map(li => ({ text:(li.textContent || '').trim(), count:pillsByKey.get(li.dataset.methodTagKey)?.length || 0 })),
        pillsOutsideMethod:pills
          .filter(pill => !pill.closest('ol'))
          .map(pill => (pill.textContent || '').trim()),
        inactiveTaggedSources
      };
    }));

    for (const result of audit) {
      expect(result.error, `${url} ${result.id} ${result.title}`).toBeUndefined();
      expect(result.sourceCount, `${url} ${result.id} should expose visible ingredient sources`).toBeGreaterThan(0);
      expect(result.missingSourceKeys, `${url} ${result.id} missing source tag keys`).toEqual([]);
      expect(result.misplaced, `${url} ${result.id} first-use placements`).toEqual([]);
      expect(result.wrongPillCounts, `${url} ${result.id} missing/duplicate method tags`).toEqual([]);
      expect(result.pillsOutsideMethod, `${url} ${result.id} method pills outside method list`).toEqual([]);
      expect(result.inactiveTaggedSources, `${url} ${result.id} hidden variants must not own active method tags`).toEqual([]);
      expect(result.pillCount, `${url} ${result.id} visible pill/source parity`).toBe(result.sourceCount);
    }
  }
});

test('Protective Touch Balm method ignores optional sliders and mirrors current visible ingredient amounts', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/protective-touch-balm');
  const card = page.locator('#r3');
  const steps = card.locator('h4').filter({ hasText:/^Method$/ }).locator('xpath=following-sibling::ol[1]').locator(':scope > li');

  await expect(steps).toHaveCount(7);
  await expect(steps.nth(0).locator('.method-amt')).toHaveCount(0);
  await expect(steps.nth(0)).not.toContainText(/slider/i);

  await expect(steps.nth(1)).toContainText('Jojoba Oil');
  await expect(steps.nth(1)).toContainText('Castor Oil');
  await expect(steps.nth(1)).toContainText('Carnauba Wax');
  await expect(steps.nth(1)).not.toContainText('Shea Butter');

  await expect(steps.nth(2)).toContainText('Shea Butter');
  await expect(steps.nth(3)).toContainText('Calendula Oil');
  await expect(steps.nth(4)).toContainText('Vitamin E');
  await expect(card.getByRole('heading', { name:/^Method$/ }).locator('xpath=following-sibling::ol[1]')).not.toContainText(/slider/i);

  const initialPills = await card.locator('.method-amt').allTextContents();
  for (const name of ['Jojoba Oil','Castor Oil','Carnauba Wax','Shea Butter','Calendula Oil','Vitamin E']) {
    expect(initialPills.filter(text => text.includes(name)), name).toHaveLength(1);
  }

  await card.locator('#r3BalanceCastor').evaluate((el) => {
    el.value = '12';
    el.dispatchEvent(new Event('input', { bubbles:true }));
  });
  await expect(card.locator('.r3-balance-castor-amt')).toContainText('12');

  await expect.poll(async () => {
    return card.evaluate(el => {
      const source = el.querySelector('a[data-ingredient="ing-castor"]')?.closest('li');
      const key = source?.dataset.methodTagKey || '';
      const pill = key ? el.querySelector('.method-amt[data-method-ingredient-key="' + CSS.escape(key) + '"]') : null;
      const norm = value => String(value || '').replace(/\s+/g,' ').replace(/\s*([–—-])\s*/g,' $1 ').trim();
      return { source:norm(source?.textContent), pill:norm(pill?.textContent) };
    });
  }).toEqual(expect.objectContaining({
    source: expect.stringContaining('12'),
    pill: expect.stringContaining('12')
  }));

  // Compact method tags intentionally omit non-quantity preparation notes.
  // Match the current amount and ingredient identity, not the full row prose.
  const liveMatch = await card.evaluate(el => {
    const rows = Array.from(el.querySelectorAll('[data-method-tag-key]'));
    const norm = value => String(value || '').replace(/\s+/g,' ').replace(/\s*([–—-])\s*/g,' $1 ').trim();
    return rows.map(row => {
      const key = row.dataset.methodTagKey || '';
      const pill = el.querySelector('.method-amt[data-method-ingredient-key="' + CSS.escape(key) + '"]');
      const name=norm(row.querySelector('a.ing-link')?.textContent).replace(/\s*\([^)]*\)/g,'');
      const amount=norm(row.querySelector('.amt')?.textContent || row.textContent.match(/^\s*[0-9.]+\s*g\b/)?.[0]);
      return {name,amount,matched:Boolean(pill && name && amount && norm(pill.textContent).includes(name) && norm(pill.textContent).includes(amount))};
    });
  });
  expect(liveMatch).toHaveLength(6);
  expect(liveMatch.filter(row=>!row.matched)).toEqual([]);
});

test('Oil Cleanser method tags follow the continuous recipe and never instruct slider changes', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/anhydrous-oil-cleanser');
  const card = page.locator('#r2');
  await expect(card).toBeVisible();
  await expect(card.locator('.variant-switcher, .variant-tab, .variant-panel')).toHaveCount(0);
  await expect(card.locator('#r2CleansingPull')).toBeVisible();
  await expect(card.locator('#r2BarrierRichness')).toBeVisible();
  await expect.poll(async () => card.locator('.method-amt').count()).toBeGreaterThan(0);
  const methodText = await card.locator('h4').filter({ hasText:/^Method$/i }).first().locator('xpath=following-sibling::ol[1]').textContent();
  expect(methodText || '').not.toMatch(/slider/i);
});

test('Food recipes keep repeated water quantities at their authored first-use stages', async ({ page }) => {
  await page.goto('/baseline-food-approach/recipes/hearty-oat-porridge-with-apple-pear-and-vanilla');
  const steps = page.locator('#r4 ol').first().locator(':scope > li');

  await expect(steps.nth(1).locator('.method-amt').filter({hasText:/Water/i})).toContainText('30 ml');
  await expect(steps.nth(3).locator('.method-amt').filter({hasText:/Water/i})).toContainText('600 ml');
  await expect(steps.nth(4)).toContainText('15–30 ml of hot water');
  await expect(steps.nth(4).locator('.method-amt')).toHaveCount(0);

});

test('Skincare massage recipe uses one compact explanatory slider in Recipe view', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/anhydrous-massage-oil-blend');
  const card = page.locator('#r6');
  await expect(card).toBeVisible();
  await expect(card).toHaveClass(/recipe-universal-template/);
  await expectUniversalTabs(card, 'Recipe');

  await expect(card.locator('.variant-switcher, .variant-tab')).toHaveCount(0);
  await expect(card.locator('.recipe-variant-field')).toHaveCount(0);
  await expect(card.locator('.glide-controller').first()).toBeVisible();
  await expect(card.locator('.recipe-slider-instruction')).toHaveCount(0);
  await expect(card.locator('.glide-variable-help')).toHaveCount(0);
  await expect(card.locator('.glide-explain-title').first()).toHaveText('Overall Feel');
  await expect(card.locator('.glide-breakdown:visible')).toHaveCount(0);
  await expect(card.locator('.glide-value-bubble')).toHaveCount(0);
  await expect(card.locator('.slider-save-btn').filter({ hasText:'Save as my setting' }).first()).toBeVisible();
  await expect(card.locator('.slider-default-btn').filter({ hasText:'Reset to recipe default' }).first()).toBeVisible();
  await expect(card.locator('.recipe-adjustments-panel')).toBeHidden();
  await expectAdjustmentsContract(card);

  await card.locator('[data-recipe-subtab="details"]').click();
  await expect(card.locator('h4').filter({ hasText: /^Ingredients$/ }).first()).toBeHidden();
  await expect(card.locator('.glide-controller').first()).toBeHidden();
  await expect(card.locator('.recipe-details-intro')).toBeVisible();
  await expect(card.locator('.recipe-details-intro h4').filter({ hasText:/^Purpose$/ })).toBeVisible();
  await expect(card.locator('.recipe-details-intro h4').filter({ hasText:/^Design Rationale$/ })).toBeVisible();
  await expect(card.locator('.recipe-details-intro h4').filter({ hasText:/^Variables & Fixed Elements$/ })).toBeVisible();
  await expect(card.locator('.recipe-details-intro h4').filter({ hasText:/^Limitations & Trade-offs$/ })).toBeVisible();
  await expect(card.locator('.recipe-comedogenic-rating')).toContainText(/^Comedogenic Rating — \d/);
  await expect(card.getByRole('heading', { name:/Comedogenic Considerations/i })).toHaveCount(0);

  await card.locator('[data-recipe-subtab="guidance"]').click();
  await expect(card.getByRole('heading', { name: /^Usage$/i }).first()).toBeVisible();
  await expect(card.getByRole('heading', { name: /^Storage$/i }).first()).toBeVisible();
  await expect(card.getByRole('heading', { name: /^Method$/i }).first()).toBeHidden();

  await card.locator('[data-recipe-subtab="show-all"]').click();
  await expect(card.getByRole('heading', { name: /^Method$/i }).first()).toBeVisible();
  await expect(card.getByRole('heading', { name: /^Usage$/i }).first()).toBeVisible();
  await expect(card.getByRole('heading', { name: /^Storage$/i }).first()).toBeVisible();
  await expect(card.locator('.recipe-details-intro')).toBeVisible();
});

test('Protective balm uses two true equal-width slider columns with one Overall Feel descriptor', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/protective-touch-balm');
  const card = page.locator('#r3');
  await expect(card).toBeVisible();
  await expect(card.locator('.recipe-slider-instruction')).toHaveCount(0);
  await expect(card.locator('.glide-variable-help')).toHaveCount(0);
  await expect(card.locator('.glide-value-bubble')).toHaveCount(0);
  await expect(card.locator('.glide-explain-title')).toHaveText('Overall Feel');
  await expect(card.locator('.glide-explain-title')).toHaveCount(1);
  await expect(card.locator('.glide-breakdown:visible')).toHaveCount(0);
  await expect(card.getByText(/One batch; the sliders change the overall feel/i)).toBeHidden();

  const geometry = await card.locator('.glide-controller').evaluate((controller) => {
    const mains = Array.from(controller.querySelectorAll(':scope > .glide-control-main')).map((el) => {
      const r = el.getBoundingClientRect();
      return { x:r.x, width:r.width, right:r.right };
    });
    const scales = Array.from(controller.querySelectorAll('.glide-scale span')).map((el) => {
      const cs = getComputedStyle(el);
      return { whiteSpace:cs.whiteSpace, height:el.getBoundingClientRect().height, lineHeight:parseFloat(cs.lineHeight) || 0 };
    });
    return { mains, stackCount:controller.querySelectorAll(':scope > .glide-control-stack').length, scales };
  });
  expect(geometry.stackCount).toBe(0);
  expect(geometry.mains).toHaveLength(2);
  expect(Math.abs(geometry.mains[0].width - geometry.mains[1].width)).toBeLessThan(3);
  expect(geometry.mains[1].x).toBeGreaterThanOrEqual(geometry.mains[0].right - 1);
  for (const scale of geometry.scales) {
    expect(scale.whiteSpace).toBe('nowrap');
    if (scale.lineHeight > 0) expect(scale.height).toBeLessThan(scale.lineHeight * 1.6);
  }
});

test('Food oat type is a Standard View recipe choice, not an Adjustment', async ({ page }) => {
  await page.goto('/baseline-food-approach/recipes/hearty-oat-porridge-with-apple-pear-and-vanilla');
  const card = page.locator('#r4');
  await expect(card).toBeVisible();
  await expect(card).toHaveClass(/recipe-universal-template/);
  await expectUniversalTabs(card, 'Recipe');
  const oatToggle = card.locator('.recipe-formula-controls .oat-toggle');
  await expect(oatToggle).toBeVisible();
  const oatButtons = oatToggle.locator('.oat-option');
  await expect(oatButtons).toHaveCount(2);
  await expect(oatButtons.filter({ hasText:'Jumbo Oats' })).toHaveAttribute('aria-pressed', /true|false/);
  await oatButtons.filter({ hasText:'Porridge Oats' }).click();
  await expect(oatButtons.filter({ hasText:'Porridge Oats' })).toHaveAttribute('aria-pressed','true');
  await expect(oatButtons.filter({ hasText:'Porridge Oats' })).toHaveClass(/is-active/);
  await expect(oatButtons.filter({ hasText:'Jumbo Oats' })).toHaveAttribute('aria-pressed','false');
  await expect(card.locator('.recipe-adjustments-panel')).toBeHidden();
  await expectAdjustmentsContract(card);

  await expect(page.locator('.phase4b-recipe-note')).toBeHidden();
  await expect(page.locator('.phase4b-recipe-top > h1')).toBeHidden();
});

test('Food thickness is a Standard View recipe choice while scaling remains under Adjustments', async ({ page }) => {
  await page.goto('/baseline-food-approach/recipes/creamy-mushroom-sauce');
  const card = page.locator('#r5');
  await expect(card).toBeVisible();
  await expect(card).toHaveClass(/recipe-universal-template/);
  const thicknessRow = card.locator('.recipe-formula-controls .recipe-control-row--thickness-slider');
  await expect(thicknessRow).toBeVisible();
  await expect(thicknessRow.locator('.glide-slider.thickness-slider')).toBeVisible();
  await expect(thicknessRow.locator('.glide-readout')).toContainText(/Thin|Moderate|Thick/);
  await expect(thicknessRow.locator('.glide-scale')).toContainText('Thin');
  await expect(thicknessRow.locator('.glide-scale')).toContainText('Thick');
  const sliderWidth = await thicknessRow.evaluate((el) => {
    const parent = el.parentElement.getBoundingClientRect();
    const row = el.getBoundingClientRect();
    return { parent: parent.width, row: row.width };
  });
  expect(sliderWidth.row).toBeGreaterThan(sliderWidth.parent * 0.42);
  expect(sliderWidth.row).toBeLessThan(sliderWidth.parent * 0.58);
  await expect(card.locator('.recipe-adjustments-panel')).toBeHidden();

  await card.locator('.recipe-adjustments-toggle').click();
  await expect(card.locator('.recipe-adjustments-panel')).toBeVisible();
  await expect(card.locator('.recipe-adjustments-panel .scale-toggle')).toBeVisible();
});

test('every Food and Skincare recipe uses one coherent Batch metadata item', async ({ page }) => {
  for (const url of ['/baseline-natural-skincare/recipes', '/baseline-food-approach/recipes']) {
    await page.goto(url);
    const cards = page.locator('.recipe-page.recipe-universal-template');
    await expect.poll(async () => cards.count()).toBeGreaterThan(0);
    const results = await cards.evaluateAll(items => items.map(card => {
      const meta = Array.from(card.querySelectorAll('.recipe-meta-item')).map(item => item.textContent.trim());
      return { id: card.id, meta };
    }));
    expect(results.length).toBeGreaterThan(0);
    for (const result of results) {
      expect(result.meta, `${url} ${result.id} metadata`).toEqual(['Batch: 1×']);
      expect(result.meta.join(' ')).not.toContain('&#x31;');
      expect(result.meta.join(' ')).not.toContain('Yield:');
    }
  }
});

test('Batch metadata updates coherently when the batch multiplier changes', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/protective-touch-balm');
  const card = page.locator('#r3');
  await expect(card.locator('.recipe-meta-item')).toHaveText('Batch: 1×');
  await card.locator('.recipe-adjustments-toggle').click();
  const batchInput = card.locator('input.multiplier-input');
  await batchInput.fill('2');
  await batchInput.dispatchEvent('input');
  await expect(card.locator('.recipe-meta-item')).toHaveText('Batch: 2×');
});

test('Skincare Details uses one full-width continuous column without card separation', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/protective-touch-balm');
  const card = page.locator('#r3');
  const details = card.locator('.recipe-details-intro');
  await card.locator('[data-recipe-subtab="details"]').click();
  await expect(card.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','true');
  await expect(details).toBeVisible();
  await expect(card.locator('[data-recipe-view-group="standard"]:visible')).toHaveCount(0);

  const layout = await details.evaluate(el => {
    const style = getComputedStyle(el);
    const first = el.querySelector('.recipe-detail-block');
    const firstStyle = getComputedStyle(first);
    const detailsRect = el.getBoundingClientRect();
    const firstRect = first.getBoundingClientRect();
    return {
      columns: style.gridTemplateColumns,
      detailsWidth: detailsRect.width,
      blockWidth: firstRect.width,
      borderStyle: firstStyle.borderStyle,
      backgroundImage: firstStyle.backgroundImage,
      backgroundColor: firstStyle.backgroundColor
    };
  });
  expect(layout.columns.trim().split(/\s+/)).toHaveLength(1);
  expect(layout.blockWidth).toBeGreaterThanOrEqual(layout.detailsWidth - 2);
  expect(layout.borderStyle).toBe('none');
  expect(layout.backgroundImage).toBe('none');
  expect(['rgba(0, 0, 0, 0)','transparent']).toContain(layout.backgroundColor);
});

test('Oil Cleanser exposes continuous reference points without duplicate variant controls', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/anhydrous-oil-cleanser');
  const card = page.locator('#r2');
  await expect(card).toBeVisible();
  await expect(card.locator('.variant-switcher, .variant-tab, .variant-panel, .recipe-details-variant-switcher')).toHaveCount(0);
  await expect(card.locator('#r2CleansingPull')).toBeVisible();
  await expect(card.locator('#r2BarrierRichness')).toBeVisible();
  await expect(card).toContainText(/Reactive is the 0% castor \/ 0% olive point/i);
  await expect(card).toContainText(/Balanced is the 10% castor \/ 0% olive reference point/i);
  await expect(card).toContainText(/Enhanced Barrier is the 10% castor \/ 18% olive reference point/i);
});
test('Skincare Details is useful while Food keeps its existing placeholder behaviour', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/microcurrent-glide-gel');
  const skin = page.locator('#r10');
  await expect(skin).toBeVisible();
  await skin.locator('[data-recipe-subtab="details"]').click();
  await expect(skin.locator('.recipe-details-intro')).toBeVisible();
  await expect(skin.locator('.recipe-detail-block')).toHaveCount(6);
  await skin.locator('[data-recipe-subtab="show-all"]').click();
  await expect(skin.locator('.recipe-details-intro')).toBeVisible();

  await page.goto('/baseline-food-approach/recipes/tomato-and-red-pepper-sauce');
  const food = page.locator('#r10');
  await expect(food).toBeVisible();
  await food.locator('[data-recipe-subtab="details"]').click();
  await expect(food.locator('.recipe-details-intro')).toBeVisible();
  await expect(food.locator('.recipe-detail-block')).toHaveCount(6);
  await expect(food.locator('.recipe-details-intro h4').filter({ hasText:/^Purpose$/ })).toBeVisible();
  await expect(food.locator('.recipe-details-intro h4').filter({ hasText:/^Limitations & Trade-offs$/ })).toBeVisible();
});

test('Skincare Adjustments starts collapsed at the right of Recipe and Show All subtabs', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/protective-touch-balm');
  const card = page.locator('#r3');
  const viewbar = card.locator('.recipe-viewbar');
  const row = card.locator('.recipe-adjustments-row');
  const toggle = viewbar.locator(':scope > .recipe-adjustments-toggle');
  const panel = card.locator('.recipe-adjustments-panel');

  await expect(viewbar).toBeVisible();
  await expect(row).toBeHidden();
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(panel).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await expect(panel).toBeVisible();

  await card.locator('[data-recipe-subtab="details"]').click();
  await expect(viewbar).toBeVisible();
  await expect(toggle).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(panel).toBeHidden();

  await card.locator('[data-recipe-subtab="show-all"]').click();
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(panel).toBeHidden();

  await toggle.click();
  await expect(panel).toBeVisible();
  await card.locator('[data-recipe-subtab="guidance"]').click();
  await expect(toggle).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(panel).toBeHidden();

  await card.locator('[data-recipe-subtab="standard"]').click();
  await expect(row).toBeHidden();
  await expect(toggle).toBeVisible();
  await expect(panel).toBeHidden();

  await toggle.click();
  await expect(panel).toBeVisible();
  await card.locator('.back-btn').click();
  await expect(page.locator('#recipes-landing')).toBeVisible();
  await page.locator('#recipes-landing a.recipe-open[data-recipe-id="r3"]').click();
  await expect(card).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(panel).toBeHidden();
});

test('Skincare Show All is visually ordered Recipe then Details then Guidance', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/anhydrous-oil-cleanser');
  const card = page.locator('#r2');
  await card.locator('[data-recipe-subtab="show-all"]').click();
  await expect(card).toHaveAttribute('data-recipe-view','show-all');

  const positions = await card.evaluate((el) => {
    const activeVariant = el.querySelector('.variant-panel:not([hidden])');
    const eligible = (node) => node.parentElement === el || node.parentElement === activeVariant;
    const visible = (node) => {
      const style = getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.height > 0;
    };
    const rects = (group) => Array.from(el.querySelectorAll('[data-recipe-view-group="' + group + '"]'))
      .filter(node => eligible(node) && visible(node))
      .map(node => node.getBoundingClientRect());

    const standard = rects('standard');
    const details = rects('details');
    const guidance = rects('guidance');
    return {
      standardBottom: Math.max(...standard.map(r => r.bottom)),
      detailsTop: Math.min(...details.map(r => r.top)),
      detailsBottom: Math.max(...details.map(r => r.bottom)),
      guidanceTop: Math.min(...guidance.map(r => r.top)),
      counts: { standard:standard.length, details:details.length, guidance:guidance.length }
    };
  });

  expect(positions.counts.standard).toBeGreaterThan(0);
  expect(positions.counts.details).toBeGreaterThan(0);
  expect(positions.counts.guidance).toBeGreaterThan(0);
  expect(positions.standardBottom).toBeLessThanOrEqual(positions.detailsTop + 1);
  expect(positions.detailsBottom).toBeLessThanOrEqual(positions.guidanceTop + 1);
});

test('system-specific recipe themes remain owned by the active system', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/microcurrent-glide-gel');
  const skinCard = page.locator('#r10');
  await expect(skinCard).toBeVisible();
  const skinApp = await page.locator('body').getAttribute('data-app');
  const skinAccent = await page.locator('body').evaluate(el => getComputedStyle(el).getPropertyValue('--accent').trim());
  const skinSurface = await skinCard.evaluate(el => getComputedStyle(el).backgroundColor);
  expect(skinApp).toBe('skin');
  expect(skinAccent).not.toBe('');

  await page.goto('/baseline-food-approach/recipes/tomato-and-red-pepper-sauce');
  const foodCard = page.locator('#r10');
  await expect(foodCard).toBeVisible();
  const foodApp = await page.locator('body').getAttribute('data-app');
  const foodAccent = await page.locator('body').evaluate(el => getComputedStyle(el).getPropertyValue('--accent').trim());
  const foodSurface = await foodCard.evaluate(el => getComputedStyle(el).backgroundColor);
  expect(foodApp).toBe('food');
  expect(foodAccent).not.toBe('');

  expect(`${skinAccent}|${skinSurface}`).not.toBe(`${foodAccent}|${foodSurface}`);
});


test('Sweet potato sauce defaults to Hob and switches methods without changing batch or duplicating ingredient tags', async ({ page }) => {
  await page.goto('/baseline-food-approach/recipes/sweet-potato-and-bell-pepper-sauce');
  const card = page.locator('#r8');
  const soup = card.getByRole('button', { name:'Soup Maker', exact:true });
  const hob = card.getByRole('button', { name:'Hob', exact:true });
  const soupSteps = card.locator('#r8-method-soup-maker');
  const hobSteps = card.locator('#r8-method-hob');
  const ingredientList = card.locator('ul[data-recipe-view-group="standard"]').first();
  await expect(card.locator('.recipe-method-choice')).toHaveText(['Hob','Soup Maker']);
  await expect(hob).toHaveAttribute('aria-pressed','true');
  await expect(soup).toHaveAttribute('aria-pressed','false');
  await expect(hobSteps).toBeVisible();
  await expect(soupSteps).toBeHidden();
  await expect(hobSteps.locator('.method-amt')).toHaveCount(7);
  await expect(hobSteps.locator('li')).toHaveCount(4);
  await expect(hobSteps.locator('li').nth(0).locator('.method-amt')).toHaveCount(3);
  await expect(hobSteps.locator('li').nth(1).locator('.method-amt')).toHaveCount(2);
  await expect(hobSteps.locator('li').nth(2).locator('.method-amt')).toHaveCount(0);
  await expect(hobSteps.locator('li').nth(3).locator('.method-amt')).toHaveCount(2);
  await expect(hobSteps.locator('li').nth(3).locator('.method-amt').filter({ hasText:/Lemon\s+juice/i })).toContainText('2 tbsp');
  await expect(ingredientList.locator('li').filter({ hasText:/cooked weight/ })).toHaveCount(0);
  await expect(hobSteps.locator('[data-method-grams-min]')).toHaveText('15–30 ml');
  await expect(card.locator('.print-summary')).toContainText('Method: Hob');

  await card.locator('.recipe-adjustments-toggle').click();
  const batch = card.locator('input.multiplier-input');
  await batch.fill('2');
  await batch.dispatchEvent('input');
  await expect(card.locator('.recipe-meta-item')).toHaveText('Batch: 2×');
  await expect(ingredientList.locator('li').filter({ hasText:/Water/ })).toContainText('600 ml');
  await expect(hobSteps.locator('.method-amt').filter({ hasText:/Water/ })).toContainText('600 ml');
  await expect(hobSteps.locator('[data-method-grams-min]')).toHaveText('30–60 ml');
  const before = await ingredientList.innerText();

  await soup.click();
  await expect(soup).toHaveAttribute('aria-pressed','true');
  await expect(hob).toHaveAttribute('aria-pressed','false');
  await expect(soupSteps).toBeVisible();
  await expect(hobSteps).toBeHidden();
  await expect(hobSteps.locator('.method-amt')).toHaveCount(0);
  await expect(soupSteps.locator('.method-amt')).toHaveCount(7);
  await expect(soupSteps.locator('li')).toHaveCount(3);
  await expect(soupSteps.locator('li').nth(0).locator('.method-amt')).toHaveCount(3);
  await expect(soupSteps.locator('li').nth(1).locator('.method-amt')).toHaveCount(2);
  await expect(soupSteps.locator('li').nth(2).locator('.method-amt')).toHaveCount(2);
  await expect(soupSteps.locator('.method-amt').filter({ hasText:/Water/ })).toContainText('600 ml');
  await expect(soupSteps.locator('li').nth(2).locator('.method-amt').filter({ hasText:/Lemon\s+juice/i })).toContainText('4 tbsp');
  expect(await ingredientList.innerText()).toBe(before);
  await expect(card.locator('.recipe-meta-item')).toHaveText('Batch: 2×');
  await expect(card.locator('.print-summary')).toContainText('Method: Soup Maker');

  await card.locator('[data-recipe-subtab="show-all"]').click();
  await expect(soupSteps).toBeVisible();
  await expect(hobSteps).toBeHidden();
  await page.emulateMedia({ media:'print' });
  await expect(hobSteps).toBeHidden();
  await expect(card.locator('.recipe-method-switcher')).toBeHidden();
  await page.emulateMedia({ media:'screen' });

  await hob.click();
  await expect(soupSteps).toBeHidden();
  await expect(hobSteps).toBeVisible();
  await expect(hobSteps.locator('.method-amt')).toHaveCount(7);
  await expect(soupSteps.locator('.method-amt')).toHaveCount(0);
  await expect(card.locator('.recipe-meta-item')).toHaveText('Batch: 2×');

  await card.locator('.reset').click();
  await expect(card.locator('.recipe-meta-item')).toHaveText('Batch: 1×');
  await expect(ingredientList.locator('li').filter({ hasText:/Cashews/ })).toContainText('70 g');
  await expect(ingredientList.locator('li').filter({ hasText:/Cashew Butter/ })).toHaveCount(0);
  await expect(hobSteps.locator('[data-method-grams-min]')).toHaveText('15–30 ml');
  await expect(hobSteps.locator('.method-amt').filter({ hasText:/Water/ })).toContainText('300 ml');
  await page.reload();
  await expect(hob).toHaveAttribute('aria-pressed','true');
  await expect(hobSteps.locator('.method-amt')).toHaveCount(7);
  await expect(soupSteps).toBeHidden();
});


test('Open recipe ingredient tooltips render above subsequent cooking method controls', async ({ page }) => {
  await page.goto('/baseline-food-approach/recipes/sweet-potato-and-bell-pepper-sauce');
  const card = page.locator('#r8');
  const salt = card.locator('ul[data-recipe-view-group="standard"] > li[data-tip]').filter({ hasText:/Sea Salt/ });
  const method = card.locator('.recipe-method-heading-row');
  await expect(salt).toBeVisible();
  await salt.hover();
  await expect.poll(() => salt.evaluate(row => Number(getComputedStyle(row,'::after').opacity))).toBe(1);
  const levels = await salt.evaluate(row => ({
    ingredient: Number(getComputedStyle(row.parentElement).zIndex),
    method: Number(getComputedStyle(row.closest('.recipe-page').querySelector('.recipe-method-heading-row')).zIndex)
  }));
  expect(levels.ingredient).toBeGreaterThan(levels.method);
  await card.locator('.recipe-title-row h3').hover();
  await expect.poll(() => salt.evaluate(row => Number(getComputedStyle(row,'::after').opacity))).toBe(0);
  await expect(method.getByRole('button',{name:'Soup Maker',exact:true})).toBeVisible();
  await method.getByRole('button',{name:'Soup Maker',exact:true}).click();
  await expect(card.locator('#r8-method-soup-maker')).toBeVisible();
});


test('Recipe method stays selected on refresh and history navigation', async ({ page }) => {
  const route = '/baseline-food-approach/recipes/sweet-potato-and-bell-pepper-sauce';
  await page.goto(route);
  const card = page.locator('#r8');
  const soup = card.getByRole('button', {name:'Soup Maker', exact:true});
  const hob = card.getByRole('button', {name:'Hob', exact:true});
  const soupSteps = card.locator('#r8-method-soup-maker');
  const hobSteps = card.locator('#r8-method-hob');
  await expect(hob).toHaveAttribute('aria-pressed','true');

  await soup.click();
  await expect(page).toHaveURL(/\?method=soup-maker$/);
  await page.reload();
  await expect(soup).toHaveAttribute('aria-pressed','true');
  await expect(soupSteps).toBeVisible();
  await expect(hobSteps).toBeHidden();
  await expect(card.locator('.print-summary')).toContainText('Method: Soup Maker');

  await card.locator('[data-recipe-subtab="show-all"]').click();
  await expect(page).toHaveURL(/\?view=show-all&method=soup-maker$/);
  await page.reload();
  await expect(soupSteps).toBeVisible();
  await expect(hobSteps).toBeHidden();

  await hob.click();
  await expect(page).toHaveURL(/\?view=show-all&method=hob$/);
  await page.reload();
  await expect(hob).toHaveAttribute('aria-pressed','true');
  await expect(hobSteps).toBeVisible();
  await expect(soupSteps).toBeHidden();

  await page.goBack();
  await expect(soup).toHaveAttribute('aria-pressed','true');
  await expect(soupSteps).toBeVisible();
  await page.goForward();
  await expect(hob).toHaveAttribute('aria-pressed','true');
  await expect(hobSteps).toBeVisible();

  await page.goto(route);
  await expect(hob).toHaveAttribute('aria-pressed','true');
  await expect(soupSteps).toBeHidden();
  expect(new URL(page.url()).searchParams.has('method')).toBe(false);
});

for (const [system, section, slug, name] of [
  ['baseline-food-approach','Baseline Food Approach','aubergine-and-carrot-sauce','Aubergine & Carrot Sauce'],
  ['baseline-natural-skincare','Baseline Personal Care','comfort-barrier-balm','Comfort Barrier Balm']
]) {
  test(section + ' keeps tab and canonical metadata aligned on recipe history changes', async ({page}) => {
    const path = '/' + system + '/recipes/' + slug;
    const base = 'https://baselinelifestyle.org';
    async function check(open) {
      const url = base + (open ? path : '/' + system + '/system');
      await expect(page).toHaveTitle(open ? name + ' | ' + section : section);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', url);
      const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      expect((graph['@graph']?.[0] || graph).url).toBe(url);
    }
    await page.goto('/' + system + '/recipes');
    await page.locator('a.recipe-open[href="' + path + '"]:visible').first().click();
    await check(true);
    await page.goBack();
    await check(false);
    await page.goForward();
    await check(true);
    await page.reload();
    await check(true);
  });
}

for (const width of [390, 768, 1280]) {
  test(`manual batch changes and reset clear ingredient scaling feedback at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 850});
    await page.goto('/baseline-food-approach/recipes/banana-buckwheat-and-peanut-butter-biscuits');
    const card = page.locator('#r15');
    await expectAdjustmentKeys(card);
    await card.locator('.recipe-adjustments-toggle').click();
    await card.locator('.scale-toggle').click();
    const ingredients = card.locator('select.scale-ingredient-select');
    const gum = await ingredients.locator('option').filter({hasText:/Guar Gum/i}).getAttribute('value');
    await ingredients.selectOption(gum, {force:true});
    await card.locator('input.scale-amount-input').fill('1');
    const message = card.locator('.scale-msg');
    const summary = card.locator('.print-summary');
    for (const action of ['apply', 'reset']) {
      await card.locator('.scale-apply').click();
      await expect(message).toContainText('Scaled to batch 1.666');
      await expect(summary).toContainText('Guar Gum');
      if (action === 'apply') {
        await card.locator('input.batch-input').fill('1');
        if (width <= 900) await card.locator('.batch-apply').click();
      } else {
        await card.locator('.reset').click();
      }
      await expect(card.locator('.recipe-batch-meta-value')).toHaveText('1×');
      await expect(message).toBeEmpty();
      await expect(summary).not.toContainText('Scaled to batch');
      await expect(summary).toContainText('Batch quantity: 1 •');
    }
  });
}

test('Calming Shave Gel scales the dry blend independently of the single-shave dose', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/calming-shave-gel');
  const card = page.locator('#r8');
  const slider = card.getByRole('slider', { name: /Thickness/ });
  const guar = card.locator('li:has([data-ingredient="ing-guar-gum"]) .amt');
  await expect(guar).toHaveText('4.5 g');
  async function checkTagAlignment() {
    const lines = card.locator('.recipe-method-steps .method-amt-line:visible');
    await expect(lines).toHaveCount(6);
    const rows = await lines.evaluateAll(nodes => nodes.map(line => {
      const bounds = line.getBoundingClientRect();
      const value = line.querySelector('.method-amt-value');
      const name = line.querySelector('.method-amt-name');
      if (!value || !name) return { broken:line.innerText };
      const text = document.createRange();
      text.selectNodeContents(value);
      const weight = text.getBoundingClientRect();
      text.selectNodeContents(name);
      const label = text.getBoundingClientRect();
      return {
        weight:value.innerText, name:name.innerText,
        left:weight.left - bounds.left, right:bounds.right - label.right,
        gap:label.left - weight.right
      };
    }));
    for (const row of rows) {
      expect(row, JSON.stringify(row)).not.toHaveProperty('broken');
      expect(Math.abs(row.left), row.name).toBeLessThan(1);
      expect(Math.abs(row.right), row.name).toBeLessThan(1);
      expect(row.gap, row.name).toBeGreaterThan(0);
    }
  }
  for (const width of [355, 375, 768, 1280]) {
    await page.setViewportSize({ width, height:850 });
    await checkMethodAmount(guar, '4.5 g');
    await checkMethodAmount(card.locator('#r8Portion'), '1.15 g');
    await checkTagAlignment();
  }
  await slider.press('End');
  await expect(guar).toHaveText('7.5 g');
  const portion = card.locator('#r8Portion');
  await expect(card.locator('.recipe-method-steps')).toContainText('40°C');
  async function checkMethodAmount(source, expected) {
    const key = await source.locator('xpath=ancestor::li[1]').getAttribute('data-method-tag-key');
    const line = card.locator(`.method-amt[data-method-ingredient-key="${key}"] .method-amt-line`);
    await expect(line.locator('.method-amt-value')).toHaveText(expected);
    const name = line.locator('.method-amt-name');
    await expect(name).toHaveText(/^[A-Za-z]/);
    const left = await line.locator('.method-amt-value').boundingBox();
    const right = await name.boundingBox();
    expect(right.x).toBeGreaterThan(left.x + left.width);
  }
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height:850 });
    await expect(portion).toHaveText('1.25 g');
    await checkMethodAmount(guar, '7.5 g');
    await checkMethodAmount(portion, '1.25 g');
    await checkTagAlignment();
  }
  await card.locator('.recipe-adjustments-toggle').click();
  const batch = card.locator('input.batch-input');
  await batch.fill('2');
  await batch.blur();
  if (await card.locator('.batch-apply').isVisible()) await card.locator('.batch-apply').click();
  await expect(guar).toHaveText('15 g');
  await checkMethodAmount(guar, '15 g');
  await expect(card.locator("li[data-fixed-serving] .amt")).toHaveText(["1.25 g", "24 g", "0.8 g", "0.2 g"]);
  await expect(card.locator('#r8Portion')).toHaveText('1.25 g');
  await slider.press('Home');
  await expect(guar).toHaveText('3 g');
  await expect(card.locator('#r8Portion')).toHaveText('1.05 g');
  await checkMethodAmount(portion, '1.05 g');
});
