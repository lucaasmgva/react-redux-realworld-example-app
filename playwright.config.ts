import { defineConfig, devices } from '@playwright/test';

const appUrl = 'http://127.0.0.1:4100';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  reporter: 'list',
  use: {
    baseURL: appUrl,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'node e2e/server.cjs',
    url: appUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});