const { expectAdjustmentKeys } = require('./support/browser-fixtures.cjs');
const {test, expect} = require('@playwright/test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

// Use the same short unit codes as the shared measurement controls, including
// before JavaScript runs and after Reset restores the original quantities.
function checkSpoonLabels(html) {
  for (const unit of ['tsp','tbsp']) {
    expect(html).toContain('<option value="'+unit+'">'+unit+'</option>');
  }
  expect(html).not.toMatch(/(?:\d|[¼½¾⅛⅓⅔]|one|two)\s+(?:tea|table)spoons?\b/i);
  for(const [,unit,label] of html.matchAll(/data-base-unit="(tsp|tbsp)"[^>]*>([^<]*)</g)){
    expect(label.trim().endsWith(' '+unit)).toBe(true);
  }
}

test('Protected choice stays inside the mobile viewport',async ({page})=>{
  for(const width of [320,355,390,768,900,1440]){
    await page.setViewportSize({width,height:760});
    await page.goto('/');
    await expect(page.locator('#bl-communal-toggle,#bl-communal-menu')).toHaveCount(0);
    await page.route('**/sitewide/api/protected_access.php', req=>req.fulfill({json:{
      ok:true,section:'recipe_box',redirect:'/baseline-recipe-box/recipes'
    }}));
    if(width<=900){
      await page.click('#bl-mobile-actions-toggle');
      await page.locator('#bl-mobile-actions-menu').getByText('Protected sections',{exact:true}).click();
    } else await page.click('#blProtectedKey');
    await expect(page.locator('#blProtectedChoices')).toBeHidden();
    await page.fill('#blProtectedCode','1234');
    await page.click('#blProtectedSubmit');
    await expect(page.locator('#blProtectedChoices button')).toHaveText(['The Music Room','The Family Kitchen']);
    const music=page.getByRole('button',{name:'The Music Room',exact:true});
    const kitchen=page.getByRole('button',{name:'The Family Kitchen',exact:true});
    await expect(music).toHaveCSS('background-image',/rgb\(116, 32, 80\)/);
    await expect(music).toHaveCSS('color','rgb(255, 228, 173)');
    await expect(kitchen).toHaveCSS('background-image',/rgb\(245, 194, 115\)/);
    await expect(kitchen).toHaveCSS('color','rgb(17, 17, 17)');
    await expect(music).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(kitchen).toBeFocused();
    for(const item of await page.locator('#blProtectedChoices button').all()){
      const box=await item.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x+box.width).toBeLessThanOrEqual(width);
      expect(box.y+box.height).toBeLessThanOrEqual(760);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('#blProtectedChoices button')).toHaveCount(0);
  }
});

function prepareRecipeBoxFixture(root) {
    const file = 'systems/baseline-recipe-box/baseline-recipe-box.php';
    fs.mkdirSync(path.join(root, path.dirname(file)), {recursive:true});
    fs.copyFileSync(file, path.join(root,file));
    const book = path.join(path.dirname(file),'susan-over.php');
    fs.copyFileSync(book,path.join(root,book));
    const beRo = path.join(path.dirname(file),'be-ro.php');
    fs.copyFileSync(beRo,path.join(root,beRo));
    const veganBook = path.join(path.dirname(file),'be-ro-vegan.php');
    fs.copyFileSync(veganBook,path.join(root,veganBook));
    const hackett=path.join(path.dirname(file),'everything-vegan.php');
    fs.copyFileSync(hackett,path.join(root,hackett));
    fs.mkdirSync(path.join(root,'sitewide/api'), {recursive:true});
    const guard='sitewide/api/cupboard_music_access.php';
    fs.copyFileSync(guard,path.join(root,guard));
    fs.writeFileSync(path.join(root,'sitewide/api/config.php'), `<?php
      function bl_no_cache_headers(){}
      function bl_session_start(){
        $_SESSION = ['recipe_box_access_until'=>time()+(int)getenv('TTL')];
        $_SERVER['REQUEST_URI'] = getenv('ROUTE');
        parse_str(parse_url(getenv('ROUTE'),PHP_URL_QUERY) ?? '', $_GET);
      }`);
    const render = (route, ttl) => execFileSync('php',[file],{
      cwd:root, encoding:'utf8', env:{...process.env,TTL:String(ttl),ROUTE:route}
    });
    return render;
}

test('Family Kitchen inherits shared recipe typography before scripts, after enhancement and refresh', async ({page})=>{
  test.setTimeout(90000);
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'recipe-box-type-'));
  try {
    const render=prepareRecipeBoxFixture(root);
    const cup='/baseline-recipe-box/recipes';
    const library='/baseline-recipe-box/ingredient-library';
    const detail=cup+'/strawberry-shortbread-hearts';
    for(const route of [cup, detail, library]){
      const html=render(route,300);
      await page.route('**'+route,request=>request.fulfill({contentType:'text/html',body:html}));
    }
    const read=async selectors=>page.evaluate(selectors=>{
      const result={};
      for(const [key,selector] of Object.entries(selectors)){
        const el=[...document.querySelectorAll(selector)].find(e=>e.getBoundingClientRect().width&&e.getBoundingClientRect().height&&getComputedStyle(e).visibility==='visible');
        if(!el) throw new Error('Missing visible shared element: '+key+' '+selector);
        const cs=getComputedStyle(el);
        result[key]=[cs.fontFamily,cs.fontSize,cs.fontWeight,cs.lineHeight];
      }
      return result;
    },selectors);
    const recipeSelectors={
      body:'body',
      title:'.recipe-title-row > :is(h1,h2,h3)',
      heading:'.recipe-ingredients-heading',
      ingredient:'.recipe-ingredient-name',
      action:'.recipe-method-action',
      step:'.recipe-method-steps > li',
      view:'.recipe-subtabs .recipe-subtab'
    };
    const listSelectors={tab:'.hero .tabs .tab',body:'body',heading:'main .card > h2',search:'.catalogue-search label',name:'.recipe-overview-row > a.recipe-open'};
    const libSelectors={body:'body',heading:'main .card > h2',search:'.catalogue-search label',record:'.food-ingredient-record > h3'};
    const blocked=url=>url.pathname.endsWith('.js');
    const empty=route=>route.fulfill({contentType:'application/javascript',body:''});
    for(const width of [320,768,1280]){
      await page.setViewportSize({width,height:800});
      // Compare computed styles, not merely shared class names. Block external scripts
      // to make sure the same typography is already present before enhancement.
      await page.route(blocked,empty);
      await page.goto('/baseline-food-approach/recipes/creamy-mushroom-sauce');
      const food=await read(recipeSelectors);
      await page.goto('/baseline-natural-skincare/recipes/calming-shave-gel');
      expect(await read(recipeSelectors)).toEqual(food);
      await page.goto(detail);
      const recipeCard=page.locator('main > article.card.recipe-page');
      await expect(recipeCard).toHaveCount(1);
      await expect(recipeCard).toHaveCSS('background-color','rgb(245, 194, 115)');
      await expect(recipeCard).toHaveCSS('background-image','none');
      expect(await read(recipeSelectors)).toEqual(food);
      await page.unroute(blocked,empty);
      await page.reload();
      expect(await read(recipeSelectors)).toEqual(food);
      await expect(recipeCard.locator('.recipe-actions .back-btn')).toHaveAttribute('href',cup);
      await expect(recipeCard.locator('.recipe-actions .print-btn')).toHaveText('Print This Recipe');
      const card=await page.locator('article.recipe').boundingBox();
      expect(card.x).toBeGreaterThanOrEqual(0);
      expect(card.x+card.width).toBeLessThanOrEqual(width+1);
      await page.goto('/baseline-food-approach/recipes');
      const foodList=await read(listSelectors);
      await page.goto(cup);
      expect(await read(listSelectors)).toEqual(foodList);
      await expect(page.locator('.hero .tab[aria-current=page]')).toHaveText('Recipes');
      const tabs = page.locator('.hero .tabs a.tab');
      await expect(tabs).toHaveText(['Recipes', 'Ingredient Library']);
      for(const tab of await tabs.all()){
        await expect(tab).toHaveCSS('text-decoration-line','none');
        await expect(tab).toHaveCSS('align-items','center');
      }
      await page.goto('/baseline-food-approach/ingredient-library');
      const foodLibrary=await read(libSelectors);
      await page.goto(library);
      expect(await read(libSelectors)).toEqual(foodLibrary);
      await expect(page.locator('.hero .tab[aria-current=page]')).toHaveText('Ingredient Library');
    }
  } finally {
    fs.rmSync(root,{recursive:true,force:true});
  }
});

