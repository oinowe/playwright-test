# miCoach Onboarding — Test Cases

Dual-purpose test cases for the miCoach onboarding SPA. Each case is written twice
over the **same** flow:

- **For an AI agent** — a Gherkin scenario plus numbered, click-by-click steps.
- **For Playwright** — a ready-to-paste `test(...)` block using resilient
  `getByRole` / `getByLabel` / `getByText` locators (no code changes to the app
  required, since it exposes accessible roles, labels, and text).

> Authored with the `test-case-author` skill.

## App under test

| | |
|---|---|
| **App** | miCoach onboarding SPA (React + Vite, front-end mock) |
| **Base URL** | `http://localhost:5173` (dev) — start with `npm run dev` |
| **Entry** | `/` opens the Sign-up screen |
| **Flow** | Sign-up → Welcome → Role → Skills → Profile → Confirmation → Dashboard |

## Running these tests

The Playwright blocks below are also assembled into `tests/onboarding.spec.ts`.
`playwright.config.ts` boots the dev server automatically, so:

```bash
npm test          # run all 15 cases headless (last verified: 15 passed)
npm run test:ui   # open the Playwright UI runner
```

An AI agent can instead execute any case by following its **Steps** section directly.

**In CI:** `.github/workflows/playwright.yml` runs this suite on every push and PR
(clean streaming logs + inline failure annotations + a pass/fail summary table on the
run page + a downloadable HTML report). The report for the latest `main` run is
published at <https://oinowe.github.io/playwright-test/>.

## Locator conventions

| Element | Locator |
|---|---|
| Text inputs / selects | `getByLabel('<label>')` (e.g. `Full name`, `Country`) |
| Buttons & headings | `getByRole('button' \| 'heading', { name })` |
| Role / skill cards | `getByRole('button', { name: /<title>/ })` (regex — names include emoji/description) |
| Validation & static copy | `getByText('<exact copy>')` |
| Confirmation pop-up | `getByRole('dialog')` |

## Traceability

| Acceptance Criterion | Covered by |
|---|---|
| **AC-1** Valid sign-up → Welcome page | TC-01, TC-02, TC-03, TC-04 |
| **AC-2** Welcome → *Start* → Role selection | TC-05 |
| **AC-3** Role → *Next* → Skills | TC-06 |
| **AC-4** Skills (1+) → *Next* → Profile | TC-07, TC-08 |
| **AC-5** Country & City mandatory; phone/LinkedIn/About optional; *Next* blocked without Country/City | TC-09, TC-10, TC-11 |
| **AC-6** Mandatory filled → *Next* → confirmation pop-up | TC-12 |
| **AC-7** Pop-up → *Done* → Dashboard | TC-13 |
| **Full journey** | TC-14, TC-15 |

## Test data

| Key | Value |
|---|---|
| Full name | `Ada Lovelace` |
| Email | `ada@example.com` |
| Password | `supersecret1` (≥ 8 chars) |
| Role | Mentee |
| Skills | Leadership, Communication |
| Country / City | Spain / Barcelona |
| LinkedIn | `https://linkedin.com/in/ada` |

---

## TC-01 · Successful sign-up redirects to Welcome

| Field | Value |
|---|---|
| **Priority** | High |
| **Type** | Functional |
| **Traces to** | AC-1 |
| **Preconditions** | App loaded at base URL, on the Sign-up screen |
| **Tags** | `@signup` `@smoke` |

**Scenario (Gherkin)**
```gherkin
Given I am on the sign-up form
When I enter a valid full name, email, and password
And I click "Create account"
Then my account is created
And I am redirected to the "Welcome to miCoach" page
```

**Steps**
1. Fill **Full name** with `Ada Lovelace`.
2. Fill **Email** with `ada@example.com`.
3. Fill **Password** with `supersecret1`.
4. Click **Create account** → the Welcome page loads.

**Expected result**
- Heading `Welcome to miCoach, Ada!` is visible.
- A **Start** button is visible.

**Playwright**
```ts
test('TC-01 successful sign-up redirects to Welcome', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: /Welcome to miCoach/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible()
})
```

---

## TC-02 · Sign-up blocks empty required fields

| Field | Value |
|---|---|
| **Priority** | High |
| **Type** | Validation |
| **Traces to** | AC-1 |
| **Preconditions** | On the Sign-up screen |
| **Tags** | `@signup` `@validation` |

**Scenario (Gherkin)**
```gherkin
Given I am on the sign-up form
When I click "Create account" without filling any field
Then inline validation errors are shown
And I remain on the sign-up form
```

**Steps**
1. Leave Full name, Email, and Password empty.
2. Click **Create account** → validation errors appear.

