// Opt-in only. Recipe data owns the allowed choices and their batch quantities.
(() => {
  const icon = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a8.2 8.2 0 0 1 14-4l2 2m0-5v5h-5M20 14a8.2 8.2 0 0 1-14 4l-2-2m0 5v-5h5"/></svg>';

  function cycleButton(host, title, run) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ingredient-cycle print-hide';
    button.innerHTML = icon;
    button.title = title;
    button.setAttribute('aria-label', title);
    if (run) button.addEventListener('click', run);
    host.append(button);
    return button;
  }

  function refresh(card) {
    card.__baselineApplyScaling?.();
    card.__baselineRefreshScaleIngredients?.();
    card.__baselineRefreshMethodAmounts?.();
    card.__baselineUpdatePrintSummary?.();
  }

  function bindButter(card, status) {
    const keys = card.dataset.butterOptions.split(' ');
    const link = card.querySelector('a.ing-link[data-ingredient="ing-' + keys[0] + '-butter"]');
    if (!link || keys.length < 2) return;
    const row = link.closest('li');
    // Use only the named library records approved on this particular recipe.
    const options = keys.map(key => {
      const id = 'ing-' + key + '-butter';
      const label = document.querySelector('#' + id + ' h3')?.textContent.trim();
      return {id, label, name:label?.replace(/ Butter$/i,'')};
    });
    if (options.some(option => !option.label)) return;
    const text = Array.from(card.querySelectorAll('[data-butter-word]'), node => ({
      node, initial:node.textContent, capital:/^[A-Z]/.test(node.textContent)
    }));
    let index = 0;
    const button = cycleButton(link.closest('.recipe-ingredient-name'), '', () => {
      index = (index + 1) % options.length;
      const {id, label, name} = options[index];
      link.dataset.ingredient = row.dataset.ingredient = id;
      link.href = '/baseline-food-approach/ingredient-library/' + id.slice(4);
      link.textContent = label;
      const amount = row.querySelector('.amt');
      if (amount) amount.dataset.ingredient = id;
      for (const {node, initial, capital} of text) {
        const value = node.dataset.butterWord === 'name' ? name : label;
        node.textContent = index === 0 ? initial : capital ? value : value.toLowerCase();
      }
      const allergen = id === 'ing-peanut-butter' ? 'Peanuts' : 'Tree nuts (' + label.toLowerCase() + ')';
      card.querySelector('[data-butter-allergen]').textContent = allergen;
      updateLabel();
      refresh(card);
      status.textContent = label + ' selected. ' + allergen;
    });
    function updateLabel() {
      button.title = 'Swap ' + options[index].label + ' for ' + options[(index + 1) % options.length].label;
      button.setAttribute('aria-label', button.title);
    }
    updateLabel();
    // The existing oat controller also owns water, timings and printing.
    const oats = card.querySelector('a.oat-type-link');
    if (!oats) return;
    const host = oats.closest('.recipe-ingredient-name');
    // Keep the descriptor in the same wrapping text column as “Oats”.
    const copy = document.createElement('span');
    copy.className = 'ingredient-copy';
    copy.append(...host.childNodes);
    host.append(copy);
    cycleButton(host, 'Switch between jumbo and porridge oats', () => {
      const next = card.querySelector('.oat-option[aria-pressed="false"]');
      if (!next) return;
      next.click();
      status.textContent = next.textContent + ' selected.';
    });
  }

  function bindCashews(card, status) {
    const link = card.querySelector('a.ing-link[data-ingredient="ing-cashews"]');
    const row = link.closest('li');
    const initialTip = row.dataset.tip;
    const steps = Array.from(card.querySelectorAll('[data-cashew-step]'), node => [node,node.textContent]);
    let ground = false;
    const button = cycleButton(link.closest('.recipe-ingredient-name'), 'Swap Cashews for Cashew Butter', () => {
      ground = !ground;
      const id = ground ? card.dataset.nutAlternative : 'ing-cashews';
      row.dataset.ingredient = link.dataset.ingredient = id;
      const amount = row.querySelector('.amt');
      // Dry kernel mass is unchanged when the only ingredient is cashews.
      if (amount) amount.dataset.ingredient = id;
      row.dataset.tip = ground ? 'Smooth pure cashew butter thickens the sauce without soaking.' : initialTip;
      link.textContent = ground ? 'Cashew Butter' : 'Cashews';
      link.href = '/baseline-food-approach/ingredient-library/' + id.slice(4);
      for(const [node, original] of steps) node.textContent = ground ? node.dataset.cashewStep : original;
      button.title = ground ? 'Swap Cashew Butter for Cashews' : 'Swap Cashews for Cashew Butter';
      button.setAttribute('aria-label', button.title);
      refresh(card);
      status.textContent = link.textContent + ' selected. Preparation updated.';
    });
  }

  function bindStarch(card, row, status) {
    const link = row.querySelector('a.ing-link[data-ingredient="ing-tapioca-starch"]');
    const grams = Number(row.dataset.cornflourGrams);
    if (!link || !(grams > 0)) return;
    const phrases = Array.from(card.querySelectorAll('[data-cornflour-text]'), node => [node,node.textContent]);
    // Scaling enhances plain quantities after this script runs. Read the
    // original batch weight once, never the currently scaled display.
    let original;
    let corn = false;
    const button = cycleButton(link.closest('.recipe-ingredient-name'), 'Swap Tapioca Starch for Cornflour', () => {
      const amount = row.querySelector('.amt');
      if (!amount) return;
      original ??= Number(amount.dataset.baseMin);
      corn = !corn;
      const id = corn ? 'ing-cornflour' : 'ing-tapioca-starch';
      const weight = corn ? grams : original;
      row.dataset.ingredient = link.dataset.ingredient = id;
      Object.assign(amount.dataset, {ingredient:id, baseMin:weight, baseMax:weight, baseUnit:'g', baseDisplay:weight + ' g'});
      link.textContent = corn ? 'Cornflour' : 'Tapioca Starch';
      link.href = '/baseline-food-approach/ingredient-library/' + id.slice(4);
      for (const [node,initial] of phrases) node.textContent = corn ? node.dataset.cornflourText : initial;
      button.title = corn ? 'Swap Cornflour for Tapioca Starch' : 'Swap Tapioca Starch for Cornflour';
      button.setAttribute('aria-label',button.title);
      refresh(card);
      status.textContent = amount.textContent + ' ' + link.textContent + ' selected.';
    });
  }

  function bindFragrance(card, status) {
    const lavender = card.querySelector('li[data-recipe-variant-only="lavender"] .recipe-ingredient-name');
    const unscented = card.querySelector('span[data-recipe-variant-only="unscented"]');
    function choose(key, target) {
      card.querySelector('.variant-tab[data-variant="' + key + '"]').click();
      target.querySelector('.ingredient-cycle').focus({preventScroll:true});
      status.textContent = key === 'lavender' ? 'Lavender selected.' : 'Unscented selected.';
    }
    cycleButton(lavender, 'Switch to unscented', () => choose('unscented', unscented));
    cycleButton(unscented, 'Switch to lavender', () => choose('lavender', lavender));
  }

  for (const card of document.querySelectorAll('[data-ingredient-cycles]')) {
    const status = document.createElement('span');
    status.className = 'ingredient-cycle-status print-hide';
    status.setAttribute('role', 'status');
    card.append(status);
    const starch = card.querySelector('li[data-cornflour-grams]');
    if (starch) bindStarch(card, starch, status);
    if (card.dataset.ingredientCycles === 'nut-butter') bindButter(card, status);
    if (card.dataset.ingredientCycles === 'cashew') bindCashews(card, status);
    if (card.dataset.ingredientCycles === 'fragrance') bindFragrance(card, status);
    // Only link the two rows created by an explicit baking powder swap.
    const powderPairs = new WeakMap();
    const blends = new WeakMap();
    const powderTeaspoons = base => base.baseUnit==='tbsp' ? 3 : 1;
    const groups = new Map();
    const controls = [];
    let changed = () => {};

    for (const row of card.querySelectorAll('li[data-ingredient-cycle]')) {
      const {choices, panel} = JSON.parse(row.dataset.ingredientCycle);
      const links = row.querySelector('[data-cycle-links]');
      const anchor = links.querySelector('a.ing-link');
      const button = cycleButton(links.closest('.recipe-ingredient-name'), '');
      function label(current, next) {
        button.title = 'Swap ' + current + ' for ' + next;
        button.setAttribute('aria-label', button.title);
      }

      if (panel) {
        // A fat change can affect hydration, instructions and linked components.
        const tab = {textContent:panel === "oil" ? "Coconut oil" : "Vegan margarine"};
        label(anchor.textContent, tab.textContent);
        button.addEventListener('click', () => {
          card.setBookFat(panel);
          refresh(card);
          changed();
          const target = card.querySelector('[data-variant-panel="' + panel + '"] [data-ingredient-cycle] .ingredient-cycle[data-panel]');
          target?.focus({preventScroll:true});
          status.textContent = tab.textContent + ' selected. Ingredients and method updated.';
        });
        button.dataset.panel = panel;
        continue;
      }

      const amount = row.querySelector('.amt');
      const base = amount && {...amount.dataset, baseDisplay: amount.dataset.baseDisplay || amount.textContent};
      const scope = row.closest('[data-variant-panel]') || card;
      const source = row.dataset.ingredient;
      const phrases = Array.from(scope.querySelectorAll('[data-cycle-word="' + source + '"]'), node=>[node,node.textContent]);
      const method = scope.querySelector('[data-cycle-instruction="'+source+'"]');
      const originalMethod = method?.textContent;
      const group = groups.get(source) || [];
      groups.set(source, group);
      links.replaceChildren(anchor);
      const info = row.querySelector('.book-info,.milk-info');
      const originalTip = info?.getAttribute('aria-label');
      let companion, instruction;
      function setQuantity(target,min,max,unit){
        Object.assign(target.dataset,{baseMin:min,baseMax:max,baseUnit:unit,baseDisplay:''});
        target.textContent=Number(min.toFixed(3))+' '+unit;
      }
      function prepare(choice){
        powderPairs.delete(row);
        if(amount) delete amount.dataset.raisingParts;
        if(companion?.dataset.powderBlend) delete amount.blendParts;
        powderPairs.get(companion)?.second.closest('li').remove();
        companion?.remove();
        instruction?.remove();
        if(!choice.prep) return;
        instruction=document.createElement('p');
        instruction.textContent=choice.prep;
        scope.querySelector('[data-cycle-preparation]').append(instruction);
        if(!amount || choice.grams || source==='juice'||source==='orangejuice') return;
        const profile=window.BASELINE_INGREDIENT_PROFILES['recipe-box'][source];
        const factor=base.baseUnit==='g'?1:profile.g_per_ml*({cup:240,tbsp:15,tsp:5,ml:1}[base.baseUnit]);
        const low=Number(base.baseMin)*factor, high=Number(base.baseMax)*factor;
        if(!choice.extra) return setQuantity(amount,low,high,'g');
        companion=row.cloneNode(true);
        companion.removeAttribute('data-ingredient-cycle');
        companion.querySelector('.book-rise')?.remove();
        if(source==='self-raising') companion.dataset.powderBlend='yes';
        companion.querySelectorAll('button').forEach(node=>node.remove());
        const extra=choice.extra;
        const link=companion.querySelector('a.ing-link');
        companion.dataset.ingredient=link.dataset.ingredient=extra.key;
        link.href=extra.href;
        link.textContent=extra.label;
        link.closest('.ingredient-copy').replaceChildren(link);
        row.after(companion);
        const second=companion.querySelector('.amt');
        // Formulation ratios, independent of the display mode or batch.
        if(source==='brown'){
          const ratio=0.05;
          setQuantity(amount,low*(1-ratio),high*(1-ratio),'g');
          setQuantity(second,low*ratio,high*ratio,'g');
        }else if(source==='self-raising'){
          // Two level teaspoons per 150 g flour. Preserve the combined mass.
          const powder=window.BASELINE_INGREDIENT_PROFILES['recipe-box'].powder.g_per_ml*10;
          setQuantity(amount,low*150/(150+powder),high*150/(150+powder),'g');
          setQuantity(second,low*powder/(150+powder),high*powder/(150+powder),'g');
          // This compound ingredient owns its own dose, independent of any
          // additional baking powder or soda called for by the recipe.
          const powderRow=companion;
          const blend={low,high,flour:amount};
          blends.set(powderRow,blend);
          const swap=cycleButton(link.closest('.recipe-ingredient-name'),'Swap baking powder for bicarbonate of soda and cream of tartar',()=>{
            blend.select(!powderPairs.has(powderRow));
            changed();
            refresh(card);
            status.textContent=instruction.textContent;
          });
          blend.select=usePair=>{
            const previous=powderPairs.get(powderRow);
            if(!!previous===usePair) return;
            if(usePair){
              const acid=powderRow.cloneNode(true);
              acid.removeAttribute('data-powder-blend');
              acid.removeAttribute('data-powder-id');
              acid.dataset.blendAcid='';
              acid.querySelectorAll('button,.book-rise').forEach(el=>el.remove());
              const acidLink=acid.querySelector('a.ing-link');
              acid.dataset.ingredient=acidLink.dataset.ingredient='tartar';
              acidLink.href=choice.raising.tartar;
              acidLink.textContent='cream of tartar';
              powderRow.after(acid);
              powderPairs.set(powderRow,{second:acid.querySelector('.amt')});
            }else{
              previous.second.closest('li').remove();
              powderPairs.delete(powderRow);
            }
            powderRow.dataset.ingredient=link.dataset.ingredient=usePair?'soda':'powder';
            link.href=usePair?choice.raising.soda:extra.href;
            link.textContent=usePair?'bicarbonate of soda':extra.label;
            swap.title=usePair?'Swap bicarbonate of soda and cream of tartar for baking powder':'Swap baking powder for bicarbonate of soda and cream of tartar';
            swap.setAttribute('aria-label',swap.title);
            instruction.textContent=usePair?'Sift the bicarbonate of soda, cream of tartar and plain flour together twice. Bake promptly once wet.':choice.prep;
          };
        }else if(source==='powder'){
          companion.removeAttribute('data-native-powder');
          companion.removeAttribute('data-powder-id');
          amount.dataset.raisingParts='2';
          second.dataset.raisingParts='5';
          powderPairs.set(row,{base,second});
        }
      }
      let index = 0;
      function select(position) {
        index = position;
        const choice = choices[index];
        row.dataset.ingredient = anchor.dataset.ingredient = choice.ingredient || choice.key;
        const gf = card.dataset.diet?.startsWith('gluten-free');
        const displayLabel = option => gf && option.gfLabel ? option.gfLabel : option.label;
        if(info) info.setAttribute('aria-label',(gf && choice.gfTip) || choice.tip || originalTip);
        anchor.textContent = displayLabel(choice);
        anchor.href = choice.href;
        if (amount) Object.assign(amount.dataset, choice.grams ? {
          baseMin: choice.grams, baseMax: choice.grams, baseUnit: 'g', baseDisplay: choice.grams + ' g'
        } : base);
        if (amount) amount.textContent = amount.dataset.baseDisplay;
        if (amount && choice.quantity) {
          const [value,unit]=choice.quantity;
          setQuantity(amount,value,value,unit);
        }
        if(method) method.textContent=choice.instruction || originalMethod;
        prepare(choice);
        for (const [phrase,initial] of phrases) phrase.textContent = index ? choice.word || choice.label : initial;
        label(displayLabel(choice), displayLabel(choices[(index + 1) % choices.length]));
      }
      controls.push({row,source,choices,select,current:()=>choices[index].key});
      group.push(key => {
        const pos=choices.findIndex(item=>item.key===key);
        if(pos>=0) select(pos);
      });
      select(0);
      button.addEventListener('click', () => {
        const next = (index + 1) % choices.length;
        // Keep a common ingredient selected when switching between fat panels.
        for (const update of group) update(choices[next].key);
        changed();
        refresh(card);
        status.textContent = (amount?.textContent || '') + ' ' + anchor.textContent + ' selected.';
      });
    }
    if (!card.dataset.diet) continue;
    const endpoint = '/systems/baseline-recipe-box/api/settings.php';
    const notice = card.querySelector('[data-save-status]');
    const preference = card.querySelector('[data-book-default]');
    const settings = card.querySelector('[data-book-settings]');
    const save = card.querySelector('[data-save-choices]');
    const forms = card.querySelectorAll('[data-formulation]');
    const custom = card.querySelector('[data-custom]');
    let view = 'original', revision = null, account = null, edited = false;
    let saved = {};
    const slot = () => [card.id,card.dataset.diet,view].join(':');
    const preferred = control => view==='suggested'
      ? control.choices.find(c=>c.suggested) || control.choices[0] : control.choices[0];
    // Keep the measured source immutable. A new companion gets a fresh baseline.
    const rises = new Map();
    // Persist the existing keys so saved settings survive display name changes.
    const riseKeys = ['gentle','moderate','standard','extra'];
    const levels = ['Light','Moderate','Original','Extra'];
    function powderReference(row,base){
      if(!row.hasAttribute('data-native-powder')) return null;
      const group=row.parentElement;
      // Only compare a single plain flour base in this ingredient group.
      if(card.dataset.diet.startsWith('gluten-free') || !['tsp','tbsp'].includes(base.baseUnit) ||
        group.querySelector('[data-powder-blend], [data-ingredient="self-raising"], [data-ingredient="whole"]')) return null;
      const flours=group.querySelectorAll('li[data-ingredient="flour"] .amt');
      if(flours.length!==1) return null;
      const flour=flours[0].dataset;
      if(flour.baseMin!==flour.baseMax || base.baseMin!==base.baseMax) return null;
      const profile=window.BASELINE_INGREDIENT_PROFILES['recipe-box'].flour;
      const grams=Number(flour.baseMin)*({cup:profile.g_per_cup,g:1}[flour.baseUnit]);
      if(!(grams>0)) return null;
      // Apply the slider factor before rounding either percentage.
      return {grams,percent:Number(base.baseMin)*powderTeaspoons(base)*150/(2*grams)*100};
    }
    function syncRise(values){
      for(const row of rises.keys()) if(!card.contains(row) || (row.dataset.ingredient!=='powder' && !powderPairs.has(row))){
        rises.get(row).host.remove();
        rises.delete(row);
      }
      for(const row of card.querySelectorAll('li[data-ingredient="powder"],li[data-native-powder],li[data-powder-blend]')){
        const amount=row.querySelector('.amt');
        if(!amount || !Number(amount.dataset.baseMin)) continue;
        let entry=rises.get(row);
        if(!entry){
          const blend=row.dataset.powderBlend==='yes';
          const base={...(powderPairs.get(row)?.base || amount.dataset)};
          if(!blend && !base.baseDisplay) base.baseDisplay=amount.textContent.trim();
          const host=document.createElement('span');
          host.className='book-rise print-hide';
          const slider=document.createElement('input');
          slider.type='range';
          slider.min='0';
          slider.step='1';
          slider.max=blend && !row.parentElement.querySelector('li[data-native-powder]') ? '3' : '2';
          slider.value='2';
          const info=document.createElement('button');
          info.type='button';
          info.className='book-info';
          host.append(slider,info);
          row.querySelector('.recipe-ingredient-name').append(host);
          const id='rise-'+(row.dataset.powderId || row.previousElementSibling.dataset.powderId);
          entry={base,slider,host,id,apply(){
            const level=Number(slider.value);
            const factor=[0.5,0.75,1,1.25][level];
            const native=row.hasAttribute('data-native-powder');
            const label=level===2 && !native ? (blend ? 'Standard' : 'Full blend') : levels[level];
            slider.setAttribute('aria-valuetext',label);
            const pair=powderPairs.get(row);
            const title=pair ? 'Bicarbonate of soda and cream of tartar' : 'Baking powder';
            slider.setAttribute('aria-label',blend?'Baking powder in plain flour blend':title+' level');
            // Start from the original dose on every change. The shared renderer
            // applies the batch multiplier and rounds only the displayed values.
            function dose(target,ratio,unit){
              Object.assign(target.dataset,{baseMin:base.baseMin*factor*ratio,baseMax:base.baseMax*factor*ratio,
                baseUnit:unit,baseDisplay:!pair && level===2 ? base.baseDisplay || '' : ''});
            }
            const mix=blends.get(row);
            if(mix){
              const profiles=window.BASELINE_INGREDIENT_PROFILES['recipe-box'];
              const density=profiles.powder.g_per_ml;
              const soda=profiles.soda.g_per_ml*2/(8*density);
              const acid=profiles.tartar.g_per_ml*5/(8*density);
              dose(amount,pair?soda:1,'g');
              if(pair) dose(pair.second,acid,'g');
              mix.flour.blendParts=pair?[amount,pair.second]:[amount];
              const ratio=pair?soda+acid:1;
              Object.assign(mix.flour.dataset,{
                baseMin:mix.low-base.baseMin*factor*ratio,
                baseMax:mix.high-base.baseMax*factor*ratio,
                baseDisplay:''
              });
            }else if(pair){
              // Utah State Extension single-acting replacement per tsp of baking powder.
              const tsp=powderTeaspoons(base);
              for(const target of [amount,pair.second]) dose(target,tsp*Number(target.dataset.raisingParts)/8,'tsp');
            }else dose(amount,1,base.baseUnit);
            const reference=powderReference(row,base);
            const source=native ? 'original' : 'blend';
            const comparison=reference || blend ? 'standard' : source;
            const percent=Math.round((reference?.percent ?? 100)*factor);
            const original=base.baseDisplay || base.baseMin+' '+base.baseUnit;
            const quantity=reference ? original+' per '+Math.round(reference.grams)+' g of flour.' : original+' per batch.';
            const basis=blend ? 'standard' : source;
            const detail=[
              'Half the '+basis+' amount, for less rise.',
              'Three-quarters of the '+basis+' amount, for a gentler rise.',
              blend ? '2 level tsp per 150 g of plain flour.' : quantity,
              'A quarter more than the standard amount.'
            ][level];
            info.dataset.riseHeading=level===2 && !reference
              ? label+' · 100%' : label+' · '+percent+'% of '+comparison;
            info.dataset.riseTitle=title;
            info.dataset.riseDetail=pair && level===2 ? 'Replaces '+original+' of baking powder in the original batch.' : detail;
            if(pair && blend) info.dataset.riseDetail='Single-acting replacement. Sift both ingredients into the flour and bake promptly once wet.';
            info.dataset.riseSource=level===2 || blend ? '' : native ? 'Original recipe' : 'Gluten-free blend';
            info.dataset.riseReference=reference ? quantity+' '+Math.round(reference.percent)+'% of standard.' : quantity;
            info.dataset.riseStandard=reference || (blend && level!==2) ? 'yes' : 'no';
            if(pair && !blend && level!==2) info.dataset.riseSource='Original baking powder';
            info.setAttribute('aria-label',title+' · '+info.dataset.riseHeading);
          }};
          entry.apply();
          card.bindBookTip(info);
          rises.set(row,entry);
          slider.addEventListener('input',()=>{
            entry.apply();
            edited=true;
            refresh(card);
            report();
            const pair=powderPairs.get(row);
            status.textContent=slider.getAttribute('aria-valuetext')+' — '+amount.textContent+
              (pair ? ' bicarbonate of soda and '+pair.second.textContent+' cream of tartar.' : ' baking powder.');
          });
        }
        if(values) {
          blends.get(row)?.select(values['swap-'+entry.id]==='soda-tartar');
          const position=riseKeys.indexOf(values[entry.id]);
          entry.slider.value=String(position>=0 && position<=Number(entry.slider.max)?position:2);
        }
        entry.apply();
      }
    }
    card.querySelector('button.reset')?.addEventListener('click',()=>{
      syncRise({});
      refresh(card);
      report();
    });
    function differences(){
      const result = {};
      if(card.dataset.diet.endsWith('vegan') && card.dataset.activeFat!==card.dataset.defaultFat)
        result.fat=card.dataset.activeFat;
      for(const control of controls){
        if(!control.row.closest('[data-recipe-variant-only][hidden]') && control.current()!==preferred(control).key)
          result[control.source]=control.current();
      }
      for(const [row,entry] of rises){
        if(row.closest('[data-recipe-variant-only][hidden]')) continue;
        if(blends.has(row) && powderPairs.has(row)) result['swap-'+entry.id]='soda-tartar';
        if(entry.slider.value!=='2')
          result[entry.id]=riseKeys[Number(entry.slider.value)];
      }
      return result;
    }
    function report(){
      syncRise();
      card.refreshBookBadges?.();
      custom.hidden=Object.keys(differences()).length===0;
      for(const button of forms) button.setAttribute('aria-pressed',String(custom.hidden && button.dataset.formulation===view));
      notice.textContent='';
    }
    changed=()=>{edited=true;report();};
    function render(values={}, preserveFat=false){
      status.textContent='';
      const fat = values.fat;
      if(card.dataset.defaultFat && !preserveFat)
        card.setBookFat(['oil','butter'].includes(fat) ? fat : card.dataset.defaultFat);
      for(const control of controls){
        // Resolve earlier library keys on read without rewriting saved selections.
        const stored=values[control.source] ?? (control.source==='margarine' ? values['baking-margarine'] ?? values.spread : undefined);
        const key=['baking-margarine','spread'].includes(stored) ? 'margarine' : stored;
        const option=control.choices.find(c=>c.key===key) || preferred(control);
        control.select(control.choices.indexOf(option));
      }
      const gf=card.dataset.diet.startsWith('gluten-free');
      for(const link of card.querySelectorAll('a[href^="/baseline-recipe-box/recipes/"]')){
        if(!link.dataset.baseHref) link.dataset.baseHref=link.getAttribute('href');
        const url=new URL(link.dataset.baseHref,location.href);
        if(gf) url.searchParams.set('version',card.dataset.diet);
        link.setAttribute('href',url.pathname+url.search);
      }
      syncRise(values);
      refresh(card);
      report();
    }
    for(const button of forms) button.addEventListener('click',()=>{
      edited=true;
      view=button.dataset.formulation;
      render();
      status.textContent=button.textContent.trim()+'. Ingredient choices reset. '+card.querySelector('[data-book-versions] [aria-selected="true"]').textContent.trim()+'.';
    });
    card.querySelector('[data-book-versions]').addEventListener('click',event=>{
      if(!event.target.closest('[data-variant]')) return;
      edited=true;
      render(saved[slot()]);
    });
    settings.addEventListener('click',()=>{
      preference.parentElement.hidden=!preference.parentElement.hidden;
      settings.setAttribute('aria-expanded',String(!preference.parentElement.hidden));
      if(!account) notice.textContent='Sign in to save preferences and ingredient selections.';
    });
    async function persist(update){
      if(!account || revision===null){
        notice.textContent=account?'Settings unavailable. Refresh and try again.':'Sign in to save your selections.';
        return false;
      }
      const owner=account;
      save.disabled=preference.disabled=true;
      const response=await window.BASELINE_api.post(endpoint,{expectedRevision:revision,...update});
      if(owner!==account) return false;
      save.disabled=preference.disabled=false;
      if(!response.ok || !response.data?.settings){
        notice.textContent=response.status===409?'Settings changed elsewhere. Refresh before saving.':'Unable to save. Try again.';
        return false;
      }
      revision=response.data.revision;
      saved=response.data.settings.selections || {};
      notice.textContent='Saved.';
      return true;
    }
    save.addEventListener('click',()=>persist({slot:slot(),values:differences()}));
    let defaultView='original';
    preference.addEventListener('change',async()=>{
      const value=preference.value;
      if(await persist({view:value})) defaultView=value;
      preference.value=defaultView;
    });
    async function syncAccount(){
      const auth=window.BASELINE_auth?.get();
      const owner=auth?.authed ? auth.email || auth.name || true : null;
      if(owner===account) return;
      if(account){
        saved={};
        view=defaultView=preference.value='original';
        edited=false;
        render();
      }
      account=owner;
      revision=null;
      save.disabled=false;
      preference.disabled=true;
      if(!account) return;
      const response=await window.BASELINE_api.get(endpoint);
      if(owner!==account || !response.ok || !response.data?.settings) return;
      revision=response.data.revision;
      const data=response.data.settings;
      saved=data.selections || {};
      defaultView=preference.value=data.view==='suggested'?'suggested':'original';
      preference.disabled=false;
      if(!edited){
        view=defaultView;
        const explicit=new URL(location.href).searchParams.has('fat');
        render(saved[slot()],explicit);
      }
    }
    preference.disabled=true;
    if(card.dataset.diet.startsWith('gluten-free')) render({},true);
    else report();
    window.BASELINE_auth?.onChange(syncAccount);
    syncAccount();
  }
})();