test('recipe box requires access and supports responsive navigation', async ({page}) => {
  test.setTimeout(480000);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'recipe-box-'));
  try {
    const renderFixture = prepareRecipeBoxFixture(root);
    // This test has one immutable PHP fixture. Reuse authorised HTML only
    // for the identical path and query. Always exercise expired access in PHP.
    const authorised = new Map();
    const render = (route, ttl) => {
      if (ttl !== 300) return renderFixture(route, ttl);
      if (!authorised.has(route)) authorised.set(route, renderFixture(route, ttl));
      return authorised.get(route);
    };
    const home = '/baseline-recipe-box/recipes';
    const detail = '/baseline-recipe-box/recipes/chloe-os';
    const library = '/baseline-recipe-box/ingredient-library';
    const recordPages = new Map();
    const records = [...render(library,300).matchAll(/<h3><a href="([^"]+)">([^<]+)<\/a><\/h3>/g)];
    expect(records).toHaveLength(264);
    expect(new Set(records.map(([, ,name])=>name.toLowerCase())).size).toBe(records.length);
    expect(render(library+'/wholemeal',300)).toContain('<h1>Wholemeal flour</h1>');
    expect(render(home+'/healthy-apricot-slices',300)).toContain(library+'/wholemeal-flour"');
    expect(render(home+'/mini-melting-moments',300)).toContain(library+'/desiccated-coconut"');
    expect(render(home+'/brandy-snaps',300)).toContain(library+'/lemon-essence"');
    expect(render(home+'/raspberry-butterflies',300)).toContain(library+'/vanilla-essence"');
    const catalogue=render(home,300);
    const links=[...catalogue.matchAll(/class="recipe-open" href="([^"]+)">([^<]+)</g)];
    expect(links).toHaveLength(183);
    for(const title of ['Kidney Bean and Chickpea Salad','Strawberry Protein Smoothie']){
      expect(links.filter(([, ,name])=>name===title)).toHaveLength(1);
    }
    // Crossed-out entries must be absent from the catalogue, library and detail routes.
    const excluded = [
      'coffee-gateau','coffee-kisses','madaleines','madelines','madeleines','mocca-sauce','mocha-sauce','shrimp-or-prawn-sauce',
      'cheese-scones', 'custard-tart',
      'casseroled-beef-with-sesame-seed-scones', 'rich-scones', 'griddle-scones',
      'oatmeal-biscuits', 'ginger-snaps', 'rich-biscuits',
      'shrewsbury-biscuits', 'coconut-meringue-slices', 'sweet-cheese-tarts',
      'smoked-haddock-parcel', 'chicken-leek-gougere', 'profiteroles-with-chocolate-sauce',
      'steak-kidney-pudding', 'walnut-fudge-cake',
    ];
    const libraryHtml = render(library,300);
    for (const slug of excluded) {
      expect(catalogue).not.toContain(home+'/'+slug+'"');
      expect(libraryHtml).not.toContain(home+'/'+slug+'"');
      expect(render(home+'/'+slug,300)).toBe('');
    }
    expect(catalogue.match(/class="book-author susan"/g)).toHaveLength(18);
    expect(catalogue).toContain('Chloe Coscarelli');
    const gf = home+'/gluten-free-piecrust';
    expect(links.some(([,url])=>url===gf)).toBe(false);
    expect(render(home+'/single-piecrust',300)).toContain('>Gluten-free vegan</button>');
    expect(render(gf,300)).toContain('href="'+home+'/single-piecrust"');
    const detailLinks = [...links,[null,gf,'Gluten-Free Piecrust']];
    expect(catalogue).toContain('href="'+home+'/a-different-grumble">A Different Grumble</a>');
    expect(render(home+'/a-different-crumble',300)).toContain('<h1>A Different Grumble</h1>');
    expect(render(home+'/buried-treasure',300)).toContain('p. 16');
    const requiresVegan = new Set(catalogue.split('<li class="recipe-overview-row"')
      .filter(row=>row.startsWith(' data-author=') && /^ data-author="(Susan Over|Be-Ro)"/.test(row))
      .map(row=>row.match(/class="recipe-open" href="([^"]+)"/)[1]));
    const versions = [gf];
    for(const [,url] of links){
      const original=render(url,300);
      if(requiresVegan.has(url)) expect(original,url).toContain('data-variant="vegan"');
      if(!original.includes('Vegan adaptation')) continue;
      if(original.includes('Home Recipes')){
        const panels = original.split('class="variant-panel"').slice(2);
        expect(panels.length,url).toBeGreaterThan(0);
        for(const panel of panels){
          expect(panel,url).not.toMatch(/data-ingredient="(egg|butter|baking-margarine|dairy-milk|evaporated-milk|cream|cheese|chicken|white-fish|prawns|sausages|lard|suet-pastry|chocolate)"/);
          expect(panel,url).not.toMatch(/href="\/baseline-recipe-box\/recipes\/[a-z-]+"/);
        }
      }
      const vegan=url+'?version=vegan';
      versions.push(vegan);
      const html=render(vegan,300);
      expect(html).toContain('Vegan adaptation');
      expect(html).not.toMatch(/pumpkin purée|egg replacer/i);
      if(html.includes('data-variant-panel="oil"')){
        for(const fat of ['oil','butter']){
          const choice=vegan+'&fat='+fat;
          versions.push(choice);
          expect(render(choice,300)).toContain('data-active-fat="'+fat+'"');
        }
      }
    }
    expect(versions).toHaveLength(232);
    expect(versions.filter(url=>url.endsWith('?version=vegan'))).toHaveLength(101);
    expect(render(home+'/shortcrust-pastry?version=vegan',300)).toContain('data-active-fat="oil"');
    expect(render(home+'/victoria-sandwich?version=vegan',300)).toContain('data-active-fat="butter"');
    expect(render(home+'/merry-muffins?version=vegan',300)).toContain('Oat milk');
    expect(render(home+'/scones-of-splendour?version=vegan',300)).toContain('data-active-fat="butter"');
    for (const [parent,component] of [
      ['coconut-cream-pie','single-piecrust'],
      ['coconut-cream-pie','gluten-free-piecrust'],
      ['coconut-cream-pie','coconut-whipped-cream'],
      ['coconut-cream-pie','toasted-coconut'],
      ['easy-apple-pie','double-piecrust'],
      ['classic-coconut-layer-cake','vanilla-frosting'],
      ['banana-bread-cobbler','vanilla-ice-cream'],
      ['agave-sweetened-chocolate-cake','creme-anglaise']
    ]) {
      expect(render(home+'/'+parent,300)).toContain('href="'+home+'/'+component+'"');
    }
    expect(render(home+'/unknown',300)).toBe('');
    for(const [,url,title] of detailLinks){
      const html=render(url,300);
      checkSpoonLabels(html);
      expect(html,url).not.toMatch(/class="ing-link"[^>]*>[^<]*(?:butter or margarine|margarine or butter|baking margarine)/i);
      expect(html).toContain('<h1>'+title+'</h1>');
      expect(html,url).not.toMatch(/with (?:a )?binder|direct replacement blend|\((?:light|dark) brown mix\)|dark-brown/i);
      expect(html).toContain('ingredient-library?filter='+url.split('/').pop());
      const diets=[...html.matchAll(/class="variant-tab" role="tab" data-variant="([^"]+)"/g)].map(match=>match[1]);
      expect(diets,title).toEqual(requiresVegan.has(url) ? ['original','vegan','gluten-free','gluten-free-vegan']
        : html.includes('data-variant="gluten-free-vegan"') ? ['original','gluten-free-vegan'] : ['original']);
      expect(html.includes('class="recipe-method-steps"')).toBe(true);
      for(const [,href] of html.matchAll(/href="(\/baseline-recipe-box\/ingredient-library\/[a-z-]+)"/g)){
        expect(records.some(record=>record[1]===href)).toBe(true);
        if (!recordPages.has(href)) recordPages.set(href,render(href,300));
        const target = html.slice(0,html.indexOf('href="'+href+'"')).split('data-path="').pop();
        const source = [gf,home+'/single-piecrust'].includes(url) ? target.split('"')[0] : url;
        expect(recordPages.get(href)).toContain(source+'"');
      }
    }
    for(const url of versions.slice(1)){
      const html=render(url,300);
      checkSpoonLabels(html);
      for(const [,href] of html.matchAll(/href="(\/baseline-recipe-box\/ingredient-library\/[a-z-]+)"/g)){
        expect(records.some(record=>record[1]===href)).toBe(true);
        if (!recordPages.has(href)) recordPages.set(href,render(href,300));
        expect(recordPages.get(href)).toContain(url.split('?')[0]+'"');
      }
    }
    for (const [,path,name] of records) {
      // A prepared component links straight to its recipe. Verify the
      // matching library record independently and check both parent links.
      if (['almond-butter','soya-cream','hot-sauce','safflower-oil','northern-beans','green-chillies','regular-molasses','apple-juice','white-grape-juice','seedless-grapes'].includes(path.split('/').pop())) recordPages.set(path,render(path,300));
      if (!recordPages.has(path)) {
        const component = home+'/'+path.split('/').pop();
        expect(detailLinks.some(([,url])=>url===component),component).toBe(true);
        const detailPage = render(path,300);
        expect(detailPage).toContain('href="'+component+'"');
        recordPages.set(path,detailPage);
      }
      const record = recordPages.get(path);
      expect(record).toContain('<h1>'+name+'</h1>');
      expect(record.match(/class="ingredient-detail-section"/g)).toHaveLength(4);
      expect(detailLinks.some(([,url])=>record.includes(url+'"'))).toBe(true);
    }
    expect(render(library+'/unknown',300)).toBe('');
    for (const route of [home,library,library+'?filter=chloe-os',...versions,...links.map(link=>link[1]),library+'?filter=sugar-cookies',...records.map(record=>record[1])]) {
      expect(render(route,-1)).toBe('');
      const body = recordPages.get(route) || render(route,300);
      await page.route('**'+route, request => request.fulfill({contentType:'text/html', body}));
    }
    // Exercise real controls on each book page without a round trip per switch.
    for(const [,url] of links){
      await page.goto(url);
      const failures=await page.evaluate(()=>{
        const card=document.querySelector('article[data-diet]');
        const errors=[];
        const original=card.querySelector('[data-formulation="original"]');
        const rows=()=>Array.from(card.querySelectorAll('[data-ingredients-list] li[data-ingredient]'))
          .filter(row=>!row.closest('[hidden]'));
        const ingredients=()=>rows().map(row=>row.dataset.ingredient+' '+row.textContent.trim()).join('|');
        for(const tab of card.querySelectorAll('[data-book-versions] [data-variant]')){
          tab.click();
          original.click();
          const version=tab.dataset.variant;
          const check=()=>{
            const keys=rows().map(row=>row.dataset.ingredient);
            if(!keys.length || card.dataset.diet!==version) errors.push(version+' missing ingredients or wrong version');
            if(version.startsWith('gluten-free') && keys.some(key=>['flour','self-raising','whole'].includes(key)))
              errors.push(version+' wheat flour');
            if(version.endsWith('vegan') && keys.some(key=>['egg','butter','baking-margarine','dairy-milk','evaporated-milk','cream','cheese','chicken','white-fish','prawns','sausages','lard','suet-pastry'].includes(key)))
              errors.push(version+' animal ingredient '+keys.join(','));
          };
          check();
          const before=ingredients();
          const amount=key=>rows().find(row=>row.dataset.ingredient===key)?.querySelector('.amt')?.textContent.trim();
          const liquid=amount('oil');
          card.querySelector('[data-formulation="suggested"]').click();
          check();
          const oilGrams={
            'merry-muffins':60,'strawberry-shortbread-hearts':120,'healthy-apricot-slices':140,
            'lemon-thyme-tea-cookies':135.6,'new-york-style-crumb-cake':90.4
          }[card.id];
          const liquidSwap=['classic-coconut-layer-cake','lemon-poppy-seed-muffins',
            'maple-glazed-carrot-cupcakes','agave-sweetened-chocolate-cake','hot-fudge-on-the-bottom-cake'].includes(card.id)
            || (['single-piecrust','gluten-free-piecrust'].includes(card.id) && version.startsWith('gluten-free'));
          if(oilGrams || liquidSwap){
            const expected=liquidSwap?liquid:oilGrams+' g';
            if(!expected || amount('coconut-oil')!==expected) errors.push(version+' expected '+expected+' coconut oil, got '+amount('coconut-oil'));
            if(!card.querySelector('[data-custom]').hidden) errors.push(version+' preset showing Custom');
            if(!Array.from(card.querySelectorAll('.recipe-method-steps')).some(el=>!el.closest('[hidden]') && el.textContent.includes('coconut oil')))
              errors.push(version+' missing coconut oil in method');
            if(card.id==='new-york-style-crumb-cake' && amount('oil')!==liquid) errors.push('changed batter oil');
          }
          original.click();
          if(ingredients()!==before) errors.push(version+' reset changed ingredients');
        }
        return errors;
      });
      expect(failures,url).toEqual([]);
    }
    await page.setViewportSize({width:320,height:720});
    for(const width of [1280,360]){
      await page.setViewportSize({width,height:800});
      await page.goto(home);
      await expect(page.locator('#bl-communal-toggle,#bl-communal-menu')).toHaveCount(0);
      await page.locator('#bl-pages-toggle').click();
      await expect(page.locator('.bl-pages-menu a[aria-current="page"]')).toHaveAttribute('href',home);
    }
    const cycle = key => page.locator('li[data-ingredient="'+key+'"]:visible .ingredient-cycle');
    await page.setViewportSize({width:375,height:800});
    const originalForm=page.locator('[data-formulation="original"]');
    for (const slug of ['victoria-sandwich','sponge-drops']) {
      await page.goto(home+'/'+slug);
      for (const diet of ['original','vegan','gluten-free','gluten-free-vegan']) {
        await page.locator('[data-book-versions] [data-variant="'+diet+'"]').click();
        const vegan=diet.includes('vegan');
        const cream=vegan?'vegan-cream':'cream';
        const active=page.locator('.variant-panel:visible');
        const filling=active.locator('li[data-ingredient="fruit-jam"]:visible');
        await expect(filling.locator('.ing-link')).toHaveText('jam');
        await expect(filling.locator('.amt')).toHaveCount(0);
        await cycle('fruit-jam').click();
        await expect(originalForm).toHaveAttribute('aria-pressed','false');
        await expect(filling).toHaveCount(0);
        await expect(active.locator('li[data-ingredient="'+cream+'"]:visible .amt')).toHaveCount(0);
        await expect(active.locator('.recipe-method-steps')).toContainText(vegan?'whipped vegan cream':'whipped cream');
        await expect(active.locator('.recipe-method-steps')).not.toContainText('jam or');
        await cycle(cream).click();
        await expect(filling.locator('.ing-link')).toHaveText('jam');
        await expect(active.locator('.recipe-method-steps')).toContainText('sandwich with jam');
        if (slug==='victoria-sandwich') {
          await cycle('icing').click();
          await expect(active.locator('[data-cycle-preparation]')).toContainText('Grind');
          await cycle('fruit-jam').click();
          const announcement=page.locator('.ingredient-cycle-status');
          await expect(announcement).toContainText(vegan?'whipped vegan cream':'whipped cream');
          await page.evaluate(()=>{window.print=()=>{window.printRequested=true;};});
          await page.locator('.recipe-actions .print-btn').click();
          expect(await page.evaluate(()=>window.printRequested)).toBe(true);
          await expect(page.locator('.recipe-page.print-target')).toHaveCount(1);
          await page.emulateMedia({media:'print'});
          await expect(page.locator('.recipe-actions')).toBeHidden();
          await expect(active.locator('li[data-ingredient="'+cream+'"] .ing-link')).toBeVisible();
          await expect(active.locator('.recipe-method-steps')).toBeVisible();
          await expect(page.locator('.variant-panel:visible')).toHaveCount(1);
          await expect(page.locator('.ingredient-cycle:visible')).toHaveCount(0);
          await expect(page.locator('[data-save-choices]')).toBeHidden();
          await page.emulateMedia({media:'screen'});
          await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
          await expect(page.locator('.recipe-page.print-target')).toHaveCount(0);
          await originalForm.click();
          await expect(announcement).toHaveText('Original Recipe. Ingredient choices reset. '+await page.locator('[data-book-versions] [aria-selected="true"]').innerText()+'.');
          await expect(filling.locator('.ing-link')).toHaveText('jam');
          await expect(active.locator('li[data-ingredient="icing"]:visible .ing-link')).toHaveText('icing sugar');
          await expect(active.locator('[data-cycle-preparation]')).toBeEmpty();
        }
      }
    }
    await page.goto(home+'/classic-coconut-layer-cake');
    const layers=page.locator('.recipe-method-steps > li');
    await expect(layers.nth(8)).toContainText('Vanilla Frosting');
    await expect(layers.nth(9)).toContainText('remaining shredded coconut');
    await expect(layers.nth(9).locator('.method-amt-inject')).toContainText('2 cups');
    await expect(page.locator('[data-recipe-view-group="guidance"]')).not.toContainText('missing from page');
    await page.goto(home+'/sponge-sandwich');
    const sandwich=page.locator('.variant-panel:visible');
    await expect(sandwich.locator('li[data-ingredient="fruit-jam"] .ing-link')).toHaveText('jam');
    await cycle('fruit-jam').click();
    await expect(sandwich.locator('li[data-ingredient="jam"] .ing-link')).toHaveText('apricot jam');
    await expect(sandwich.locator('li[data-ingredient="cream"] .ing-link')).toHaveText('cream');
    await expect(sandwich.locator('li:is([data-ingredient="jam"],[data-ingredient="cream"]) .amt')).toHaveCount(0);
    for(const [slug,base,alt] of [
      ['vanilla-frosting','shortening','coconut-oil'],
      ['vanilla-ice-cream','almond','milk'],
      ['maple-glazed-carrot-cupcakes','carrotjuice','orangejuice'],
      ['creme-anglaise','oil','coconut-oil'],['peach-cobbler','oil','margarine'],['double-piecrust','shortening','margarine']]){
      await page.goto(home+'/'+slug);
      const source=page.locator('li[data-ingredient="'+base+'"]:visible .amt');
      const measure=await source.innerText();
      await cycle(base).click();
      await expect(page.locator('li[data-ingredient="'+alt+'"]:visible .amt')).toHaveText(measure);
      await cycle(alt).click();
      await expect(source).toHaveText(measure);
    }
    await page.goto(home+'/a-different-grumble');
    await page.locator('[data-formulation="original"]').click();
    for (const width of [320,355,390,1280,375]) {
      await page.setViewportSize({width,height:800});
      const tabs=await page.locator('[data-book-versions] button').evaluateAll(nodes=>nodes.map(button=>{
        const {x,y,width,height}=button.getBoundingClientRect();
        return {x,y,width,height,clipped:button.scrollWidth>button.clientWidth+1};
      }));
      expect(tabs).toHaveLength(4);
      const cols=width===1280?4:2;
      for(const [i,tab] of tabs.entries()){
        expect(tab.clipped).toBe(false);
        expect(tab.x+tab.width).toBeLessThanOrEqual(width);
        expect(Math.abs(tab.width-tabs[0].width)).toBeLessThan(1);
        expect(tab.height).toBe(tabs[0].height);
        expect(tab.x).toBe(tabs[i%cols].x);
        expect(tab.y).toBe(tabs[i-i%cols].y);
        if(i>=cols) expect(tab.y).toBeGreaterThan(tabs[0].y);
        if(i%cols) expect(tab.x).toBeGreaterThan(tabs[i-1].x);
      }
    }
    await expect(page.locator('li[data-ingredient="peaches"]:visible .amt')).toHaveText('4–5');
    await expect(page.locator('li[data-ingredient="almonds"]:visible .ing-link')).toHaveText('A few flaked almonds');
    for (const [fat,weight,name] of [['butter','75 g','butter'],['margarine','75 g','margarine'],['coconut-oil','60 g','firm coconut oil']]){
      const row=page.locator('li[data-ingredient="'+fat+'"]:visible');
      await expect(row.locator('.amt')).toHaveText(weight);
      await expect(row.locator('.ing-link')).toHaveText(fat==='margarine'?'margarine (block)':name);
      await row.locator('.book-info').click();
      const tip=page.locator('#book-tip');
      for(const label of ['Butter (original)','Margarine (block)','Firm coconut oil']) await expect(tip).toContainText(label);
      await expect(tip).toContainText('Refined oil has a neutral flavour. Virgin (unrefined) oil adds coconut flavour.');
      await expect(tip).toContainText('Firm coconut oil (suggested)');
      await expect(tip).toContainText('crisp, crumbly oat topping');
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
      await expect(page.locator('.variant-panel:visible .recipe-method-steps')).toContainText('Rub '+name+' into flour');
      await cycle(fat).click();
    }
    for (const diet of ['vegan','gluten-free-vegan','gluten-free','original']) {
      await page.locator('[data-book-versions] [data-variant="'+diet+'"]').click();
      const active=page.locator('.variant-panel:visible');
      const oil=active.locator('li[data-ingredient="coconut-oil"]:visible');
      const alternative=page.locator('[data-formulation="suggested"]');
      await alternative.click();
      await expect(alternative).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('[data-custom]')).toBeHidden();
      await expect(oil.locator('.amt')).toHaveText('60 g');
      await expect(active.locator('.recipe-method-steps')).toContainText('coconut oil');
      await originalForm.click();
      await expect(originalForm).toHaveAttribute('aria-pressed','true');
      if (diet.endsWith('vegan')) {
        await expect(oil.locator('.amt')).toHaveText('60 g');
      } else {
        await expect(active.locator('li[data-ingredient="butter"]:visible .amt')).toHaveText('75 g');
        await expect(active.locator('.recipe-method-steps')).toContainText('Rub butter');
      }
    }
    await cycle('brown').click();
    const sugars = page.locator('li[data-ingredient="sugar"]:visible');
    await expect(sugars.locator('.ing-link')).toHaveText('granulated sugar');
    await expect(sugars.locator('.amt')).toHaveText('23.75–47.5 g');
    await expect(page.locator('li[data-ingredient="molasses"]:visible .amt')).toHaveText('1.25–2.5 g');
    expect(await sugars.locator('.amt').evaluate(node=>{
      const range=document.createRange();
      range.selectNodeContents(node);
      return new Set([...range.getClientRects()].map(r=>r.top)).size;
    })).toBe(1);
    await cycle('sugar').click();
    await expect(page.locator('li[data-ingredient="molasses"]:visible')).toHaveCount(0);
    await expect(page.locator('li[data-ingredient="brown"]:visible .amt')).toHaveText('25–50 g');
    await page.setViewportSize({width:320,height:720});
    await page.goto(home+'/fruit-crumble');
    await page.locator('li[data-ingredient="margarine"]:visible .book-info').click();
    await expect(page.locator('#book-tip')).toContainText('Firm coconut oil (suggested)');
    await page.keyboard.press('Escape');
    for (const diet of ['gluten-free','gluten-free-vegan']) {
      await page.locator('[data-book-versions] [data-variant="'+diet+'"]').click();
      await page.locator('[data-formulation="original"]').click();
      const active = page.locator('.variant-panel:visible');
      const quantity = key => active.locator('li[data-ingredient="'+key+'"]:visible .amt');
      await expect(quantity('white-rice-flour')).toHaveText('66.5 g');
      await expect(quantity('cornflour')).toHaveText('28.5 g');
      await expect(quantity('powder')).toHaveText('5 g');
      await expect(quantity('xanthan')).toHaveCount(0);
      await expect(active.locator('.recipe-method-steps')).toContainText('white rice flour');
      await cycle('white-rice-flour').press('Enter');
      await expect(quantity('sorghum-flour')).toHaveText('66.5 g');
      await expect(active.locator('.recipe-method-steps')).toContainText('sorghum flour');
      await cycle('sorghum-flour').click();
      await expect(quantity('white-rice-flour')).toHaveText('66.5 g');
      await page.locator('[data-formulation="suggested"]').click();
      await expect(quantity('sorghum-flour')).toHaveText('66.5 g');
    }
    await page.goto(home+'/broccoli-quiche');
    const originalQuiche = page.locator('.variant-panel:visible');
    await expect(originalQuiche.locator('li[data-ingredient="dairy-milk"] .amt')).toHaveText('150 ml');
    await cycle('dairy-milk').click();
    await expect(originalQuiche.locator('li[data-ingredient="milk"] .ing-link')).toHaveText('unsweetened soya milk');
    await expect(originalQuiche.locator('li[data-ingredient="milk"] .amt')).toHaveText('150 ml');
    await cycle('milk').click();
    await expect(originalQuiche.locator('li[data-ingredient="oat-milk"] .ing-link')).toHaveText('unsweetened oat milk');
    await page.goto(home+'/broccoli-quiche?version=vegan');
    const quiche = page.locator('.variant-panel:visible');
    const amounts = quiche.locator('li .amt');
    const initialAmounts = await amounts.allTextContents();
    await cycle('milk').click();
    await expect(quiche.locator('li[data-ingredient="oat-milk"] .ing-link')).toHaveText('unsweetened oat milk');
    await expect(quiche.locator('.recipe-method-steps')).toContainText('oat milk');
    expect(await amounts.allTextContents()).toEqual(initialAmounts);
    await page.locator('.recipe-adjustments-toggle').click();
    const units = page.locator('select.measure-select');
    await units.selectOption('cups', {force:true});
    await expect(quiche.locator('li[data-ingredient="oat-milk"] .amt')).toHaveText('¼ cup');
    for(const id of ['oat-milk','almond','rice']){
      await cycle(id).click();
      await expect(units).toHaveValue('cups');
    }
    await expect(quiche.locator('li[data-ingredient="milk"] .amt')).toHaveText('¼ cup');
    await units.selectOption('weight', {force:true});
    await expect(quiche.locator('li[data-ingredient="milk"] .amt')).toHaveText('60 g');
    await expect(quiche.locator('li[data-ingredient="tofu"] .amt')).toHaveText('250 g');
    await expect(quiche.locator('li[data-ingredient="onion"] .amt')).toHaveText('110 g');
    await units.selectOption('volume', {force:true});
    await expect(quiche.locator('li[data-ingredient="shortcrust-pastry"] .amt')).toHaveText('350 ml');
    await expect(quiche.locator('li[data-ingredient="shortcrust-pastry"]')).toContainText('flour basis');
    await expect(quiche.locator('li[data-ingredient="cornflour"] .amt')).toHaveText('37.5 ml');
    await page.locator('.scale-toggle').click();
    await page.locator('select.scale-ingredient-select').selectOption({label:'cornflour'}, {force:true});
    await page.locator('select.scale-unit-select').selectOption('tbsp', {force:true});
    await page.locator('input.scale-amount-input').fill('5');
    await page.locator('.scale-apply').click();
    await expect(quiche.locator('li[data-ingredient="cornflour"] .amt')).toHaveText('75 ml');
    await units.selectOption('weight', {force:true});
    await expect(quiche.locator('li[data-ingredient="cornflour"] .amt')).toHaveText('40 g');
    await cycle('milk').click();
    await expect(quiche.locator('li[data-ingredient="oat-milk"] .amt')).toHaveText('120 g');
    await page.goto(home+'/eclairs');
    const choux = page.locator('.variant-panel:visible li[data-ingredient="choux-pastry"]');
    await expect(choux).toContainText('flour basis');
    await expect(page.locator('.variant-panel:visible .method-amt-inject').filter({hasText:'Choux Pastry'})).toContainText('flour basis');
    await page.locator('.variant-tab[data-variant="gluten-free"]').click();
    await expect(page.locator('.variant-panel:visible')).toContainText('pierce the baked shells');
    await page.goto(home+'/choux-pastry');
    await page.locator('.variant-tab[data-variant="gluten-free-vegan"]').click();
    const chouxMix = page.locator('.variant-panel:visible');
    for(const [key, grams] of [['white-rice-flour',60],['cornflour',25],['tapioca-starch',15],['xanthan',0.75]]) {
      await expect(chouxMix.locator('li[data-ingredient="'+key+'"]:visible .amt')).toHaveText(grams+' g');
    }
    await expect(page.locator('.variant-panel:visible')).toContainText('aquafaba mixture gradually');
    await page.goto(home+'/agave-sweetened-chocolate-cake');
    await cycle('agave').click();
    await expect(page.locator('.recipe-method-steps')).toContainText('maple syrup');
    await cycle('maple').click();
    for(const width of [320,360,412]){
      await page.setViewportSize({width,height:760});
      for(const id of ['milk','almond','rice','oat-milk']){
        const milk = page.locator('li[data-ingredient="'+id+'"]');
        const link = milk.locator('.ing-link');
        await expect(link).toHaveCSS('font-weight','400');
        const name = await link.boundingBox();
        const info = await milk.locator('.milk-info').boundingBox();
        expect(Math.abs(name.y-info.y)).toBeLessThan(12);
        await cycle(id).click();
      }
      expect(await page.locator('.recipe-ingredient-name a').evaluateAll(links=>links.every(a=>getComputedStyle(a).fontWeight==='400'))).toBe(true);
    }
    await page.setViewportSize({width:320,height:720});
    await page.goto(home+'/new-york-style-crumb-cake');
    await cycle('vinegar').click();
    await expect(page.locator('[data-cycle-word="vinegar"]')).toHaveText('lemon juice');
    await expect(page.locator('li[data-ingredient="juice"] .ing-link')).toHaveAttribute('href',library+'/lemon-juice');
    await expect(page.locator('.method-amt-inject').filter({hasText:'lemon juice'})).toBeVisible();
    await cycle('juice').press('Enter');
    await cycle('cider').click();
    await expect(cycle('vinegar')).toBeVisible();
    await page.locator('.recipe-adjustments-toggle').click();
    await page.locator('.recipe-control-row--batch input').fill('2');
    await page.locator('button.batch-apply').click();
    await cycle('margarine').click();
    await expect(page.locator('li[data-ingredient="coconut-oil"] .amt')).toHaveText('180.8 g');
    await expect(page.locator('[data-cycle-word="margarine"]')).toHaveText('coconut oil');
    await page.locator('button.reset').click();
    await expect(page.locator('li[data-ingredient="coconut-oil"] .amt')).toHaveText('90.4 g');
    await cycle('coconut-oil').click();
    await expect(page.locator('li[data-ingredient="margarine"] .amt')).toHaveText(/½ cups?/);
    await cycle('milk').click();
    await expect(cycle('almond')).toBeVisible();
    expect(await page.locator('.bl-scroll').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    await page.goto(home+'/rest-and-be-thankful-chocolate-cake');
    const cakePanel=page.locator('.variant-panel:visible');
    const topping=key=>cakePanel.locator('li[data-ingredient="'+key+'"] .amt');
    await expect(topping('chocolate')).toHaveCount(0);
    await expect(cakePanel.locator('li[data-ingredient="chocolate"] .ing-link')).toHaveText('Icing or melted chocolate');
    await page.goto(home+'/rest-and-be-thankful-chocolate-cake?version=vegan');
    await expect(topping('vegan-chocolate')).toHaveCount(0);
    await cycle('cider').click();
    await cycle('coconut-oil').click();
    await expect(cycle('vegan-butter')).toBeFocused();
    await expect(page.locator('.recipe-method-steps:visible')).toContainText('lemon juice');
    await expect(topping('vegan-chocolate')).toHaveCount(0);
    await page.locator('.recipe-adjustments-toggle').click();
    await page.locator('.recipe-control-row--batch input').fill('2');
    await page.locator('button.batch-apply').click();
    await expect(topping('vegan-chocolate')).toHaveCount(0);
    await expect(topping('vegan-butter')).toHaveText('350 g');
    await page.locator('button.reset').click();
    await expect(topping('vegan-chocolate')).toHaveCount(0);
    await expect(topping('vegan-butter')).toHaveText('175 g');
    await page.goto(home+'/shortcrust-pastry?version=vegan');
    await page.locator('li[data-ingredient="coconut-oil"]:visible .book-info').click();
    await expect(page.locator('#book-tip')).toContainText('Refined oil has a neutral flavour. Virgin (unrefined) oil adds coconut flavour.');
    await page.keyboard.press('Escape');
    await cycle('coconut-oil').click();
    await expect(cycle('margarine')).toBeVisible();
    await expect(page.locator('.variant-panel:visible')).not.toContainText('extra unsweetened soya milk');
    await page.goto(home+'/pupcakes');
    await expect(page.locator('.ingredient-cycle')).toHaveCount(0);
    await page.goto(home+'/chocolate-babka');
    await expect(cycle('margarine')).toHaveCount(0);
    async function checkCard(selector) {
      const card = page.locator(selector).first();
      await expect(card).toBeVisible();
      await expect(card).toHaveCSS('background-image','none');
      await expect(card).toHaveCSS('background-color','rgb(245, 194, 115)');
    }
    await page.setViewportSize({width:375,height:760});
    await page.goto(home);
    const author=page.locator('.book-author.susan').first();
    await expect(author.locator('svg')).toBeVisible();
    await author.click();
    await expect(page.locator('#book-tip')).toContainText('Susan Over');
    await page.goto(home+'/single-piecrust');
    const switcher=page.locator('.recipe-option-strip [data-book-versions]');
    await switcher.locator('[data-variant="gluten-free-vegan"]').click();
    await expect(page.locator('article.recipe h1')).toHaveText('Gluten-Free Piecrust');
    await expect(page.locator('.variant-panel:visible')).toHaveCount(1);
    await expect(page).toHaveURL(new RegExp(gf+'$'));
    await switcher.locator('[data-variant="original"]').click();
    await expect(page.locator('article.recipe h1')).toHaveText('Single Piecrust');
    await page.goto(home+'/almond-slices');
    await switcher.locator('[data-variant="vegan"]').click();
    const panel = page.locator('.variant-panel:visible');
    await expect(panel.locator('li[data-ingredient="soya-yoghurt"]')).toBeVisible();
    await expect(panel.locator('li[data-ingredient="egg"]')).toHaveCount(0);
    await panel.locator('[data-panel="oil"]').first().click();
    await expect(panel.locator('li[data-ingredient="coconut-oil"]')).toBeVisible();
    await expect(panel.locator('a.ing-link[data-ingredient="shortcrust-pastry"]')).toHaveAttribute('href',home+'/shortcrust-pastry?version=vegan&fat=oil');
    await switcher.locator('[data-variant="original"]').click();
    await expect(panel.locator('li[data-ingredient="egg"]')).toBeVisible();
    for(const recipe of ['merry-muffins','a-different-grumble','mixed-berry-mess','merry-muffins']){
      await page.goto(home+'/'+recipe);
      const active=page.locator('.variant-panel:visible');
      await switcher.evaluate(el=>{
        for(const v of ['vegan','vegan','original','vegan']){
          el.querySelector('[data-variant="'+v+'"]').click();
        }
      });
      await expect(active).toHaveCount(1);
      await expect(active).toContainText('Vegan adaptation');
      await expect(active.locator('.method-amt').first()).toBeVisible();
      await switcher.locator('[data-variant="original"]').click();
      await expect(active).not.toContainText('Vegan adaptation');
      await switcher.locator('[data-variant="vegan"]').click();
      await expect(active).toContainText('Vegan adaptation');
    }
    await expect(page.locator('li[data-ingredient="coconut-oil"]:visible')).toBeVisible();
    await page.locator('.milk-info:visible').click();
    await expect(page.locator('#book-tip')).toContainText('Oat milk');
    await panel.locator('[data-panel="butter"]').first().click();
    await expect(page.locator('li[data-ingredient="vegan-butter"]:visible')).toBeVisible();
    await expect(page.locator('li[data-ingredient="coconut-oil"]:visible')).toHaveCount(0);
    await expect(page.locator('.recipe-method-steps:visible')).toContainText('melted vegan butter');
    await page.reload();
    await expect(page.locator('.recipe-method-steps:visible')).toContainText('melted vegan butter');
    // A single-panel recipe reuses the same static disclosure.
    await page.setViewportSize({width:320,height:640});
    await page.goto(home+'/chocolate-peanut-butter-fudge');
    const toggle = page.locator('.recipe-adjustments-toggle');
    await expect(toggle).toHaveCount(1);
    await expectAdjustmentKeys(page.locator('.recipe-page:visible'));
    await toggle.click();
    const apply = page.locator('button.batch-apply');
    const row = page.locator('.recipe-control-row--batch');
    for (const width of [320,360,390,768]) {
      await page.setViewportSize({width,height:640});
      await expect(apply).toBeVisible();
      const bounds = await row.boundingBox();
      const button = await apply.boundingBox();
      expect(button.x).toBeGreaterThanOrEqual(Math.max(0,bounds.x)-1);
      expect(button.x+button.width).toBeLessThanOrEqual(Math.min(width,bounds.x+bounds.width)+1);
      if (width <= 720) {
        const number = await row.locator('.bl-number').boundingBox();
        expect(button.y).toBeGreaterThanOrEqual(number.y+number.height);
        expect(Math.abs(button.width-bounds.width)).toBeLessThan(1);
      }
    }
    await page.setViewportSize({width:320,height:640});
    await row.locator('input').fill('2');
    await apply.click();
    const peanut = page.locator('li[data-ingredient="peanut"] .amt');
    await expect(peanut).toHaveText('2 cups');
    await page.locator('button.reset').click();
    await expect(peanut).toHaveText('1 cup');
    await toggle.click();
    await expect(page.locator('.recipe-adjustments-panel')).toBeHidden();

    for (const width of [375,768,1366]) {
      await page.setViewportSize({width,height:800});
      await page.goto(home);
      const gradient = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundImage);
      expect(gradient.match(/rgb\([^)]+\)/g)).toEqual([
        'rgb(201, 113, 73)', 'rgb(237, 153, 92)', 'rgb(245, 194, 115)',
        'rgb(237, 153, 92)', 'rgb(201, 113, 73)'
      ]);
      for (const selector of ['.bl-homebar', '.hero', '#bl-pages-toggle']) {
        await expect(page.locator(selector)).toHaveCSS('background-image', gradient);
      }
      await checkCard('main > .card');
      await page.locator('.hero .tabs .tab').last().click();
      await expect(page).toHaveURL(new RegExp(library+'$'));
      await expect(page.locator('.food-ingredient-record')).toHaveCount(264);
      await checkCard('.food-ingredient-record');
      await page.selectOption('#ingredientFilter','chloe-os',{force:true});
      await expect(page.locator('#ingredientRecipeLink a')).toBeVisible();
      await expect(page.locator('.food-ingredient-record:visible')).toHaveCount(19);
      await page.locator('#ingredientSearch').fill('xanthan');
      await expect(page.locator('.food-ingredient-record:visible')).toHaveCount(1);
      await page.locator('#clearIngredientFilter').click();
      await expect(page.locator('.food-ingredient-record:visible')).toHaveCount(264);
      await page.locator('#xanthan h3 a').click();
      await page.waitForURL('**/ingredient-library/xanthan-gum');
      await page.reload();
      await expect(page.locator('main h1')).toHaveText('Xanthan gum');
      await checkCard('.food-ingredient-record');
      await expect(page.locator('.ingredient-detail-section')).toHaveCount(4);
      expect(await page.locator('.bl-scroll').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      await page.locator('.food-ingredient-record a').filter({hasText:'Chloe'}).click();
      await expect(page.locator('#ingredients')).toBeVisible();
      await expect(page.locator('.hero .tabs .tab')).toHaveText(['Recipes','Ingredient Library']);
      await page.locator('.recipe-info-view-link').click();
      await expect(page.locator('#ingredientFilter')).toHaveValue('chloe-os');
      await page.reload();
      await expect(page.locator('#ingredientFilter')).toHaveValue('chloe-os');
      await page.locator('#ingredientRecipeLink a').click();
      await expect(page.locator('main h1')).toHaveText('Chloe O’s');
      await page.locator('.hero .tabs .tab').last().click();
      await expect(page.locator('#ingredientFilter')).toHaveValue('all');
      await expect(page.locator('#ingredientRecipeLink a')).toHaveCount(0);
      await page.locator('.hero .tabs .tab').first().click();
      const search = page.locator('#recipeSearch');
      const authorFilter=page.locator('select.recipe-filter');
      await expect(authorFilter.locator('optgroup').first()).toHaveAttribute('label','By Author');
      await expect(authorFilter.locator('optgroup').nth(1)).toHaveAttribute('label','Food type');
      await expect(authorFilter.locator('option[value=""]')).toHaveAttribute('hidden','');
      for(const [name,count] of [['Jolinda Hackett with Lorena Novak Bull, RD',42],['Chloe Coscarelli',40],['Susan Over',18],['Be-Ro',83]]){
        await authorFilter.selectOption('author:'+name,{force:true});
        await expect(page.locator('.recipe-open:visible')).toHaveCount(count);
        await expect(page.locator(`.recipe-overview-row[data-author="${name}"]:visible`)).toHaveCount(count);
      }
      await search.fill('chocolate chip cookies');
      await expect(page.locator('.recipe-open:visible')).toHaveAttribute('href',home+'/be-ro-chocolate-chip-cookies');
      await page.locator('.recipe-clear').click();
      await expect(page.locator('.recipe-open:visible')).toHaveCount(183);
      const marked = page.locator('.recipe-overview-row').filter({has:page.getByRole('img',{name:'To try'})});
      await expect(marked.locator('.recipe-open')).toHaveText(['Agave-Sweetened Chocolate Cake','Green and Black Olive Tapenade','Lemon Thyme Tea Cookies']);
      for (const item of await marked.all()) {
        const marker = item.getByRole('img',{name:'To try'});
        await expect(marker).toHaveText('?');
        const title = await item.locator('.recipe-open').boundingBox();
        const mark = await marker.boundingBox();
        const oven = await item.getByRole('img',{name:(await item.innerText()).includes('Tapenade')?'Blend':'Oven'}).boundingBox();
        expect(mark.x).toBeGreaterThanOrEqual(title.x+title.width-1);
        const kind = await item.locator('.recipe-kind').boundingBox();
        expect(oven.x).toBeGreaterThan(kind.x+kind.width);
        expect(mark.x).toBeGreaterThan(oven.x+oven.width);
        const row = await item.boundingBox();
        expect(Math.abs(mark.x+mark.width-row.x-row.width)).toBeLessThan(2);
      }
      await page.locator('select.recipe-filter').selectOption('trial',{force:true});
      await expect(page.locator('.recipe-open:visible')).toHaveCount(3);
      await page.locator('select.recipe-sort').selectOption('za',{force:true});
      await expect(page.locator('.recipe-open:visible').first()).toHaveText('Lemon Thyme Tea Cookies');
      await search.fill('chocolate');
      await expect(page.locator('.recipe-open:visible')).toHaveText('Agave-Sweetened Chocolate Cake');
      await page.locator('.recipe-clear').click();
      await page.locator('select.recipe-sort').selectOption('',{force:true});
      await expect(search).toHaveValue('');
      await search.fill('thyme');
      for(const title of ['Lemon Thyme Tea Cookies','Barley Vegetable Soup']) await expect(page.locator('.recipe-open:visible').filter({hasText:title})).toBeVisible();
      await search.fill('chickpeas');
      for(const title of ['Vol-au-Vent','Roasted Red Pepper Hummus','Kidney Bean and Chickpea Salad']) await expect(page.locator('.recipe-open:visible').filter({hasText:title})).toBeVisible();
      await search.fill('watercress');
      await expect(page.locator('.recipe-overview-row:visible')).toHaveCount(0);
      await search.fill("Chloe O's");
      await expect(page.locator('.recipe-overview-row:visible')).toHaveCount(1);
      await search.fill('');
      await expect(page.locator('.recipe-overview-row:visible')).toHaveCount(183);
      await search.fill('COCOA vanilla');
      await expect(page.locator('.recipe-overview-row:visible').filter({hasText:'Chloe'}).getByRole('img',{name:'Oven'})).toBeVisible();
      await page.locator('.recipe-open').filter({hasText:'Chloe'}).click();
      await expect(page.locator('main h1')).toHaveText('Chloe O’s');
      await page.reload();
      await expect(page.locator('.recipe-method-steps')).toBeVisible();
      await checkCard('main > .card');
      await checkCard('.recipe-page');
      const steps = page.locator('.recipe-method-steps > li');
      const flourTag = steps.first().locator('.method-amt').filter({hasText:'plain flour'});
      await expect(flourTag).toBeVisible();
      await expect(flourTag).toContainText('1¼ cups');
      await expect(steps).toHaveCount(9);
      const checkTags = async counts => {
        for (const [i,count] of counts.entries()) {
          await expect(steps.nth(i).locator('.method-amt')).toHaveCount(count);
        }
      };
      await checkTags([2,3,3,0,0,0,2,2,0]);
      await expect(steps.nth(6).locator('.method-amt-inject')).toContainText('shortening');
      await expect(steps.nth(7).locator('.method-amt-inject')).toContainText('icing sugar');
      const original = page.locator('.variant-tab[data-variant="original"]');
      const glutenFree = page.locator('.variant-tab[data-variant="gluten-free-vegan"]');
      await expect(original).toHaveAttribute('aria-selected','true');
      await expect(page.locator('li[data-ingredient="xanthan"]')).toBeHidden();
      const checkSpoons = async () => {
        for (const unit of ['tsp','tbsp']) {
          const quantities = page.locator('li:visible .amt[data-base-unit="'+unit+'"]');
          const labels = await quantities.allTextContents();
          expect(labels.length).toBeGreaterThan(0);
          for(const label of labels) expect(label.trim().endsWith(' '+unit)).toBe(true);
          await expect(steps.locator('.method-amt').filter({hasText:new RegExp('\\b'+unit+'\\b')}).first()).toBeVisible();
        }
      };
      await checkSpoons();
      const flour = page.locator('li[data-ingredient="flour"] .amt');
      await expect(flour).toHaveText('1¼ cups');
      await page.locator('.recipe-adjustments-toggle').click();
      const batch = page.locator('input.multiplier-input');
      await batch.fill('2');
      await batch.press('Enter');
      await expect(flour).toHaveText(/2(?:½| ½|\.5) cups/);
      await checkSpoons();
      const measurement = page.locator('select.measure-select');
      await measurement.selectOption('weight', {force:true});
      await batch.press('Enter');
      await expect(flour).toHaveText('300 g');
      await expect(flourTag).toContainText('300 g');
      await measurement.selectOption('volume', {force:true});
      await batch.press('Enter');
      await expect(flour).toHaveText('600 ml');
      await expect(flourTag).toContainText('600 ml');
      await page.locator('button.reset').click();
      await checkSpoons();
      await expect(flour).toHaveText('1¼ cups');
      await page.locator('.scale-toggle').click();
      await page.locator('select.scale-ingredient-select').selectOption({label:'plain flour'}, {force:true});
      await page.locator('select.scale-unit-select').selectOption('g', {force:true});
      await page.locator('input.scale-amount-input').fill('300');
      await page.locator('.scale-apply').click();
      await expect(flour).toHaveText(/2(?:½| ½|\.5) cups/);
      await glutenFree.click();
      await expect(glutenFree).toHaveAttribute('aria-selected','true');
      await expect(flour).toBeHidden();
      // 2½ Family Kitchen cups of plain flour give 300 g across the three components.
      for(const [key, grams] of [['white-rice-flour',180],['cornflour',75],['tapioca-starch',45]]) {
        await expect(page.locator('li[data-ingredient="'+key+'"]:visible .amt')).toHaveText(grams+' g');
      }
      await checkTags([5,3,3,0,0,0,2,2,0]);
      await expect(steps.first()).toContainText('xanthan gum');
      await expect(steps.first().locator('.method-amt-inject')).toContainText('white rice flour');
      const options = page.locator('select.scale-ingredient-select option');
      expect(await options.allTextContents()).toContain('xanthan gum');
      expect(await options.allTextContents()).not.toContain('plain flour');
      expect(await page.locator('.bl-scroll').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      await original.click();
      await checkTags([2,3,3,0,0,0,2,2,0]);
      await expect(flourTag).toContainText('2½ cups');
      expect(await options.allTextContents()).not.toContain('xanthan gum');
      await page.goBack({waitUntil:'commit'});
      await expect(page.locator('#recipeSearch')).toBeVisible();
      await page.goForward({waitUntil:'commit'});
      await expect(page.locator('main h1')).toBeVisible();
      await page.locator('li[data-ingredient="flour"] a').click();
      await expect(page.locator('main h1')).toHaveText('Plain flour');
    }
    await page.goto(home);
    await page.locator('#recipeSearch').fill('sprinkles');
    await expect(page.locator('.recipe-open:visible')).toHaveText('Animal Cookies');
    const icingPath = home+'/cookie-icing';
    for (const parent of ['animal-cookies','sugar-cookies']) {
      const url = home+'/'+parent;
      expect(recordPages.get(library+'/cookie-icing')).toContain(url+'"');
      await page.goto(url);
      const ingredient = page.locator('li[data-ingredient="cookie-icing"] a');
      const instruction = page.locator('.recipe-method-steps a[href="'+icingPath+'"]');
      await expect(ingredient).toHaveAttribute('href',icingPath);
      await expect(instruction).toHaveText('Cookie Icing');
      await page.locator('[data-recipe-subtab="show-all"]').click();
      for (const link of [ingredient, instruction, page.locator('[data-recipe-view-group="guidance"] a[href="'+icingPath+'"]')]) {
        await expect(link).toHaveCSS('font-weight',link === ingredient ? '400' : '700');
        await expect(link).toHaveCSS('text-decoration-line','underline');
        await expect(link).toHaveAccessibleName('Cookie Icing (Recipe)');
      }
      const flourLink = page.locator('li[data-ingredient="flour"] a').first();
      await expect(flourLink).toHaveCSS('font-weight','400');
      await expect(flourLink).not.toHaveAccessibleName(/\(Recipe\)/);
      await expect(page.locator('.recipe-method-steps')).not.toContainText('(Recipe)');
      await expect(page.locator('[data-recipe-view-group="guidance"] a[href="'+icingPath+'"]')).toHaveText('Cookie Icing');
      if (parent==='sugar-cookies') await expect(page.locator('li[data-ingredient="cookie-icing"]')).toContainText('optional');
      await ingredient.click();
      await expect(page.locator('main h1')).toHaveText('Cookie Icing');
      await page.goBack({waitUntil:'commit'});
      await instruction.click();
      await expect(page.locator('main h1')).toHaveText('Cookie Icing');
    }
    await page.goto(library+'/cookie-icing');
    await expect(page.getByRole('link',{name:'Make Cookie Icing (Recipe)'})).toHaveAttribute('href',icingPath);
    await page.goto(home+'/sugar-cookies');
    await expect(page.locator('li[data-ingredient="water"] .amt')).toContainText(/3.*4/);
    await page.locator('.variant-tab[data-variant="gluten-free-vegan"]').click();
    await expect(page.locator('li[data-ingredient="xanthan"] .amt')).toContainText('½');
    await page.locator('.recipe-info-view-link').click();
    await expect(page.locator('#ingredientFilter')).toHaveValue('sugar-cookies');
    await expect(page.locator('#shortening')).toBeHidden();
    await expect(page.locator('#water')).toBeVisible();
    await page.goto(home+'/chocolate-babka');
    await expect(page.locator('.recipe-method-steps > li')).toHaveCount(18);
    await expect(page.locator('.recipe-method-steps')).toContainText('40–45 minutes');
    const riseTips = page.locator('.recipe-step-tip').filter({hasText:'Rising dough'});
    await expect(riseTips).toHaveCount(2);
    await expect(page.locator('.recipe-method-steps > li').nth(10).locator('summary')).toContainText('Rising dough');
    await expect(page.locator('.recipe-method-steps > li').nth(15).locator('summary')).toHaveCount(2);
    await riseTips.first().locator('summary').click();
    await expect(riseTips.first().locator('p')).toBeVisible();
    await expect(riseTips.last().locator('p')).toBeHidden();
    await page.keyboard.press('Enter');
    await expect(riseTips.first().locator('p')).toBeHidden();
    await expect(page.locator('[data-recipe-view-group="guidance"]')).toContainText('In a cold kitchen');
    await page.locator('.variant-tab[data-variant="gluten-free-vegan"]').click();
    const rest = page.locator('.recipe-method-steps > li').nth(10);
    await expect(rest.locator('.recipe-method-action')).toHaveText('Rest the dough.',{useInnerText:true});
    await expect(rest.locator('summary')).toBeHidden();
    await expect(page.locator('li[data-ingredient="psyllium"]:visible .amt')).toHaveText('10 g');
    await page.goto(home+'/lemon-thyme-tea-cookies');
    await expect(page.locator('li[data-ingredient="flour"] .amt')).toHaveText('1¾ cups');
    await expect(page.locator('li[data-ingredient="thyme"] .amt')).toHaveText('2 tsp');
    await expect(page.locator('li[data-ingredient="zest"] .amt')).toHaveText('4 tbsp');
    await page.goto(home+'/agave-sweetened-chocolate-cake');
    await expect(page.locator('li[data-ingredient="agave"] .amt')).toHaveText('1 cup');
    await page.locator('.variant-tab[data-variant="gluten-free-vegan"]').click();
    await expect(page.locator('li[data-ingredient="xanthan"] .amt')).toHaveText('¾ tsp');
    await page.goto(home+'/lemon-bars');
    await expect(page.locator('.recipe-method-steps')).toContainText('8 hours');
    await page.goto(home+'/new-york-style-crumb-cake');
    await page.locator('.variant-tab[data-variant="gluten-free-vegan"]').click();
    await expect(page.locator('li[data-ingredient="white-rice-flour"]:visible')).toHaveCount(2);
    await expect(page.locator('li[data-ingredient="xanthan"]:visible')).toHaveCount(1);
    await expect(page.locator('.recipe-method-steps > li').nth(4)).toContainText('xanthan gum');
    await expect(page.locator('.recipe-method-steps > li').first()).not.toContainText('xanthan gum');
    await expect(page.locator('[data-recipe-view-group="guidance"]')).not.toContainText('one month');
    await page.goto(home+'/cookie-icing');
    await expect(page.locator('li[data-ingredient="water"] .amt')).toContainText(/4.*5/);
    // Emulate only the account boundary. The real resource path is checked separately.
    let revision=0;
    const settings={view:'original',selections:{}};
    await page.route('**/api/me.php',route=>route.fulfill({json:{ok:true,authed:true,name:'Fixture'}}));
    await page.route('**/systems/baseline-recipe-box/api/settings.php',route=>{
      if(route.request().method()==='POST'){
        const update=route.request().postDataJSON();
        expect(update.expectedRevision).toBe(revision++);
        if(update.view) settings.view=update.view;
        else if(Object.keys(update.values).length) settings.selections[update.slot]=update.values;
        else delete settings.selections[update.slot];
      }
      return route.fulfill({json:{ok:true,settings,revision}});
    });
    await page.goto(home+'/broccoli-quiche?version=vegan');
    await page.locator('[data-book-settings]').click();
    const preference=page.locator('[data-book-default]');
    await expect(preference).toBeEnabled();
    await preference.selectOption('suggested',{force:true});
    await expect(page.locator('[data-save-status]')).toHaveText('Saved.');
    await page.reload();
    const suggested=page.locator('[data-formulation="suggested"]');
    await expect(suggested).toHaveAttribute('aria-pressed','true');
    const custom=page.locator('[data-custom]');
    await expect(custom).toBeHidden();
    const appearance = async el => {
      // The saved preset fades in after its settings load. Compare settled styles.
      await Promise.allSettled(el.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished));
      const s=getComputedStyle(el);
      return [s.fontSize,s.fontWeight,s.color,s.backgroundColor,s.backgroundImage,s.borderColor];
    };
    const selectedStyle=await suggested.evaluate(appearance);
    await cycle('milk').click();
    await expect(custom).toBeVisible();
    await expect(custom).toHaveRole('status');
    await expect(custom).toHaveText('Custom');
    await expect(page.locator('[data-formulation][aria-pressed="true"]')).toHaveCount(0);
    expect(await custom.evaluate(appearance)).toEqual(selectedStyle);
    expect(await custom.evaluate(el=>el.tabIndex)).toBe(-1);
    await expect(custom).toHaveCSS('pointer-events','none');
    const previousSize=page.viewportSize();
    for(const width of [320,355,390,768,1280]){
      await page.setViewportSize({width,height:800});
      const [left,right,state]=await Promise.all([originalForm,suggested,custom].map(el=>el.boundingBox()));
      expect(Math.abs(state.x-left.x)).toBeLessThan(1);
      expect(Math.abs(state.x+state.width-right.x-right.width)).toBeLessThan(1);
      expect(state.x+state.width).toBeLessThanOrEqual(width);
      expect(state.y).toBeGreaterThanOrEqual(left.y+left.height);
      expect(Math.abs(state.height-right.height)).toBeLessThan(1);
    }
    await page.setViewportSize(previousSize);
    await page.locator('[data-save-choices]').click();
    await expect(page.locator('[data-save-status]')).toHaveText('Saved.');
    expect(settings.selections['broccoli-quiche:vegan:suggested']).toEqual({'plant-milk':'oat-milk'});
    await page.reload();
    await expect(cycle('oat-milk')).toBeVisible();
    await expect(custom).toBeVisible();
    await suggested.click();
    await expect(custom).toBeHidden();
    await expect(cycle('milk')).toBeVisible();
    await page.locator('[data-save-choices]').click();
    await expect(page.locator('[data-save-status]')).toHaveText('Saved.');
    expect(settings.selections).toEqual({});
    await page.reload();
    await expect(suggested).toHaveAttribute('aria-pressed','true');
    await expect(cycle('milk')).toBeVisible();
    await expect(custom).toBeHidden();
    for(const v of ['gluten-free-vegan','gluten-free','original','vegan']){
      await switcher.locator('[data-variant="'+v+'"]').click();
      await expect(page.locator('.variant-panel:visible')).toHaveCount(1);
      for(const view of ['original','suggested']){
        await page.locator('[data-formulation="'+view+'"]').click();
        await expect(switcher.locator('[aria-selected="true"]')).toHaveAttribute('data-variant',v);
        await expect(custom).toBeHidden();
      }
    }
    await switcher.locator('[data-variant="gluten-free-vegan"]').click();
    await page.locator('[data-formulation="original"]').click();
    await cycle('milk').click();
    await expect(page.locator('li[data-ingredient="oat-milk"]:visible .ing-link')).toHaveText('certified gluten-free unsweetened oat milk');
    await page.setViewportSize({width:390,height:760});
    await page.goto(home+'/shortbread-fingers');
    await page.locator('[data-formulation="original"]').click();
    await cycle('butter').click();
    const oil = page.locator('li[data-ingredient="coconut-oil"]:visible');
    await expect(oil.locator('.ing-link')).toHaveText('firm coconut oil');
    await expect(oil.locator('.amt')).toHaveText('140 g');
    await expect(page.locator('.variant-panel:visible .recipe-method-steps')).toContainText('Rub firm coconut oil');
    await cycle('coconut-oil').click();
    await expect(page.locator('li[data-ingredient="butter"]:visible .amt')).toHaveText('175 g');
    await expect(page.locator('.variant-panel:visible .recipe-method-steps')).toContainText('Rub butter');
    await page.goto(home+'/blondies');
    await expect(suggested).toHaveAttribute('aria-pressed','true');
    await cycle('brown').click();
    const syrup=page.locator('li[data-ingredient="molasses"] .amt');
    await expect(syrup).toBeVisible();
    const single = await syrup.innerText();
    await page.locator('.recipe-adjustments-toggle').click();
    await page.locator('.recipe-control-row--batch input').fill('2');
    await page.locator('button.batch-apply').click();
    await expect(syrup).toHaveText('15.975 g');
    const weight=await syrup.innerText();
    for(const unit of ['volume','cups','weight','standard'])
      await page.locator('select.measure-select').selectOption(unit,{force:true});
    await expect(syrup).toHaveText(weight);
    expect(single).not.toBe(weight);
    await page.locator('button.reset').click();
    await expect(page.locator('.recipe-control-row--batch input')).toHaveValue('1');
    await expect(syrup).toHaveText(single);
    await suggested.click();
    await expect(syrup).toHaveCount(0);
  } finally {
    fs.rmSync(root,{recursive:true,force:true});
  }
});

