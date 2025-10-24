import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: 1,
  reporter: [['html', { open: 'never' }]],
  use: {
  browserName: 'chromium',
  headless: true,
  ignoreHTTPSErrors: true,
  trace: 'on-first-retry',
  video: 'on-first-retry',
  screenshot: 'only-on-failure',
  viewport: { width: 1280, height: 800 }
},
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
  ]
});
