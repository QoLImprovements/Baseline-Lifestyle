// Opt-in only. Recipe data owns the allowed choices and their batch quantities.
(() => {
  const icon = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a8.2 8.2 0 0 1 14-4l2 2m0-5v5h-5M20 14a8.2 8.2 0 0 1-14 4l-2-2m0 5v-5h5"/></svg>';

  for (const card of document.querySelectorAll('[data-ingredient-cycles]')) {
    const status = document.createElement('span');
    status.className = 'ingredient-cycle-status print-hide';
    status.setAttribute('role', 'status');
    card.append(status);
    const groups = new Map();

    for (const row of card.querySelectorAll('li[data-ingredient-cycle]')) {
      const {choices, panel} = JSON.parse(row.dataset.ingredientCycle);
      const links = row.querySelector('[data-cycle-links]');
      const anchor = links.querySelector('a.ing-link');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ingredient-cycle print-hide';
      button.innerHTML = icon;
      links.closest('.recipe-ingredient-name').append(button);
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
        card.__baselineApplyScaling?.();
        card.__baselineRefreshScaleIngredients?.();
        card.__baselineRefreshMethodAmounts?.();
        card.__baselineUpdatePrintSummary?.();
        status.textContent = (amount?.textContent || '') + ' ' + choices[next].label + ' selected.';
      });
    }
  }
})();