for(const [section,name,ingredient] of [
  ['baseline-food-approach','Aubergine','cashews'],
  ['baseline-natural-skincare','Nurturing Glow','shea']
]){
  test(section+' searches recipe names and ingredients', async ({page})=>{
    for(const width of [375,1366]){
      await page.setViewportSize({width,height:800});
      const response=await page.goto('/'+section+'/recipes');
      await expect(page.locator('script[src*="ingredient-cycles"]')).toHaveCount(1);
      await expect(page.locator('[data-ingredient-cycles]')).toHaveCount(section==='baseline-food-approach'?11:1);
      checkSpoonLabels(await response.text());
      const search=page.locator('#recipeSearch');
      const rows=page.locator('.recipe-overview-row:visible');
      await expect(search).toBeVisible();
      const count=await rows.count();
      expect(count).toBeGreaterThan(1);
      await search.fill('zzznosuchrecipe');
      await expect(rows).toHaveCount(0);
      await expect(page.locator('.recipe-main .catalogue-search [role="status"]')).toBeVisible();
      await search.fill(ingredient);
      await expect(rows.filter({hasText:name})).toBeVisible();
      await search.fill(name+' '+ingredient);
      await expect(rows).toHaveCount(1);
      await search.fill('');
      await expect(rows).toHaveCount(count);
      await page.goto('/'+section+'/ingredient-library');
      await page.locator('#ingredientSearch').fill(ingredient);
      await expect(page.locator('#ingredients .lib > .card:visible').first()).toBeVisible();
      await page.locator('#ingredientSearch').fill('zzznosuchingredient');
      await expect(page.locator('#ingredients .lib > .card:visible')).toHaveCount(0);
    }
  });
}

