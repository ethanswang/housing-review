import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests against a production build of the site (replacing .next),
 * with one made-up review in place of the real ones.
 */
const REVIEWS = [
  {
    property: 'the-dean-campustown',
    overall: 4, maintenance: 5, communication: 3, value: 2,
    body: 'A made-up review for the browser tests.',
    lease_term: '2025-26',
    created_at: '2026-10-06T00:00:00Z',
  },
]

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx next build && npx next start -p 3100',
    env: { ARCHIVE_REVIEWS: JSON.stringify(REVIEWS) },
    url: 'http://localhost:3100',
    reuseExistingServer: false,
    timeout: 240_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } }],
})
