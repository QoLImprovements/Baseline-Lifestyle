const { test, expect } = require('@playwright/test');

const ordinary = [
  { id:'r6', slug:'anhydrous-massage-oil-blend', title:'Anhydrous Massage Oil Blend' },
  { id:'r7', slug:'restorative-hydration-layer', title:'Restorative Hydration Layer' },
  { id:'r13', slug:'clarity-face-mask', title:'Clarity Face Mask' },
  { id:'r14', slug:'sebum-compatible-cleansing-oil', title:'Sebum-Compatible Cleansing Oil' },
  { id:'r15', slug:'skin-soft-massage-oil', title:'Skin Soft Massage Oil' },
  { id:'r2', slug:'anhydrous-oil-cleanser', title:'Anhydrous Oil Cleanser' },
  { id:'r1', slug:'nurturing-glow-butter', title:'Nurturing Glow Butter' },
  { id:'r3', slug:'protective-touch-balm', title:'Protective Touch Balm' }
];
const promoted = [
  { id:'r8', slug:'calming-shave-gel', title:'Calming Shave Gel', oldSlug:'testing-shaving-gel' },
  { id:'r9', slug:'tooth-polishing-powder', title:'Tooth Polishing Powder (Testing)', oldSlug:'testing-natural-tooth-brightening-powder' },
  { id:'r10', slug:'microcurrent-glide-gel', title:'Microcurrent Glide Gel', oldSlug:'testing-microcurrent-conductive-gel' },
  { id:'r12', slug:'comfort-barrier-balm', title:'Comfort Barrier Balm', oldSlug:'testing-lip-balm' }
];
const testing = [];

async function expectCanonicalRecipeView(page, recipe) {
  const card = page.locator(`#${recipe.id}`);
  await expect(page.locator('#recipes')).toHaveClass(/active/);
  await expect(page.locator('#routine')).not.toHaveClass(/active/);
  await expect(page.locator('#routine')).toBeHidden();
  await expect(page.locator('#recipes')).toHaveClass(/recipe-open-mode|recipe-detail-open/);
  await expect(card).toBeVisible();
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
  await expect(card.locator('h3')).toHaveText(recipe.title);
  await expect(card.locator('.recipe-actions')).toBeVisible();
  await expect(card.locator('.back-btn')).toBeVisible();
  await expect(card.locator('.print-btn')).toBeVisible();
  await expect(card.locator('.recipe-controls')).toHaveCount(1);
  await expect(card.locator('.recipe-controls')).toBeHidden();
  await expect(card.locator('[data-recipe-subtab="standard"]')).toHaveText('Recipe');
  await expect(card.locator('[data-recipe-subtab="standard"]')).toHaveAttribute('aria-selected', 'true');

  const box = await card.boundingBox();
  expect(box).not.toBeNull();
  expect(box.height).toBeGreaterThan(250);

  const url = new URL(page.url());
  expect(url.pathname).toBe(`/baseline-natural-skincare/recipes/${recipe.slug}`);
  expect(url.searchParams.get('view')).toBeNull();
  expect(url.hash).not.toContain('-html');
}

async function expectScentVariance(page) {
  const card = page.locator('#r1');
  const lavender = card.getByRole('tab', { name:'Lavender', exact:true });
  const unscented = card.getByRole('tab', { name:'Unscented', exact:true });
  const rows = card.locator('[data-recipe-variant-only="lavender"]');
  await expect(rows).toHaveCount(3);
  await expect(lavender).toHaveAttribute('aria-selected','true');
  await expect(card.locator('[data-recipe-variant-only="lavender"]:visible')).toHaveCount(3);
  await unscented.click();
  await expect(unscented).toHaveAttribute('aria-selected','true');
  await expect(lavender).toHaveAttribute('aria-selected','false');
  await expect.poll(() => new URL(page.url()).searchParams.get('variant')).toBe('unscented');
  await expect(card.locator('[data-recipe-variant-only="lavender"]:visible')).toHaveCount(0);
  await expect(rows).toHaveCount(3);
  for (const row of await rows.all()) await expect(row).toHaveAttribute('hidden','');
  await expect(card.locator('a[data-ingredient="ing-shea"]')).toBeVisible();
  await unscented.press('ArrowRight');
  await expect(lavender).toHaveAttribute('aria-selected','true');
  await expect(unscented).toHaveAttribute('aria-selected','false');
  await expect(lavender).toBeFocused();
  await expect.poll(() => new URL(page.url()).searchParams.get('variant')).toBe('lavender');
  await expect(card.locator('[data-recipe-variant-only="lavender"]:visible')).toHaveCount(3);
  for (const row of await rows.all()) await expect(row).not.toHaveAttribute('hidden','');
}

