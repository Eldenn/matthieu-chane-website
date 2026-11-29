// End-to-end tests of the production build (docs/test-plans/home.md).
// The web server builds the site, then serves .output with the Nitro node server on a free port.
// Set E2E_SKIP_BUILD=1 to reuse an existing .output (CI builds once in the same job).
// Set E2E_MEASURE=1 to run only the smoothness measurement (tests/measure/), never in CI.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test'

// The config is evaluated in the runner and again in every worker: the runner picks the port and
// the workers inherit it through the environment.
if (!process.env.E2E_PORT) {
  const script = fileURLToPath(new URL('./tests/e2e/support/free-port.mjs', import.meta.url))
  process.env.E2E_PORT = execFileSync(process.execPath, [script]).toString().trim()
}
const port = Number(process.env.E2E_PORT)
const baseURL = `http://127.0.0.1:${port}`
const serve = 'node .output/server/index.mjs'
const desktop = { width: 1280, height: 800 }

const projects: PlaywrightTestConfig['projects'] = process.env.E2E_MEASURE
  ? [
      {
        name: 'measure',
        testDir: 'tests/measure',
        use: { ...devices['Desktop Chrome'], viewport: desktop },
      },
    ]
  : [
      {
        name: 'chromium',
        use: { ...devices['Desktop Chrome'], viewport: desktop },
        testIgnore: /no-scroll-timeline\.spec\.ts/,
      },
      {
        // Only the fallback test: a browser without animation-timeline support (motion.md §4).
        name: 'firefox',
        use: {
          ...devices['Desktop Firefox'],
          viewport: desktop,
          launchOptions: {
            firefoxUserPrefs: { 'layout.css.scroll-driven-animations.enabled': false },
          },
        },
        testMatch: /no-scroll-timeline\.spec\.ts/,
      },
    ]

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  ...(process.env.CI ? { workers: 2 } : {}),
  ...(process.env.E2E_MEASURE ? { workers: 1 } : {}),
  timeout: 60_000,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    // Every test is a returning visitor by default: the first-visit boot log (motion.md §3.1,
    // ticket #6) never plays. Only the boot tests start from an empty state (support/boot.ts).
    storageState: {
      cookies: [],
      origins: [{ origin: baseURL, localStorage: [{ name: 'mc-boot', value: 'seen' }] }],
    },
  },
  projects,
  webServer: {
    command: process.env.E2E_SKIP_BUILD ? serve : `pnpm build && ${serve}`,
    url: baseURL,
    env: { PORT: String(port), HOST: '127.0.0.1' },
    reuseExistingServer: false,
    timeout: 240_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
})
