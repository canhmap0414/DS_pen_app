import { test } from '@playwright/test';
import { BasePage } from './base.page';
import { env } from '../utils/env.config';

export class LoginPage extends BasePage {
  // Verified trên DOM thật (Chrome 1600×750, 31-10-2026)
  readonly emailInput = this.page.getByLabel('Email');
  readonly passwordInput = this.page.getByLabel('Mật khẩu');
  readonly loginButton = this.page.getByRole('button', { name: 'Đăng nhập' });
  readonly welcomeHeading = this.page.getByRole('heading', { name: /^Xin chào,/ });

  async open(): Promise<void> {
    await this.goto(env.loginPath);
  }

  /** test.step lồng trong POM → hiện thành sub-step trong report */
  async login(email: string, password: string): Promise<void> {
    await test.step(`Nhập email: ${email}`, () => this.fillField(this.emailInput, email));
    await test.step('Nhập mật khẩu', () => this.fillField(this.passwordInput, password));
    await test.step('Bấm nút Đăng nhập', () => this.clickWhenReady(this.loginButton));
  }

  async loginAsAdmin(): Promise<void> {
    await test.step('Đăng nhập bằng tài khoản admin', async () => {
      await this.open();
      await this.login(env.username, env.password);
      await this.welcomeHeading.waitFor();
    });
  }
}
