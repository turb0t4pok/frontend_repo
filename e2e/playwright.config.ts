import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const isCI = !!process.env.CI;
const baseURL = process.env.BASE_URL ?? 'http://localhost:5173';
const timeout = Number(process.env.TIMEOUT ?? 15000);
const desktop = { width: 1440, height: 900 };
const storageState = '.auth/user.json';

export default defineConfig({
  testDir: './tests',
  timeout: timeout * 2,
  expect: { timeout },
  fullyParallel: true,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  forbidOnly: isCI,
  reporter: [
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'results/junit.xml' }],
    ['list'],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: timeout,
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], viewport: desktop, storageState },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'], viewport: desktop, storageState },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      testDir: './tests/ui',
      use: { ...devices['Desktop Safari'], viewport: desktop, storageState },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-chrome',
      testDir: './tests/ui',
      testMatch: /(responsive|a11y)\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, storageState },
      dependencies: ['setup'],
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: process.env.API_URL ?? 'https://hci-10-backend-api-group-2.onrender.com' },
    },
  ],
  webServer: process.env.NO_WEBSERVER
    ? undefined
    : {
        command: 'npm run dev -- --port 5173',
        cwd: process.env.WEB_DIR ?? '..',
        url: baseURL,
        reuseExistingServer: !isCI,
        timeout: 120_000,
      },
});