for (const app of ['baseline-food-approach','baseline-natural-skincare']) {
  test(app+' recipe controls keep type and method positions aligned', async ({page})=>{
    await page.setViewportSize({width:320,height:760});
    await page.goto('/'+app+'/recipes');
    const rows=page.locator('#recipes-landing .recipe-overview-row:visible');
    await expect(rows.first()).toBeVisible();
    const total=await rows.count();
    await expect.poll(()=>rows.first().locator('.recipe-kind use').evaluate(el=>el.getBBox().width)).toBeGreaterThan(0);
    const positions=await rows.evaluateAll(items=>items.map(item=>{
      const type=item.querySelector('.recipe-kind').getBoundingClientRect();
      const methods=item.querySelector('.recipe-overview-methods').getBoundingClientRect();
      return [type.right, methods.left,methods.right,item.getBoundingClientRect().right];
    }));
    for(const [right,start,end,edge] of positions){
      expect(right).toBeLessThan(start);
      expect(start).toBeCloseTo(positions[0][1],0);
      expect(end).toBeLessThanOrEqual(edge);
    }
    const filter=page.locator('select.recipe-filter');
    await filter.selectOption(app==='baseline-food-approach'?'method:Soup maker':'type:Balm',{force:true});
    await expect(rows).toHaveCount(app==='baseline-food-approach'?4:2);
    await page.locator('.recipe-clear').click();
    await expect(rows).toHaveCount(total);
  });
}
test('Family Kitchen baking powder keeps the source and flour replacement independent',async({page})=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'cupboard-rise-'));
  try {
    const render=prepareRecipeBoxFixture(root);
    for(const slug of ['raspberry-butterflies','scones-of-splendour','almond-biscuits']){
      const url='/baseline-recipe-box/recipes/'+slug;
      const html=render(url,300);
      await page.route('**'+url,route=>route.fulfill({contentType:'text/html',body:html}));
      await page.setViewportSize({width:355,height:800});
      await page.goto(url);
      const powder=page.locator('li[data-ingredient="powder"]:visible');
      const native=page.locator('li[data-native-powder]:visible');
      const mix=page.locator('li[data-powder-blend]:visible');
      const swap=page.locator('li[data-ingredient="self-raising"]:visible .ingredient-cycle');
      if(slug==='raspberry-butterflies'){
        await expect(native.locator('.amt')).toHaveText('½ tsp');
        await native.locator('input[type=range]').press('Home');
        await expect(native.locator('.amt')).toHaveText('¼ tsp');
        await expect(page.locator('[data-custom]')).toBeVisible();
        await native.locator('.book-rise button').click();
        await expect(page.getByRole('tooltip')).toContainText('Light · 50% of original');
        await page.keyboard.press('Escape');
        await expect(page.getByRole('tooltip')).toBeHidden();
      }
      await swap.click();
      await expect(mix).toHaveCount(1);
      const slider=mix.locator('input[type=range]');
      if(slug==='almond-biscuits'){
        await expect(page.locator('li[data-ingredient="flour"]:visible .amt')).toHaveText('166 g');
        await expect(mix.locator('.amt')).toHaveText('9 g');
        await mix.locator('.book-rise button').click();
        const note=page.getByRole('tooltip');
        await expect(note).toContainText('Standard · 100%');
        await expect(note).toContainText('2 level tsp per 150 g of plain flour');
        await expect(note).not.toContainText('Original recipe');
        const box=await note.boundingBox(), row=await mix.boundingBox();
        expect(box.y+box.height<=row.y || box.y>=row.y+row.height).toBe(true);
        expect(await note.evaluate(el=>getComputedStyle(el).color)).toBe(await mix.evaluate(el=>getComputedStyle(el).color));
        await slider.press('End');
        await expect(note).toBeHidden();
        await mix.locator('.book-rise button').click();
        await expect(note).toContainText('Extra · 125% of standard');
        await page.keyboard.press('Escape');
        await expect(mix.locator('.amt')).toHaveText('11 g');
        await expect(page.locator('li[data-ingredient="flour"]:visible .amt')).toHaveText('164 g');
        const steps=page.locator('.recipe-method-steps:visible');
        await expect(steps).toContainText('11 g baking powder');
        await expect(steps).not.toContainText(/ⓘ|% of standard|This slider/);
        await slider.press('ArrowLeft');
      }
      const initial=Number(await mix.locator('.amt').getAttribute('data-base-min'));
      await slider.press('ArrowLeft');
      await expect(slider).toHaveAttribute('aria-valuetext','Moderate');
      expect(Number(await mix.locator('.amt').getAttribute('data-base-min'))).toBeCloseTo(initial*.75);
      if(slug==='raspberry-butterflies'){
        await expect(native.locator('.amt')).toHaveText('¼ tsp');
        await expect(slider).toHaveAttribute('max','2');
      }else{
        await slider.press('End');
        await expect(slider).toHaveAttribute('aria-valuetext','Extra');
      }
      expect(await page.locator('.bl-scroll').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      await page.locator('.recipe-adjustments-toggle').click();
      await page.locator('button.reset').click();
      await expect(slider).toHaveAttribute('aria-valuetext','Standard');
      await page.locator('[data-formulation="original"]').click();
      await expect(mix).toHaveCount(0);
      await expect(powder).toHaveCount(slug==='raspberry-butterflies'?1:0);
      await expect(page.locator('[data-custom]')).toBeHidden();
    }
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});

