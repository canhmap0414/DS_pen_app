import { Locator, test } from '@playwright/test';
import { BasePage } from './base.page';
import { CategoryEditorModal } from './category-editor.modal';

export const CHILD_COLUMNS = [
  'ID', 'Tên danh mục con', 'Số tem', 'Thứ tự hiển thị', 'Trạng thái', 'Thao tác',
] as const;

export type CategoryInfoLabel =
  'Mô tả' | 'Trạng thái' | 'Thứ tự hiển thị' | 'Số tem gắn trực tiếp' | 'Số danh mục con';

/** Trang chi tiết danh mục cha — /categories/<id> */
export class CategoryDetailPage extends BasePage {
  readonly breadcrumb = this.page.getByRole('navigation');
  readonly breadcrumbListLink = this.breadcrumb.getByRole('link', { name: 'Danh mục tem' });
  readonly backButton = this.page.getByRole('button', { name: 'Quay lại danh sách danh mục' });
  readonly title = this.page.getByTestId('category-detail-name');
  readonly childrenTitle = this.page.getByText('Danh mục con', { exact: true });
  readonly addChildButton = this.page.getByRole('button', { name: /Thêm danh mục con$/ });
  readonly childrenTable = this.page.getByTestId('category-children-table');
  readonly childColumnHeaders = this.childrenTable.getByRole('columnheader');
  readonly emptyChildrenText = this.childrenTable.getByText('Chưa có danh mục con nào');
  readonly editor = new CategoryEditorModal(this.page);

  private get categoryId(): string {
    return new URL(this.page.url()).pathname.split('/').pop() ?? '';
  }

  get editButton(): Locator {
    return this.page.getByTestId(`category-edit-${this.categoryId}`);
  }

  get deleteButton(): Locator {
    return this.page.getByTestId(`category-delete-${this.categoryId}`);
  }

  breadcrumbCurrent(name: string): Locator {
    return this.breadcrumb.getByRole('listitem').filter({ hasText: name });
  }

  /** Ô thông tin dạng "Nhãn : giá trị" */
  info(label: CategoryInfoLabel): Locator {
    return this.page.getByRole('cell', { name: new RegExp(`^${label}\\s*:`) });
  }

  childRow(name: string): Locator {
    return this.childrenTable.getByRole('row').filter({ has: this.page.getByRole('cell', { name, exact: true }) });
  }

  childCell(name: string, column: (typeof CHILD_COLUMNS)[number]): Locator {
    return this.childRow(name).getByRole('cell').nth(CHILD_COLUMNS.indexOf(column));
  }

  async open(id: string, name: string): Promise<void> {
    await this.goto(`/categories/${id}`);
    await this.waitLoaded(name);
  }

  async waitLoaded(name: string): Promise<void> {
    await test.step(`Chờ trang chi tiết ${name} tải xong`, async () => {
      await this.title.filter({ hasText: name }).waitFor();
    });
  }

  async openAddChild(): Promise<CategoryEditorModal> {
    await test.step('Bấm nút Thêm danh mục con', () => this.clickWhenReady(this.addChildButton));
    await this.editor.dialog.waitFor();
    return this.editor;
  }
}
