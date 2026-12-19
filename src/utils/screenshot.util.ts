import * as path from 'path';
import { Page, TestInfo } from '@playwright/test';

/**
 * Chụp ảnh trạng thái cuối, lưu vào reports/screenshots và đính vào report.
 * Tên attachment cố định để so sánh giữa các lần chạy (reporting_rules.md mục 3).
 */
export async function attachFinalScreenshot(page: Page, testInfo: TestInfo): Promise<void> {
  const passed = testInfo.status === testInfo.expectedStatus;
  const name = passed ? 'trang_thai_cuoi_cua_test' : 'trang_thai_khi_that_bai';
  const fileName = `${testInfo.titlePath.slice(1).join('_')}_${name}`
    .replace(/[^\p{L}\p{N}_-]+/gu, '_')
    .slice(0, 150);

  const body = await page.screenshot({
    fullPage: true,
    path: path.join('reports', 'screenshots', `${fileName}_r${testInfo.retry}.png`),
  });
  await testInfo.attach(name, { body, contentType: 'image/png' });
}