for (const recipe of [...ordinary, ...promoted, ...testing]) {
  test(`Skincare recipe opens and survives refresh: ${recipe.slug}`, async ({ page }) => {
    await page.goto(`/baseline-natural-skincare/recipes/${recipe.slug}`);
    await expectCanonicalRecipeView(page, recipe);
    if (recipe.slug === 'nurturing-glow-butter') await expectScentVariance(page);
    await page.reload();
    await expectCanonicalRecipeView(page, recipe);
    if (recipe.slug === 'nurturing-glow-butter') await expectScentVariance(page);
  });
}

test('every Skincare Guidance subtab exposes separate Usage and Storage sections', async ({ page }) => {
  const withNotes=new Set(['protective-touch-balm','clarity-face-mask','tooth-polishing-powder','microcurrent-glide-gel','comfort-barrier-balm']);
  for (const recipe of [...ordinary, ...promoted, ...testing]) {
    await page.goto(`/baseline-natural-skincare/recipes/${recipe.slug}`);
    const card = page.locator(`#${recipe.id}`);

    await card.locator('[data-recipe-subtab="guidance"]').click();
    await expect(card.locator('[data-recipe-subtab="guidance"]')).toHaveAttribute('aria-selected','true');

    const visibleHeadings = card.locator('h4[data-recipe-view-group="guidance"]:visible');
    await expect(visibleHeadings).toHaveText(withNotes.has(recipe.slug)?['Usage','Storage','Notes']:['Usage','Storage']);
    if(withNotes.has(recipe.slug)) await expect(card.locator('h4[data-recipe-view-group="guidance"]',{hasText:/^Notes$/}).locator('+ ul > li, + ol > li').first()).toBeVisible();
    await expect(card.locator('[data-recipe-view-group="standard"]:visible')).toHaveCount(0);
    await expect(card.locator('.recipe-details-intro:visible')).toHaveCount(0);

    const usageHeading = card.locator('h4[data-recipe-view-group="guidance"]', { hasText:/^Usage$/ });
    const storageHeading = card.locator('h4[data-recipe-view-group="guidance"]', { hasText:/^Storage$/ });
    await expect(usageHeading).toBeVisible();
    await expect(storageHeading).toBeVisible();

    const usageItems = usageHeading.locator('+ ul > li, + ol > li');
    const storageItems = storageHeading.locator('+ ul > li, + ol > li');
    expect(await usageItems.count(), recipe.slug + ' Usage items').toBeGreaterThanOrEqual(2);
    expect(await storageItems.count(), recipe.slug + ' Storage items').toBeGreaterThanOrEqual(2);
  }
});

