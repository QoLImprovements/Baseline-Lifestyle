# Page Rules

This folder holds the rules for this specific HTML page.

Keep this page's system meaning separate from other pages.

## My Routine location handling

After the inline first paint, skincare-routine-model.js resolves the current
location for the bootstrap and workspace. An empty result leaves unrelated
tabs alone. Only an active workspace defaults to Log. Preserve the separate
early HTML marker and history push/replace behaviour. Run the Personal Care
route owner test and the routine and first-paint browser suites on changes.

## Routine editor styles

Keep the base form geometry in skincare-routine.css. The workspace imports
skincare-routine-sitewide-v4.css for the menu palette, item padding and card
overflow before shared calendar styles. Do not repeat these declarations in
the base form. Run the shared asset sync and recipe first-paint suite after
changes. Check keyboard highlight, menu visibility and narrow screens.
