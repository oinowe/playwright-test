import { defineConfig, devices } from '@playwright/test'

// The visual-regression project produces pixel baselines that are only valid on
// the Linux (container) environment. It is enabled in CI and when explicitly
// requested (the Dockerised `npm run test:update`), so a plain local `npm test`
// on macOS never generates stray platform-specific snapshots.
const visualEnabled = !!(process.env.CI || process.env.PW_VISUAL)

// The onboarding functional suite runs across this browser/device matrix.
const functional = ['onboarding.spec.ts']

// Playwright runs the onboarding test cases from docs/TEST_CASES.md.
// It boots the Vite dev server automatically and points the suite at it.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Small tolerance absorbs sub-pixel anti-aliasing; animations are frozen so
  // one-shot entry transitions don't make snapshots flaky.
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01,
      animations: 'disabled',
      // Neutralise non-deterministic backdrop-blur while snapshotting.
      stylePath: './tests/screenshot.css',
    },
  },
  // In CI: clean streaming logs (list) + inline failure annotations (github)
  // + the interactive HTML report + a JSON file the run-summary step consumes.
  reporter: process.env.CI
    ? [
        ['list'],
        ['github'],
        ['html', { open: 'never' }],
        ['json', { outputFile: 'results.json' }],
      ]
    : [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // Functional onboarding suite — cross-browser + mobile.
    { name: 'chromium', testMatch: functional, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testMatch: functional, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testMatch: functional, use: { ...devices['Desktop Safari'] } },
    { name: 'Mobile Chrome', testMatch: functional, use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', testMatch: functional, use: { ...devices['iPhone 13'] } },
    // Accessibility scan — one engine is enough (axe checks the DOM).
    { name: 'a11y', testMatch: ['a11y.spec.ts'], use: { ...devices['Desktop Chrome'] } },
    // Visual regression — pinned to one engine on Linux (see visualEnabled above).
    ...(visualEnabled
      ? [{ name: 'visual', testMatch: ['visual.spec.ts'], use: { ...devices['Desktop Chrome'] } }]
      : []),
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