test('every embedded Skincare recipe preserves Details through refresh while fresh routes start on Recipe', async ({ page }) => {
  const recipes = [...ordinary, ...promoted];

  for (const recipe of recipes) {
    await page.goto(`/baseline-natural-skincare/recipes/${recipe.slug}`);
    const card = page.locator(`#${recipe.id}`);
    await expect(card).toBeVisible();
    await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
    await expect(card.locator('[data-recipe-subtab="standard"]')).toHaveAttribute('aria-selected','true');
    expect(new URL(page.url()).searchParams.get('view')).toBeNull();

    await card.locator('[data-recipe-subtab="details"]').click();
    await expect(card.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','true');
    await expect(card.locator('.recipe-details-intro')).toBeVisible();
    expect(new URL(page.url()).searchParams.get('view')).toBe('details');

    await page.reload();
    await expect(card).toBeVisible();
    await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
    await expect(card.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','true');
    await expect(card.locator('.recipe-details-intro')).toBeVisible();
    expect(new URL(page.url()).searchParams.get('view')).toBe('details');
  }
});

test('all embedded Skincare recipe routes preserve exact selection through Back and Forward', async ({ page }) => {
  const sequence = [...ordinary, ...promoted, ...testing];

  await page.goto('/baseline-natural-skincare/recipes');
  await expect(page.locator('#recipes-landing')).toBeVisible();

  for (const recipe of sequence) {
    const link = page.locator(`#recipes-landing a.recipe-open[data-recipe-id="${recipe.id}"]`);
    await expect(link).toBeVisible();
    await link.click();
    await expectCanonicalRecipeView(page, recipe);

    await page.goBack();
    expect(new URL(page.url()).pathname).toBe('/baseline-natural-skincare/recipes');
    await expect(page.locator('#recipes-landing')).toBeVisible();

    await page.goForward();
    await expectCanonicalRecipeView(page, recipe);

    await page.goBack();
    await expect(page.locator('#recipes-landing')).toBeVisible();
  }
});

for (const recipe of promoted) {
  test(`promoted recipe migrates its former Testing URL: ${recipe.oldSlug}`, async ({ page }) => {
    await page.goto(`/baseline-natural-skincare/recipes/${recipe.oldSlug}`);
    await expectCanonicalRecipeView(page, recipe);
  });
}

test('Skincare recipe catalogue uses alphabetical category headings and alphabetical recipes within each category', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes');
  await expect(page.locator('#recipes-landing')).toBeVisible();

  const catalogue = await page.locator('#recipes-landing').evaluate((root) => {
    const sections = [];
    root.querySelectorAll(':scope > h4').forEach((heading) => {
      const list = heading.nextElementSibling;
      sections.push({
        category:(heading.textContent || '').trim(),
        recipes:list ? Array.from(list.querySelectorAll('a.recipe-open')).map((a) => (a.textContent || '').split(' — ')[0].trim()) : []
      });
    });
    return sections;
  });

  expect(catalogue.map((section) => section.category)).toEqual([
    'Balms',
    'Face Masks',
    'Humectants',
    'Massage Oils',
    'Microcurrent Gels',
    'Moisturisers',
    'Oil Cleansers',
    'Oral Care',
    'Shaving Gels'
  ]);

  for (const section of catalogue) {
    expect(section.recipes).toEqual([...section.recipes].sort((a,b) => a.localeCompare(b)));
  }

  expect(catalogue.find((section) => section.category === 'Balms')?.recipes).toEqual([
    'Comfort Barrier Balm',
    'Protective Touch Balm'
  ]);
  expect(catalogue.find((section) => section.category === 'Oil Cleansers')?.recipes).toEqual([
    'Anhydrous Oil Cleanser',
    'Sebum-Compatible Cleansing Oil'
  ]);
  await expect(page.locator('#recipes-landing h4', { hasText:'Testing' })).toHaveCount(0);
});


test('Skincare recipe categories and descriptors remain stable across reload Back and Forward', async ({ page }) => {
  const expectCatalogue = async () => {
    await expect(page.locator('#recipes')).toHaveClass(/active/);
    await expect(page.locator('#recipes-landing')).toBeVisible();

    const snapshot = await page.locator('#recipes-landing').evaluate((root) =>
      Array.from(root.querySelectorAll(':scope > h4')).map((heading) => ({
        category:(heading.textContent || '').trim(),
        links:Array.from(heading.nextElementSibling?.querySelectorAll('a.recipe-open') || []).map((link) => (link.textContent || '').trim())
      }))
    );

    expect(snapshot.map((section) => section.category)).toEqual([
      'Balms','Face Masks','Humectants','Massage Oils','Microcurrent Gels','Moisturisers','Oil Cleansers','Oral Care','Shaving Gels'
    ]);
    for (const section of snapshot) {
      const names = section.links.map((text) => text.split(' — ')[0].trim());
      expect(names).toEqual([...names].sort((x,y) => x.localeCompare(y)));
      for (const text of section.links) expect(text, 'recipe catalogue links keep their descriptor').toContain(' — ');
    }
    expect(snapshot.flatMap((section) => section.links).some((text) => text.startsWith('Comfort Barrier Balm — '))).toBe(true);
    expect(snapshot.flatMap((section) => section.links)).toHaveLength(12);
    return snapshot;
  };

  await page.goto('/baseline-natural-skincare/recipes', { waitUntil:'domcontentloaded' });
  const initial = await expectCatalogue();

  await page.reload({ waitUntil:'domcontentloaded' });
  const refreshed = await expectCatalogue();
  expect(refreshed).toEqual(initial);

  await page.locator('#recipes-landing a.recipe-open[data-recipe-id="r3"]').click();
  await expect(page).toHaveURL(/\/baseline-natural-skincare\/recipes\/protective-touch-balm$/);
  await expect(page.locator('#r3')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/baseline-natural-skincare\/recipes$/);
  expect(await expectCatalogue()).toEqual(initial);

  await page.goForward();
  await expect(page).toHaveURL(/\/baseline-natural-skincare\/recipes\/protective-touch-balm$/);
  await expect(page.locator('#r3')).toBeVisible();

  await page.goBack();
  expect(await expectCatalogue()).toEqual(initial);
});
test('promoted recipes open through the normal recipe overview router', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes');
  await expect(page.locator('#recipes-landing')).toBeVisible();

  for (const recipe of promoted) {
    const link = page.locator(`#recipes-landing a.recipe-open[data-recipe-id="${recipe.id}"]`);
    await expect(link).toBeVisible();
    await link.click();
    await expectCanonicalRecipeView(page, recipe);

    await page.locator(`#${recipe.id} .back-btn`).click();
    await expect(page.locator('#recipes-landing')).toBeVisible();
  }
});

