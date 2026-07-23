---
name: test-case-author
description: >-
  Author dual-purpose test cases for a web app into a single committed Markdown
  file. Each case is written so an AI agent can execute it by reading (Gherkin +
  numbered steps with stable locators) AND so Playwright can run it (a ready-to-paste
  test block using role/label/text locators). Use when the user asks to "create test
  cases", "write test cases", "add acceptance tests", "generate a test plan", or
  turn acceptance criteria / user stories into runnable tests.
---

# Test Case Author

Turn acceptance criteria, user stories, or an existing UI into a **single Markdown
file of test cases** that is simultaneously:

1. **Human/AI-readable** — Gherkin (`Given/When/Then`) + numbered steps a coding
   agent can follow click-by-click.
2. **Playwright-ready** — every case carries a fenced `ts` block using resilient
   locators (`getByRole`, `getByLabel`, `getByText`) that can be copied straight
   into a `*.spec.ts`.

Keep both representations describing the **same** flow so they never drift.

## When to use

Trigger on requests like: "create/write test cases", "generate a test plan",
"turn these acceptance criteria into tests", "add e2e/acceptance tests",
"tests an AI agent and Playwright can both use".

## Process

1. **Gather the source of truth.** Prefer explicit acceptance criteria / user
   stories. If none are given, read the app (routes, components, forms) to derive
   the flows. Note the base URL (dev server, e.g. `http://localhost:5173`).

2. **Inventory locators from the real code**, not from guesses. Grep the source
   for `<label htmlFor>`, `role=`/`aria-*`, headings, button text, placeholders.
   Choose the most resilient locator per element in this priority order:
   - `getByRole('button'|'heading'|'dialog', { name })` — best; survives restyling.
   - `getByLabel('<label text>')` — for inputs/selects with associated `<label>`.
   - `getByText('<visible copy>')` — for validation messages and static copy.
   - Use a **regex name** (`{ name: /Mentee/ }`) when an element's accessible name
     includes emoji, description text, or dynamic values.
   - Avoid CSS/XPath and `nth()` unless nothing accessible exists; if you must,
     recommend adding a `data-testid` and say so explicitly.

3. **Enumerate coverage**, not just the happy path. For each feature derive:
   - the **positive** case (valid input → expected outcome),
   - **negative / validation** cases (empty required field, bad format, disabled
     control gating progress),
   - **edge** cases (dependent fields, multi-select counts, optional fields left
     blank),
   - one **end-to-end** case chaining the whole journey.

4. **Write each case in the canonical format** below. One acceptance criterion
   may yield several cases (positive + negative). Give every case a stable ID
   (`TC-01`, `TC-02`, …) and tags.

5. **Save to one Markdown file** — default `docs/TEST_CASES.md` — with a header
   (app under test, base URL, locator conventions, how to run) and a traceability
   table mapping each acceptance criterion → case IDs. Ensure no criterion is
   orphaned.

6. **Commit** the file (and this skill if newly added). Do not push unless asked.

## Canonical test-case format

Each case MUST follow this shape:

````markdown
### TC-01 · <short title>

| Field | Value |
|---|---|
| **Priority** | High \| Medium \| Low |
| **Type** | Functional \| Validation \| E2E |
| **Traces to** | AC-1 |
| **Preconditions** | App loaded at base URL, on the <screen> screen |
| **Tags** | `@signup` `@smoke` |

**Scenario (Gherkin)**
```gherkin
Given <state>
When <action>
Then <observable outcome>
```

**Steps**
1. <concrete action with the element name> → <expected intermediate result>
2. …

**Expected result**
- <final assertions, one per line>

**Playwright**
```ts
test('TC-01 <short title>', async ({ page }) => {
  await page.goto('/')
  // ...actions using getByRole / getByLabel / getByText...
  await expect(page.getByRole('heading', { name: /.../ })).toBeVisible()
})
```
````

## Rules of thumb

- **Same flow, two dialects.** The Gherkin, the numbered steps, and the Playwright
  block must assert the *same* outcome. If you change one, change all three.
- **Assert visible outcomes**, not implementation details — a heading appears, a
  button becomes enabled, an error text shows, a dialog opens.
- **Gate assertions** matter: when a button is disabled until input is valid,
  assert `toBeDisabled()` before and `toBeEnabled()` after.
- **Deterministic data.** Use fixed sample values (a named email, a chosen country)
  so runs are repeatable.
- **One file, committed.** All cases live in the single `.md`; keep it the single
  source both the AI agent and Playwright read from.

## Wiring Playwright (mention to the user, don't scaffold unless asked)

The `ts` blocks assume `@playwright/test` with a `baseURL` set so `page.goto('/')`
resolves. Minimal setup:

```bash
npm i -D @playwright/test && npx playwright install
```

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test'
export default defineConfig({
  use: { baseURL: 'http://localhost:5173' },
  webServer: { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: true },
})
```

Then paste each case's block into `tests/onboarding.spec.ts`.
