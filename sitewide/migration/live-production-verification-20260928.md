# Live Production Verification — 2026-09-28

> Historical evidence and procedures for the recorded revision/date. Not current authority or an instruction to repeat a completed migration. For current rules see AGENTS.md and the developer handbook. Verify the live environment and obtain separate approval before any private-data operation.

Production domain: `https://baselinelifestyle.org`

Verified deployed main before this record:
`18df2a32f470dddc63b5c368af4a7c75061919fa`

External GitHub Actions smoke run:
`36473140684`

Result: **PASS**

The following live Hostinger routes returned HTTP 200:

- `/`
- `/baseline-natural-skincare/system`
- `/baseline-natural-skincare/recipes`
- `/baseline-natural-skincare/ingredient-library/jojoba-oil?filter=r6`
- `/baseline-food-approach/recipes`
- `/baseline-food-approach/ingredient-library?filter=r5`
- `/baseline-fitness/my-routine/plan`
- `/baseline-fitness/my-body/profile`
- `/baseline-massage/system`
- `/baseline-badminton-session/system`
- `/baseline-recreation/system`
- `/baseline-recreation/games`

This record marks the final live-production acceptance smoke as complete after Sections 3 and 4 were merged.
