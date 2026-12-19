import { Locator } from '@playwright/test';
import { BasePage } from './base.page';

/** Trang chi tiết người dùng — /users/<id> */
export class UserDetailPage extends BasePage {
  readonly detailTable = this.page.getByTestId('user-detail');

  /** Giá trị nằm ngay bên phải nhãn trong bảng thông tin */
  value(label: string): Locator {
    return this.detailTable.locator(`th:has(span:text-is("${label}")) + td`);
  }
}
