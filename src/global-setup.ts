import { chromium, expect } from '@playwright/test';
import { env } from './utils/env.config';

/**
 * Nạp trang đăng nhập một lần trước khi các luồng song song bắt đầu:
 * dev server biên dịch xong lần đầu, và app không truy cập được thì dừng sớm với thông báo rõ ràng.
 */
export default async function globalSetup(): Promise<void> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`${env.baseURL}${env.loginPath}`);
    await expect(
      page.getByRole('button', { name: 'Đăng nhập' }),
      `Không mở được trang đăng nhập tại ${env.baseURL} — kiểm tra frontend/backend đã chạy chưa`,
    ).toBeVisible({ timeout: 60_000 });
  } finally {
    await browser.close();
  }
}
