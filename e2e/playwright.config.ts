// e2e/playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

if (existsSync('.env.e2e')) process.loadEnvFile('.env.e2e');

const FRONTEND_URL = 'http://localhost:5173';
const isCI = !!process.env.CI;

const ui = { testMatch: '{ui,flows}/**/*.spec.ts', dependencies: ['setup'] };
const desktop = { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL, viewport: { width: 1920, height: 1080 } };

export default defineConfig({
  testDir: 'tests',
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // `php artisan serve` xử lý từng request một, trên Windows mỗi request có thể mất vài giây: chạy lần lượt và chờ lâu hơn mặc định
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? FRONTEND_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
  },
  projects: [
    { name: 'setup', testMatch: 'auth.setup.ts', use: desktop },
    { name: 'api', testMatch: 'api/**/*.spec.ts' },
    { name: 'chromium-desktop', ...ui, use: desktop },
    { name: 'mobile-android', ...ui, use: { ...devices['Pixel 7'], channel: process.env.PW_CHANNEL } },
    { name: 'mobile-ios', ...ui, use: devices['iPhone 15'] },
  ],
  // CI chạy bản build để bắt lỗi của bản build; trên máy dùng lại `npm run dev` đang mở
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: isCI ? 'npm run preview -- --port 5173 --strictPort' : 'npm run dev',
        cwd: '../frontend',
        url: `${FRONTEND_URL}/app/`,
        reuseExistingServer: !isCI,
      },
});
