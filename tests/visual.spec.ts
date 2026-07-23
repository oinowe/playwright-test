import { test, expect, Page } from '@playwright/test'

// Visual-regression baselines for every onboarding screen. Runs only in the
// `visual` project (Desktop Chrome on Linux). Baselines are generated with the
// matching Playwright container via `npm run test:update`; see README.
//
// Each screen is driven with the same fixed data as the functional suite so the
// rendered output is deterministic. We assert the screen's landmark is visible
// before snapshotting; toHaveScreenshot then waits for the page to settle and
// freezes animations (configured in playwright.config.ts).

async function fillSignUp(page: Page) {
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
}

test('sign-up screen', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Join miCoach' })).toBeVisible()
  await fillSignUp(page)
  await expect(page).toHaveScreenshot('01-signup.png', { fullPage: true })
})

test('welcome screen', async ({ page }) => {
  await page.goto('/')
  await fillSignUp(page)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: /Welcome to miCoach/ })).toBeVisible()
  await expect(page).toHaveScreenshot('02-welcome.png', { fullPage: true })
})

test('role selection screen', async ({ page }) => {
  await page.goto('/')
  await fillSignUp(page)
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await expect(page.getByRole('heading', { name: /What best describes you/ })).toBeVisible()
  await expect(page).toHaveScreenshot('03-role.png', { fullPage: true })
})

test('skills selection screen', async ({ page }) => {
  await page.goto('/')
  await fillSignUp(page)
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: /Communication/ }).click()
  await expect(page.getByText('2 selected', { exact: true })).toBeVisible()
  await expect(page).toHaveScreenshot('04-skills.png', { fullPage: true })
})

test('profile form screen', async ({ page }) => {
  await page.goto('/')
  await fillSignUp(page)
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { name: 'Complete your profile' })).toBeVisible()
  await expect(page).toHaveScreenshot('05-profile.png', { fullPage: true })
})

test('confirmation modal', async ({ page }) => {
  await page.goto('/')
  await fillSignUp(page)
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  // Snapshot the modal box itself, not the full page: the scrim's backdrop-blur
  // over the form behind it renders non-deterministically in headless CI.
  await expect(page.locator('.modal')).toHaveScreenshot('06-confirmation.png')
})

test('dashboard screen', async ({ page }) => {
  await page.goto('/')
  await fillSignUp(page)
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
  await expect(page).toHaveScreenshot('07-dashboard.png', { fullPage: true })
})
