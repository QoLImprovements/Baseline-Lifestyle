# Baseline Lifestyle

Official website: https://baselinelifestyle.org/

This repository is the source of the website, its rules, regression checks and developer handover. It must be possible to maintain it without any particular ChatGPT conversation, account or AI service.

## Start here

1. Read [AGENTS.md](AGENTS.md): binding development and coherence rules.
2. Read [Developer handbook](docs/developer-handbook.md): source owners, architecture, editing and release procedures.
3. Read the `rules/` files inside whichever system you are changing; these are the detailed domain rules.

For outstanding work, consult the [dated website audit](docs/website-audit-20261219.md) and verify findings against current `main`. Follow [documentation authority](AGENTS.md#documentation-authority) when sources disagree.

## Local development

Requirements: Git, Node.js 24 (matches CI), npm, PHP CLI with SQLite/PDO for PHP contract checks and DOM for recipe rendering tests, Chromium/Playwright for browser checks. A real PHP-enabled Apache/LiteSpeed environment is required for full backend integration.

```sh
git clone https://github.com/QoLImprovements/Baseline-Lifestyle.git
cd Baseline-Lifestyle
npm ci
node tests/support/production-static-server.cjs
```

Open `http://127.0.0.1:4173/`. The local server is a **static test fixture** with a few explicit API stubs. It does not run PHP, authenticate real accounts, or prove that Hostinger permissions and saved data are correct. Do not put real credentials or account data into it.

For focused checks, full validation and release requirements, follow the [developer handbook](docs/developer-handbook.md#5-development-verification-and-release).

Use `npm run assets:sync` after modifying any managed shared CSS/JS file, and commit the resulting URL updates together with the file modification. `npm run assets:check` verifies their content-derived cache keys. Node is a development/test dependency; the production website does not require a Node build step.

Configuration names (not values) are in [the environment example](.env.example). Keep production credentials, SQLite, Saved Data, locks, and migration evidence outside the public web root and out of Git.
