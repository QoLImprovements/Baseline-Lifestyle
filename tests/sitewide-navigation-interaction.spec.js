const { test, expect } = require('@playwright/test');

const systems = [
  {name:'Fitness', url:'/baseline-fitness/my-routine', sub:'[data-fitness-routine-view]', selected:'[data-fitness-routine-view="log"]', other:'[data-fitness-routine-view="summary"]', highlight:'rgb(240, 161, 172)'},
  {name:'Personal Care', url:'/systems/baseline-natural-skincare/baseline-natural-skincare.html#tab=routine', sub:'[data-routine-view]', selected:'[data-routine-view="log"]', other:'[data-routine-view="summary"]', highlight:'rgb(112, 60, 48)'}
];

for (const viewport of [{name:'desktop',width:1440,height:900,heightPx:38,fontPx:16},{name:'mobile',width:390,height:844,heightPx:44,fontPx:15}]) {
  for (const system of systems) {
    test(system.name+' primary and nested navigation match on '+viewport.name, async ({page})=>{
      await page.setViewportSize({width:viewport.width,height:viewport.height});
      await page.goto(system.url,{waitUntil:'domcontentloaded'});
      const main=page.locator('.hero .tabs .tab[aria-selected="true"]').first();
      const selected=page.locator(system.selected);
      const other=page.locator(system.other);
      await expect(main).toBeVisible();
      await expect(selected).toBeVisible();
      await expect(other).toBeVisible();
      await expect(selected).toHaveAttribute('aria-selected','true');
      for (const tab of [main,selected,other]) {
        await expect(tab).toHaveCSS('font-size',viewport.fontPx+'px');
        await expect(tab).toHaveCSS('font-family','Arial, sans-serif');
        await expect(tab).toHaveCSS('font-weight','500');
        await expect(tab).toHaveCSS('min-height',viewport.heightPx+'px');
        await expect(tab).toHaveCSS('transform','none');
        const height=await tab.evaluate(el=>el.getBoundingClientRect().height);
        expect(height).toBeCloseTo(viewport.heightPx,0);
      }
      await expect(main).toHaveCSS('border-top-color',system.highlight);
      await expect(selected).toHaveCSS('border-top-color',system.highlight);
      if(viewport.name==='desktop'){
        await other.hover();
        await expect(other).toHaveCSS('border-top-color',system.highlight);
        await expect(other).toHaveCSS('transform','none');
        await expect(selected).toHaveCSS('border-top-color',system.highlight);
      }
      await other.click();
      await expect(other).toHaveAttribute('aria-selected','true');
      await expect(other).toHaveCSS('border-top-color',system.highlight);
      await expect(selected).toHaveAttribute('aria-selected','false');
      await expect(main).toHaveCSS('border-top-color',system.highlight);
    });
  }
}

