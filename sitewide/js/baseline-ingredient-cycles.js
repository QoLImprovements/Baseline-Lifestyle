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
      link.href = '/baseline-food-approach/ingredient-library?filter=' + card.id + '#' + id;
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
    if (card.dataset.ingredientCycles === 'nut-butter') bindButter(card, status);
    if (card.dataset.ingredientCycles === 'cashew') bindCashews(card, status);
    if (card.dataset.ingredientCycles === 'fragrance') bindFragrance(card, status);
    const groups = new Map();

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
        const tab = card.querySelector('[data-fat="' + panel + '"]');
        label(anchor.textContent, tab.textContent);
        button.addEventListener('click', () => {
          tab.click();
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
      const phrases = scope.querySelectorAll('[data-cycle-word="' + source + '"]');
      const group = groups.get(source) || [];
      groups.set(source, group);
      links.replaceChildren(anchor);
      let index = 0;
      function select(position) {
        index = position;
        const choice = choices[index];
        row.dataset.ingredient = anchor.dataset.ingredient = choice.key;
        anchor.textContent = choice.label;
        anchor.href = choice.href;
        if (amount) Object.assign(amount.dataset, choice.grams ? {
          baseMin: choice.grams, baseMax: choice.grams, baseUnit: 'g', baseDisplay: choice.grams + ' g'
        } : base);
        if (amount) amount.textContent = amount.dataset.baseDisplay;
        for (const phrase of phrases) phrase.textContent = choice.word || choice.label;
        label(choice.label, choices[(index + 1) % choices.length].label);
      }
      group.push(select);
      select(0);
      button.addEventListener('click', () => {
        const next = (index + 1) % choices.length;
        // Keep a common ingredient selected when switching between fat panels.
        for (const update of group) update(next);
        refresh(card);
        status.textContent = (amount?.textContent || '') + ' ' + choices[next].label + ' selected.';
      });
    }
  }
})();
