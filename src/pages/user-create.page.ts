import { Locator, test } from '@playwright/test';
import { BasePage } from './base.page';

export const USER_FORM_LABELS = [
  'Email', 'Tên người dùng', 'Mật khẩu', 'Nhập lại mật khẩu', 'Ngày sinh', 'Nơi sống', 'Giới thiệu',
] as const;
export const USER_REQUIRED_LABELS = USER_FORM_LABELS.slice(0, 4);

export interface AccountFields {
  email?: string;
  username?: string;
  password?: string;
}

/** Trang thêm người dùng — /users/new */
export class UserCreatePage extends BasePage {
  readonly breadcrumb = this.page.getByRole('navigation').filter({ hasText: 'Thêm người dùng mới' });
  // antd không gắn role heading cho tiêu đề thẻ
  readonly cardTitle = this.page.getByRole('main').locator('.ant-card-head-title');
  readonly emailInput = this.page.getByLabel('Email');
  readonly usernameInput = this.page.getByLabel('Tên người dùng');
  // exact: "Nhập lại mật khẩu" cũng chứa "mật khẩu"
  readonly passwordInput = this.page.getByLabel('Mật khẩu', { exact: true });
  readonly passwordConfirmInput = this.page.getByLabel('Nhập lại mật khẩu');
  readonly birthDateInput = this.page.getByLabel('Ngày sinh');
  readonly locationInput = this.page.getByLabel('Nơi sống');
  readonly bioInput = this.page.getByLabel('Giới thiệu');
  readonly bioCounter = this.page.getByText(/^\d+\s*\/\s*2000$/);
  readonly saveButton = this.page.getByRole('button', { name: 'Lưu' });
  readonly cancelButton = this.page.getByRole('button', { name: 'Huỷ' });
  readonly fieldLabels = this.page.locator('form label');
  // Dấu * đỏ do antd vẽ bằng CSS trên class này, không có phần tử riêng
  readonly requiredLabels = this.page.locator('form label.ant-form-item-required');
  // Mọi câu lỗi đang hiện trong form, theo thứ tự trường
  readonly errorMessages = this.page.locator('.ant-form-item-explain-error');

  /** Theo đúng thứ tự USER_FORM_LABELS */
  get allInputs(): Locator[] {
    return [
      this.emailInput, this.usernameInput, this.passwordInput, this.passwordConfirmInput,
      this.birthDateInput, this.locationInput, this.bioInput,
    ];
  }

  async open(): Promise<void> {
    await test.step('Mở trang thêm người dùng', async () => {
      await this.goto('/users/new');
      await this.saveButton.waitFor();
    });
  }

  toast(text: string): Locator {
    return this.page.getByRole('alert').filter({ hasText: text });
  }

  async fillEmail(email: string): Promise<void> {
    await test.step(`Nhập email: ${email || '(xoá trống)'}`, () => this.fillField(this.emailInput, email));
  }

  async fillUsername(username: string): Promise<void> {
    await test.step(`Nhập tên người dùng: ${username}`, () => this.fillField(this.usernameInput, username));
  }

  /** Nhập cùng một giá trị vào Mật khẩu và Nhập lại mật khẩu */
  async fillPasswords(password: string): Promise<void> {
    await test.step(`Nhập mật khẩu và nhập lại (${password.length} ký tự)`, async () => {
      await this.fillField(this.passwordInput, password);
      await this.fillField(this.passwordConfirmInput, password);
    });
  }

  async fillAccount({ email, username, password }: AccountFields): Promise<void> {
    if (email !== undefined) await this.fillEmail(email);
    if (username !== undefined) await this.fillUsername(username);
    if (password !== undefined) await this.fillPasswords(password);
  }

  /**
   * Chọn ngày sinh bằng cách bấm trên lịch.
   * KHÔNG nhấn Enter: đang có bug Enter trong ô này gửi luôn cả form (DSPEN_USER_TC_011).
   */
  async pickBirthDate(day: string, month: string, year: string): Promise<void> {
    await test.step(`Chọn ngày sinh ${day}/${month}/${year} trên lịch`, async () => {
      await this.clickWhenReady(this.birthDateInput);
      await this.birthDateInput.fill(`${day}/${month}/${year}`);
      await this.page.getByTitle(`${year}-${month}-${day}`).click();
    });
  }

  /** Gõ ngày sinh rồi nhấn Enter. Trả về true nếu thao tác này làm form bị gửi đi */
  async typeBirthDateAndEnter(date: string): Promise<boolean> {
    return test.step(`Gõ ngày sinh ${date} rồi nhấn Enter`, async () => {
      await this.clickWhenReady(this.birthDateInput);
      await this.birthDateInput.fill(date);
      // Phải chờ request thật: kiểm URL ngay sau Enter sẽ xanh giả vì trang chưa kịp chuyển
      const submitted = this.page
        .waitForRequest((req) => req.method() === 'POST' && req.url().endsWith('/admin/users'), { timeout: 5_000 })
        .then(() => true, () => false);
      await this.birthDateInput.press('Enter');
      return submitted;
    });
  }

  async fillProfile(location: string, bio: string): Promise<void> {
    await test.step(`Nhập nơi sống: ${location}`, () => this.fillField(this.locationInput, location));
    await test.step(`Nhập giới thiệu: ${bio}`, () => this.fillField(this.bioInput, bio));
  }

  async save(): Promise<void> {
    await test.step('Bấm nút Lưu', () => this.clickWhenReady(this.saveButton));
  }
}