test('Recreation keeps its original copper feedback on hover and selection',async ({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/baseline-recreation/system',{waitUntil:'domcontentloaded'});
  const current=page.locator('.hero .tabs .tab[aria-selected="true"]').first();
  const other=page.getByRole('button',{name:'Games',exact:true});
  await expect(current).toHaveCSS('border-top-color','rgb(184, 106, 80)');
  await other.hover();
  await expect(other).toHaveCSS('border-top-color','rgb(184, 106, 80)');
  await expect(other).toHaveCSS('transform','none');
  await expect(current).toHaveCSS('border-top-color','rgb(184, 106, 80)');
});

for (const viewport of [{name:'desktop',width:1440,height:900,heightPx:38,fontPx:16},{name:'mobile',width:390,height:844,heightPx:44,fontPx:15}]) {
  test('Food primary, recipe view, method and action buttons share metrics on '+viewport.name,async ({page})=>{
    await page.setViewportSize({width:viewport.width,height:viewport.height});
    await page.goto('/baseline-food-approach/recipes/potato-and-carrot-vegan-cheese',{waitUntil:'domcontentloaded'});
    const main=page.locator('.hero .tabs .tab[aria-selected="true"]').first();
    const recipe=page.locator('#r11');
    const selected=recipe.locator('[data-recipe-method-choice="hob"]');
    const alternate=recipe.locator('[data-recipe-method-choice="soup-maker"]');
    const view=recipe.locator('[data-recipe-subtab="standard"]');
    const actions=[recipe.locator('.recipe-actions .back-btn'),recipe.locator('.recipe-actions .print-btn')];
    if(viewport.name==='desktop') actions.push(page.locator('#bl-pages-toggle'),page.locator('#bl-auth-toggle'));
    for(const tab of [main,view,selected,alternate,...actions]){
      await expect(tab).toBeVisible();
      await expect(tab).toHaveCSS('font-family','Arial, sans-serif');
      await expect(tab).toHaveCSS('font-weight','500');
      await expect(tab).toHaveCSS('font-size',viewport.fontPx+'px');
      await expect(tab).toHaveCSS('min-height',viewport.heightPx+'px');
      await expect(tab).toHaveCSS('transform','none');
      expect(await tab.evaluate(el=>el.getBoundingClientRect().height)).toBeCloseTo(viewport.heightPx,0);
    }
    await expect(selected).toHaveAttribute('aria-pressed','true');
    await expect(selected).toHaveCSS('border-top-color','rgb(101, 20, 36)');
    if(viewport.name==='desktop'){
      await alternate.hover();
      await expect(alternate).toHaveCSS('border-top-color','rgb(101, 20, 36)');
      await expect(selected).toHaveCSS('border-top-color','rgb(101, 20, 36)');
      await expect(alternate).toHaveCSS('transform','none');
    }
    await alternate.click();
    await expect(alternate).toHaveAttribute('aria-pressed','true');
    await expect(alternate).toHaveCSS('font-weight','500');
    await expect(alternate).toHaveCSS('border-top-color','rgb(101, 20, 36)');
    await expect(selected).toHaveCSS('font-weight','500');
  });
}


test('Food Ingredient Library and Diet Log use the shared gold, red and field colours',async ({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/baseline-food-approach/ingredient-library',{waitUntil:'domcontentloaded'});
  const clear=page.locator('#clearIngredientFilter');
  const filter=page.locator('#ingredients .filter-bar .bl-select-btn').first();
  await expect(clear).toBeVisible();
  await expect(filter).toBeVisible();
  await expect(clear).toHaveCSS('background-color','rgb(255, 176, 0)');
  await expect(filter).toHaveCSS('background-color','rgb(255, 210, 106)');
  await expect(filter).toHaveCSS('font-weight','500');
  await filter.click();
  const option=page.locator('.bl-select-menu:not([hidden]) [role="option"]').first();
  await expect(option).toBeVisible();
  await expect(option).toHaveCSS('font-weight','500');
  await filter.press('Escape');
  await page.goto('/baseline-food-approach/diet-log',{waitUntil:'domcontentloaded'});
  const active=page.locator('#dietViewBtnFood');
  const inactive=page.locator('#dietViewBtnRecipes');
  const search=page.locator('#dietLogSearch');
  await expect(active).toBeVisible();
  await expect(active).toHaveAttribute('aria-pressed','true');
  await expect(active).toHaveCSS('background-color','rgb(177, 18, 38)');
  await expect(inactive).toHaveCSS('background-color','rgb(255, 176, 0)');
  await expect(search).toHaveCSS('background-color','rgb(255, 210, 106)');
  for(const el of [active,inactive,search]){
    await expect(el).toHaveCSS('font-weight','500');
    await expect(el).toHaveCSS('min-height','38px');
  }
  await expect(page.locator('#dietLogApp')).not.toHaveAttribute('inert','');
  await inactive.click();
  await expect(inactive).toHaveCSS('background-color','rgb(177, 18, 38)');
  await expect(active).toHaveCSS('background-color','rgb(255, 176, 0)');
});

test('shared dropdown skips unavailable choices and restores keyboard focus', async ({page}) => {
  await page.goto('/baseline-food-approach/system');
  await page.waitForFunction(() => typeof window.BASELINE_enhanceAllSelects === 'function');
  await page.evaluate(() => {
    const host = document.createElement('div');
    host.id = 'select-test';
    host.style.cssText = 'position:fixed;top:180px;left:120px;z-index:10000';
    host.innerHTML = '<label>Test choices<select><option selected disabled>Unavailable</option>' +
      '<optgroup disabled label="Unavailable group"><option>Blocked</option></optgroup>' +
      '<option>First</option><option>Last</option></select></label>';
    document.body.prepend(host);
    window.BASELINE_enhanceAllSelects(host);
  });
  const host = page.locator('#select-test');
  const button = host.getByRole('button', {name:'Test choices', exact:true});
  await button.press('ArrowDown');
  const menu = page.getByRole('listbox', {name:'Test choices'});
  await expect(menu).toBeVisible();
  await expect(button).toHaveAttribute('aria-controls', await menu.getAttribute('id'));
  await expect(menu.getByRole('option', {name:'Blocked'})).toBeDisabled();
  await expect(menu.getByRole('option', {name:'First'})).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('option', {name:'Last'})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(host.locator('select')).toHaveValue('Unavailable');
  await button.press('Enter');
  await page.keyboard.press('Enter');
  await expect(host.locator('select')).toHaveValue('First');
  await expect(button).toBeFocused();
  await expect(menu).toBeHidden();
  await button.click();
  await menu.getByRole('option', {name:'Last'}).click();
  await expect(host.locator('select')).toHaveValue('Last');
  await expect(menu).toBeHidden();
});

test('Home Communal links match the system Pages menu on hover', async ({page})=>{
  await page.setViewportSize({width:1440,height:900});
  async function menuStyle(route, button, item){
    await page.goto(route);
    await page.locator(button).click();
    const link = page.locator(item).first();
    await expect(link).toHaveCSS('text-decoration-line','none');
    await link.hover();
    await expect(link).toHaveCSS('text-decoration-line','none');
    return link.evaluate(el=>{
      const s = getComputedStyle(el);
      return [s.padding, s.borderRadius, s.fontWeight, s.letterSpacing];
    });
  }
  const pages = await menuStyle('/baseline-fitness/my-routine','#bl-pages-toggle','.bl-pages-menu .bl-pages-link');
  const communal = await menuStyle('/','#bl-communal-toggle','#bl-communal-menu .communal-link');
  expect(communal).toEqual(pages);
});


test('Routine comboboxes are usable keyboard and pointer controls with opaque themed menus', async ({page})=>{
  await page.setViewportSize({width:1280,height:900});
  async function verifyMenu(menu,option){
    await expect(menu).toBeVisible();
    await expect(menu).toHaveCSS('opacity','1');
    await expect(menu).toHaveCSS('pointer-events','auto');
    await expect(menu).toHaveCSS('backdrop-filter','none');
    const surface=await menu.evaluate(el=>{
      const style=getComputedStyle(el);
      const alpha=style.backgroundColor.match(/^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)$/);
      return {opaque:style.backgroundColor!=='transparent'&&(!alpha||Number(alpha[1])===1),background:style.backgroundColor,color:style.color};
    });
    expect(surface.opaque).toBe(true);
    expect(surface.color).not.toBe(surface.background);
    await option.click({trial:true});
  }

  await page.goto('/baseline-natural-skincare/my-routine/plan',{waitUntil:'domcontentloaded'});
  const skinSearch=page.locator('#routineActionSearch');
  const skinMenu=page.locator('#routineActionMenu');
  const skinOptions=skinMenu.getByRole('option');
  await expect(skinSearch).toBeVisible();
  await skinSearch.fill('');
  await skinSearch.press('ArrowDown');
  await expect(skinOptions.first()).toBeFocused();
  await verifyMenu(skinMenu,skinOptions.first());
  expect(await skinOptions.count()).toBeGreaterThan(1);
  await page.keyboard.press('ArrowDown');
  await expect(skinOptions.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(skinOptions.first()).toBeFocused();
  await page.keyboard.press('End');
  await expect(skinOptions.last()).toBeFocused();
  await page.keyboard.press('Home');
  await expect(skinOptions.first()).toBeFocused();
  const skinId=await skinOptions.first().getAttribute('data-routine-action-option');
  await page.keyboard.press('Enter');
  await expect(page.locator('#routineActionSelect')).toHaveValue(skinId);
  await expect(skinMenu).toBeHidden();
  await skinSearch.press('ArrowUp');
  await expect(skinMenu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(skinMenu).toBeHidden();
  await expect(skinSearch).toBeFocused();

  await page.goto('/baseline-fitness/my-routine/plan',{waitUntil:'domcontentloaded'});
  const cardio=page.locator('details[data-fitness-plan-card="cardio"]');
  await expect(cardio).toBeVisible();
  if(!(await cardio.evaluate(el=>el.open))) await cardio.locator(':scope>summary').click();
  const fitnessSearch=cardio.locator('[data-activity-search="cardio"]');
  const fitnessMenu=cardio.locator('[data-activity-menu="cardio"]');
  const fitnessOptions=fitnessMenu.getByRole('option');
  await expect(fitnessSearch).toBeVisible();
  await fitnessSearch.fill('');
  await fitnessSearch.press('ArrowDown');
  await expect(fitnessOptions.first()).toHaveAttribute('aria-selected','true');
  await verifyMenu(fitnessMenu,fitnessOptions.first());
  expect(await fitnessOptions.count()).toBeGreaterThan(1);
  await fitnessSearch.press('ArrowDown');
  await expect(fitnessOptions.nth(1)).toHaveAttribute('aria-selected','true');
  await fitnessSearch.press('ArrowUp');
  await expect(fitnessOptions.first()).toHaveAttribute('aria-selected','true');
  await fitnessSearch.press('End');
  await expect(fitnessOptions.last()).toHaveAttribute('aria-selected','true');
  await fitnessSearch.press('Home');
  await expect(fitnessOptions.first()).toHaveAttribute('aria-selected','true');
  const activityId=await fitnessOptions.first().getAttribute('data-activity-option');
  await fitnessSearch.press('Enter');
  await expect(fitnessSearch).toHaveAttribute('data-selected-activity',activityId);
  await expect(fitnessMenu).toBeHidden();
  await fitnessSearch.press('ArrowDown');
  await expect(fitnessMenu).toBeVisible();
  await fitnessSearch.press('Escape');
  await expect(fitnessMenu).toBeHidden();
});