test('Family Kitchen book labels include linked ingredients and follow the active recipe',async({page})=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'cupboard-labels-'));
  try{
    const render=prepareRecipeBoxFixture(root);
    const home='/baseline-recipe-box/recipes';
    for(const slug of ['','/roasted-red-pepper-hummus','/vegan-pancakes','/sun-dried-tomato-pesto','/messy-taco-salad','/vegan-pigs-in-a-blanket']){
      const body=render(home+slug,300);
      await page.route('**'+home+slug,route=>route.fulfill({contentType:'text/html',body}));
    }
    await page.setViewportSize({width:355,height:800});
    await page.goto(home);
    const row=page.locator('.recipe-overview-row').filter({hasText:'Roasted Red Pepper Hummus'});
    await expect(row.locator('.book-badge')).toHaveText(['Ve','GF','⚠']);
    async function checkBadgeLayout(group){
      const diet=group.locator('[data-kind=diet]').first();
      const warning=group.locator('.book-warnings button').last();
      await expect(diet).toHaveCSS('background-color','rgb(17, 99, 53)');
      await expect(warning).toHaveCSS('background-color','rgb(161, 32, 40)');
      for(const badge of [diet,warning]){
        await expect(badge).toHaveCSS('color','rgb(255, 255, 255)');
        await expect(badge).toHaveCSS('font-weight','800');
      }
      await expect(warning).toBeVisible();
      const bounds=await group.boundingBox();
      const end=await warning.boundingBox();
      expect(end.x+end.width).toBeCloseTo(bounds.x+bounds.width,0);
      expect((await diet.boundingBox()).x).toBeLessThan(end.x);
    }
    await checkBadgeLayout(row.locator('.book-badges'));
    await row.locator('[data-kind=allergens]').click();
    await expect(page.locator('#book-tip')).toContainText('Sesame');
    await page.goto(home+'/roasted-red-pepper-hummus');
    await expect(page.locator('[data-book-versions] button')).toHaveText(['Original']);
    await expect(page.locator('[data-book-badges] [data-kind=allergen]')).toHaveText('Se');
    await checkBadgeLayout(page.locator('[data-book-badges]'));
    await expect(page.locator('li[data-ingredient=garlic] .amt')).toHaveText('2');
    await page.goto(home+'/sun-dried-tomato-pesto');
    await expect(page.locator('[data-book-badges] [aria-label^="Pine nuts flagged"]')).toBeVisible();
    await page.locator('li[data-ingredient=pine-nuts] .ingredient-cycle').click();
    await expect(page.locator('[data-book-badges] [aria-label^=Walnuts]')).toBeVisible();
    await page.goto(home+'/messy-taco-salad');
    await page.locator('li[data-ingredient=taco] .ingredient-cycle').click();
    await expect(page.locator('li[data-ingredient=hot-sauce] .amt')).toHaveText('1 tsp');
    await page.goto(home+'/vegan-pancakes');
    await expect(page.locator('[data-book-versions] button')).toHaveText(['Original','Gluten-free vegan']);
    const powder=page.locator('[data-native-powder]:visible');
    const rise=powder.getByRole('slider');
    await expect(powder.locator('.amt')).toHaveText('1¾ tsp');
    await rise.press('ArrowLeft');
    await expect(powder.locator('.amt')).toHaveText('1⅜ tsp');
    await expect(powder.locator('.amt')).toHaveAttribute('data-base-min','1.3125');
    await expect(page.locator('.recipe-method-steps:visible')).toContainText('1⅜ tsp baking powder');
    const info=powder.locator('.book-rise button');
    const track=await rise.boundingBox(), icon=await info.boundingBox();
    expect(Math.abs(track.y+track.height/2-icon.y-icon.height/2)).toBeLessThan(2);
    expect(track.width).toBeGreaterThan(50);
    await info.click();
    const tip=page.getByRole('tooltip');
    await expect(tip.locator('strong')).toHaveText(['Baking powder','Moderate · 82% of standard','Original recipe','Flour standard · 100%']);
    await expect(tip).toContainText('Three-quarters of the original amount');
    await expect(tip).toContainText('1¾ tsp per 120 g of flour. 109% of standard.');
    await expect(tip).toContainText('2 level tsp per 150 g of plain flour');
    await expect(tip).toContainText('Excessive amounts may cause bitterness or sinking.');
    await page.keyboard.press('Escape');
    await rise.press('Home');
    await expect(powder.locator('.amt')).toHaveText('⅞ tsp');
    await info.click();
    await expect(tip).toContainText('Light · 55% of standard');
    await expect(tip).toContainText('Half the original amount');
    await page.keyboard.press('Escape');
    await rise.press('End');
    await info.click();
    await expect(tip.locator('strong')).toHaveText(['Baking powder','Original · 109% of standard','Flour standard · 100%']);
    await page.keyboard.press('Escape');
    await expect(powder.locator('.amt')).toHaveText('1¾ tsp');
    await expect(page.locator('.recipe-method-steps')).not.toContainText('ⓘ');
    await expect(page.locator('[data-book-badges] [aria-label^=Wheat]')).toBeVisible();
    await page.locator('[data-book-versions] [data-variant=gluten-free-vegan]').click();
    await expect(page.locator('[data-book-badges] [data-kind=diet]')).toHaveText(['Ve','GF']);
    await expect(page.locator('[data-book-badges] [data-kind=allergen]')).toHaveText('So');
    await expect(page.locator('[data-book-badges] [aria-label^=Wheat]')).toHaveCount(0);
    await page.goto(home+'/vegan-pigs-in-a-blanket');
    const dough=page.locator('li[data-ingredient=quick-and-easy-vegan-biscuits]:visible a.ing-link');
    await expect(dough).toHaveAttribute('href',home+'/quick-and-easy-vegan-biscuits');
    await page.locator('[data-book-versions] [data-variant=gluten-free-vegan]').click();
    await expect(dough).toHaveAttribute('href',home+'/quick-and-easy-vegan-biscuits?version=gluten-free-vegan');
    await expect(page.locator('[data-book-badges] [data-kind=diet]').filter({hasText:'GF'})).toHaveAttribute('aria-label',/untested/);
    await page.locator('[data-book-versions] [data-variant=original]').click();
    await expect(dough).toHaveAttribute('href',home+'/quick-and-easy-vegan-biscuits');
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});