**Expected result**
- `Please enter your full name.` is visible.
- `Please enter your email.` is visible.
- `Please choose a password.` is visible.
- Heading `Join miCoach` is still visible (no redirect).

**Playwright**
```ts
test('TC-02 sign-up blocks empty required fields', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Please enter your full name.')).toBeVisible()
  await expect(page.getByText('Please enter your email.')).toBeVisible()
  await expect(page.getByText('Please choose a password.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Join miCoach' })).toBeVisible()
})
```

---

## TC-03 · Sign-up rejects an invalid email

| Field | Value |
|---|---|
| **Priority** | Medium |
| **Type** | Validation |
| **Traces to** | AC-1 |
| **Preconditions** | On the Sign-up screen |
| **Tags** | `@signup` `@validation` |

**Scenario (Gherkin)**
```gherkin
Given I am on the sign-up form
When I enter a malformed email with an otherwise valid name and password
And I click "Create account"
Then an email-format error is shown and I am not redirected
```

**Steps**
1. Fill Full name `Ada Lovelace`, Email `ada@nope`, Password `supersecret1`.
2. Click **Create account**.

**Expected result**
- `Enter a valid email address.` is visible.
- Welcome heading is **not** visible.

**Playwright**
```ts
test('TC-03 sign-up rejects an invalid email', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@nope')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Enter a valid email address.')).toBeVisible()
  await expect(page.getByRole('heading', { name: /Welcome to miCoach/ })).toBeHidden()
})
```

---

## TC-04 · Sign-up rejects a short password

| Field | Value |
|---|---|
| **Priority** | Medium |
| **Type** | Validation |
| **Traces to** | AC-1 |
| **Preconditions** | On the Sign-up screen |
| **Tags** | `@signup` `@validation` |

**Scenario (Gherkin)**
```gherkin
Given I am on the sign-up form
When I enter a password shorter than 8 characters
And I click "Create account"
Then a password-length error is shown
```

**Steps**
1. Fill Full name `Ada Lovelace`, Email `ada@example.com`, Password `short`.
2. Click **Create account**.

**Expected result**
- `Password must be at least 8 characters.` is visible.

**Playwright**
```ts
test('TC-04 sign-up rejects a short password', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('short')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Password must be at least 8 characters.')).toBeVisible()
})
```

---

## TC-05 · Welcome "Start" opens Role selection

| Field | Value |
|---|---|
| **Priority** | High |
| **Type** | Functional |
| **Traces to** | AC-2 |
| **Preconditions** | Signed up (TC-01), on the Welcome page |
| **Tags** | `@welcome` `@navigation` |

**Scenario (Gherkin)**
```gherkin
Given I am on the Welcome page
When I click "Start"
Then I am taken to the role selection screen
```

**Steps**
1. From the Welcome page, click **Start**.

**Expected result**
- Heading `What best describes you?` is visible.

**Playwright**
```ts
test('TC-05 Welcome Start opens Role selection', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByRole('heading', { name: /What best describes you/ })).toBeVisible()
})
```

---

## TC-06 · Role selection gates "Next" then proceeds to Skills

| Field | Value |
|---|---|
| **Priority** | High |
| **Type** | Functional |
| **Traces to** | AC-3 |
| **Preconditions** | On the Role selection screen |
| **Tags** | `@role` `@navigation` |

**Scenario (Gherkin)**
```gherkin
Given I am on the role selection screen
Then the "Next" button is disabled until I choose a role
When I select a role and click "Next"
Then I proceed to the skills selection screen
```

**Steps**
1. Observe **Next** is disabled.
2. Select the **Mentee** role card.
3. Observe **Next** becomes enabled; click it.

**Expected result**
- Before selecting: **Next** is disabled.
- After selecting: **Next** is enabled.
- Heading `What do you want to focus on?` is visible.

**Playwright**
```ts
test('TC-06 role selection gates Next then proceeds to Skills', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()

  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { name: /What do you want to focus on/ })).toBeVisible()
})
```

---

## TC-07 · Skills selection gates "Next" then proceeds to Profile

| Field | Value |
|---|---|
| **Priority** | High |
| **Type** | Functional |
| **Traces to** | AC-4 |
| **Preconditions** | On the Skills selection screen |
| **Tags** | `@skills` `@navigation` |

**Scenario (Gherkin)**
```gherkin
Given I am on the skills selection screen
Then "Next" is disabled until I select at least one skill
When I select one or more skills and click "Next"
Then I proceed to the profile details form
```

**Steps**
1. Observe **Next** is disabled.
2. Select **Leadership**.
3. Observe **Next** becomes enabled; click it.

**Expected result**
- Before selecting: **Next** is disabled.
- After selecting: **Next** is enabled.
- Heading `Complete your profile` is visible.

