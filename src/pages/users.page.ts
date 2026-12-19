import { Locator, test } from '@playwright/test';
import { BasePage } from './base.page';

export const USER_COLUMNS = [
  'ID', 'Người dùng', 'Vai trò', 'Trạng thái', 'Point', 'Đăng nhập gần nhất', 'Ngày tạo',
] as const;

export type UserRole = 'Quản trị' | 'Người dùng';
export type UserStatus = 'Hoạt động' | 'Đã khoá';

const ROLE_PARAM: Record<UserRole, string> = { 'Quản trị': 'admin', 'Người dùng': 'user' };
const STATUS_PARAM: Record<UserStatus, string> = { 'Hoạt động': 'active', 'Đã khoá': 'locked' };

/** Trang danh sách người dùng — /users */
export class UsersPage extends BasePage {
  readonly menuItem = this.page.getByRole('menuitem', { name: /Người dùng/ });
  // antd không gắn role heading cho tiêu đề thẻ; chữ "Người dùng" còn lặp ở cột và nhãn vai trò
  readonly cardTitle = this.page.getByRole('main').locator('.ant-card-head-title');
  readonly addButton = this.page.getByRole('button', { name: /Thêm người dùng$/ });
  readonly searchInput = this.page.getByPlaceholder('Tìm theo ID, email hoặc tên');
  readonly searchButton = this.page.getByRole('button', { name: 'search' });
  readonly clearSearchButton = this.page.getByTestId('user-search').getByRole('button', { name: 'close-circle' });
  readonly roleFilter = this.page.getByTestId('user-filter-role');
  readonly statusFilter = this.page.getByTestId('user-filter-status');
  readonly table = this.page.getByTestId('user-table');
  readonly columnHeaders = this.table.getByRole('columnheader');
  readonly dataRows = this.table.getByRole('rowgroup').last().getByRole('row');
  readonly emptyText = this.table.getByText('Không có người dùng nào');
  // Phân trang được render ngoài vùng user-table
  readonly totalText = this.page.getByText(/^Tổng [1-9]\d* người dùng$/);
  readonly pageSize = this.page.getByText('20 / trang');

  async open(): Promise<void> {
    await test.step('Mở trang danh sách người dùng', async () => {
      await this.goto('/users');
      await this.table.waitFor();
    });
  }

  async openFromMenu(): Promise<void> {
    await test.step('Bấm mục Người dùng ở menu trái', () => this.clickWhenReady(this.menuItem));
    await this.table.waitFor();
  }

  row(email: string): Locator {
    return this.dataRows.filter({ has: this.page.getByText(email, { exact: true }) });
  }

  /** Ô của dòng theo tên cột — DSPEN_USER_TC_001 canh thứ tự USER_COLUMNS với hàng tiêu đề thật */
  cell(email: string, column: (typeof USER_COLUMNS)[number]): Locator {
    return this.row(email).getByRole('cell').nth(USER_COLUMNS.indexOf(column));
  }

  /** Các dòng KHÔNG mang giá trị đã lọc — lọc đúng thì phải rỗng */
  rowsWithout(value: UserRole | UserStatus): Locator {
    return this.dataRows.filter({ hasNot: this.page.getByRole('cell', { name: value, exact: true }) });
  }

  totalOf(count: number): Locator {
    return this.page.getByText(`Tổng ${count} người dùng`, { exact: true });
  }

  async searchByEnter(keyword: string): Promise<void> {
    await test.step(`Tìm "${keyword}" bằng phím Enter`, async () => {
      await this.fillField(this.searchInput, keyword);
      await this.searchInput.press('Enter');
    });
  }

  async searchByButton(keyword: string): Promise<void> {
    await test.step(`Tìm "${keyword}" bằng nút kính lúp`, async () => {
      await this.fillField(this.searchInput, keyword);
      await this.clickWhenReady(this.searchButton);
    });
  }

  async clearSearch(): Promise<void> {
    await test.step('Bấm nút x trong ô tìm kiếm', () => this.clickWhenReady(this.clearSearchButton));
  }

  async filterByRole(role: UserRole): Promise<void> {
    await test.step(`Lọc Vai trò = ${role}`, () => this.pick(this.roleFilter, role, 'role', ROLE_PARAM[role]));
  }

  async filterByStatus(status: UserStatus): Promise<void> {
    await test.step(`Lọc Trạng thái = ${status}`, () =>
      this.pick(this.statusFilter, status, 'status', STATUS_PARAM[status]));
  }

  async openCreate(): Promise<void> {
    await test.step('Bấm nút Thêm người dùng', () => this.clickWhenReady(this.addButton));
  }

  async openDetail(email: string): Promise<void> {
    await test.step(`Bấm vào dòng ${email}`, () => this.clickWhenReady(this.row(email)));
  }

  /** Chờ danh sách tải lại với đúng điều kiện lọc — nếu không, bảng còn dữ liệu cũ sẽ làm test xanh giả */
  private async pick(filter: Locator, option: string, param: string, value: string): Promise<void> {
    await this.clickWhenReady(filter);
    const reloaded = this.page.waitForResponse((res) => {
      const url = new URL(res.url());
      return url.pathname.endsWith('/admin/users') && url.searchParams.get(param) === value && res.ok();
    });
    // Phần tử role=option của antd bị ẩn với người dùng; phần bấm được chỉ có class này
    await this.page.locator('.ant-select-item-option').filter({ hasText: option }).click();
    await reloaded;
  }
}
