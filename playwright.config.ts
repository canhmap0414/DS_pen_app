import { defineConfig, devices } from '@playwright/test';
import { env } from './src/utils/env.config';

export default defineConfig({
  testDir: './src/tests',
  globalSetup: './src/global-setup.ts',
  timeout: env.timeout,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Parallel LUÔN bật — đổi số luồng ở .env (WORKERS), không sửa file này
  workers: env.workers,
  // Mọi output gom vào reports/ — xem reporting_rules.md mục 6
  outputDir: 'reports/test-artifacts',
  reporter: [
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['list'],
    ['allure-playwright', { resultsDir: 'reports/allure-results' }],
  ],
  use: {
    // Đọc thẳng process.env để `--list` chạy được khi chưa có .env
    baseURL: process.env.BASE_URL,
    headless: env.headless,
    // 'off' vì ảnh được attach thủ công ở fixture cho CẢ pass lẫn fail
    screenshot: 'off',
    // Chỉ ghi ở CI: trên máy cá nhân, ghi trace + video làm việc đóng trình duyệt mất tới 32s (tắt: 0,1s) → test quá hạn.
    // Cần soi lỗi ở máy mình: npx playwright test <file> --trace on
    video: process.env.CI ? 'retain-on-failure' : 'off',
    trace: process.env.CI ? 'retain-on-failure' : 'off',
    actionTimeout: 15_000,
  },
  projects: [
    {
      name: 'chromium',
      // Headed = 1600×750 để cửa sổ vừa màn hình 1920×1080; headless (CI) = 1920×1080 — CLAUDE.md "Browser Rules"
      use: {
        ...devices['Desktop Chrome'],
        viewport: env.headless ? { width: 1920, height: 1080 } : { width: 1600, height: 750 },
      },
    },
  ],
});
