import { Locator, test } from '@playwright/test';
import { BasePage } from './base.page';
import { CategoryEditorModal } from './category-editor.modal';

export const CATEGORY_COLUMNS = [
  'ID', 'Tên danh mục', 'Số danh mục con', 'Số tem', 'Thứ tự hiển thị', 'Trạng thái', 'Thao tác',
] as const;

/** Trang danh sách danh mục cha — /categories */
export class CategoriesPage extends BasePage {
  readonly menuItem = this.page.getByRole('menuitem', { name: /Danh mục/ });
  readonly cardTitle = this.page.getByText('Danh mục tem', { exact: true });
  readonly addButton = this.page.getByRole('button', { name: /Thêm danh mục$/ });
  readonly table = this.page.getByTestId('category-table');
  readonly columnHeaders = this.table.getByRole('columnheader');
  readonly dataRows = this.table.getByRole('rowgroup').last().getByRole('row');
  readonly emptyText = this.table.getByText('Chưa có danh mục nào');
  readonly editor = new CategoryEditorModal(this.page);

  async open(): Promise<void> {
    await test.step('Mở trang danh sách danh mục', async () => {
      await this.goto('/categories');
      await this.table.waitFor();
    });
  }

  async openFromMenu(): Promise<void> {
    await test.step('Bấm mục Danh mục ở menu trái', () => this.clickWhenReady(this.menuItem));
    await this.table.waitFor();
  }

  row(name: string): Locator {
    return this.dataRows.filter({ has: this.page.getByRole('link', { name, exact: true }) });
  }

  nameLink(name: string): Locator {
    return this.row(name).getByRole('link', { name, exact: true });
  }

  /** Ô của dòng theo tên cột — vị trí cột theo CATEGORY_COLUMNS; DSPEN_CAT_TC_001 canh thứ tự này với hàng tiêu đề thật */
  cell(name: string, column: (typeof CATEGORY_COLUMNS)[number]): Locator {
    return this.row(name).getByRole('cell').nth(CATEGORY_COLUMNS.indexOf(column));
  }

  statusTag(name: string): Locator {
    return this.cell(name, 'Trạng thái').getByText(/^(Hiển thị|Tạm ẩn)$/);
  }

  editButton(name: string): Locator {
    return this.row(name).getByRole('button', { name: /Sửa/ });
  }

  deleteButton(name: string): Locator {
    return this.row(name).getByRole('button', { name: /Xoá/ });
  }

  deleteConfirm(name: string): Locator {
    return this.page.getByRole('tooltip').filter({ hasText: `Xoá danh mục "${name}"?` });
  }

  deleteConfirmButton(name: string): Locator {
    return this.deleteConfirm(name).getByRole('button', { name: 'Đồng ý' });
  }

  deleteCancelButton(name: string): Locator {
    return this.deleteConfirm(name).getByRole('button', { name: 'Không' });
  }

  toast(text: string): Locator {
    return this.page.getByRole('alert').filter({ hasText: text });
  }

  async openCreate(): Promise<CategoryEditorModal> {
    await test.step('Bấm nút Thêm danh mục', () => this.clickWhenReady(this.addButton));
    await this.editor.dialog.waitFor();
    return this.editor;
  }

  async openEdit(name: string): Promise<CategoryEditorModal> {
    await test.step(`Bấm Sửa ở dòng ${name}`, () => this.clickWhenReady(this.editButton(name)));
    await this.editor.dialog.waitFor();
    return this.editor;
  }

  async openDetail(name: string): Promise<void> {
    await test.step(`Bấm vào tên danh mục ${name}`, () => this.clickWhenReady(this.nameLink(name)));
  }

  async askDelete(name: string): Promise<void> {
    await test.step(`Bấm Xoá ở dòng ${name}`, () => this.clickWhenReady(this.deleteButton(name)));
    await this.deleteConfirm(name).waitFor();
  }

  async confirmDelete(name: string): Promise<void> {
    await test.step('Bấm Đồng ý ở hộp hỏi lại', () => this.clickWhenReady(this.deleteConfirmButton(name)));
  }

  async hoverRow(name: string): Promise<void> {
    await test.step(`Đưa chuột lên dòng ${name}`, () => this.row(name).hover());
  }

  async clickCell(name: string, column: (typeof CATEGORY_COLUMNS)[number]): Promise<void> {
    await test.step(`Bấm vào ô ${column} của dòng ${name}`, () => this.cell(name, column).click());
  }
}
