# Baseline Lifestyle — instructions for maintainers and AI editors

Read this file, the relevant sections of the [developer handbook](docs/developer-handbook.md) and the affected system's local rules before editing. Use [README.md](README.md) for onboarding and dated audit evidence only when relevant.

## Documentation authority

- AGENTS.md owns binding repository-wide engineering rules. README.md is the onboarding entry point; the developer handbook owns technical source maps and procedures; local system rules own domain behaviour within the repository-wide constraints. Dated audits, checkpoints and repair records are historical evidence, not permanent development instructions. Keep current rules in their designated owner; retire superseded instructions instead of layering new ones over them. Tests enforce these contracts rather than superseding them.
- Resolve conflicting instructions against their authoritative owner before changing implementation. Update the owner and affected references together; do not silently discard a domain or security requirement.

## Non-negotiable architecture

- Never truncate files or replace working code with placeholders such as `// ... existing code`, `/* rest of styles */`, or unfinished implementation TODOs. Leave complete, functional code; prefer targeted edits that preserve unrelated working logic.
- Do not inspect or rewrite heavy binary media assets unless explicitly instructed.
- Before deleting or consolidating code, verify static and dynamic consumers, generated outputs, public contracts and relevant tests. Remove superseded implementations rather than masking them; preserve required compatibility and security boundaries.
- The repository is the portable source of truth. Decisions, new conventions, contracts, test instructions and unresolved work belong in Git, not only in a conversation.
- Keep website code inside the existing owners: `sitewide/` for genuinely shared behaviour and styling, `systems/<system>/` for section-specific implementation, `index.html` for Home. Do not recreate root-level css/js/api/game shadow trees.
- Preserve clean public routes, stable content/game IDs, aliases, history and exact subview restoration. Physical paths are implementation details. Root `/` is the canonical Home URL.
- Canonical account identity is the server's session / protected authentication SQLite. Canonical authenticated application persistence is revisioned private Saved Data in production. Do not introduce localStorage/sessionStorage as account-data authority, fallback imports, client authentication, or duplicate write paths. Read `sitewide/migration/browser_storage_map.json` before adding any browser persistence.
- Do not change production database settings, saved-data paths, account data, authentication credentials or resource authority to resolve a UI issue. No live-account mutations during ordinary tests.
- Keep one authority for each component or mechanic. Modify the existing owner; avoid late overlays, duplicate event handlers, repeated timers, copied styles, competing route handlers, and workaround files. Version markers are not design authorities.
- Maintain website-wide visual coherence. Keep each approved mirrored palette in one theme definition shared by its destination, header, controls and menus. Preserve labelled option groups in native and enhanced dropdowns. Mobile search confirmation must release the keyboard after the search action without disturbing composition or the next field. Reuse shared controls, fonts, surface tokens, navigation, recipe templates and other shared behaviours. Correct conflicts with established shared rules at their source. If the purpose of a genuine visual difference is unclear, consult the owner before retaining or changing it. Do not redesign an approved interface, switch colours, rename tabs or rearrange controls unless explicitly asked. Verify related sections, not just the one screenshot or page. Check first paint with external JavaScript held, then compare the settled state and refresh at mobile and desktop sizes. No temporary design, blank content guard or runtime stylesheet injection.
- Recreation Games, Puzzles and Concepts are distinct. Preserve each game's mechanics, identities and persistence. Common game controls keep the same coherent arrangement (including the A control below +, where applicable); check mobile, desktop, fullscreen and exit, saving and refresh. Read each game's rules.
- Food, Personal Care and The Family Kitchen share the recipe interface. Keep search, library navigation, method tags, adjustments, measurement choices and scaling consistent. Check all three when editing shared features. The Music Room and The Family Kitchen require server-side Protected Access. Keep personal systems protected. Keep compound substitutions reversible. Recalculate dependent ingredients from the authored total on every change, including nested swaps, scaling and restoration. Maintain an ingredient conversion profile for every ingredient and every new alternative. The repository is public, so keep confidential information out of recipe sources.
- Food and Personal Care have distinct content owners. Food recipes and ingredient details are standalone authored source records; the checked static projection in the Food parent is generated (never hand-edit its marked regions). Personal Care recipe bodies are authored in the canonical parent document. Use bullet lists and bold method-step headings; alternative appliances should be separate selectable methods, preserve selection on refresh. Hob first where appropriate. Do not add garlic or black pepper to Peter's authored recipes. Do not remove factual catalogue records merely because they contain these terms.
- Keep protected pages protected on the server, not just hidden in browser markup. No real private values in Git, docs, tests, output or logs.

## Regression tests

- Test the current documented behaviour. Prefer observable outcomes. Use source checks for contracts such as file ownership, forbidden dependencies and generated boundaries. Avoid requiring comment wording, private helper names or historical version strings unless they are part of a current contract.
- Investigate conflicts against the owning rules and reproduce the failure. Before merging or removing duplicate cases, compare their inputs, environments and assertions. Identify where each distinct regression is still covered in the pull request. Never weaken security, data integrity or regression protection to reduce counts or obtain passing checks.

## Before merging

1. Inspect current `main`, existing implementation and local rules. Use a branch, not an unrelated replacement.
2. Establish and record the baseline. Make a small coherent change. Do not revive deleted code solely to satisfy a stale source-string test.
3. Regenerate affected authored projections and managed asset references with `npm run assets:sync`. Follow the handbook’s validation commands; use focused checks while developing, then run each applicable complete suite once. Do not duplicate the same test invocation in a release gate. Verify no new unexplained failures; missing prerequisites are not passes.
4. Review the whole diff, including content and public route changes. Test affected pages at desktop, tablet/mobile and after refresh, Back/Forward and account save/readback where applicable.
5. Update the authoritative contract and its tests together. Record validation, unresolved limitations and revision-specific evidence in the relevant audit or pull request, not as new permanent rules in the handbook.
6. Never merge a known unsafe change or claim production verification from a static fixture. Inspect CI and production deployment; roll back public code separately from private data if required.

A maintainer with another account only needs repository access plus separately authorised hosting access when a live operation is necessary. No dependency on historical chat context is acceptable.
