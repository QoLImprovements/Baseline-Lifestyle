# Website-wide engineering audit — 19 December 2026

> Historical evidence and procedures for the recorded revision/date. Not current authority or an instruction to repeat a completed migration. For current rules see AGENTS.md and the developer handbook. Verify the live environment and obtain separate approval before any private-data operation.

Repository: QoLImprovements/Baseline-Lifestyle
Baseline: main at `473c0280` (Fix Pairs clean recall streak on first-time misses); subsequently integrated `94017d2b` (Realm Phase 1) and reran checks.
Scope: repository inventory, primary page entrypoints, shared/runtime boundaries, static assets, legacy routes, server persistence architecture, automated verification and handover. This is a source-code audit and first corrective batch, not a full live security penetration test or visual/functional sign-off of every screen.

## 1. Executive findings

| Priority | Finding | Status |
| --- | --- | --- |
| Critical release discipline | Existing test debt: full baseline run reports 1,007 passed, 63 failed; outdated source references and unavailable PHP are among the causes. The failure count is not a count of confirmed website defects. | Improved to 1,020 passed, 61 failed on original baseline; after incorporating Realm Phase 1, 1,029 passed / 61 failed compared with 1,016 passed / 63 failed on updated main (11 additional tests, two existing failures resolved). Remaining findings must be triaged and tested; production merge not approved by this audit. |
| High performance | Diet Log eagerly requested 98 generated bundles (17,317,486 uncompressed bytes) and one missing legacy bridge on all Food routes, whether the catalogue was used or not. | Corrected on this branch: activate once on demand, fail closed on incomplete load, remove the obsolete bridge. |
| High cache consistency | Identical shared static files had multiple version strings. In particular, shared CSS had three variants, theme CSS two and shared JS three. Cross-page cache reuse was unnecessarily fragmented. | Corrected for five high-impact shared assets, 131 references / 59 consumers. Deterministic content-based versioning and CI check added. Other legacy/dynamic asset version keys remain a future scope. |
| High verification fidelity | Local browser fixture served obsolete Home subroutes, used a different Recreation cookie/cache policy and missed some Fitness routes. It also could return raw PHP source rather than an honest unsupported response. | Corrected fixture and added actual HTTP tests; production policy not silently changed to match stale tests. |
| High HTTP boundary | Web root access rules did not explicitly deny repository maintenance paths, private root directory names and .sqlite3 files. CLI migration sources belong outside public routing. | Added defence-in-depth Apache restrictions and equivalent fixture tests. Requires real Apache/LiteSpeed verification before release; no claim of prior live exposure. |
| Medium code maintenance | Large shared and Recreation runtimes, overlapping CSS and numerous versioned modules make isolated editing difficult. Single-authority scanner reports up to 500 conflicting selector/property candidates (its output is capped; intentional responsive/cascade overrides may be included). | Inventory and prioritised cleanup areas documented. Do not mechanically delete candidate declarations. |
| Medium portability | Many useful but dated docs and rule files existed, with no root onboarding contract tying them together. | Root README, AGENTS.md and developer handbook added; preserve historical evidence. |

## 2. Inventory and starting architecture

