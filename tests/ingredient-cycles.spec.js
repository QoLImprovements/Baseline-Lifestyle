const {test,expect} = require('@playwright/test');

test.use({viewport:{width:360,height:760}});
const food = '/baseline-food-approach/recipes/';
test('Food cycles approved butters from each original and keeps ingredient identities and allergens aligned',async({page})=>{
  await page.goto(food+'sattu-balanced-nut-butter-spread-base');
  const recipes = await page.locator('[data-butter-options]').evaluateAll(cards=>cards.map(card=>[card.id,card.dataset.recipeSlug,card.dataset.butterOptions.split(' ')]));
  expect(recipes).toHaveLength(8);
  for (const [id,slug,choices] of recipes) {
    await page.goto(food+slug);
    const card=page.locator('#'+id);
    const button=card.locator('.recipe-ingredient-name:has(a[data-ingredient$="-butter"]) .ingredient-cycle');
    const row=card.locator('li:has(a[data-ingredient$="-butter"])');
    await expect(button).toBeVisible();
    const amount=await row.locator('.amt').innerText();
    for(const key of [...choices,choices[0]]){
      await expect(row.locator('a')).toHaveAttribute('data-ingredient','ing-'+key+'-butter');
      await expect(row.locator('a')).toHaveAttribute('href','/baseline-food-approach/ingredient-library/'+key+'-butter');
      await expect(row.locator('.amt')).toHaveText(amount);
      await expect(card.locator('[data-butter-allergen]')).toContainText(key==='peanut'?'Peanuts':'Tree nuts');
      await button.click();
    }
  }
  await page.goto(food+'banana-buckwheat-and-peanut-butter-biscuits');
  await expect(page.locator('#r15 .ingredient-cycle')).toHaveCount(0);
});

test('Switching butter updates method, batch amounts and the canonical ingredient record',async({page})=>{
  await page.goto(food+'sattu-balanced-nut-butter-spread-base');
  const card=page.locator('#r7');
  await card.locator('.ingredient-cycle').click();
  await expect(card.locator('.recipe-method-steps')).toContainText('peanut butter');
  await card.locator('.ingredient-cycle').click();
  await expect(card.locator('.recipe-method-steps')).toContainText('cashew butter');
  await card.locator('.recipe-adjustments-toggle').click();
  await card.locator('.recipe-control-row--batch input').fill('2');
  await card.locator('button.batch-apply').click();
  await expect(card.locator('li[data-ingredient="ing-cashew-butter"] .amt')).toHaveText('300 g');
  await card.locator('a[data-ingredient="ing-cashew-butter"]').click();
  await expect(page.locator('#ing-cashew-butter')).toBeVisible();
  await expect(page).toHaveURL(/\/ingredient-library\/cashew-butter$/);
  await expect(page.locator('h1')).toHaveText('Cashew Butter');
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
  await page.goBack();
  await expect(card).toBeVisible();
  await card.locator('[data-recipe-subtab="show-all"]').click();
  await card.locator('.recipe-info-view-link').click();
  await expect(page.locator('#ingredientFilter')).toHaveValue('r7');
});

test('Porridge reuses the oat control and its liquid change',async({page})=>{
  await page.goto(food+'hearty-oat-porridge-with-apple-pear-and-vanilla');
  const card=page.locator('#r4');
  const water=card.locator('[data-oat-water] .amt');
  const original=await water.innerText();
  await expect(card.locator('.oat-type-link')).toBeVisible();
  expect(await card.locator('.oat-type-link').evaluate(a=>a.getClientRects().length)).toBe(1);
  await card.locator('button.ingredient-cycle[aria-label*="oats"]').click();
  await expect(card.locator('.oat-type-link')).toHaveAttribute('data-ingredient','ing-porridge-oats');
  await expect(water).not.toHaveText(original);
});

test('Personal Care cycles only the authored fragrance variants in both directions',async({page})=>{
  await page.goto('/baseline-natural-skincare/recipes/nurturing-glow-butter');
  await expect(page.locator('[data-ingredient-cycles]')).toHaveCount(1);
  const card=page.locator('#r1');
  const button=card.locator('.ingredient-cycle:visible');
  await button.click();
  await expect(card.locator('[data-variant="unscented"]').first()).toHaveAttribute('aria-selected','true');
  await expect(card.locator('a[data-ingredient="ing-lavender"]')).toBeHidden();
  await button.click();
  await expect(card.locator('a[data-ingredient="ing-lavender"]')).toBeVisible();
});

test('Blended sauces retain the weighed dry cashew amount and switch preparation',async({page})=>{
  for (const slug of ['aubergine-and-carrot-sauce','sweet-potato-and-bell-pepper-sauce','tomato-and-red-pepper-sauce']) {
    await page.goto(food+slug);
    const card=page.locator('[data-recipe-slug="'+slug+'"]');
    const row=card.locator('li:has(.amt[data-ingredient^="ing-cashew"])').first();
    const amount=await row.locator('.amt').innerText();
    await row.locator('.ingredient-cycle').click();
    await expect(row.locator('.amt')).toHaveText(amount);
    await expect(card.locator('[data-cashew-step]').first()).toContainText('100% cashew butter');
    await row.locator('.ingredient-cycle').click();
    await expect(row.locator('a.ing-link')).toHaveText('Cashews');
  }
});

for(const [slug,id,original,alternate] of [
  ['creamy-maris-piper-peanut-potato-bake','r13',10,5],
  ['mung-bean-and-peanut-vegetable-hotpot','r12',40,20]
]){
  test('Cornflour scales independently of nut butter in '+slug,async({page})=>{
    await page.goto(food+slug);
    const card=page.locator('#'+id);
    const row=card.locator('li[data-cornflour-grams]');
    const cycle=row.locator('.ingredient-cycle');
    const amount=row.locator('.amt');
    await expect(amount).toHaveText(original+' g');
    await cycle.click();
    await expect(amount).toHaveText(alternate+' g');
    await expect(row.locator('a')).toHaveAttribute('href','/baseline-food-approach/ingredient-library/cornflour');
    await expect(card.locator('.recipe-method-steps:visible').first()).toContainText('cornflour');
    if (id==='r12') {
      await card.locator('[data-recipe-method-choice="slow-cooker"]').click();
      await expect(card.locator('#r12-method-slow-cooker')).toContainText('cornflour');
      await expect(card.locator('#r12-method-slow-cooker')).toContainText('Switch to HIGH');
    }
    await card.locator('.recipe-ingredient-name:has(a[data-ingredient="ing-peanut-butter"]) .ingredient-cycle').click();
    await expect(amount).toHaveText(alternate+' g');
    await card.locator('.recipe-adjustments-toggle').click();
    const batch=card.locator('.recipe-control-row--batch input');
    await batch.fill('2');
    await card.locator('button.batch-apply').click();
    await expect(amount).toHaveText(alternate*2+' g');
    await cycle.press('Enter');
    await expect(amount).toHaveText(original*2+' g');
    await expect(card.locator('.recipe-method-steps:visible').first()).toContainText('tapioca starch');
    await cycle.click();
    await batch.fill('1');
    await card.locator('button.batch-apply').click();
    await expect(amount).toHaveText(alternate+' g');
    await row.locator('a').click();
    await expect(page.locator('#ing-cornflour')).toBeVisible();
  });
}
