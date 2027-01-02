# Developer handbook — Baseline Lifestyle

This handbook owns technical source maps and development procedures, not independent repository-wide policy or live deployment status. Follow the [documentation authority hierarchy in AGENTS.md](../AGENTS.md#documentation-authority) before changing code. Consult dated audit records for measurements and previous repair evidence; recheck them against current main before relying on them.

## 1. Architecture and ownership

Baseline Lifestyle is a static HTML/CSS/JavaScript front end with server-side PHP endpoints, deployed to Hostinger using Apache/LiteSpeed-compatible rewrites. This is not a bundled SPA and it does not need a Node server in production. Browser code progressively enhances authored markup and clean public URLs. Node and Playwright provide tooling and tests.

| Location | Owns |
| --- | --- |
| `index.html`, `sitewide/css/baseline-home.css` | Home content, mirrored cards, pictogram presentation |
| `.htaccess`, system `.htaccess` files | Public route resolution, compatibility redirects, cache and HTTP access boundaries |
| `sitewide/css/baseline-sitewide.css` | Shared structural UI, form and control primitives |
| `sitewide/css/baseline-themes.css` | System colour and material tokens |
| `sitewide/css/baseline-header-canonical.css` | Shared navigation/header geometry, including mobile |
| `sitewide/css/baseline-recipes.css` | Food and Personal Care common recipe layout, views and controls |
| `sitewide/css/baseline-routine-system.css`, `baseline-routine-coherence-v12.css` | Shared routine UI contracts |
| `sitewide/js/baseline-shared.js` | Shared tab/router, header/control enhancement and recipe behaviour; large existing owner |
| `sitewide/js/baseline-recipe-overview.js`, `baseline-ingredient-profiles.js` | Recipe overview / ingredient-specific enhancement |
| `sitewide/js/baseline-api.js`, `baseline-store.js`, `baseline-auth.js` | Shared API transport, persistence boundary and authenticated session identity |
| `sitewide/js/baseline-protected-access.js`, `sitewide/api/protected_access.php` | Protected-entry UI and server-side access |
| `sitewide/api/` | PHP session, account/recovery, HTTP, config, database, saved data and shared resource endpoints |
| `systems/<system>/` | System-local primary markup, scripts, styles, APIs, rules and content |
| `sitewide/migration/` | CLI migration/verification and reviewed browser-storage classification, not public UI |
| `tests/`, `tools/`, `.github/workflows/` | Contract, runtime, browser and release checks; development only |

CSS cascade order is part of the current contract. Before removing a declaration or stylesheet, inspect its actual consumers, scope, media conditions and computed style. Do not move shared declarations into every component or add an overriding stylesheet to mask an unresolved owner conflict. Similarly, do not replace authored first-paint markup with delayed reconstruction.

## 2. System-by-system map

System folders below are relative to `systems/`; each has a primary document with its name unless noted.

| Public family | Source owner and editing guidance |
| --- | --- |
| `/` | `index.html`; homepage rules in `index/rules/`, shared header/themes; preserve mirrored grey cards, approved artwork and black/white pictogram assignments. |
| `/baseline-music/system` | The existing Family Kitchen code opens a choice of The Music Room or The Family Kitchen for the same eight-hour session. Guard the page and score data on the server. Open Music Library first. A title links to the separate sheet view with the existing `?piece=` identifier. Return to the filtered list via Music Library. Piano and B♭ clarinet in systems/baseline-music. Sort categories, subcategories and titles alphabetically by default. Keep at least two titles in each subcategory within its category. Author ABC melody, harmony and variations in js/hymns.js. For historical readings give the edition and scope, use the printed key, and put the easier rhythm after the slash. Keep supplied piano parts separate from practice bass patterns. Complexity estimates span 1–30, using the available textures and musical demands for each instrument. Original restores the library baseline, including both piano hands. Preserve pre-scale links. Every library choice must render its own notation and play on the site. Source links are supplementary. Only publish complete playable scores. Omit unavailable works until the same work is ready in full. Keep file pickers and reference-only titles out of the library. The player uses the engraved ABC tune for concert-pitch playback and continuous scrolling. Keep the isolated instrument samples and credits in notes/. Check playback and rendering with the music browser spec. |
| `/baseline-food-approach/*` | `baseline-food-approach/`; parent shell, recipe index `js/baseline-food-recipe-index.js`, standalone `recipes/*.html` content bodies, `ingredients/*.html` records. The build projects the authored recipe and ingredient records into marked regions of the parent HTML. The shared router opens the existing card; no browser fetch/replacement queue. Diet Log `baseline-diet-log.js`, `baseline-diet-food-library.js`, `food-data-service.js`, `api/food_data.php`; catalogue loads on first Diet Log activation only. |
| `/baseline-natural-skincare/*` (Personal Care) | `baseline-natural-skincare/`; recipe bodies authored exactly once inside primary HTML, stable IDs/slugs. `ingredients/` records, `skincare-recipe-*` presentation integration, `skincare-routine-*` model/catalogue and routine runtime. Saved-data endpoints in local `api/`. |
| `/baseline-massage/*` | `baseline-massage/`; System, Library, Planner and Routines; `massage-routines.js`, `baseline-massage-persistence.js`, `massage_data.php`. Preserve shared surfaces; preferences server-side in the Massage resource. |
| `/baseline-fitness/*` | `baseline-fitness/`; workout/app `baseline-fitness-app.js`, exercise/activity catalogue, generator, workout records, plan continuity, routine workspace/log/groups/summary, voice service, `fitness-saved-data-bridge.js` and local APIs. Do not create separate client persistence for subsections of the same account resource. |
| `/baseline-badminton-session/*` | `baseline-badminton-session/`; `baseline-badminton-session.js` orchestration, dedicated roster/matchmaking/restriction/hardship/court/ratings/results modules, `badminton_session.php` and storage. Read local rules for game generation, score authorisation, terminology, hardship and rating model. |
| `/baseline-recreation/*` | `baseline-recreation/`; System, Games, Puzzles, Concepts. `games-registry.js` is canonical public/game identity metadata, `baseline-recreation-core.js` shared Core Games behaviour, `baseline-recreation-guard.js` account persistence capability, `baseline-recreation-loader.js` optional modules. Game-specific logic and rules stay in each game folder; puzzle/concept folders are separate. |
| `/baseline-recreation/games/baseline-realm` | `games/baseline-realm/` inside Recreation. Shared entry/model/scene-router/state/inventory/input/audio/asset/save services beneath `shared/js/`; Basecamp, Workshop, Ninja Training, Exploration, Calorie Escape and Tactical Operations are local scene families. Use the existing scene/module boundary, not a competing runtime. |
| `/baseline-psychology/*` | `baseline-psychology/`; protected PHP entry verifies an active session before serving the HTML, FACS data/engine/renderer and page runtime. |

Each system's local `rules/` (or Recreation activity's `rules/`) is its detailed contract. If local rules conflict with repository-wide architecture, resolve the conflict in the designated owner before editing.

