# Baseline Food Approach — System Rules

This folder belongs to the Food Approach system.

The Food Approach system owns the structure and navigation for:

- recipes,
- ingredient library entries,
- Diet Log navigation and catalogue,
- food-system overview text,
- links between those records.

## Core rule

The system may have rules. Fine-detail content should have its own file, not its own rules folder.

## Correct content structure

```text
systems/baseline-food-approach/
  baseline-food-approach.html
  rules/
  recipes/
  ingredients/
  Diet Log/
```

## Recipes

Recipes are content records. Each recipe should be its own HTML file inside `recipes/`.

Recipes should not have their own `rules/` folder.

## Ingredients

Ingredient library entries are content records. Each ingredient should be its own file inside `ingredients/`.

The main Food Approach page should link to those files through clean routes such as:

```text
/baseline-food-approach/ingredient-library/white-mushroom
```

Do not reintroduce hash/filter routes for public ingredient links.

## Diet Log

The Diet Log is an interactive account resource. Its food catalogue and authored public content may live in the system folder; personal day entries belong only to the revisioned private Saved Data resource through the account API. Never create individual account entry files in the public source tree or Git.

## Static content and first-paint contract

`recipes/*.html` and `ingredients/*.html` are the sole authored sources. The main HTML is the shared shell plus checked, generated record regions. Do not edit those regions by hand or restore a browser hydrator that swaps in a second design. For any recipe, ingredient, registry or shared recipe stylesheet change, run `npm run assets:sync` and commit authoring sources, generated output and cache-key references together. `npm run recipes:check` only verifies drift. The static projection is larger than the old index, but avoids the previous collection fetches and ingredient reflows. The Diet Log catalogue remains independently lazy.

Recipe geometry and behaviour are sitewide owners; final viewbar/title/actions markup is authored from the outset. Test the clean route before external JS runs, including the filtered Ingredient Library, then verify the same layout and typography after enhancement and on refresh. No new timers or overlay CSS to disguise late data.

## Diet Log stable first paint and saving

The Diet Log route bootstrap supplies the local calendar date and selected feature synchronously; the controller uses the same route reader. Its real static shell stays on screen during catalogue/account loading, with explicitly inert controls and a persistent status region. Do not show fake empty account records, auto-select an arbitrary first food, flash a native date placeholder, use temporary styles, or replace controls on save acknowledgements. Native Diet Log selects keep one control and one label through first paint; use the existing styled field controls.

A successful day, feature, add or edit transition must update the clean route and retain the shared navigation history state. The saved-data service is the only account writer. The latest in-memory working copy survives acknowledgements of earlier revisions; stale account responses are discarded, and conflicts/unavailability block further writes. Signed-out changes are explicitly temporary (not browser persistence), and a pending save prompts before leaving. The catalogue remains demand-loaded once on Diet Log activation; incomplete catalogue loads keep edits disabled. Test held external scripts, delayed catalogue/account services, responsive widths, invalid dates, Back/Forward, signed-out and unavailable states, and revision races.

## Recipe wording and measures

- Give every ingredient a recommended quantity; do not use “to taste” or “as needed”.
- List measured recipe water in grams. Put small, conditional water adjustment ranges in the method only, and scale them with the batch. Reheating guidance must refer to the measured method adjustment instead of proposing an unmeasured addition; serving guidance must specify quantities or refer to existing measured ingredients.
- Weigh produce uncooked, using the edible portion; medium is the default size. Explain preparation in the method rather than repeating it in ingredients or amount tags.
- Use the ingredient name first, followed by an essential qualifier in parentheses. Use Linseed consistently; flaxseed remains a synonym and legacy route/record identifier for compatibility.
- Keep alternate cooking methods in the existing method selector, with Hob first where available. Place recipes with two or more actual method-selector options in the unheaded, alphabetically ordered list at the top of the Recipes overview (registry category "Recipes"). Keep other recipes under their existing appliance headings until selectable alternatives are implemented; omit empty appliance headings.