test('Family Kitchen keeps one rise slider for the bicarbonate and cream of tartar swap',async({page})=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'cupboard-pair-'));
  try {
    const render=prepareRecipeBoxFixture(root);
    await page.setViewportSize({width:355,height:800});
    for(const slug of ['vegan-pancakes','quick-and-easy-vegan-biscuits','lemon-poppy-seed-muffins']){
      const pathName='/baseline-recipe-box/recipes/'+slug;
      const html=render(pathName,300);
      await page.route('**'+pathName,route=>route.fulfill({contentType:'text/html',body:html}));
      await page.goto(pathName);
      const row=page.locator('li[data-native-powder]:visible');
      const cycle=row.locator('.ingredient-cycle');
      const slider=row.getByRole('slider');
      const soda=row.locator('.amt');
      const tartar=page.locator('li[data-ingredient="tartar"]:visible .amt');
      const steps=page.locator('.recipe-method-steps:visible');
      const amount=slug==='vegan-pancakes'?1.75:slug==='quick-and-easy-vegan-biscuits'?3:1;
      const checkPair=async factor=>{
        await expect(soda).toHaveAttribute('data-base-min',String(amount*factor/4));
        await expect(tartar).toHaveAttribute('data-base-min',String(amount*factor*5/8));
        await expect(page.locator('.book-rise:visible')).toHaveCount(1);
      };
      await slider.press('ArrowLeft');
      await cycle.click();
      await expect(slider).toHaveAccessibleName('Bicarbonate of soda and cream of tartar level');
      await expect(slider).toHaveAttribute('aria-valuetext','Moderate');
      await checkPair(.75);
      if(slug==='vegan-pancakes'){
        await expect(soda).toHaveText('⅓ tsp');
        await expect(tartar).toHaveText('⅚ tsp');
        const first=await row.locator('.recipe-ingredient-name').boundingBox();
        const second=await page.locator('li[data-ingredient=tartar]:visible .recipe-ingredient-name').boundingBox();
        const track=await slider.boundingBox();
        expect(first.x).toBeCloseTo(second.x,0);
        expect(track.x).toBeGreaterThan(first.x);
        expect(track.y).toBeGreaterThan(first.y);
        expect(track.y+track.height).toBeLessThanOrEqual(second.y);
      }
      await row.locator('.book-rise button').click();
      await expect(page.getByRole('tooltip')).toContainText('Both amounts change together');
      await page.keyboard.press('Escape');
      await slider.press('Home');
      await checkPair(.5);
      if(slug==='vegan-pancakes'){
        await expect(soda).toHaveText('1.1 ml');
        await expect(tartar).toHaveText('2.75 ml');
        await expect(steps).toContainText('1.1 ml bicarbonate of soda');
        await expect(steps).toContainText('2.75 ml cream of tartar');
        await expect(steps).not.toContainText('baking powder');
        await page.locator('.recipe-adjustments-toggle').click();
        const batch=page.locator('input.multiplier-input');
        await batch.fill('2');
        await batch.press('Enter');
        await expect(soda).toHaveText('2.2 ml');
        await expect(tartar).toHaveText('5.5 ml');
        await page.locator('button.reset').click();
        await expect(slider).toHaveAttribute('aria-valuetext','Original');
        await checkPair(1);
        await slider.press('Home');
      }
      if(slug==='lemon-poppy-seed-muffins'){
        const separate=page.locator('li[data-ingredient="soda"]:not([data-native-powder]):visible');
        await expect(separate.locator('.amt')).toHaveText('½ tsp');
        await expect(separate.getByRole('slider')).toHaveCount(0);
      }
      await cycle.click();
      await expect(tartar).toHaveCount(0);
      await expect(slider).toHaveAttribute('aria-valuetext','Light');
      await expect(slider).toHaveAccessibleName('Baking powder level');
      await cycle.click();
      await checkPair(.5);
      await slider.press('End');
      await checkPair(1);
      await page.locator('[data-formulation="original"]').click();
      await expect(tartar).toHaveCount(0);
      await expect(row).toHaveAttribute('data-ingredient','powder');
    }
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});