**Playwright**
```ts
test('TC-07 skills selection gates Next then proceeds to Profile', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()

  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { name: 'Complete your profile' })).toBeVisible()
})
```

---

## TC-08 · Multiple skills can be selected and the count updates

| Field | Value |
|---|---|
| **Priority** | Low |
| **Type** | Functional |
| **Traces to** | AC-4 |
| **Preconditions** | On the Skills selection screen |
| **Tags** | `@skills` `@edge` |

**Scenario (Gherkin)**
```gherkin
Given I am on the skills selection screen
When I select two skills
Then the selected-count reflects "2 selected"
```

**Steps**
1. Select **Leadership** → count shows `1 selected`.
2. Select **Communication** → count shows `2 selected`.

**Expected result**
- `2 selected` is visible.

**Playwright**
```ts
test('TC-08 multiple skills selection updates the count', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()

  await page.getByRole('button', { name: /Leadership/ }).click()
  await expect(page.getByText('1 selected')).toBeVisible()
  await page.getByRole('button', { name: /Communication/ }).click()
  await expect(page.getByText('2 selected')).toBeVisible()
})
```

---

## TC-09 · Profile blocks progress without Country or City

| Field | Value |
|---|---|
| **Priority** | High |
| **Type** | Validation |
| **Traces to** | AC-5 |
| **Preconditions** | On the Profile details form |
| **Tags** | `@profile` `@validation` |

**Scenario (Gherkin)**
```gherkin
Given I am on the profile details form
When I click "Next" without selecting Country or City
Then progress is blocked with validation errors
And no confirmation pop-up appears
```

**Steps**
1. Leave **Country** and **City** unselected.
2. Click **Next**.

**Expected result**
- `Country is required.` is visible.
- `City is required.` is visible.
- Heading `Complete your profile` is still visible.
- No dialog is present.

**Playwright**
```ts
test('TC-09 profile blocks progress without Country or City', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()

  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('Country is required.')).toBeVisible()
  await expect(page.getByText('City is required.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Complete your profile' })).toBeVisible()
  await expect(page.getByRole('dialog')).toBeHidden()
})
```

---

## TC-10 · City options depend on the selected Country

| Field | Value |
|---|---|
| **Priority** | Medium |
| **Type** | Functional |
| **Traces to** | AC-5 |
| **Preconditions** | On the Profile details form |
| **Tags** | `@profile` `@edge` |

**Scenario (Gherkin)**
```gherkin
Given I am on the profile details form
Then the City field is disabled until a Country is chosen
When I select a Country
Then the City field is enabled and offers that country's cities
```

**Steps**
1. Observe **City** is disabled.
2. Select **Country** = `Spain`.
3. Observe **City** becomes enabled; select `Barcelona`.

**Expected result**
- Before choosing a country: **City** is disabled.
- After choosing `Spain`: **City** is enabled and `Barcelona` can be selected.

**Playwright**
```ts
test('TC-10 city options depend on the selected country', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()

  await expect(page.getByLabel('City')).toBeDisabled()
  await page.getByLabel('Country').selectOption('Spain')
  await expect(page.getByLabel('City')).toBeEnabled()
  await page.getByLabel('City').selectOption('Barcelona')
  await expect(page.getByLabel('City')).toHaveValue('Barcelona')
})
```

---

## TC-11 · Optional fields may be blank; invalid LinkedIn is rejected

| Field | Value |
|---|---|
| **Priority** | Medium |
| **Type** | Validation |
| **Traces to** | AC-5 |
| **Preconditions** | On the Profile details form, Country & City selected |
| **Tags** | `@profile` `@validation` |

**Scenario (Gherkin)**
```gherkin
Given I have selected Country and City
And I leave phone and About Me blank
When I enter a malformed LinkedIn URL and click "Next"
Then a LinkedIn-format error is shown and no pop-up appears
```

**Steps**
1. Select Country `Spain`, City `Barcelona`.
2. Leave **Phone number** and **About me** empty.
3. Fill **LinkedIn URL** with `not-a-url`.
4. Click **Next**.

**Expected result**
- `Enter a valid LinkedIn URL.` is visible.
- No dialog is present.

**Playwright**
```ts
test('TC-11 optional fields blank; invalid LinkedIn rejected', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()

  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByLabel('LinkedIn URL').fill('not-a-url')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('Enter a valid LinkedIn URL.')).toBeVisible()
  await expect(page.getByRole('dialog')).toBeHidden()
})
```

---

## TC-12 · All mandatory fields filled shows the confirmation pop-up

| Field | Value |
|---|---|
| **Priority** | High |
| **Type** | Functional |
| **Traces to** | AC-6 |
| **Preconditions** | On the Profile details form |
| **Tags** | `@profile` `@confirmation` |

