import { test } from '@playwright/test';
import { BasePage } from './base.page';

export interface CategoryFormData {
  name: string;
  description?: string;
  sortOrder?: number;
  active?: boolean;
}

/** Popup Thêm/Sửa danh mục — dùng chung cho danh mục cha và con */
export class CategoryEditorModal extends BasePage {
  readonly dialog = this.page.getByRole('dialog');
  readonly nameInput = this.dialog.getByLabel('Tên danh mục');
  readonly descriptionInput = this.dialog.getByLabel('Mô tả');
  readonly sortOrderInput = this.dialog.getByRole('spinbutton', { name: 'Thứ tự hiển thị' });
  readonly activeSwitch = this.dialog.getByRole('switch', { name: 'Hiển thị' });
  readonly saveButton = this.dialog.getByRole('button', { name: 'Lưu' });
  readonly cancelButton = this.dialog.getByRole('button', { name: 'Huỷ' });
  readonly closeButton = this.dialog.getByRole('button', { name: 'Đóng' });
  readonly fieldLabels = this.dialog.locator('label');
  readonly parentSelect = this.dialog.getByRole('combobox');
  readonly descriptionCounter = this.dialog.getByText(/\d+\s*\/\s*2000/);
  // Vùng nền tối quanh popup — antd không gắn role cho lớp này
  private readonly mask = this.page.locator('.ant-modal-wrap');

  titled(title: string) {
    return this.page.getByRole('dialog', { name: title });
  }

  async fill(data: CategoryFormData): Promise<void> {
    await test.step(`Nhập tên danh mục: ${data.name}`, () => this.fillField(this.nameInput, data.name));
    if (data.description !== undefined) {
      await test.step(`Nhập mô tả: ${data.description}`, () => this.fillField(this.descriptionInput, data.description!));
    }
    if (data.sortOrder !== undefined) {
      await test.step(`Nhập thứ tự hiển thị: ${data.sortOrder}`, () =>
        this.fillField(this.sortOrderInput, String(data.sortOrder)));
    }
    if (data.active !== undefined) {
      await test.step(`Đặt công tắc Hiển thị: ${data.active ? 'bật' : 'tắt'}`, async () => {
        if ((await this.activeSwitch.isChecked()) !== data.active) await this.clickWhenReady(this.activeSwitch);
      });
    }
  }

  async save(): Promise<void> {
    await test.step('Bấm nút Lưu', () => this.clickWhenReady(this.saveButton));
  }

  async cancel(): Promise<void> {
    await test.step('Bấm nút Huỷ', () => this.clickWhenReady(this.cancelButton));
  }

  async closeByX(): Promise<void> {
    await test.step('Bấm nút X góc phải popup', () => this.clickWhenReady(this.closeButton));
  }

  async closeByEscape(): Promise<void> {
    await test.step('Nhấn phím Esc', () => this.page.keyboard.press('Escape'));
  }

  async closeByMask(): Promise<void> {
    await test.step('Bấm vào vùng nền tối bên ngoài popup', () => this.mask.click({ position: { x: 10, y: 10 } }));
  }
}
