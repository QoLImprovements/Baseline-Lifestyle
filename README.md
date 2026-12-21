# Baseline Lifestyle

Official website: https://baselinelifestyle.org/

This repository is the source of the website, its rules, regression checks and developer handover. It must be possible to maintain it without any particular ChatGPT conversation, account or AI service.

## Start here

1. Read [AGENTS.md](AGENTS.md): binding development and coherence rules.
2. Read [Developer handbook](docs/developer-handbook.md): source owners, architecture, editing and release procedures.
3. For historical evidence and outstanding work, consult the [website audit](docs/website-audit-20261219.md); recheck any dated finding against current main.
4. Read the `rules/` files inside whichever system you are changing; these are the detailed domain rules.

For documentation authority and conflict resolution, follow [AGENTS.md](AGENTS.md#documentation-authority). Keep this README focused on onboarding and links rather than independently maintained engineering rules.

Historical architecture and production recovery evidence remains in [sitewide/docs](sitewide/docs/) and [docs](docs/). The handbook identifies current source owners and recovery procedures. Dated reports explain past decisions; they are not proof of the current deployed commit or live data.

## Local development

Requirements: Git, Node.js 24 (matches CI), npm, PHP CLI with SQLite/PDO for PHP contract checks, Chromium/Playwright for browser checks. A real PHP-enabled Apache/LiteSpeed environment is required for full backend integration.

```sh
git clone https://github.com/QoLImprovements/Baseline-Lifestyle.git
cd Baseline-Lifestyle
npm ci
node tests/support/production-static-server.cjs
```

Open `http://127.0.0.1:4173/`. The local server is a **static test fixture** with a few explicit API stubs. It does not run PHP, authenticate real accounts, or prove that Hostinger permissions and saved data are correct. Do not put real credentials or account data into it.

```sh
npm run assets:check
npm test
npm run audit:authority:strict
npm run test:saved-data-php
npx playwright install chromium
npm run test:browser
```

Use `npm run assets:sync` after modifying any managed shared CSS/JS file, and commit the resulting URL updates together with the file modification. `npm run assets:check` verifies their content-derived cache keys. Node is a development/test dependency; the production website does not require a Node build step.

Configuration names (not values) are in [the environment example](.env.example). Keep production credentials, SQLite, Saved Data, locks, and migration evidence outside the public web root and out of Git.

## Release procedure

Work on a branch from current `main`. Keep each change scoped, run the relevant checks, open a pull request and review the diff. Follow the handbook's release and rollback checklist before merging. Existing failures are recorded in the audit, not presumed harmless. Never call a release deployed or verified without checking the actual live revision and behaviour.
