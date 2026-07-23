# miCoach — Onboarding SPA

[![Playwright](https://github.com/oinowe/playwright-test/actions/workflows/playwright.yml/badge.svg)](https://github.com/oinowe/playwright-test/actions/workflows/playwright.yml)

A small, front-end-only React + Vite single-page app: a polished onboarding flow
(sign-up → welcome → role → skills → profile → confirmation → dashboard) with a
modern UI. No back-end — all data is mocked.

**Live test report** (latest `main` run): <https://oinowe.github.io/playwright-test/>

## Quick start

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build
```

## Testing

The onboarding flow is covered by a Playwright suite (see
[`docs/TEST_CASES.md`](docs/TEST_CASES.md) for the human/AI-readable cases).

```bash
npm test           # functional suite (Chromium/Firefox/WebKit + mobile) + accessibility
npm run test:ui    # interactive Playwright UI runner
npm run test:report  # open the last HTML report
npm run test:update  # regenerate visual baselines (Docker; see below)
```

### Accessibility

`tests/a11y.spec.ts` scans every screen with [axe-core](https://github.com/dequelabs/axe-core)
for WCAG 2.0/2.1 A & AA violations (Chromium). It runs as part of `npm test` and in CI.

### Visual regression

`tests/visual.spec.ts` snapshots every screen (Chromium desktop). Baselines are
**Linux PNGs** generated inside the official Playwright container so they match CI
exactly. They are only produced/compared when `CI` or `PW_VISUAL` is set, so a plain
local `npm test` on macOS never creates platform-specific snapshots.

To update baselines after an intentional UI change (requires Docker Desktop
installed — the script starts the daemon for you if it's not running):

```bash
npm run test:update
```

The helper (`scripts/visual-update.sh`) derives the container tag from the installed
`@playwright/test` version, so it never drifts. Then review and commit the changed PNGs
under `tests/visual.spec.ts-snapshots/`.

## Continuous integration

`.github/workflows/playwright.yml` runs on every push and pull request:

- **Full matrix** (Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari) plus the
  accessibility and visual-regression projects, inside the pinned Playwright container.
- **Clean streaming logs** + inline failure annotations, a **pass/fail summary table**
  on the run page, and a **downloadable HTML report** (traces/screenshots/video on
  failure).
- A **sticky PR comment** with the results table.
- On `main`, the HTML report is **published to GitHub Pages**.

> The container image tag in `.github/workflows/playwright.yml` must match the
> `@playwright/test` version on upgrades. (`npm run test:update` derives its tag
> automatically, so only the workflow needs the manual bump.)

## Project layout

```
src/                     React app (steps/, components, styles)
tests/onboarding.spec.ts Functional suite (TC-01..TC-15)
tests/visual.spec.ts     Visual-regression snapshots
tests/a11y.spec.ts       Accessibility (axe) scan
docs/TEST_CASES.md       Dual-purpose (AI + Playwright) test cases
scripts/ci-summary.mjs   Renders the CI run-summary / PR-comment table
scripts/visual-update.sh Regenerates visual baselines in Docker
```

Test cases were authored with the in-repo `test-case-author` skill
(`.claude/skills/test-case-author/`).