### Music editions and practice playback

Publish complete sheet music only. Withhold the entire title if any section, part, verse, repeat, transition or ending is missing or unverified. Do the same for a title already in the library if a gap is discovered. Keep unfinished material outside the site. The offline cases in `tests/support/withdrawn-music.js` are regression inputs only.

Before adding or changing a score, compare all parts against the complete named edition or the original authored composition. Check the full form in notation and playback, including each instrument and level, and record the evidence in the review. A generated bass cannot replace a missing original part. After review, update `systems/baseline-music/reviewed.json` with the source, bar count, ending and SHA-256 of each reviewed record (JSON.stringify), approved print page IDs and SHA-256 of the exact catalogue bytes. Deploy it with the score file. Never regenerate approvals as part of asset sync. The server rejects unmatched catalogue files and unlisted print pages. Tests enforce the reviewed versions. Musical verification still requires the source comparison.

Every supported instrument and level must play the complete musical form. For a strophic song include a full verse, refrain and written returns. Check the opening, intervening sections, repeats and final cadence against a named source before adding or restoring a piece. A theme alone cannot stand in for the complete work, even with a full scan. The player follows the engraved bars, including written-out returns and both hands. Playing from the beginning includes five seconds of preparation, also in silent practice. Resume and automatic repeats skip preparation. Let the final notes release naturally. Check the end of each part against the source, since equal staff durations alone cannot detect a missing section.

The historical examples below describe offline regression cases. They confer no approval for publication.