**Scenario (Gherkin)**
```gherkin
Given I am on the profile details form
When I fill Country and City and click "Next"
Then a confirmation pop-up appears
And it reads "You are all set! You have completed your basic profile information."
```

**Steps**
1. Select Country `Spain`, City `Barcelona`.
2. Click **Next** → confirmation pop-up appears.

**Expected result**
- A dialog is visible.
- Heading `You are all set!` is visible.
- Text `You have completed your basic profile information.` is visible.
- A **Done** button is visible.

**Playwright**
```ts
test('TC-12 all mandatory fields filled shows the confirmation pop-up', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()

  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByRole('button', { name: 'Next' }).click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: 'You are all set!' })).toBeVisible()
  await expect(dialog.getByText('You have completed your basic profile information.')).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Done' })).toBeVisible()
})
```

---

## TC-13 · "Done" completes onboarding and lands on the Dashboard

| Field | Value |
|---|---|
| **Priority** | High |
| **Type** | Functional |
| **Traces to** | AC-7 |
| **Preconditions** | Confirmation pop-up is shown (TC-12) |
| **Tags** | `@confirmation` `@dashboard` |

**Scenario (Gherkin)**
```gherkin
Given the confirmation pop-up is shown
When I click "Done"
Then onboarding is complete
And I land on the main dashboard
```

**Steps**
1. In the pop-up, click **Done**.

**Expected result**
- Heading `Welcome aboard, Ada 👋` is visible.
- The confirmation dialog is no longer present.

**Playwright**
```ts
test('TC-13 Done completes onboarding and lands on the Dashboard', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByRole('button', { name: 'Next' }).click()

  await page.getByRole('button', { name: 'Done' }).click()
  await expect(page.getByRole('heading', { name: /Welcome aboard/ })).toBeVisible()
  await expect(page.getByRole('dialog')).toBeHidden()
})
```

---

## TC-14 · End-to-end happy path (sign-up → dashboard)

| Field | Value |
|---|---|
| **Priority** | High |
| **Type** | E2E |
| **Traces to** | AC-1 … AC-7 |
| **Preconditions** | App loaded at base URL |
| **Tags** | `@e2e` `@smoke` |

**Scenario (Gherkin)**
```gherkin
Given I am a new user on the sign-up form
When I sign up, start onboarding, pick a role and skills, complete my profile,
  and confirm
Then I land on the dashboard with onboarding complete
```

**Steps**
1. Sign up with valid details → Welcome page.
2. Click **Start** → Role selection.
3. Select **Mentee** → **Next** → Skills.
4. Select **Leadership** and **Communication** → **Next** → Profile.
5. Select Country `Spain`, City `Barcelona` → **Next** → confirmation pop-up.
6. Click **Done** → Dashboard.

**Expected result**
- Dashboard heading `Welcome aboard, Ada 👋` is visible.

**Playwright**
```ts
test('TC-14 end-to-end happy path', async ({ page }) => {
  await page.goto('/')
  // Sign up
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  // Welcome
  await page.getByRole('button', { name: 'Start' }).click()
  // Role
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  // Skills
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: /Communication/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  // Profile
  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByRole('button', { name: 'Next' }).click()
  // Confirm
  await page.getByRole('button', { name: 'Done' }).click()
  // Dashboard
  await expect(page.getByRole('heading', { name: /Welcome aboard/ })).toBeVisible()
})
```

---

## TC-15 · Dashboard reflects the data entered during onboarding

| Field | Value |
|---|---|
| **Priority** | Medium |
| **Type** | E2E |
| **Traces to** | AC-7 |
| **Preconditions** | Completed onboarding (TC-14) |
| **Tags** | `@e2e` `@dashboard` |

**Scenario (Gherkin)**
```gherkin
Given I completed onboarding as Ada with role Mentee, skills Leadership & Communication,
  and location Barcelona, Spain
When I view the dashboard
Then it shows my role, skills, email, and location
```

**Steps**
1. Complete the full flow (as TC-14).
2. Inspect the dashboard tiles.

**Expected result**
- Role tile shows `Mentee`.
- Skill tags `Leadership` and `Communication` are visible.
- Email `ada@example.com` is visible.
- Location `Barcelona, Spain` is visible.

**Playwright**
```ts
test('TC-15 dashboard reflects the data entered during onboarding', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: /Communication/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Done' }).click()

  await expect(page.getByText(/Mentee/)).toBeVisible()
  await expect(page.getByText(/Leadership/)).toBeVisible()
  await expect(page.getByText(/Communication/)).toBeVisible()
  await expect(page.getByText('ada@example.com')).toBeVisible()
  await expect(page.getByText('Barcelona, Spain')).toBeVisible()
})
```
