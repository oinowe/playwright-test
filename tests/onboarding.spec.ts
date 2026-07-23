import { test, expect, Page } from '@playwright/test'

// Test cases TC-01..TC-15 from docs/TEST_CASES.md.
// Locators mirror the Markdown exactly (getByRole / getByLabel / getByText).

// --- helpers so the longer scenarios stay readable -------------------------
async function signUp(page: Page) {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
}
async function toRole(page: Page) {
  await signUp(page)
  await page.getByRole('button', { name: 'Start' }).click()
}
async function toSkills(page: Page) {
  await toRole(page)
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
}
async function toProfile(page: Page) {
  await toSkills(page)
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
}

// --- TC-01 -----------------------------------------------------------------
test('TC-01 successful sign-up redirects to Welcome', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: /Welcome to miCoach/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible()
})

// --- TC-02 -----------------------------------------------------------------
test('TC-02 sign-up blocks empty required fields', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Please enter your full name.')).toBeVisible()
  await expect(page.getByText('Please enter your email.')).toBeVisible()
  await expect(page.getByText('Please choose a password.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Join miCoach' })).toBeVisible()
})

// --- TC-03 -----------------------------------------------------------------
test('TC-03 sign-up rejects an invalid email', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@nope')
  await page.getByLabel('Password').fill('supersecret1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Enter a valid email address.')).toBeVisible()
  await expect(page.getByRole('heading', { name: /Welcome to miCoach/ })).toBeHidden()
})

// --- TC-04 -----------------------------------------------------------------
test('TC-04 sign-up rejects a short password', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('short')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Password must be at least 8 characters.')).toBeVisible()
})

// --- TC-05 -----------------------------------------------------------------
test('TC-05 Welcome Start opens Role selection', async ({ page }) => {
  await signUp(page)
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByRole('heading', { name: /What best describes you/ })).toBeVisible()
})

// --- TC-06 -----------------------------------------------------------------
test('TC-06 role selection gates Next then proceeds to Skills', async ({ page }) => {
  await toRole(page)
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { name: /What do you want to focus on/ })).toBeVisible()
})

// --- TC-07 -----------------------------------------------------------------
test('TC-07 skills selection gates Next then proceeds to Profile', async ({ page }) => {
  await toSkills(page)
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { name: 'Complete your profile' })).toBeVisible()
})

// --- TC-08 -----------------------------------------------------------------
test('TC-08 multiple skills selection updates the count', async ({ page }) => {
  await toSkills(page)
  await page.getByRole('button', { name: /Leadership/ }).click()
  await expect(page.getByText('1 selected')).toBeVisible()
  await page.getByRole('button', { name: /Communication/ }).click()
  await expect(page.getByText('2 selected')).toBeVisible()
})

// --- TC-09 -----------------------------------------------------------------
test('TC-09 profile blocks progress without Country or City', async ({ page }) => {
  await toProfile(page)
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('Country is required.')).toBeVisible()
  await expect(page.getByText('City is required.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Complete your profile' })).toBeVisible()
  await expect(page.getByRole('dialog')).toBeHidden()
})

// --- TC-10 -----------------------------------------------------------------
test('TC-10 city options depend on the selected country', async ({ page }) => {
  await toProfile(page)
  await expect(page.getByLabel('City')).toBeDisabled()
  await page.getByLabel('Country').selectOption('Spain')
  await expect(page.getByLabel('City')).toBeEnabled()
  await page.getByLabel('City').selectOption('Barcelona')
  await expect(page.getByLabel('City')).toHaveValue('Barcelona')
})

// --- TC-11 -----------------------------------------------------------------
test('TC-11 optional fields blank; invalid LinkedIn rejected', async ({ page }) => {
  await toProfile(page)
  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByLabel('LinkedIn URL').fill('not-a-url')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('Enter a valid LinkedIn URL.')).toBeVisible()
  await expect(page.getByRole('dialog')).toBeHidden()
})

// --- TC-12 -----------------------------------------------------------------
test('TC-12 all mandatory fields filled shows the confirmation pop-up', async ({ page }) => {
  await toProfile(page)
  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByRole('button', { name: 'Next' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: 'You are all set!' })).toBeVisible()
  await expect(dialog.getByText('You have completed your basic profile information.')).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Done' })).toBeVisible()
})

// --- TC-13 -----------------------------------------------------------------
test('TC-13 Done completes onboarding and lands on the Dashboard', async ({ page }) => {
  await toProfile(page)
  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Done' }).click()
  await expect(page.getByRole('heading', { name: /Welcome aboard/ })).toBeVisible()
  await expect(page.getByRole('dialog')).toBeHidden()
})

// --- TC-14 -----------------------------------------------------------------
test('TC-14 end-to-end happy path', async ({ page }) => {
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
  await expect(page.getByRole('heading', { name: /Welcome aboard/ })).toBeVisible()
})

// --- TC-15 -----------------------------------------------------------------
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
