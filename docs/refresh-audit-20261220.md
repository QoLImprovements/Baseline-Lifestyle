# Refresh audit, 20 December 2026

> Historical evidence and procedures for the recorded revision/date. Not current authority or an instruction to repeat a completed migration. For current rules see AGENTS.md and the developer handbook. Verify the live environment and obtain separate approval before any private-data operation.

Based on dff19ae1fdbb5828e8c78165ee4139a7e073655d. Partial source review, pending browser validation.

## Ownership

- Run npm run assets:sync after changing recipe records, page templates, banner icons or managed scripts. Run npm run assets:check to verify committed output. The same recipeLayout pass in tools/sync-recipe-content.mjs prepares Food and Personal Care list and method markup. Author Food in its standalone records. Personal Care stays in its parent. Preserve measurement spans, ingredient links and step metadata. The shared runtime still computes quantities, sliders and method tags.
- Site controls are projected by tools/shared-asset-versions.mjs from the shared icon definitions. The runtime binds existing buttons. Preserve Voice on Fitness and the locked Charity Shop label. The ingredient filters keep the original select as their visible label while the desktop button operates the themed listbox. Both filters use generated options. Personal Care derives them from its embedded cards including a single Comfort Barrier Balm.
- Diet Log and Massage omit routine guest/loading copy. Guest edits remain temporary. Check conflict, save failure and retry states independently. No persistence schema or account changes.

## Verification and limits

119 top-level Node test files, before and after, 1016 passing before and 1017 after adding the shared filter regression. The same Badminton PHP lint check could not start in either run because PHP CLI was absent. Stability checks passed. The partial strict ownership scan covered 454 files and reached its 500 CSS candidate cap. Its strict exit code does not certify that all cascade conflicts have been reviewed.

The workspace was reconstructed from a partial snapshot and selected GitHub files. Full repository CI, nested suites, real account persistence, PHP and production were not verified. Run tests/recipe-first-paint.spec.js with Chromium, including delayed scripts, reload and desktop/tablet/mobile geometry. Also verify menu selection by keyboard and touch, food scaling, variants, method tags, navigation history and signed-in save/readback in a test account. Review the remaining CSS candidates by actual page and breakpoint before release.