For strophic songs, store one complete verse with its internal repeats written out. Set `verses` only for a checked stanza count. Engrave all verses by default and keep `verses=one` for single-verse practice. The separate Repeat button loops the selected form. Counts follow [The Southern Harmony, no. 8](https://hymnary.org/hymn/SH1835/8), [The Baby’s Opera, Lavender’s Blue](https://www.gutenberg.org/files/25418/25418-h/images/lavender.jpg) and the texts alongside the cited pages in [The Mother’s Nursery Songs](https://www.gutenberg.org/files/42612/42612-h/42612-h.htm). In Hastings, retain the two short pickups on p. 41 and the repeated first phrase on p. 72.

Use `stanzas` for the text selection when it differs from the linked music. Keep the source parts in `edition`. An optional `voice` staff joins the two keyboard staves in the combined view. An explicit `beat` may override the compound pulse. Check that every staff covers the same time, including rests before a vocal entrance, and that triplets advance the cursor in performed time. Compare the bar inventory in `tests/music.test.mjs` with the edition before changing the totals.

Complete historical piano editions supplement the interactive arrangements. They are continuous, zoomable, read-only pages. Keep the print view distinct from playable arrangements. Serve pages through the session check in `systems/baseline-music/scores.php`, deny direct HTTP access to `editions/`, and preserve the source order and dimensions in `js/hymns.js`. The following references use the PDF page numbers of the historical scans.

| Score | Edition | Pages |
| --- | --- | --- |
| Für Elise | Nohl, 1867, IMSLP 103834 | 1–6 |

The interactive Bach prelude uses Bach-Gesellschaft XIV (1866), pp. 3–4, IMSLP 173661. The English Hymnal (1906), nos. 24, 39, 107, 363, 365, 450, 560 and 614, supplies eight settings. For multi-voice hymns, keep the two upper lines on the treble staff and the remaining one or two lines on the bass staff. Use the first ending before subsequent stanzas and the final ending or Amen only once, after the last selected stanza. Text above the music needs an ABC placement prefix so the player cannot interpret it as a chord symbol. The arrangements simplify note values, ornaments or accompaniment where indicated.

### Recipes and ingredients

The shared digital code dialog uses numeric text entry with autocomplete disabled and password-manager ignore hints. Keep it separate from account login fields. The key comes from Home or the generated banner. Each system owns the order of its own filter options.

The Family Kitchen requires Protected Access for recipes, ingredients and settings. Keep personal access checks separate. Each ingredient needs a profile in sitewide/js/baseline-ingredient-profiles.js. Preserve the book’s 240 ml cup and the 250 ml metric cup in Food and Personal Care. Calculate every display from the original quantity. Identify variable piece and bulk measures separately from substitution ratios.

### Adding a Family Kitchen recipe

Use the matching book collection (Chloe Coscarelli in the parent, Susan Over in `susan-over.php`, Be-Ro in `be-ro.php`). The book catalogue supplies author labels for the Filter menu, book icons and credits. Keep recipe paths unique across books, even when titles coincide. Every new book with non-vegan originals must supply complete Original and Vegan option panels for each recipe. Use the shared switcher, select coconut oil or vegan block margarine by method where applicable, and keep component links in the chosen version. Check both ingredients and method, including subrecipes. Be-Ro adaptations live in `be-ro-vegan.php`. Be-Ro pastry amounts use the flour weight convention printed on p. 22.

Check Original Recipe and Suggested Alternative separately in all four dietary views. Original Recipe must preserve the book’s ingredients, alternatives, amounts, ranges, yield and intended result. Keep qualitative quantities and unspecified amounts as printed. Clarify or shorten instructions only without changing their direction. Never substitute trial weights or narrow a choice in the original. Keep ingredient swaps optional and contain dietary changes in the selected version. When a source page is missing, flag the gap instead of completing it by guesswork. Review each blend, binder, raising agent, linked component and step for the selected diet. Specify certified gluten-free ingredients where required. Record physical testing separately from an untested formulation. Choose suggestions by recipe and role, including retaining the published choice where it works best. Keep preparation text in the method. Each part of a compound replacement needs an independent profile, base quantity and link. Calculate from the source quantity before applying the batch multiplier once.

Account preferences and selections belong to the revisioned cupboard-settings resource. Key selections by recipe, diet and formulation. Store differences only. An explicit formulation click restores its defaults and saving the result removes the stored differences. Guests can cook without an account.

Ingredient cycling is opt-in. The shared `baseline-ingredient-cycles` control requires explicit approval on each recipe. Food uses the authored primary butter first, followed by the reviewed `data-butter-options` in the recipe and library index. Keep pet recipes excluded. Porridge and Personal Care reuse their existing oat and fragrance controls. Never infer swaps from adjustable quantities or ingredient categories. In the Family Kitchen, approve direct swaps by recipe and ingredient in `$cycles`. Use these for a single role with a known quantity, link and method phrase. Use complete oil and butter panels when the fat affects the method or hydration. The ingredient itself controls the switch. For blended Food sauces, use the dry cashew weight and an equal mass of 100% cashew butter only when the entire nut is blended. Update the method in both cooking modes. Leave ambiguous or multi-role substitutions off. Check mobile and keyboard cycling, method tags, scaling, reset, search and the ingredient library before release.

Place practical advice at the relevant method step. Across recipe pages use a native `<details class="recipe-step-tip">` with a `<summary><strong>Tip · Short label</strong></summary>` and a paragraph inside the step. Readers can expand it without leaving the method. Keep it available in Guidance too.

In the Family Kitchen, author the text once in `'tips' => [[['First rise', 'Second rise'], 'Rising dough', 'Advice here.']]`. Match one or more step headings exactly and update them together when renaming. The renderer handles both locations and recipe links. Keep general information in `note`.

Edit `systems/baseline-recipe-box/baseline-recipe-box.php`. Copy a similar entry in `$recipes` and give it a unique lowercase hyphenated slug. Keep the book’s yield, measures, page and optional notes. Number the steps from 1 and set each ingredient row’s second value to its first step. Use `cup`, `tbsp` and `tsp`. Reuse existing library keys and add records for new ingredients. Use ingredient-specific documented reference densities and unit weights. Mark variable bulk quantities, piece sizes and drop sizes as reference measures. In the central profiles, conversionReference identifies a working or published reference, the source preparation and the adopted anchor; it is not a product assay. Use published preparation-specific references where the product matches and retain working references where physical density is not established. Prefer product-specific measurements when available. Keep method steps short and use the shared variant and adjustment controls.

Individual Food recipe ingredient links open their authored standalone ingredient record without a fragment; the Ingredients (View) control remains the filtered-library entry. Incoming legacy bookmarks remain readable. Use one library record per ingredient across all books and variants. Put synonyms such as agave nectar in the search aliases for agave syrup. Preserve preparation details and distinguish products such as vanilla essence and vanilla extract. Verify that each new row links to its intended record.

When an ingredient has its own recipe, use that recipe’s slug as the library record’s first value and the parent ingredient key. For example, Animal Cookies uses `['cookie-icing', 7, 0, '']` and Sugar Cookies adds `', optional'` as a fifth value. Across all three collections, link to the canonical `/recipes/` detail URL inside the shared recipe template. The shared stylesheet underlines these links and appends “(Recipe)”. Ingredient links and alternatives use normal weight. Method and guidance links to component recipes retain emphasis. Never type the suffix into an ingredient, title or step. Write the full component title in the instructions and guidance as ordinary text. The renderer links it to the recipe, retains the library entry and generates its Make link. Never paste HTML or duplicate the component method. Check the ingredient, method and guidance links, library backlinks, search, scaling and Back navigation in `tests/recipe-box.spec.js`. Update catalogue counts and variation expectations when adding recipes.

Assign each new recipe a type. Set the Family Kitchen entry’s `type` to a label such as Cake, Biscuit, Rice, Pasta, Bread, Flapjack, Hotpot, Stew or Soup. Use a corresponding lowercase hyphenated symbol in `sitewide/recipe-types.svg`. Food and Personal Care render that same symbol in a `recipe-kind` span immediately before `recipe-overview-methods`. Use matching accessible and tooltip labels. Keep up to two preparation icons together and place any To try marker last, outside the methods span. The shared dropdowns read these labels directly.

All recipe catalogues use `baseline-recipe-overview.js` for recipe name and ingredient search and for library search. Index the authored ingredient names, including alternative rows. Protected recipes on separate pages supply their search terms on the overview row. The Family Kitchen shares one mirrored terracotta, apricot and wheat gradient across the page, hero and site banner. Use those stops for surfaces and neutral ink for contrast. Keep the edges terracotta.

Keep authoring separate from presentation. Routed Food and Personal Care content must be fully opaque and stationary from first paint through enhancement; do not add section entrance fades or layout shifts. Browser tests must check computed opacity, animation and transform because visibility assertions alone accept fully transparent elements. For Food, update the source recipe, its index entry, and ingredient relationships where required. Run `npm run assets:sync` to regenerate the marked recipe, ingredient, and filter regions plus exact route CSS selectors. Never manually edit generated markup. There is one authored record per ingredient/recipe; the static projection is deployable output, not a competing content authority. For Personal Care, update its canonical HTML record, registry/category metadata and ingredient links. Preserve IDs and clean slugs; use compatibility redirects for a rename.

Use the shared unit codes `tsp` and `tbsp` for measured amounts in all three catalogues, including ranges, instructions, method tags, scaling and the initial markup restored by Reset. Keep longer forms as accepted input only. Do not expand or pluralise the spoon labels in individual renderers.

Shared recipe surfaces use Details/Ingredients/Method/Guidance where applicable, common measurement/scaling and favourites behaviour. Alternative cooking methods such as Hob and Soup Maker are separate selectable methods, not duplicated sequential directions. Hob is first when appropriate; reload retains the actual selected method. Preserve vegan/gluten-free intent and Peter's recipe conventions; distinguish authored recipes from the general Diet Log data.

### Recreation interfaces

Read `rules/recreation-system-rules.md` and the game-specific rules. Central controls and geometry should be coherent across games (including full-screen, exit, game/round state, keyboard/controller navigation and accessible focus), while individual mechanics and artwork remain independent. Save identities and aliases are permanent once in use. A rule fix must not change unrelated scoring. For Pairs, a miss involving only first-time cards is discovery; selecting a previously seen physical card and missing breaks the clean streak. The separate bank penalty policy is tested independently.

## 3. Routing, caching and performance

- `/` is Home. The legacy Home URLs redirect to root. Every primary section has a clean route; page changes inside a system use the shared router; exact detail and subview routes must reload correctly. Where a route changes, review the root Apache rules, shared JS mapping, local system rules and static test fixture together.
- HTML/PHP and account APIs are no-store; private data is never cached as public assets. Production CSS/JS have a one-hour browser cache and must revalidate after expiry. Versioned static assets are independent of server-side saving.
- Register root-relative CSS and JavaScript references shared by multiple primary documents in `tools/shared-asset-versions.mjs`. The primary documents are Home and the eight system pages. The registry also covers selected single-system assets. Use `npm run assets:sync` after edits and commit the source and all changed references together. The generated cache keys come from the actual asset bytes. Preserve the existing head order and parser timing. The structure test checks shared consumers and detects new multi-page assets missing from the registry.
- Dynamic imports, constructed URLs and files referenced by only one primary document are outside that multi-page test. Review loader-specific version contracts before migrating those paths. Never change API request URLs to apply static asset versioning.
- Keep initial payloads small. The Diet Log catalogue's generated records and runtime bundles are distinct from hand-authored logic. Do not load all data for unrelated tabs; do not delete generated records to reduce the file count. It is now loaded once upon entering Diet Log; a failed catalogue refuses to become a complete input authority.
- Baseline Realm is optional until selected. Continue isolating scene assets; do not eagerly download all scene art for simple games. Profile requests and authenticated saving must remain properly isolated.
- Measure actual requests, transferred bytes, script execution/render time and cache reuse on a cold and warm visit. Static reference totals are diagnostic, not measured network latency. A cache hit is not the same thing as a fresh network download.
- Avoid recurring cache purges, artificial timeout-based paints and shadow styles. A renderer/observer must be idempotent: never replace unchanged DOM children from a subtree mutation callback. Puzzle catalogue ranks update in place and gameplay clicks must not be interpreted as catalogue selection. Retire existing compatibility mechanisms only after verified release and rollback criteria.

## 4. Backend, data and trust boundaries

Do not migrate the site in order to work on an unrelated UI. Prior production evidence describes three private root families, independent of the public site release:

- Protected SQLite: authentication, account identity, passwords/provider/recovery details.
- Private Saved Data: authoritative app resources, revisioned JSON envelopes and account index. Fitness, routines, skincare, food, massage, game profiles, favourites, voice and other resources have distinct logical owners. Shared Badminton is a shared server resource, not user-local cache.
- Runtime: private locks, leases, temporary files. Migration Evidence: private operational evidence; never a live source for automatic import.

`.env.example` names configuration settings only. Actual secrets and account information must never enter source control or tests. Production's previously verified authority mode is `saved-data`; transition modes remain for controlled migration/rollback only. Confirm the current mode read-only when needed, instead of assuming dated reports establish live health.

PHP authority layers: `private_environment.php`, `config.php`, `session.php`, `authentication.php`, `http.php`, `database.php`, `saved_data.php`, `resource_authority.php`. Reuse these rather than creating parallel endpoints. Endpoints authenticate/authorise before reading or writing. Keep private roots outside document root, reject unsafe paths/symlinks, use revision checks under locks and atomic replacement. Preserve monotonically increasing revisions even after emptying a record. Conflict, unauthenticated and unavailable responses must not silently overwrite account data.

The browser is a working copy, not authenticated truth. No localStorage/sessionStorage/IndexedDB as durable account-state authority. Consult `sitewide/migration/browser_storage_map.json` for approved non-authoritative cases. Account switching, stale revisions, logout, and server failures must be tested. Never use a real account in an ordinary fixture run.

## 5. Development, verification and release

1. Clone repository and branch from fresh main; read local rules. Inspect existing tests and baseline before changing code.
2. Use `npm ci` (Node 24). Run `node tests/support/production-static-server.cjs` at loopback port 4173; it serves static content and named API stubs, not PHP or real auth. A test fixture can verify routing, layout and client behaviour, but is not a production server.
3. During development, use individual files or focused scripts from `package.json`. For example, `npm run test:stability-contracts` overlaps asset and Node checks. Follow [the regression test rules](../AGENTS.md#regression-tests) when expectations conflict.
4. For complete local validation run each group once from the repository root. Install Chromium with `npx playwright install chromium` if needed.

   | Command | Coverage |
   | --- | --- |
   | `npm run assets:check` | Generated content and managed asset references |
   | `npm test` | All Node tests, including nested Ninja Training |
   | `npm run audit:authority:strict` | Shared ownership checks |
   | `npm run test:saved-data-php` | Isolated PHP contracts with PDO SQLite |
   | `npm run test:games-php-e2e` | Synthetic authenticated saves and server restart |
   | `npm run test:browser` | Local Playwright specs |

   Live browser checks run separately in the release workflow. CI requires PHP. Record missing prerequisites and skips explicitly. Report executed cases per runner separately from file counts. Do not add focused reruns, retries or static declarations to the totals.

5. Test desktop/tablet/mobile, clean-route refresh with external runtime paused, Back/Forward, account state, error handling, and shared component coherence. Recreation: test fullscreen enter/exit, game selection, control input, progression and save/readback. Food: test Home/System/Recipes do not request Diet Log bundles, Diet Log activation and errors, date/feature first paint and history, overlapping save acknowledgements, account changes, recipe methods/refresh. All routed system sections must be opaque and stationary on initial paint; sample computed styles, not visibility alone.
6. Inspect `git diff --check`, branch diff and CI. A proposed change needs actual tests and an appropriate PR; don't merge if important failures are unexplained. Existing production workflows run after changes to main, but a successful Git merge alone is not deployment evidence.
7. Hostinger production deploys public code from the repository's main branch per historical release evidence. Verify this remains true in the hosting account; note the actual deployed revision, route status, exact assets and browser checks. Verify account save/readback only with an authorised test account and keep saves private.
8. Roll back by reverting the relevant public-code commit and verifying the redeployed revision. Do not restore an old private data copy as a normal code rollback. For data migrations/rollback use the separate private procedures with backups, read-only health checks and explicit approval.

Historical supporting references: [Saved Data architecture review](../sitewide/docs/PHASE_6_ARCHITECTURE_REVIEW_20260920.md), [post-cutover acceptance](../sitewide/docs/PHASE_5_POST_CUTOVER_ACCEPTANCE_20261016.md), [Hostinger rollback](../sitewide/docs/HOSTINGER_DEPLOYMENT_AND_ROLLBACK_20260802.md), [production recovery readiness](phase-4-hostinger-production-cutover-readiness.md).

## 6. Handover when using another account or developer

Connect the GitHub repository to the new tool/account with the least necessary permissions. The repository, root instructions, handbook, system rules and audit are the source of project context. Do not share login credentials or copy private data between AI accounts. A separate hosting login is needed only for authorised production operations.

When handing off a change, record the branch/commit, what changed and why, tests passed/failed/unavailable, open risks, and next action. Keep the notes in the repository.

## Shared banner ownership

Edit the banner structure in `sitewide/templates/banner.mjs`. The public destinations and labels come from `publicPageLinks` in `sitewide/js/baseline-shared.js`, which also owns interactive behaviour and the shared control icons. Header geometry remains in the shared CSS. Home has a title and no audio button. Fitness includes voice. Psychology remains in the protected menu. The Family Kitchen and Music share a single protected grant. After code verification the keypad offers both destinations. The shared keypad selects a section using its server-side registry and independent session expiry. The shared header’s Ingredient Library tab opens the complete library. The recipe’s Ingredients (View) link opens it with the current recipe filter. Protected record pages use the shared ingredient filter with native document links. The Family Kitchen opens on Recipes, with an Ingredient Library and no System page. Its standalone recipe cards use the shared recipe template, measurement types and scaling engine. Standard Variance retains authored book units and ingredient profiles supply reference densities for variable bulk measures and exact arithmetic for fixed unit relationships. Be-Ro pastry components measured on a flour basis use the flour profile and explicitly identify the basis. Use the shared row-based variant switcher for ingredient substitutions and keep each variant’s quantities, scaling options and tags in sync. Use ordered method steps and explicit first-use assignments for shared quantity tags. Ingredient links resolve to protected /baseline-recipe-box/ingredient-library/<slug> records with the same four sections and stylesheet as Food. It serves the library, ingredient records and recipes through systems/baseline-recipe-box/baseline-recipe-box.php. All main documents load the access styles directly. The shared asset tool owns their cache keys.

Do not edit generated banner regions in individual documents. Run `npm run assets:sync`, commit the resulting HTML alongside the source change, and run `npm run assets:check` and `node --test tests/shared-banner.test.mjs`. These static copies let visitors see the correct controls before JavaScript runs. A new public section also needs a Home card, sitemap entry and generated banner boundaries. Check desktop and mobile layouts on load and refresh.

### Shared reading styles

Food, Skincare and Fitness share base heading, paragraph and list spacing in
`sitewide/css/baseline-sitewide.css`. The zero-specificity scope preserves
component overrides. Keep Food's smaller headings and system colours local
where they differ. Check the ingredient detail pages too. Run
`node --test tests/shared-reading-styles.test.mjs` and `npm run assets:sync`
after changes. Compare mobile and desktop before and after scripts run.

### Shared controls

Keep Food and Skincare action row and button geometry in `baseline-sitewide.css`.
The shared desktop select enhancer in `baseline-shared.js` links each trigger to
its listbox and skips disabled options and disabled groups. Touch devices keep
native selects. Run `npx playwright test tests/sitewide-navigation-interaction.spec.js`
for keyboard coverage and check native touch pickers separately.

### Shared content cards

Food, Skincare and Fitness inherit base section visibility, grid columns and card
geometry from `sitewide/css/baseline-sitewide.css`. Skincare retains its larger
desktop padding. Keep route selection local and recipe-specific presentation in
`baseline-recipes.css`. Run `node --test tests/shared-reading-styles.test.mjs tests/recipe-first-paint-contract.test.mjs`
and compare both recipe libraries at phone and desktop widths on direct visits
and reloads, with external scripts blocked and enabled.

### Startup handoff

Recreation owns both initial section and route-booting attributes until the
requested panel is ready. The core remains interactive while the first summary
waits for puzzle registration and account UI setup, with DOMContentLoaded as
fallback. Fitness supplies the Account shortcut in HTML. Diet Log startup
and navigation use the same view synchroniser. Run
`npx playwright test tests/recipe-first-paint.spec.js` after startup changes.

### Cross-file CSS review

Run `npm run audit:authority:strict` from the repository root. The JSON line
beginning with `BASELINE_SINGLE_AUTHORITY_AUDIT=` includes every candidate
found by the existing selector filter in `conflictingCssDeclarations`. Each
definition points to the file and first line of its rule. The previous limits
of 500 groups and 12 definitions per group hid part of the review queue.

This scanner compares text across stylesheets. It does not parse the full
CSS grammar or resolve load order, media queries, shorthands, specificity,
theme scope or state. Check the actual cascade and dynamic imports before
editing. Strict mode does not fail on a candidate alone.

Run `node --test tests/authority-css-report.test.mjs` to verify coverage.

### Fitness routine schedules

The public viewer and private routine endpoint both load
`systems/baseline-fitness/api/routine_normalization.php`. Keep trimming and
frequency bounds there. Keep activity selection,
visibility, public fields and revision checks separate. Deploy the helper
with both endpoints. Run `node --test tests/fitness-routine-normalization.test.mjs`
with PHP CLI installed and run the public routine tests. Use synthetic
fixtures for persistence checks.

### Fitness enhanced voice setup

Fitness voice workouts use OpenAI Realtime transcription over WebRTC with a
short-lived session issued by `sitewide/api/realtime_transcription.php`; the
permanent API key remains on the PHP server. Hosting needs HTTPS, the PHP cURL
extension and an OpenAI API project with billing. Supply `OPENAI_API_KEY`
through the approved private environment configuration, never client code,
Git or a publicly downloadable file. Optional `BL_VOICE_SAFETY_SALT` creates
a privacy-preserving per-user safety identifier. The endpoint requires a
signed-in user and limits new sessions to 12 per five minutes per user.

For an explicitly authorised live voice check, start a voice workout from
the Fitness Calisthenics Routine Plan and observe the connection/listening
indicator. Listening means the WebRTC data channel is connected; reconnecting
means the enhanced session is not yet connected. The local browser contract
uses synthetic microphone, session and transcription responses instead of
live credentials. Workout behaviour remains owned by the Fitness page rules.

### Weekly totals and calendars

Fitness and Personal Care use the current Baseline Routine System week
boundaries for both display and counting. The shared setting defaults to
Monday and lives in memory. The Personal Care model loads before the calendar,
so resolve the calendar when calculating each week. Standalone fixtures use
Monday when there is no settings provider. Fitness keeps Date objects for
calendar navigation alongside the inclusive date strings used by both logs.
Run `TZ=Europe/London node --test tests/shared-routine-week.test.mjs` to
check every weekday, year rollover and both clock changes.

The shared asset tool versions the Fitness Summary and Personal Care routine model alongside the Fitness workspace. Run the asset sync and drift checks after changes to any of the three scripts.

### Recreation surface consolidation

The hub stylesheet is managed by the shared asset tool. Keep its position
before recreation-theme.css. Check selected tabs, controls, game cards and XP bars through the Recreation
browser and theme suites before release. Keep conditional and fullscreen rules
separate from the general palette.

### Shared header cascade

All seven system documents load both baseline-sitewide.css and
baseline-header-canonical.css. Home uses the shared sheet alone.
The shared sheet owns the banner surface, filter reset and default flex
alignment of the inner row, spacer and action group. The header sheet
keeps positioning, ordering and viewport-specific geometry. Preserve
the narrow grid and fullscreen exceptions. Both sheets use managed
content keys. Run assets:sync and check the eight system pages at
390, 768 and 1440 pixels before publishing header changes.

### Psychology controls

Load baseline-psychology.css before facs.css. The latter owns the search
input, side and intensity button sizing, pressed colours and disabled
states. Preserve the base focus outlines, intensity label emphasis and
narrow scrolling layout. Both stylesheets use managed keys. The entry
mechanism and server protection are independent of these controls.

### Recreation and Binaural style ownership

The Recreation hub loads its palette after the shared stylesheet. The
hub owns backgrounds, borders and text colours for 28 control and card
selectors. Keep shared backdrop resets and the independent Realm rules.
The Binaural player is created as a card by baseline-shared.js. Its compact
panel, preset row and narrow Save button belong in baseline-sitewide.css.
Do not duplicate them in the Fitness voice settings or Badminton styles.
Check short windows as well as narrow screens without starting playback.

### Theme aliases and control spacing

Keep the Recreation hub before recreation-theme.css and the non-Realm
refinements. All three use managed cache keys. The shared theme owns Recreation text,
backgrounds, standard and soft shadows and the Show All border. The palette
maps colours to game variables. The hub supplies structural gradients.
The non-Realm sheet owns toggle row
padding. The Badminton app-scoped palette supplies the lilac surfaces
for both html and body. Preserve its tab and shadow variables on body.

The legacy top navigation has no authored system markup. Use the static
Pages dropdown and keep the shared mobile actions visibility rule at
900px. Compare both sides of that breakpoint when changing banner rules.

### Shared pattern ownership

The shared pattern stylesheet has a managed content key on all seven
systems and the 50 Food ingredient documents. The shared sheet owns
print suppression of the decorative card layer. Massage and Psychology
use the shared page background and gradient alignment. Preserve the Food
detail fallback because those standalone documents do not load the full
system header and gradient stack.

The shared theme owns defaults; system palettes own scoped overrides. Preserve print resets, heading hierarchy, independent input focus colours and visibility conditions. Use the strict scanner as a review queue, not proof of actual cascade or runtime behaviour.