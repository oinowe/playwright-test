import { test, expect, Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Accessibility scan of every onboarding screen using axe-core. Runs in the
// `a11y` project (Desktop Chrome). We assert zero WCAG 2.0/2.1 A & AA violations.

type Step = 'signup' | 'welcome' | 'role' | 'skills' | 'profile' | 'confirm' | 'dashboard'

async function reach(page: Page, step: Step) {
  await page.goto('/')
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('supersecret1')
  if (step === 'signup') return

  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: /Welcome to miCoach/ })).toBeVisible()
  if (step === 'welcome') return

  await page.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('button', { name: /Mentee/ }).click()
  if (step === 'role') return

  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /Leadership/ }).click()
  await page.getByRole('button', { name: /Communication/ }).click()
  if (step === 'skills') return

  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { name: 'Complete your profile' })).toBeVisible()
  if (step === 'profile') return

  await page.getByLabel('Country').selectOption('Spain')
  await page.getByLabel('City').selectOption('Barcelona')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  if (step === 'confirm') return

  await page.getByRole('button', { name: 'Done' }).click()
  await expect(page.getByRole('heading', { name: /Welcome aboard/ })).toBeVisible()
}

async function scan(page: Page) {
  return new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
}

const screens: Step[] = ['signup', 'welcome', 'role', 'skills', 'profile', 'confirm', 'dashboard']

for (const step of screens) {
  test(`a11y: ${step} screen has no WCAG A/AA violations`, async ({ page }) => {
    await reach(page, step)
    const { violations } = await scan(page)
    // Surface a readable summary if anything fails.
    const summary = violations.map((v) => `${v.id} (${v.impact}): ${v.help}`).join('\n')
    expect(violations, summary).toEqual([])
  })
}
