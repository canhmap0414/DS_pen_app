import { Page, Locator, expect, test } from '@playwright/test';
import { logger } from '../utils/logger';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(path = ''): Promise<void> {
    await test.step(`Mở trang ${path || '/'}`, async () => {
      logger.info(`goto ${path}`);
      await this.page.goto(path);
      await this.page.waitForLoadState('domcontentloaded');
    });
  }

  /** Click sau khi element đã sẵn sàng — dựa vào auto-waiting của Playwright */
  protected async clickWhenReady(locator: Locator): Promise<void> {
    logger.info(`click ${locator}`);
    await expect(locator).toBeEnabled();
    await locator.click();
  }

  /** Điền text, xoá giá trị cũ trước */
  protected async fillField(locator: Locator, value: string): Promise<void> {
    logger.info(`fill ${locator}`);
    await expect(locator).toBeVisible();
    await locator.fill(value);
  }

  protected async textOf(locator: Locator): Promise<string> {
    await expect(locator).toBeVisible();
    return (await locator.innerText()).trim();
  }

  async waitForUrl(pattern: RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pattern);
  }
}