test('recipe subtab choice is not carried into the next recipe', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/anhydrous-oil-cleanser');
  const first = page.locator('#r2');
  await first.locator('[data-recipe-subtab="details"]').click();
  await expect(first.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected', 'true');
  expect(new URL(page.url()).searchParams.get('view')).toBe('details');

  await first.locator('.back-btn').click();
  await expect(page.locator('#recipes-landing')).toBeVisible();
  await expect(page.locator('#side-nav')).toHaveCount(0);
  await page.locator('#recipes-landing a.recipe-open[data-recipe-id="r3"]').click();
  const next = page.locator('#r3');
  await expect(next).toBeVisible();
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
  await expect(next.locator('[data-recipe-subtab="standard"]')).toHaveAttribute('aria-selected', 'true');
  await expect(next.locator('[data-recipe-subtab="standard"]')).toHaveText('Recipe');
  expect(new URL(page.url()).searchParams.get('view')).toBeNull();
});

test('Details survives refresh without exposing another recipe and fresh recipe routes still start on Recipe', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/recipes/anhydrous-massage-oil-blend');
  const massage = page.locator('#r6');
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
  await expect(massage.locator('[data-recipe-subtab="standard"]')).toHaveAttribute('aria-selected','true');

  await massage.locator('[data-recipe-subtab="details"]').click();
  await expect(massage.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','true');
  await expect(massage.locator('.recipe-details-intro')).toBeVisible();
  await expect(massage.locator(':scope > .variant-heading, :scope > .variant-switcher')).toHaveCount(0);
  expect(new URL(page.url()).searchParams.get('view')).toBe('details');

  await page.reload();
  await expect(massage).toBeVisible();
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
  await expect(massage.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','true');
  await expect(massage.locator('.recipe-details-intro')).toBeVisible();
  expect(new URL(page.url()).searchParams.get('view')).toBe('details');

  await page.goto('/baseline-natural-skincare/recipes/microcurrent-glide-gel');
  const microcurrent = page.locator('#r10');
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
  await expect(massage).toBeHidden();
  await expect(microcurrent).toBeVisible();
  await expect(microcurrent.locator('[data-recipe-subtab="standard"]')).toHaveAttribute('aria-selected','true');
  expect(new URL(page.url()).searchParams.get('view')).toBeNull();

  await microcurrent.locator('[data-recipe-subtab="details"]').click();
  expect(new URL(page.url()).searchParams.get('view')).toBe('details');
  await page.reload();
  await expect(page.locator('#recipes .recipe-page:visible')).toHaveCount(1);
  await expect(massage).toBeHidden();
  await expect(microcurrent).toBeVisible();
  await expect(microcurrent.locator('[data-recipe-subtab="details"]')).toHaveAttribute('aria-selected','true');
  await expect(microcurrent.locator('.recipe-details-intro')).toBeVisible();
});

test('leaving My Routine for Recipes hides Routine Log and Calendar completely', async ({ page }) => {
  await page.goto('/baseline-natural-skincare/system');
  await page.locator('.tab[data-target="routine"]').click();

  await expect(page.locator('#routine')).toHaveClass(/active/);
  await expect(page.locator('#routine')).toBeVisible();
  await expect(page.locator('#routine .routine-subtabs')).toBeVisible();
  await expect(page.locator('.tab[data-target="routine"]')).toHaveAttribute('aria-selected', 'true');

  await page.locator('.tab[data-target="recipes"]').click();

  await expect(page.locator('#recipes')).toHaveClass(/active/);
  await expect(page.locator('#recipes-landing')).toBeVisible();
  await expect(page.locator('#routine')).not.toHaveClass(/active/);
  await expect(page.locator('#routine')).toBeHidden();
  await expect(page.locator('#routine .routine-subtabs')).toBeHidden();
  await expect(page.locator('#routine .routine-calendar-card')).toBeHidden();

  const rootState = await page.locator('html').evaluate((html) => ({
    initialTab: html.getAttribute('data-initial-skincare-tab'),
    initialRoutineView: html.getAttribute('data-initial-routine-view')
  }));
  expect(rootState).toEqual({ initialTab:null, initialRoutineView:null });
  expect(new URL(page.url()).pathname).toBe('/baseline-natural-skincare/recipes');
});