test('Cookie flour conserves mass across both raising choices and every dose',async({page})=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'cookie-blend-'));
  try{
    const url='/baseline-recipe-box/recipes/be-ro-chocolate-chip-cookies';
    const body=prepareRecipeBoxFixture(root)(url,300);
    await page.route('**'+url,r=>r.fulfill({contentType:'text/html',body}));
    await page.goto(url);
    const flour=page.locator('li[data-ingredient="self-raising"]:visible .ingredient-cycle');
    await flour.click();
    const mix=page.locator('li[data-powder-blend]:visible');
    const slider=mix.getByRole('slider');
    const swap=mix.locator('.ingredient-cycle');
    const amounts=page.locator('li:is([data-ingredient="flour"],[data-powder-blend],[data-ingredient="tartar"]):visible .amt');
    await expect(amounts).toHaveText(['166 g','9 g']);
    for(const pair of [true,false]){
      await swap.click();
      await expect(amounts).toHaveCount(pair?3:2);
      for(const key of ['Home','ArrowRight','ArrowRight','End']){
        await slider.press(key);
        expect(await amounts.evaluateAll(nodes=>nodes.reduce((s,x)=>s+Number(x.dataset.baseMin),0))).toBeCloseTo(175,8);
        expect((await amounts.allTextContents()).reduce((s,x)=>s+parseFloat(x),0)).toBeCloseTo(175,6);
      }
    }
    await swap.click();
    await page.locator('.recipe-adjustments-toggle').click();
    const batch=page.locator('input.multiplier-input');
    await batch.fill('2');
    await batch.press('Enter');
    expect((await amounts.allTextContents()).reduce((s,x)=>s+parseFloat(x),0)).toBeCloseTo(350,6);
    await page.locator('li[data-ingredient="flour"]:visible .ingredient-cycle').click();
    await expect(flour).toBeVisible();
    await expect(amounts).toHaveCount(0);
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('Enhanced recipe filters retain category labels and a single clear action',async({page})=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'filter-groups-'));
  // Exercise the desktop path even in headless shells with no pointing device.
  await page.addInitScript(()=>{
    const media=window.matchMedia.bind(window);
    window.matchMedia=q=>q==='(hover: hover) and (pointer: fine)'?media('all'):media(q);
  });
  try{
    const url='/baseline-recipe-box/recipes';
    const body=prepareRecipeBoxFixture(root)(url,300);
    await page.route('**'+url,r=>r.fulfill({contentType:'text/html',body}));
    await page.goto(url);
    await page.locator('.recipe-filter .bl-select-btn').click();
    const menu=page.locator('.bl-select-menu:visible');
    await expect(menu.getByRole('option',{name:'Filter',exact:true})).toHaveCount(0);
    await expect(menu.getByRole('group',{name:'Food type'})).toBeVisible();
    await menu.getByRole('group',{name:'By Author'}).getByRole('option',{name:'Be-Ro'}).click();
    await expect(page.locator('.recipe-open:visible')).toHaveCount(83);
    await expect(menu).toBeHidden();
    await page.locator('.recipe-clear').click();
    await expect(page.locator('.recipe-open:visible')).toHaveCount(183);
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('Touch confirmation dismisses searches while preserving typed text and composition',async({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,hasTouch:true,viewport:{width:390,height:820}});
  try{
    for(const [route,id] of [['/baseline-food-approach/recipes','recipeSearch'],['/baseline-natural-skincare/ingredient-library','ingredientSearch'],['/baseline-music/system','searchMusic']]){
      await page.goto(route);
      const field=page.locator('#'+id);
      await field.fill('a');
      await field.dispatchEvent('keydown',{key:'Enter',isComposing:true});
      await field.evaluate(()=>new Promise(resolve=>setTimeout(resolve,10)));
      await expect(field).toBeFocused();
      await field.press('Enter');
      await expect(field).not.toBeFocused();
      await expect(field).toHaveValue('a');
    }
  }finally{await page.close();}
});