Tracked files at baseline: **17,712**, approximately **73,243,725 bytes** in the working tree (excluding Git's own storage). The general Diet Log food-library accounts for **16,967 files** and **52,095,297 bytes**: generated records and runtime bundles, not 16,967 independent application modules. Do not delete that data for cosmetic repository cleanup.

The pre-change single-authority scan examined 17,384 code files (52,682,042 characters). It reported:

- 0 unreviewed runtime browser-storage groups; 2 reviewed legacy storage tokens/references in Recreation migration code.
- 0 runtime style creators, 0 large inline style blocks, 0 conflict markers.
- 1 script creator (the intentional Diet Log bundle loader).
- 7 authority/repair/stability-named runtime files, none reported unreferenced.
- 133 timing/paint heuristic matches, and a capped 500 CSS conflict candidates. These are review leads, not evidence that all matching timers or rules are wrong.

An exact byte duplicate scan of non-generated/non-test JS, MJS, CSS, HTML and PHP did not find identical file groups. Do not consolidate logically separate modules solely because they have similar names.

The existing source is already organised into Home, eight system owners, shared client/server layers, tests and private-data tooling. The previous production migration evidence records server-side Saved Data as application authority and protected SQLite as account identity. Preserve this design. Do not introduce a database migration or use browser storage to compensate for a UI performance issue.

## 3. Entry-point load assessment (baseline)

Raw static declarations directly referenced in each primary document, not dynamically loaded files, inline markup, media or actual compressed network measurements. No missing files were found in the scanned direct local CSS/JS declarations.

| Primary entrypoint | JS/MJS | CSS | Referenced bytes (uncompressed) |
| --- | ---: | ---: | ---: |
| Home | 5 | 6 | 586,910 |
| Badminton Session | 20 | 8 | 958,863 |
| Fitness | 28 | 17 | 1,340,516 |
| Food Approach | 12 | 12 | 783,978 |
| Massage | 7 | 8 | 725,116 |
| Personal Care | 19 | 13 | 1,072,727 |
| Psychology | 9 | 9 | 672,204 |
| Recreation | 33 | 25 | 2,273,411 |
| Charity Shop | 7 | 10 | 691,557 |

The biggest hand-authored JavaScript owners include `sitewide/js/baseline-shared.js` (363,686 bytes) and `systems/baseline-recreation/js/baseline-recreation-core.js` (281,487 bytes). The largest system HTML and CSS files also accumulate concerns. Source files are not inherently bad because they are large; use measured parse/runtime cost and ownership analysis before splitting them.

### Cache improvement explained

Five managed files now use a single content-derived key: baseline-sitewide.css, baseline-themes.css, baseline-shared.js, baseline-ingredient-profiles.js and baseline-recipe-overview.js. The new tool derives a 16-hex-character prefix of SHA-256 from exact file bytes and finds literal quoted consumer URLs in the runtime source trees (excluding generated food records, docs, tests, rules and migration tooling). It changes only those URLs; the actual CSS, shared JS and authored content did not change in this batch, except for the Diet Log changes and one stray literal newline in Food markup. It checks for invalid queries and refuses to rewrite managed asset-to-asset literal dependencies without a deliberate strategy.

The five shared assets have 59, 59, 9, 2 and 2 consumers respectively. All consumers now use the same version for identical bytes. This enables cache reuse, not a promise of a particular measured speed improvement. Node is not needed by production; a maintainer runs `npm run assets:sync` and commits the result. A new automated check detects drift or a content edit without a refreshed key. Further managed asset migration should account for dynamic stylesheet references and system dependencies, not merely replace strings.

### Diet Log improvement explained

The old catalogue loader began its entire download on Food document boot and attempted a retired `food-saved-data-bridge.js` path that no longer exists. The canonical account service is `food-data-service.js`. The new loader creates one promise only on demand, loads the unchanged 98 bundles, and reuses that promise. The Diet Log observes the shared tab controller's activation; it does not intercept navigation or poll. It waits for the existing food data service and defers initialisation when the user leaves during download. Loading/unavailable status is visible; an incomplete catalogue does not masquerade as complete. The server save service, records, account revision checks and paths are unchanged.

Expected improvement on System, Recipes and ingredient views within the Food shell: **98 catalogue requests and up to 17.3 MB of uncompressed catalogue JavaScript no longer initiated**. The full catalogue still downloads when Diet Log is actually opened; warm-cache/connection behaviour and perceived latency require a browser/network measurement. Consider smaller indexed/search-on-demand catalogue delivery in a later phase only after validating search completeness and data licensing/source integrity.

## 4. Structural, system and security findings

| Area | Findings / direction |
| --- | --- |
| Home and sitewide | Keep root canonical and shared first-paint controls. Some static tests referenced an obsolete Home view; update behaviour assertions to current approved structure. Measure header/recipe/routine shared script split opportunities. |
| Food | Preserve one recipe source/body, registry, ingredient links, shared template and exact method on refresh. Catalogue request issue fixed. Existing recipe assertion failures reference old quantities, headings, names and CSS; review against current authored recipes rather than restore obsolete formulations. |
| Personal Care | Preserve canonical parent-contained recipe content and shared presentation. Old tests still refer to a removed `recipes/` folder and old catalogue/summary contracts. Reconcile source of truth and explicitly test real navigation. |
| Massage | Existing local persistence owner and coherent UI; shared assets adjusted. Inspect save/readback, responsive card dimensions and route refresh in browser; do not redesign. |
| Fitness | Many separated routine/plan modules; stale tests reference removed/renamed workspace CSS/JS and cache tokens. Review selected-plan and cross-view continuity, calendar/summary ownership, Body/Profile and grouped routine interactions. |
| Badminton | Dedicated matchmaking, roster, restrictions, ratings, results and server modules; preserve local rules. PHP lint test could not run in environment. Verify score authorisation and concurrent writes in a PHP + browser environment. |
| Recreation | 58 direct JS/CSS references and the largest static payload. Core Games and optional Realm need explicit lazy code/asset boundaries. Several historical Realm tests reference removed CSS, old stage structures; crossnumber and word/number engine assertions also fail. Re-test current game rules, input, fullscreen, refresh and saving. Pairs test updated to reflect intentional first-discovery rule, with executable cases. |
| Protected Psychology / Charity | Real server-side access gating must remain; fixture only demonstrates signed-out redirect and returns unsupported for PHP. Verify direct URL/API checks with real hosting and authorised access. |
| Persistence | Existing strict audit passes its limited unreviewed storage/style/conflict-marker gate. Read historical cutover reports plus current backend code. Actual private data, environment values, account index, permissions, authentication and live migration health were not inspected in this turn. |
| Accessibility and visual coherence | Existing browser checks cover desktop/mobile/header/layout. Need a complete interactive pass including focus, labels, keyboard/controller, touch, contrast, loading/error/status feedback, and reset/refresh. Static count/syntax results are not visual sign-off. |
| Security / release | Added HTTP deny rules for repo, maintenance and private-root paths. Preserve server session/authorisation, revision validation, atomic locking, protected paths and secret handling. Run real PHP/hosting checks. No branch-protection settings modified. |

## 5. Verification evidence for this branch

| Check | Outcome |
| --- | --- |
| `npm ci` | Installed locked dependencies. |
| `npm run test:stability-contracts` | 9 passed: asset URL/hash consistency, controlled rewrite, invalid-query rejection, static route and access boundaries, catalogue demand, deduplication, failure and activation cases. |
| Pairs and Games round regression | 13 passed; executed mismatch cases distinguish first-time discovery from repeated recall. |
| Targeted structure, Charity header, Recreation theme tests | 34 passed. |
| Full discovered Node unit suite | Baseline 1,070 tests, 1,007 pass / 63 fail. After batch 1,081 tests, 1,020 pass / 61 fail. After merging updated main `94017d2b`: unmodified main 1,079 tests, 1,016 pass / 63 fail; combined audit branch 1,090 tests, 1,029 pass / 61 fail. Comparing failure names confirms no new failures; two outdated/incorrect tests resolved, 11 additional tests pass. One original failure is a PHP invocation unavailable in this environment. |
| `npm run audit:authority:strict` | Passed the specific strict authority gate (unreviewed persistence, style injection, conflict markers). CSS conflicts remain advisory. |
| JavaScript syntax and `git diff --check` | Passed on the changed files. |
| Playwright browser regression | Test authored for catalogue demand and repeat navigation, but browser executable download blocked (403) and local Chromium wrapper has no binary. Seven targeted browser test definitions were enumerated successfully; browser execution remains required. |
| PHP / production / private data | Not validated; PHP CLI and Apache/LiteSpeed runtime unavailable locally. No live account access or mutations, no deployment attempted. |

### Existing failing-test investigation

At least eight individual test files fail immediately because they load nonexistent sources or directories: `baseline-recreation-loader-cache.test.mjs` (old Realm final-authority sheet), `fitness-activity-picker-line-removal.test.mjs` and `fitness-compact-log-countdown.test.mjs` (old workspace sheet), `fitness-routine-log-ownership.test.mjs` (old workspace script), `fitness-routine-summary-v2.test.mjs` (old summary sheet), `routine-final-interface.test.mjs` (old Skincare runtime), `sitewide-routine-group-settings.test.mjs` (old groups settings file), `skincare-ingredient-conversion-coverage.test.mjs` (old Skincare recipe directory). These tests should be migrated deliberately to the current owner or replaced with equivalent behavioural regression coverage. Do not restore obsolete shadow files just to satisfy historic path strings.

Other surviving failures cover Realm optional loading, mobile geometry and Basecamp/Workshop, Detect The Word and Make The Number engine/core boundaries, Cross Number geometry/progression, Fitness cached scripts and calendar/attribution, Food recipe versions/content, Skincare catalogue/summary/recipe templates and measurement labels. Some are stale source-string assumptions and others may indicate regressions. They are **open** until individually reproduced and distinguished. Listing a failure here does not establish a live defect.

## 6. Completion roadmap (not yet done)

| Phase | Work and exit criterion |
| --- | --- |
| 1 — foundation | Branch changes in this audit; content-derived shared versions, lazy Diet Log, canonical test routes, private HTTP guard, durable documentation. New tests pass. |
| 2 — trustworthy release gate | Reconcile every existing failure with current intended behaviour; retain meaningful equivalent tests. Run PHP and Chromium CI; check changed routes in real Apache/LiteSpeed. No unexplained failing test or missing runtime owner. |
| 3 — cross-system performance | Gather cold/warm network and CPU measurements for all systems, especially Recreation/Fitness/Personal Care. Review unused assets/SVGs and startup work by route; split high-cost shared responsibilities only when code loading and event ownership can be verified. Extend asset versioning to system and dynamic dependencies. |
| 4 — structural coherence | Review the capped CSS conflict candidates by actual cascade/media context, consolidate one component family at a time, test screenshots and behaviour at desktop/tablet/mobile. Map shared controls and all game layouts; no late corrective overlays or unintended design differences. |
| 5 — backend and production acceptance | Run PHP contracts and isolated account/save/revision/auth tests; validate production configuration/read-only health and private route denial, check rollback readiness, then merge and verify actual deployed commit and live behaviour. Do not touch private records for public-code fixes. |
| Ongoing maintenance | Update README/AGENTS/handbook/system rules when changing owners or contracts; keep tests behaviour-oriented and version tooling checked in; publish clean pull requests with verification evidence and explicit remaining limits. |

This roadmap is intentionally ordered: trustworthy tests and a known-good deployment boundary before broad refactors. The website is not a greenfield rebuild; existing approved behaviour is the contract.


## 7. Phase 2 continuation — release-gate triage (19 December 2026)

Reviewed the existing draft PR #582 at head `84e482fe`, based on main `94017d2b`. No changes to recipe content, account data, backend authority or production were made in this corrective batch.

### Independent GitHub CI evidence before this batch

On PR head `84e482fe`, Single authority audit, Core Games coherence checks and Games save/refresh reliability all passed. Website checks run `50462524558` completed unsuccessfully:

- The new stability contracts and actual Chromium Diet Log demand-loading regression passed. The Recreation account-progress smoke, sequence gameplay, Badminton score-authorisation, focused sports smokes, and separate Massage/home/navigation visual job also passed.
- The structure safeguard failed with 16 recipe assertions; focused Games and Games unit tests still passed.
- Mobile Recreation had two failed and four passed browser cases. Both failures recorded a game element with the HTML `hidden` attribute still effectively visible: Colour Sort on mobile and Block Grid on desktop.
- Fitness/voice, Realm, Phase 3, migration and PHP validation steps were skipped rather than independently evaluated because earlier failures blocked the normal step-success condition. The previous CI job cannot serve as evidence of those checks passing.

### Executed triage and corrective decisions

| Finding | Resolution / evidence |
| --- | --- |
| Historic Food recipe assertions contradicted recent reviews | Reconfirmed the later potato bake review (`95261e51`), water/ingredient-group review (`d902cd43`), and shared presentation review (`027ae87c`); retain precise current amount, ingredient link, covered oven and catalogue tests. Current Food source uses ml for measured water and an alphabetised unheaded general overview with method icons plus Dog's. The older local Food rules and handover describe grams and single-method appliance headings: those requirements conflict with subsequently reviewed source/tests. Record this for owner confirmation rather than silently rewriting recipes or architecture. |
| Overbroad quantity wording test rejected a provisional dog recipe's explanatory text | Keep the prohibition on vague ingredient amounts, unmeasured extra water/fruit and "to taste"; apply "as needed" specifically to authored ingredient lists. Retain the untested-formula caveat and exact dog-recipe ingredient tests. The provisional biscuit recipe's flour/consistency adjustment remains a content review item; no new quantity or formulation imposed. |
| Personal Care recipe contracts lagged the current authoring review | Current material (`af6421ad`, `027ae87c`, `c58f3fc5`) uses an accessible overview description span, separate Usage and Storage, selected authored Notes, the explicit Testing suffix on the oral powder, and no skin-specific comedogenic rating for that powder. Preserve stable IDs, clean links, categories, alphabetical order, current formulations, and existing Notes where authored. Verify the shared zero-quantity row authority through executable 0 → positive → 0 and independently hidden variant cases rather than requiring obsolete cleanser-specific code. |
| Shared recipe typography and asset versions | Preserve the regular-weight links/descriptors established by `027ae87c` and the actual current Food stylesheet reference; continue content-hash verification of the shared script. Keep the 325 g mushroom weight anchor (not the retired default cup estimate), preserving shared conversion capability and no-approximation-symbol contract. |
| Real tab visibility regression | The late idle geometry selector in `recreation-hub-coherence.css` specified `display:flex!important` at higher specificity than the canonical hidden-card rule. Restrict its existing selector to `:not([hidden])`; leave all active/idle geometry and round logic intact. Cache-bust the stylesheet once and strengthen the original mobile browser test to cover switching from an active board as well as idle. A source regression protects the selector; actual Chromium verification remains required on the new head. |
| CI masks separate failure classes | Keep all checks failing honestly; prerequisite-aware conditions permit other checks to execute even after a test fails. Split combined Node/PHP, Fitness/voice and Realm steps, run the discovered unit suite as its own job with a failure artifact, and give the validation job additional runtime for previously skipped checks. No test is marked optional or continued-on-error; the draft remains blocked until unexplained failures are resolved. |

### Local verification for the continuation

- Retrieved the affected source and test files at the exact draft head using GitHub's file connector; the local workspace is a partial checkout, not the entire repository.
- Six targeted Food/Personal Care recipe suites (including the newer Personal Care review): **115 passed / 16 failed before; 131 passed / 0 failed after**, using Node 24.
- Recreation hub coherence suite: **7 passed / 0 failed** including the new hidden-idle selector contract. JavaScript syntax checked for modified browser spec.
- Website checks YAML parsed and conditions inspected; the full discovered unit suite, strict authority scan, browser and PHP checks need the remote GitHub checkout. Chromium wrapper lacks its binary and PHP CLI is absent from this local environment.
- Existing failures outside this focused batch remain open. Do not count the old 61 full-suite failures as all resolved or claim production verification; obtain complete new CI logs and work through path/owner debt, behaviour defects, backend and browser checks next, then proceed to performance and structural review.

### GitHub verification and second test-contract batch

Website checks run [50466887676](https://github.com/QoLImprovements/Baseline-Lifestyle/actions/runs/50466887676), on commit `2c4d7de1`, recorded **1,047 pass / 44 fail (1,091 tests)** in the independent all-discovered Node job, versus the 1,029 pass / 61 fail baseline. The targeted structure safeguards, Games and focused Games, Fitness, Voice, Diet Log browser demand-loading, Recreation coherence browser regression, mobile Pairs/Jigsaw and Massage/home/navigation visual job all passed. In particular, Chromium confirmed the real hidden-idle fix; Single Authority, Core Games and Games save/refresh workflows also passed. Further validation was still in progress when this evidence was recorded.

Five additional suites that crashed before executing their assertions now use the active owners:

- Fitness activity picker, compact countdown, and Log-ownership checks reference the consolidated workspace CSS and the directly ordered scripts in the Fitness page, not deleted layers. Preserve checks for exercise targets, countdowns, action geometry, sole log-action ownership and the Log Date mirror.
- Fitness Summary checks preserve catalogue coverage, My Workout-first option order, canonical filter ownership, group/plan/activity and library previews, and two-column responsive content. Current code intentionally uses clean routine routes and the in-page filter rather than the retired session-storage/query contract; the tests verify what the current owners do, and do not claim persistence of an individual filter on reload. If exact filter deep-linking is desired, treat that as a separate behavior decision, not grounds for restoring duplicate persistence.
- Personal Care ingredient conversion coverage reads the consolidated recipe markup and the SKIN profile map (not the retired recipe directory or overlapping Food profile IDs), checks that recipes contain ingredient references, retains the density and weight anchors, and compares the asset URL to the content-derived hash.

Local Node 24 execution of these five suites: **22 passed, zero failed**. No production source, formulas, or storage changes in this second batch. It replaces five file-load failures in the last complete remote run with actual checks; the precise next full-suite count requires GitHub CI.

Remaining work: triage the other recorded failures (Realm assertions and retired Realm cache test, Detect The Word/Make The Number, Cross Number, remaining Fitness cache/action/code order assertions, the two shared routine/interface suites still referencing retired owners, and Personal Care Summary assertions). Review the full browser and PHP results on the newest head before considering Phase 2 complete. Phase 3–5 remain open, including production acceptance. No deployment or merge was performed.


## 8. First-paint corrective batch — user-reported recipe / Ingredient Library instability

The earlier audit did not catch the blank/header-only recipe paint or the temporary Ingredient Library styling: most browser assertions waited for the settled page; even the old recipe first-paint observer only checked that the wrong System tab did not flash, **not that the selected content was present and visibly stable without the runtime**. The user correctly identified the gap.

Root causes and changes:

- Food previously waited for all fifteen recipe fragment fetches before initializing its shared content UI. Its ingredient adapter replaced lightweight index cards with detailed records after individual IntersectionObserver fetches. Both led to unstable first paint and unnecessary work. Now `tools/sync-recipe-content.mjs` projects all 15 canonical Food recipe files and 50 canonical ingredient files into marked HTML regions, produces the static filter choices and generates the exact route CSS for all 27 Food/Personal Care recipes. No new runtime fetch or competing data owner; the authored records are still independent. Invalid/duplicate identities, missing records and stale generated output fail the build. `npm run assets:sync` regenerates and hashes; `npm run assets:check` verifies drift without editing.
- Remove the retired Food ingredient-library browser hydrator and collection hydration code; final detailed card classes and typography exist in the initial response. Filter query is first-paint state and hands off to the shared filter. Final recipe title/favourite, action bar and subtab/adjustment viewbar are present in every authored recipe rather than being constructed and moved by enhancement. The favourite button has reserved geometry and a pending server state; the bootstrap is no longer a blocking script in the head. Recipe tools skip already prepared cards and install one resize listener; unrelated System/Diet Log boot no longer initializes hidden recipes just because static markup exists.
- Static-link the existing shared gradient/header alignment stylesheet in all eight shared-runtime pages, before paint, rather than appending a competing late layer. Extend content-derived URLs to the gradient and recipe stylesheets. Preserve existing system colours, clean routes, amounts, formulas, ingredient IDs, auth/resource authority and layout rules.

Local proof: 146 targeted Node checks pass (recipe and ingredient content, structure, shared UI, generator drift, static route guards, Diet Log). JS syntax and asset synchronization pass for the downloaded consumers. Initial Food projection is about 311 KB raw / 51 KB gzip compared with about 55 KB / 9.4 KB for the old index; this intentional single-response trade-off eliminates up to 15 recipe and 50 ingredient fragment requests and their layout swaps. Actual host compression, transferred bytes, CPU and slow-network timings still require measurement. It adds markup bytes on System/Diet Log routes; do not call this a complete performance audit.

New Chromium regressions explicitly hold external scripts/account bootstrap, inspect actual visible recipe cards and final controls, compare typography after enhancement and refresh at desktop/mobile, verify comprehensive ingredient cards and the initial filtered state, and assert no Food fragment requests. These run early in Website checks; local Chromium executable is missing, so GitHub must execute them.

Latest completed previous-head run [50467347918](https://github.com/QoLImprovements/Baseline-Lifestyle/actions/runs/50467347918): 1,069/1,108 Node checks pass, 39 fail (down from 61). PHP resource/migration checks ran successfully. Browser validation exposed other issues: 7 Realm/Recreation integration failures (mobile control target 42px vs 44px, optional Realm/Darts startup); 4 second-half browser failures (Massage mobile scrolling, Personal Care detail/slider, Food tab geometry); 16 finite smoke failures, predominantly recipe content, legacy route/title assumptions, method quantities and slider/geometry checks. The same Food tab check appears in two groups. Some earlier browser expectations still reference retired recipes or titles; the real underlying behavior must be checked before changing assertions. New CI on this batch must distinguish fixed defects from still-failing behavior. Do not merge or deploy; complete Phase 2 and Phase 3–5 roadmap before calling the full audit finished.

### Follow-up verification and release-gate corrections

- Full-repository asset checks found an omitted ninth consumer: `systems/charity-shop/charity-shop.php`. Its two versioned shared asset references now come from the same generator; the latest full-repository stability and structure safeguards pass. The standard workflow's Diet Log, Massage/home/navigation, Single Authority, My Routine and Core Games coherence checks also pass on the recipe change branch.
- A real mobile Recreation defect was independently identified in five viewport tests: the canonical dock reduced button targets to 42 px. The owning existing custom property is now 44 px (no corrective override layer). The 29 targeted Recreation checks pass; wider browser validation is still required.
- The first run's six first-paint cases reached refresh after the initial/settled assertions, but all failed on the test fixture's "Route is already handled" error. This is not release evidence. The test now only intercepts runtime scripts and waits for full load and in-flight handlers before removing the gate, includes both recipe overviews and runs in a separate fast feedback job. Inspect the actual current job result before signing off; do not treat a passing static-source test as a browser visual pass.
- The latest complete discovered Node suite reported 1,072 passes and 39 failures. Fifteen of those are now reconciled locally: seven legacy core-game tests referenced functions moved into the isolated Detect Word and Make Number engines, including erroneous letter-credit expectations; eight Cross Number tests referred to a pre-pointer-event fixture, stale versions/persistence signature, and a previous full-board viewport sizing rule. Current tests execute 360 generated layouts across all six tiers, inspect the current core/engine boundary and preserve actual 32 px minimum board cells within an independently scrolling viewport, as documented by the current fitter and CSS. All 21 of these tests pass locally; no game mechanics, save endpoints, or private data were changed. A complete fresh CI run must verify the new totals and remaining failures before approval.

This is an incremental correction, not a declaration that the full site is complete. The remaining Realm/startup, Fitness/routine ownership, Personal Care and browser-contract issues still require evidence-based resolution. Continue the performance/production acceptance phases after the test gate is trustworthy.


## 9. Remaining failed-check corrective batch

Previous draft head `4033fbff`, GitHub run [50473017191](https://github.com/QoLImprovements/Baseline-Lifestyle/actions/runs/50473017191): all ten scripted first-paint checks passed. The complete Node run reported 1,087 passes and 24 failures. The failed browser groups were Realm integration, Phase 3 second-half browser regression and the overlapping finite smoke suite.

- Realm and routine contracts now reference active source owners and check actual route, save, calendar and control behavior; the former loader files were retired intentionally. Skincare guidance and recipe headings follow the current authored content, not old copy. Method tags must match current ingredient identity and measured amount, rather than repeat discarded preparation notes. Water is measured in ml, as authored. Correct the shared ingredient-label formatter: the full Lemon library record must not turn recipe-specific Lemon Juice into whole Lemon. The source, method tag and quantity remain in agreement. Shared 4px control radius and vertically centred recipe view bar are tested directly.
- Add content-derived URLs for Fitness app/workspace and Recreation core/puzzle library. Later edits must regenerate these keys; fixed historical release-string expectations have been replaced with byte-derived checks.
- Fix the Games subtree observer feedback loop: unchanged keyboard artwork is no longer destroyed and recreated on each observer pass. Keep the existing icon geometry, label, keyboard state and input behavior. Fix Jigsaw catalogue selection scoping: gameplay root identity is not a selector button. Keep stable catalogue markup and update rank text only; use deferred image decoding/loading, and suppress duplicate same-route history entries. Add browser regressions for stable control/catalogue nodes and exact Back/Forward.
- The browser release checks previously duplicated multiple files in two sequential steps; four independent groups now report separately. The existing final `validate` job is a strict aggregate that fails if any required group or first-paint/visual job fails. No test group is omitted or made optional.

Local targeted Node verification: **113 tests passed, 0 failed** (remaining Realm/routine/Fitness tests, shared asset versions and Recreation regressions). JavaScript syntax checked for changed browser specs and runtimes. A partial checkout cannot prove all repository checks; GitHub CI must validate these changes on the actual branch. The historical 90-second Jigsaw and Block Grid timeouts need browser confirmation after the observer fixes, not a claim of resolution based on source inspection. No production deployment or account changes.

### Verification after the corrective commit

Commit `70599628`, Website checks run [50510889290](https://github.com/QoLImprovements/Baseline-Lifestyle/actions/runs/50510889290):

- Complete recipe/ingredient first paint: 10 passed.
- Massage and sitewide visual coherence: 14 passed.
- Browser regression — recipe: 83 passed; navigation and release smoke: 41 passed; routine: 26 passed; Realm: 26 passed. All six job groups passed (200 browser cases in total). The previous Jigsaw and Block Grid timeouts and the lemon-juice method failure did not recur.
- The complete Node suite reached 1,131 passes of 1,132. Its sole failure was a Fitness plan-selection test requiring historical version keys for the newly managed assets. That test now verifies their actual content-derived URLs and retains the legacy-key assertions for the other owners; all 20 tests in that file pass locally.
- Single authority audit, Core Games coherence, My Routine coherence, targeted Realm/recipe smoke, and Games save/refresh reliability also passed at that commit.

Final combined local targeted run before the one-test follow-up was 235/235. The follow-up changes only that test and audit evidence. A new branch run is necessary to certify the aggregate release gate; no merge or production verification has been performed.


## 10. Production acceptance follow-up

PR #582 merged as `5c14c85811a7b3a976ef298e29ad578da1e794f5`. Production Food overview served the exact newly merged shared CSS/JS keys and all 15 recipe cards; the Ingredient Library rendered all 50 records and retained a 34px serif heading on reload. A live recipe detail inspection exposed a remaining legacy 420ms section fade from opacity 0, which a Playwright visibility assertion did not detect. Remove that entrance animation at both original Food and Personal Care CSS owners, put both owners under the existing content-derived cache contract, and explicitly test computed opacity/animation/transform before JS, after enhancement and on refresh across desktop, tablet and mobile. No account or private data changes. Deployment of this follow-up requires separate CI and production verification.


## 11. Diet Log refresh and related cross-system first-paint follow-up

Source inspection of current main after #583 found empty native date markup, default Diet Log subview during direct feature refresh, a transient loading paragraph, form availability before catalogue/account readiness, arbitrary first-food selection, history state lost on add/edit, localised numeric inputs and stale save acknowledgements replacing newer working edits. The local CSS owners for Fitness, Massage and Badminton still applied section entrance fades. Personal Care Routine Log still authored an empty date field.

Proposed correction: stable Diet Log date/view bootstrap and current markup; explicit persistent loading/signed-out/error feedback and inert controls until the real resource is available; native selects (no duplicate enhanced controls during load); explicit food selection; machine-readable amount values; route history updates; destructive clear confirmation and one document write; revision-ordered acknowledgement and generation-scoped reads; no full rerender on save completion. Remove the additional three route fades and initialize the Personal Care log date. Existing canonical data, authenticated revision checks, record IDs, protection, route families and catalogue data remain unchanged. Changed runtime and stylesheet references use the existing content-derived version algorithm.

Validation: seven targeted executable Node checks pass in the available partial checkout (catalogue rejection, demand activation/leave/re-enter, load failure, overlapping revisions, superseded account load/conflict, unavailable account, and whole-section animation contract). Chromium wrapper exists locally but its executable is missing; browser attempts could not launch. The full catalogue file-existence, generated projection, full asset audit, full-discovered Node and PHP checks require the complete repository/CI. New browser cases hold external scripts/catalogue, cover direct date and feature refresh at three widths, accuracy despite invalid dates, signed-out and unavailable states, navigation history, and other system first-paint opacity. No production/account changes or live browser verification were done. The catalogue still uses the existing 98-bundle demand boundary; further measured per-feature catalogue optimization and broad application interaction/manual production verification remain open. Verify CI before merging.

CI on PR #584 (`52b18425`, Website checks run 50549712703) passed the full stability contracts and the Chromium Diet Log suite, including the actual catalogue request count, direct subview/date first paint and refresh at all three widths, invalid date, error states and history. All-discovered reported 1,135 pass / 2 fail, both stale test contracts (Massage legacy literal CSS version and Diet Log's moved route reader). Reconcile them with the exact generated cache key and execute the actual inline route bootstrap, including invalid route fallback. Latest head must be reverified.

The next full Node run on `40e7ae66` passed all 1,137 checks; the complete first-paint Chromium job passed 7 Diet Log and 27 other cases. The older shared colour and navigation browser fixtures relied on a generic 501 PHP response as though signed out; now the static fixture explicitly returns 401 for Food data GET/POST (never accepts writes), while dedicated unavailable and conflict tests continue to inject 5xx/409. Older navigation tests wait for the actual readiness boundary before exercising controls. Verify this updated fixture in CI; do not loosen the real unavailable-account safety gate.

## 12. Public discovery audit (20 December 2026)

The public index is the homepage, six section documents and 50 standalone Food ingredients. Keep the sitemap and llms.txt limited to independent public HTML. Food ingredient descriptions quote the opening sentence of each authored summary. Maintain those fields together. Recipe, skincare detail and game views use their section document. Only list them separately once they serve unique, stable HTML and canonicals. No account, protected or private data belongs in discovery metadata. Run `node --test tests/public-discovery.test.mjs` and the asset checks after changes.

Before editing, all 57 URLs returned HTTP 200 without redirects and matched main e8fe0d2. The live sitemap had seven URLs. The guide returned 404. HTTP redirected to HTTPS. The www homepage and sampled trailing slash returned duplicate HTML. Preserve existing routing until cookie, login and redirect behaviour can be tested across hosts. Home links now point to the root.

In the proposed source, 59 discovery assertions passed as Node tests. All 57 JSON-LD blocks converted to RDF with safe mode and their property and class names matched the Schema.org vocabulary. The seven main documents passed local Chromium layout comparisons at widths 390, 768 and 1440 with JavaScript off and on, including JS reload. Fixtures used cached public styles and scripts, omitted media, backend calls and some dynamic dependencies. They do not establish production performance or full accessibility. Axe flagged primary tab aria-selected on plain buttons in all sections, Massage text contrast and Personal Care active tab contrast. Address tab semantics and keyboard behaviour together. Check intrinsic dimensions of Recreation artwork before setting sizes. One cited APA article returned 403 to HEAD. Check in an ordinary browser before changing the DOI.

Release checks still required: full repository CI, live sitemap and guide status and MIME types, live metadata, mobile interaction, crawler indexing and performance. Hostinger agent readiness scan v6 at 11:36 UTC on 20 December 2026 reported 45/100 (D) before these edits. The homepage Link response header advertises the guide where mod_headers is enabled. Verify that on Hostinger after release. Sitemap lastmod dates reflect this change to the structured data of every listed document. Update only affected entries on significant edits. Never refresh dates solely because of a deployment. Content usage permissions, public contact information, commercial claims and interactive agent capabilities require owner decisions and evidence.

## 13. Homepage and Food discovery follow-up (20 December 2026)

The public Contact flyout already links to the site mailbox. Home now provides the same link to clients without JavaScript. Its six cards form an ItemList. The root Markdown response is generated from those public cards when Accept is exactly text/markdown. Ordinary requests still use index.html. No AI permissions or private data are changed.

Food recipe URLs now use sitewide/recipe-page.php with PHP DOM. It reads the checked, shared Food HTML and rewrites the head only. Markdown uses default amounts and the first active preparation method, with ingredient groups preserved. Dog recipes and testing entries receive WebPage metadata only. Other recipe records include a Recipe entity with the default instructions. No ratings, images, nutritional claims, authors or durations are inferred. Keep titles, slugs, sitemap, guide and lastmod in sync. The mushroom and sage dish retains its older rosemary URL for compatibility.

This supersedes the exclusion of shared Food recipe views in section 12. The same handler now serves 12 Personal Care routes from their existing parent. Use WebPage for these, with the authored purpose, limitations, numbered or bulleted usage, storage, notes and option labels preserved in Markdown. Never label personal care as food. Both systems use the same static body as their section page, so test that body byte for byte. No alternate recipe store is maintained. Run node --test tests/public-discovery.test.mjs with PHP CLI and DOM installed. Verify direct requests with and without Accept: text/markdown and check that canonical links, metadata, selected recipe and ordinary HTML controls match. The server fallback returns the original catalogue if projection fails. A post-release scan and mobile/desktop checks remain necessary. This does not claim eligibility for search engine recipe rich results.

The shared recipe overview updates document titles, canonical and Open Graph fields and WebPage identity on existing router events and history traversal. Direct Food requests include detailed Recipe data where supported. In-app navigation uses lightweight page metadata without a second request. Test the recipe list, detail, Back, Forward and refresh for both systems.

## 14. Shared banner consolidation

Previously only part of the right-hand controls and current label were generated. Page markup owned the remaining structure and a legacy runtime scaffold rebuilt a second navigation list. The sitewide template now generates the banner for Home, six public sections and the protected Psychology and Charity Shop documents. The fallback menu uses the same public destinations without first inserting a redundant hidden navigation bar. Protected access rules are unchanged.

The scope is banner markup and menu destinations. Section tabs, CSS ownership outside this component, games, persistence and other application behaviours need their own dependency and regression checks. This is not a certification of sitewide consolidation.

## 15. Batch 6 historical CSS evidence (21 December 2026)

These measurements were moved from the handbook. They describe reviewed revisions, not additional engineering rules.

### CSS scanner correction

At revision `75bf3d4` the old uncapped scan of 60 stylesheets found 678
groups. It split selectors at commas inside functions such as `:is()`.
Keeping each selector intact yields 318 groups on that same revision.
The first Fitness and Recreation consolidation leaves 305. Of those,
257 have at least two matching files linked by the same main document,
37 appear only in separate documents and 11 need dynamic loading review.
These counts cannot identify the earlier 655 groups one for one.
The 13 removed groups were explicit Fitness background colours already
set by a later background shorthand. Preserve the backdrop filter setting
on Recreation tier buttons, solution boxes and clue bars.

### Batch 6 review after Charity Shop removal

[The 21 December scan](https://github.com/QoLImprovements/Baseline-Lifestyle/actions/runs/50737414118)
covered 17,381 files. All 265 selector and property pairs match the
[previous review](https://github.com/QoLImprovements/Baseline-Lifestyle/pull/596).
The 40 missing pairs belonged to Charity Shop. No orphaned files matching
the audit's naming pattern or dynamic style creation were reported.
The Food catalogue loader is the sole dynamic script creator detected.

| Matches | Decision and checks before changing ownership |
| --- | --- |
| 37 on separate pages | Keep page-specific rules unless the same component is intentionally shared. |
| 25 header and 36 layout | Keep breakpoint and recipe print rules distinct. Compare initial and settled positions at mobile and desktop widths. |
| 11 routine imports | The Personal Care skin is imported. Preserve menu clipping and selected state until editor comparisons. |
| 20 Psychology | Compare keyboard focus and selected face controls after entry. |
| 40 theme variables | Preserve scope and disabled state. Compare resolved colours before moving variables. |
| 84 game controls and 1 spacing | Preserve game and fullscreen overrides. Check clues, tiers, exit and restored state. |
| 11 audio player | Keep the base player and the more specific compact card sizing until both short and narrow windows are compared. |

43 of the 265 differ only after accounting for priority or spacing around
the priority flag. Priority affects the cascade. None of these counts is
a deletion target. Remaining review includes Personal Care route defaults,
game helpers, plan/session revision handling and account isolation.

### Recreation surface consolidation evidence

At 01d5fc0, 15 unconditional blocks repeated
properties set later by the same selectors with the same priority. Removing
them preserved the final values in a static comparison of 2,163 high-priority
selector/property pairs. This comparison does not prove layout on its own.

### Batch 6 scanner follow-up

The Batch 6 scan moved from 254 candidates to 128 after the header (12),
Psychology (19), Recreation (84) and Binaural (11) reviews. Outstanding
groups from the previous classification are 37 separate-page matches,
13 header, 36 layout, 41 theme and page backgrounds including Psychology,
and one game spacing match. Check media, source order and specificity
individually. These figures do not cover same-file repeats, runtime
behaviour or authenticated access.

### Shared pattern review, 21 December 2026

The strict scan found 98 cross-file selector/property candidates after
this pass. Review the actual occurrence list on each new revision.
The counter includes independent stylesheets, media queries and priority
differences. The following decisions apply to the reviewed revision.

| Matches | Retained behaviour |
| --- | --- |
| 27 theme variables | The shared theme supplies defaults. Badminton binds 13 html/body values to the lilac surfaces. Recreation maps 14 body values to the game palette. Keep the scopes and priority separate. |
| 19 card properties | Keep print resets, decorative layers, heading hierarchy, narrow padding and section colours. The shared sheet and pattern are loaded with one system at a time. |
| 16 tab properties | System themes supply the selected and hover states. The shared controls handle feedback. Preserve the separate print navigation rule. |
| 10 input and select properties | Fitness and Badminton declare these on separate documents. Their borders, focus colours and sizing have different owners. |
| 8 banner properties | Keep the mobile grid, spacer and action widths, the single-row desktop layout and recipe print suppression. |
| 18 document properties | Preserve page fallback backgrounds, standalone Food rendering, system typography and recipe print overflow. Gradient alignment controls viewport sizing. |

These decisions do not certify that every same-file rule is unique.
The scanner does not exercise real accounts. Review plan and session
revision handling, account isolation and dynamic asset URLs separately.
