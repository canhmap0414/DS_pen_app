import { test, expect } from '../../fixtures/base.fixture';
import { CATEGORY_COLUMNS } from '../../pages/categories.page';
import { CHILD_COLUMNS } from '../../pages/category-detail.page';
import { reportMeta } from '../../utils/report-meta';

const SMOKE = ['@smoke', '@categories'];
const REGRESSION = ['@regression', '@categories'];

test.describe('Danh mục tem — Smoke (V1)', () => {
  test('Trang danh sách hiển thị tiêu đề, nút thêm và bảng 7 cột đúng thứ tự', { tag: SMOKE }, async ({ categoriesPage, categoryData, page }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_001',
      description: 'Mở trang Danh mục từ menu trái thì thấy tiêu đề "Danh mục tem", nút "Thêm danh mục" và bảng đủ 7 cột theo đúng thứ tự.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    await test.step('Arrange: Có ít nhất 1 danh mục cha', async () => {
      await categoryData.create({ name: categoryData.name('Tem Danh Sách', '001') });
    });
    await test.step('Act: Bấm mục Danh mục ở menu trái', async () => {
      await categoriesPage.openFromMenu();
    });
    await test.step('Assert: Tiêu đề, nút thêm và 7 cột đúng thứ tự', async () => {
      await expect(page, 'URL phải là /categories').toHaveURL(/\/categories$/);
      await expect(categoriesPage.cardTitle, 'Tiêu đề thẻ phải là "Danh mục tem"').toBeVisible();
      await expect(categoriesPage.addButton, 'Phải có nút "Thêm danh mục"').toBeVisible();
      await expect(categoriesPage.columnHeaders, 'Bảng phải có đủ 7 cột đúng thứ tự').toHaveText([...CATEGORY_COLUMNS]);
    });
  });

  test('Mỗi dòng danh mục hiển thị tên dạng liên kết, mô tả phụ và nút thao tác', { tag: SMOKE }, async ({ categoriesPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_002',
      description: 'Dòng danh mục có tên là liên kết, mô tả hiện bên dưới tên, có nút Sửa và Xoá; các cột số căn phải.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    const name = categoryData.name('Tem Phong Cảnh', '002');
    const description = 'Tem cảnh đẹp Việt Nam';
    await test.step('Arrange: Tạo danh mục cha có mô tả', async () => {
      await categoryData.create({ name, description });
    });
    await test.step('Act: Mở trang danh sách danh mục', async () => {
      await categoriesPage.open();
    });
    await test.step('Assert: Tên liên kết, mô tả phụ, nút thao tác và cột số căn phải', async () => {
      await expect(categoriesPage.nameLink(name), 'Tên danh mục phải là liên kết').toBeVisible();
      await expect(categoriesPage.cell(name, 'Tên danh mục'), 'Mô tả phải hiện dưới tên').toContainText(description);
      await expect(categoriesPage.editButton(name), 'Dòng phải có nút Sửa').toBeVisible();
      await expect(categoriesPage.deleteButton(name), 'Dòng phải có nút Xoá').toBeVisible();
      for (const column of ['Số danh mục con', 'Số tem', 'Thứ tự hiển thị'] as const) {
        await expect(categoriesPage.cell(name, column), `Cột "${column}" phải căn phải`).toHaveCSS('text-align', 'right');
      }
    });
  });

  test('Badge trạng thái hiển thị đúng chữ và màu cho Hiển thị và Tạm ẩn', { tag: SMOKE }, async ({ categoriesPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_003',
      description: 'Danh mục đang hiển thị có nhãn "Hiển thị" màu xanh lá; danh mục tạm ẩn có nhãn "Tạm ẩn" màu xám mặc định.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    const shown = categoryData.name('Tem Hiện', '003');
    const hidden = categoryData.name('Tem Ẩn', '003');
    await test.step('Arrange: Tạo 1 danh mục Hiển thị và 1 danh mục Tạm ẩn', async () => {
      await categoryData.create({ name: shown, active: true });
      await categoryData.create({ name: hidden, active: false });
    });
    await test.step('Act: Mở trang danh sách danh mục', async () => {
      await categoriesPage.open();
    });
    await test.step('Assert: Nhãn và màu badge đúng theo trạng thái', async () => {
      await expect(categoriesPage.statusTag(shown), 'Danh mục bật phải hiện "Hiển thị"').toHaveText('Hiển thị');
      await expect(categoriesPage.statusTag(shown), 'Nhãn "Hiển thị" phải màu xanh lá').toHaveClass(/ant-tag-green/);
      await expect(categoriesPage.statusTag(hidden), 'Danh mục tắt phải hiện "Tạm ẩn"').toHaveText('Tạm ẩn');
      await expect(categoriesPage.statusTag(hidden), 'Nhãn "Tạm ẩn" phải màu xám mặc định').not.toHaveClass(/ant-tag-green/);
    });
  });

  test('Danh sách rỗng hiển thị thông báo chưa có danh mục', { tag: REGRESSION }, async ({ categoriesPage, page }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_004',
      description: 'Khi hệ thống không có danh mục nào, bảng vẫn hiện đủ 7 cột và thông báo "Chưa có danh mục nào". '
        + 'Danh sách rỗng được giả lập ở phản hồi máy chủ để không xoá dữ liệu mà các test song song đang dùng.',
      severity: 'normal',
      tags: ['regression', 'categories'],
    });
    await test.step('Arrange: Giả lập máy chủ trả về danh sách danh mục rỗng', async () => {
      await page.route('**/api/v1/admin/categories', (route) => route.fulfill({ json: [] }));
    });
    await test.step('Act: Mở trang danh sách danh mục', async () => {
      await categoriesPage.open();
    });
    await test.step('Assert: Bảng giữ 7 cột, hiện thông báo rỗng, nút thêm vẫn dùng được', async () => {
      await expect(categoriesPage.columnHeaders, 'Bảng rỗng vẫn phải giữ đủ 7 cột').toHaveText([...CATEGORY_COLUMNS]);
      await expect(categoriesPage.emptyText, 'Phải hiện "Chưa có danh mục nào"').toBeVisible();
      await expect(categoriesPage.addButton, 'Nút "Thêm danh mục" vẫn bấm được').toBeEnabled();
    });
  });

  test('Popup thêm danh mục cha hiển thị đúng tiêu đề, trường và nút', { tag: SMOKE }, async ({ categoriesPage }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_005',
      description: 'Popup "Thêm danh mục cha" có các trường Tên danh mục → Mô tả → Thứ tự hiển thị + Hiển thị (cùng hàng), ô Mô tả không có bộ đếm, có nút Huỷ, Lưu và X.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    await test.step('Arrange: Mở trang danh sách danh mục', async () => {
      await categoriesPage.open();
    });
    const editor = await test.step('Act: Bấm nút Thêm danh mục', () => categoriesPage.openCreate());
    await test.step('Assert: Tiêu đề, thứ tự trường, bố cục và nút của popup', async () => {
      await expect(editor.titled('Thêm danh mục cha'), 'Tiêu đề popup phải là "Thêm danh mục cha"').toBeVisible();
      await expect(editor.fieldLabels, 'Thứ tự trường phải đúng').toHaveText([/Tên danh mục/, 'Mô tả', 'Thứ tự hiển thị', 'Hiển thị']);
      await expect(editor.descriptionCounter, 'Ô Mô tả không được có bộ đếm ký tự').toHaveCount(0);
      const sortBox = await editor.sortOrderInput.boundingBox();
      const switchBox = await editor.activeSwitch.boundingBox();
      expect(Math.abs((sortBox?.y ?? 0) - (switchBox?.y ?? 999)), 'Thứ tự hiển thị và công tắc Hiển thị phải nằm cùng hàng').toBeLessThan(20);
      await expect(editor.cancelButton, 'Phải có nút "Huỷ"').toBeVisible();
      await expect(editor.saveButton, 'Phải có nút "Lưu"').toBeVisible();
      await expect(editor.closeButton, 'Phải có nút X ở góc tiêu đề').toBeVisible();
    });
  });

  test('Popup thêm mới có giá trị mặc định đúng', { tag: SMOKE }, async ({ categoriesPage }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_006',
      description: 'Vừa mở popup thêm mới: Tên trống, Mô tả trống, Thứ tự hiển thị = 0, công tắc Hiển thị đang bật.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    await test.step('Arrange: Mở trang danh sách danh mục', async () => {
      await categoriesPage.open();
    });
    const editor = await test.step('Act: Bấm nút Thêm danh mục', () => categoriesPage.openCreate());
    await test.step('Assert: Giá trị mặc định của từng trường', async () => {
      await expect(editor.nameInput, 'Tên mặc định phải trống').toHaveValue('');
      await expect(editor.descriptionInput, 'Mô tả mặc định phải trống').toHaveValue('');
      await expect(editor.sortOrderInput, 'Thứ tự mặc định phải là 0').toHaveValue('0');
      await expect(editor.activeSwitch, 'Công tắc Hiển thị mặc định phải bật').toBeChecked();
    });
  });

  const closeWays = [
    { tcId: 'DSPEN_CAT_TC_007', no: '007', label: 'Tem Huỷ', how: 'Bấm Huỷ', severity: 'critical' as const, tags: REGRESSION, close: 'cancel' as const },
    { tcId: 'DSPEN_CAT_TC_008', no: '008', label: 'Tem Nút X', how: 'Bấm nút X', severity: 'normal' as const, tags: REGRESSION, close: 'closeByX' as const },
    { tcId: 'DSPEN_CAT_TC_009', no: '009', label: 'Tem Esc', how: 'Nhấn phím Esc', severity: 'normal' as const, tags: REGRESSION, close: 'closeByEscape' as const },
    { tcId: 'DSPEN_CAT_TC_010', no: '010', label: 'Tem Ngoài', how: 'Bấm ra vùng tối bên ngoài', severity: 'normal' as const, tags: REGRESSION, close: 'closeByMask' as const },
  ];

  for (const way of closeWays) {
    test(`${way.how} đóng popup và không tạo danh mục`, { tag: way.tags }, async ({ categoriesPage, categoryData }) => {
      await reportMeta({
        tcId: way.tcId,
        description: `Đã nhập tên trong popup thêm mới, ${way.how.toLowerCase()} thì popup đóng và danh sách không có danh mục mới.`,
        severity: way.severity,
        tags: ['regression', 'categories'],
      });
      const name = categoryData.name(way.label, way.no);
      await test.step('Arrange: Mở popup thêm danh mục', async () => {
        await categoriesPage.open();
        await categoriesPage.openCreate();
      });
      await test.step(`Act: Nhập tên rồi ${way.how.toLowerCase()}`, async () => {
        await categoriesPage.editor.fill({ name });
        await categoriesPage.editor[way.close]();
      });
      await test.step('Assert: Popup đóng, không có danh mục mới', async () => {
        await expect(categoriesPage.editor.dialog, 'Popup phải đóng').toBeHidden();
        await expect(categoriesPage.toast('Đã lưu'), 'Không được có thông báo "Đã lưu"').toHaveCount(0);
        // Tải lại từ máy chủ: dòng chưa từng có trên bảng nên kiểm ngay sẽ qua trước khi bảng kịp làm mới
        await categoriesPage.open();
        await expect(categoriesPage.row(name), `Danh sách tải lại từ máy chủ không được có "${name}"`).toHaveCount(0);
      });
    });
  }

  test('Tạo danh mục cha chỉ với tên (dữ liệu tối thiểu)', { tag: [...SMOKE, '@critical-path'] }, async ({ categoriesPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_011',
      description: 'Tạo danh mục cha chỉ nhập tên: báo "Đã lưu", popup đóng, dòng mới nằm đầu bảng với Số con 0, Số tem 0, Thứ tự 0, trạng thái Hiển thị.',
      severity: 'blocker',
      tags: ['smoke', 'categories', 'critical-path'],
    });
    const name = categoryData.name('Tem Phong Cảnh', '011');
    await test.step('Arrange: Mở popup thêm danh mục', async () => {
      await categoriesPage.open();
      await categoriesPage.openCreate();
    });
    await test.step('Act: Nhập tên rồi bấm Lưu', async () => {
      await categoriesPage.editor.fill({ name });
      await categoriesPage.editor.save();
    });
    await test.step('Assert: Thông báo lưu, popup đóng, dòng mới đúng giá trị mặc định', async () => {
      await expect(categoriesPage.toast('Đã lưu'), 'Phải hiện thông báo "Đã lưu"').toBeVisible();
      await expect(categoriesPage.editor.dialog, 'Popup phải đóng sau khi lưu').toBeHidden();
      await expect(categoriesPage.row(name), 'Dòng mới phải có trong bảng').toBeVisible();
      await expect(categoriesPage.cell(name, 'ID'), 'Cột ID phải có mã').not.toBeEmpty();
      await expect(categoriesPage.cell(name, 'Số danh mục con'), 'Danh mục mới chưa có con').toHaveText('0');
      await expect(categoriesPage.cell(name, 'Số tem'), 'Danh mục mới chưa có tem').toHaveText('0');
      await expect(categoriesPage.cell(name, 'Thứ tự hiển thị'), 'Thứ tự hiển thị mặc định là 0').toHaveText('0');
      await expect(categoriesPage.statusTag(name), 'Trạng thái mặc định là Hiển thị').toHaveText('Hiển thị');
      await expect.soft(categoriesPage.dataRows.first(), 'REQ-CAT-02: danh mục mới tạo phải nằm ĐẦU bảng').toContainText(name);
    });
  });

  test('Tạo danh mục cha với đầy đủ các trường', { tag: SMOKE }, async ({ categoriesPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_012',
      description: 'Tạo danh mục cha nhập đủ tên, mô tả, thứ tự 5 và tắt Hiển thị: dòng mới nằm đầu bảng, hiện đúng mô tả, thứ tự 5, trạng thái Tạm ẩn.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    const name = categoryData.name('Tem Động Vật', '012');
    const description = 'Tem in hình động vật quý hiếm';
    await test.step('Arrange: Mở popup thêm danh mục', async () => {
      await categoriesPage.open();
      await categoriesPage.openCreate();
    });
    await test.step('Act: Nhập đủ các trường, tắt Hiển thị rồi bấm Lưu', async () => {
      await categoriesPage.editor.fill({ name, description, sortOrder: 5, active: false });
      await categoriesPage.editor.save();
    });
    await test.step('Assert: Dòng mới đúng mô tả, thứ tự và trạng thái', async () => {
      await expect(categoriesPage.toast('Đã lưu'), 'Phải hiện thông báo "Đã lưu"').toBeVisible();
      await expect(categoriesPage.editor.dialog, 'Popup phải đóng sau khi lưu').toBeHidden();
      await expect(categoriesPage.cell(name, 'Tên danh mục'), 'Mô tả phải hiện dưới tên').toContainText(description);
      await expect(categoriesPage.cell(name, 'Thứ tự hiển thị'), 'Thứ tự hiển thị phải là 5 như đã nhập').toHaveText('5');
      await expect(categoriesPage.statusTag(name), 'Đã tắt Hiển thị nên trạng thái phải là Tạm ẩn').toHaveText('Tạm ẩn');
      await expect.soft(categoriesPage.dataRows.first(), 'REQ-CAT-02: danh mục mới tạo phải nằm ĐẦU bảng').toContainText(name);
    });
  });

  test('Bấm vào tên danh mục mở trang chi tiết với bố cục đầy đủ', { tag: SMOKE }, async ({ categoriesPage, categoryDetailPage, categoryData, page }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_013',
      description: 'Bấm tên danh mục ở danh sách thì mở trang chi tiết có breadcrumb, nút quay lại, tên, nút Sửa/Xoá, khối thông tin 5 mục và thẻ Danh mục con.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    const name = categoryData.name('Tem Phong Cảnh', '013');
    let id = '';
    await test.step('Arrange: Tạo danh mục cha và mở danh sách', async () => {
      id = await categoryData.create({ name });
      await categoriesPage.open();
    });
    await test.step('Act: Bấm vào tên danh mục', async () => {
      await categoriesPage.openDetail(name);
      await categoryDetailPage.waitLoaded(name);
    });
    await test.step('Assert: URL và bố cục trang chi tiết', async () => {
      await expect(page, 'URL phải là /categories/<ID>').toHaveURL(new RegExp(`/categories/${id}$`));
      await expect(categoryDetailPage.breadcrumbListLink, 'Breadcrumb phải có "Danh mục tem"').toBeVisible();
      await expect(categoryDetailPage.breadcrumbCurrent(name), 'Breadcrumb phải có tên danh mục').toBeVisible();
      await expect(categoryDetailPage.backButton, 'Phải có nút quay lại').toBeVisible();
      await expect(categoryDetailPage.title, 'Tiêu đề thẻ phải là tên danh mục').toHaveText(name);
      await expect(categoryDetailPage.editButton, 'Phải có nút Sửa').toBeVisible();
      await expect(categoryDetailPage.deleteButton, 'Phải có nút Xoá').toBeVisible();
      for (const label of ['Mô tả', 'Trạng thái', 'Thứ tự hiển thị', 'Số tem gắn trực tiếp', 'Số danh mục con'] as const) {
        await expect(categoryDetailPage.info(label), `Khối thông tin phải có "${label}"`).toBeVisible();
      }
      await expect(categoryDetailPage.childrenTitle, 'Phải có thẻ "Danh mục con"').toBeVisible();
      await expect(categoryDetailPage.addChildButton, 'Phải có nút "Thêm danh mục con"').toBeVisible();
    });
  });

  test('Bấm vào vùng trống của dòng cũng mở trang chi tiết', { tag: REGRESSION }, async ({ categoriesPage, categoryDetailPage, categoryData, page }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_014',
      description: 'Đưa chuột lên dòng thì con trỏ thành bàn tay; bấm vào ô Thứ tự hiển thị của dòng cũng mở trang chi tiết.',
      severity: 'normal',
      tags: ['regression', 'categories'],
    });
    const name = categoryData.name('Tem Phong Cảnh', '014');
    let id = '';
    await test.step('Arrange: Tạo danh mục cha và mở danh sách', async () => {
      id = await categoryData.create({ name });
      await categoriesPage.open();
    });
    await test.step('Act: Đưa chuột lên dòng danh mục', async () => {
      await categoriesPage.hoverRow(name);
    });
    await test.step('Assert: Con trỏ chuột đổi thành hình bàn tay', async () => {
      await expect(categoriesPage.row(name), 'Con trỏ trên dòng phải là hình bàn tay').toHaveCSS('cursor', 'pointer');
    });
    await test.step('Act: Bấm vào ô Thứ tự hiển thị của dòng', async () => {
      await categoriesPage.clickCell(name, 'Thứ tự hiển thị');
    });
    await test.step('Assert: Mở trang chi tiết của danh mục', async () => {
      await expect(page, 'URL phải là /categories/<ID>').toHaveURL(new RegExp(`/categories/${id}$`));
      await expect(categoryDetailPage.title, 'Trang chi tiết phải đúng danh mục').toHaveText(name);
    });
  });

  test('Trang chi tiết hiển thị đúng dữ liệu đã nhập khi tạo', { tag: SMOKE }, async ({ categoryDetailPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_015',
      description: 'Danh mục có mô tả, thứ tự 5, Tạm ẩn thì trang chi tiết hiện đúng các giá trị đó; Số tem gắn trực tiếp và Số danh mục con đều 0.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    const name = categoryData.name('Tem Động Vật', '015');
    let id = '';
    await test.step('Arrange: Tạo danh mục đầy đủ trường, Tạm ẩn', async () => {
      id = await categoryData.create({ name, description: 'Tem in hình động vật quý hiếm', sortOrder: 5, active: false });
    });
    await test.step('Act: Mở trang chi tiết danh mục', async () => {
      await categoryDetailPage.open(id, name);
    });
    await test.step('Assert: Khối thông tin khớp dữ liệu đã tạo', async () => {
      await expect(categoryDetailPage.info('Mô tả'), 'Mô tả phải đúng nội dung đã tạo')
        .toHaveText(/Mô tả\s*:?\s*Tem in hình động vật quý hiếm/);
      await expect(categoryDetailPage.info('Trạng thái'), 'Danh mục tạo ở trạng thái tắt nên phải là Tạm ẩn')
        .toHaveText(/Trạng thái\s*:?\s*Tạm ẩn/);
      await expect(categoryDetailPage.info('Thứ tự hiển thị'), 'Thứ tự hiển thị phải là 5 như đã tạo')
        .toHaveText(/Thứ tự hiển thị\s*:?\s*5/);
      await expect(categoryDetailPage.info('Số tem gắn trực tiếp'), 'Danh mục mới chưa gắn tem nào')
        .toHaveText(/Số tem gắn trực tiếp\s*:?\s*0/);
      await expect(categoryDetailPage.info('Số danh mục con'), 'Danh mục mới chưa có danh mục con')
        .toHaveText(/Số danh mục con\s*:?\s*0/);
    });
  });

  test('Danh mục không có mô tả thì trang chi tiết hiện dấu gạch', { tag: REGRESSION }, async ({ categoryDetailPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_016',
      description: 'Danh mục không nhập mô tả thì mục Mô tả ở trang chi tiết hiện "—", không để trống.',
      severity: 'minor',
      tags: ['regression', 'categories'],
    });
    const name = categoryData.name('Tem Phong Cảnh', '016');
    let id = '';
    await test.step('Arrange: Tạo danh mục không có mô tả', async () => {
      id = await categoryData.create({ name });
    });
    await test.step('Act: Mở trang chi tiết danh mục', async () => {
      await categoryDetailPage.open(id, name);
    });
    await test.step('Assert: Mục Mô tả hiện "—"', async () => {
      await expect(categoryDetailPage.info('Mô tả'), 'Mô tả trống phải hiện "—"').toHaveText(/Mô tả\s*:?\s*—/);
    });
  });

  test('Bảng danh mục con rỗng hiển thị đúng cột và thông báo', { tag: SMOKE }, async ({ categoryDetailPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_017',
      description: 'Danh mục cha chưa có con thì bảng Danh mục con có 6 cột đúng thứ tự và hiện "Chưa có danh mục con nào".',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    const name = categoryData.name('Tem Phong Cảnh', '017');
    let id = '';
    await test.step('Arrange: Tạo danh mục cha chưa có con', async () => {
      id = await categoryData.create({ name });
    });
    await test.step('Act: Mở trang chi tiết danh mục', async () => {
      await categoryDetailPage.open(id, name);
    });
    await test.step('Assert: 6 cột đúng thứ tự và thông báo rỗng', async () => {
      await expect(categoryDetailPage.childColumnHeaders, 'Bảng con phải có 6 cột đúng thứ tự').toHaveText([...CHILD_COLUMNS]);
      await expect(categoryDetailPage.emptyChildrenText, 'Phải hiện "Chưa có danh mục con nào"').toBeVisible();
    });
  });

  test('Popup thêm danh mục con có đúng tiêu đề và giá trị mặc định', { tag: SMOKE }, async ({ categoryDetailPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_018',
      description: 'Bấm "Thêm danh mục con" thì popup tiêu đề "Thêm danh mục con" mở ra với Tên trống, Mô tả trống, Thứ tự 0, công tắc bật.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    const name = categoryData.name('Tem Phong Cảnh', '018');
    let id = '';
    await test.step('Arrange: Mở trang chi tiết một danh mục cha', async () => {
      id = await categoryData.create({ name });
      await categoryDetailPage.open(id, name);
    });
    const editor = await test.step('Act: Bấm Thêm danh mục con', () => categoryDetailPage.openAddChild());
    await test.step('Assert: Tiêu đề và giá trị mặc định', async () => {
      await expect(editor.titled('Thêm danh mục con'), 'Tiêu đề phải là "Thêm danh mục con"').toBeVisible();
      await expect(editor.nameInput, 'Tên mặc định phải trống').toHaveValue('');
      await expect(editor.descriptionInput, 'Mô tả mặc định phải trống').toHaveValue('');
      await expect(editor.sortOrderInput, 'Thứ tự mặc định phải là 0').toHaveValue('0');
      await expect(editor.activeSwitch, 'Công tắc Hiển thị mặc định phải bật').toBeChecked();
    });
  });

  test('Tạo danh mục con thành công và hiện trong bảng con', { tag: [...SMOKE, '@critical-path'] }, async ({ categoriesPage, categoryDetailPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_019',
      description: 'Tạo danh mục con từ trang chi tiết cha: báo "Đã lưu", dòng con hiện trong bảng với Số tem 0, Thứ tự 0, Hiển thị; Số danh mục con của cha = 1.',
      severity: 'blocker',
      tags: ['smoke', 'categories', 'critical-path'],
    });
    const parent = categoryData.name('Tem Phong Cảnh', '019');
    const child = categoryData.name('Tem Vịnh Hạ Long', '019');
    await test.step('Arrange: Mở trang chi tiết danh mục cha chưa có con', async () => {
      const id = await categoryData.create({ name: parent });
      await categoryDetailPage.open(id, parent);
    });
    await test.step('Act: Thêm danh mục con chỉ với tên', async () => {
      await categoryDetailPage.openAddChild();
      await categoryDetailPage.editor.fill({ name: child });
      await categoryDetailPage.editor.save();
    });
    await test.step('Assert: Dòng con xuất hiện và số danh mục con tăng lên 1', async () => {
      await expect(categoriesPage.toast('Đã lưu'), 'Phải hiện thông báo "Đã lưu"').toBeVisible();
      await expect(categoryDetailPage.childRow(child), 'Bảng con phải có dòng mới').toBeVisible();
      await expect(categoryDetailPage.childCell(child, 'Số tem'), 'Danh mục con mới chưa có tem').toHaveText('0');
      await expect(categoryDetailPage.childCell(child, 'Thứ tự hiển thị'), 'Thứ tự mặc định của con là 0').toHaveText('0');
      await expect(categoryDetailPage.childCell(child, 'Trạng thái'), 'Trạng thái mặc định của con là Hiển thị').toHaveText('Hiển thị');
      await expect(categoryDetailPage.info('Số danh mục con'), 'Số danh mục con của cha phải là 1').toHaveText(/Số danh mục con\s*:?\s*1/);
    });
  });

  test('Cột Số danh mục con ở danh sách tăng sau khi thêm con', { tag: SMOKE }, async ({ categoriesPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_020',
      description: 'Danh mục cha có 1 danh mục con thì cột "Số danh mục con" ở trang danh sách hiện 1.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    const parent = categoryData.name('Tem Phong Cảnh', '020');
    await test.step('Arrange: Tạo danh mục cha có 1 danh mục con', async () => {
      const id = await categoryData.create({ name: parent });
      await categoryData.create({ name: categoryData.name('Tem Vịnh Hạ Long', '020'), parentId: id });
    });
    await test.step('Act: Mở trang danh sách danh mục', async () => {
      await categoriesPage.open();
    });
    await test.step('Assert: Số danh mục con của dòng cha là 1', async () => {
      await expect(categoriesPage.cell(parent, 'Số danh mục con'), 'Cột "Số danh mục con" phải là 1').toHaveText('1');
    });
  });

  test('Popup sửa danh mục cha nạp sẵn giá trị hiện tại', { tag: SMOKE }, async ({ categoriesPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_021',
      description: 'Bấm Sửa ở dòng danh mục cha thì popup "Sửa danh mục cha" mở ra với tên, mô tả, thứ tự, trạng thái hiện tại và không có ô chọn danh mục cha.',
      severity: 'critical',
      tags: ['smoke', 'categories'],
    });
    const name = categoryData.name('Tem Động Vật', '021');
    const description = 'Tem in hình động vật quý hiếm';
    await test.step('Arrange: Tạo danh mục đầy đủ trường, Tạm ẩn', async () => {
      await categoryData.create({ name, description, sortOrder: 5, active: false });
      await categoriesPage.open();
    });
    const editor = await test.step('Act: Bấm Sửa ở dòng danh mục', () => categoriesPage.openEdit(name));
    await test.step('Assert: Popup nạp đúng giá trị hiện tại', async () => {
      await expect(editor.titled('Sửa danh mục cha'), 'Tiêu đề phải là "Sửa danh mục cha"').toBeVisible();
      await expect(editor.nameInput, 'Ô Tên phải nạp sẵn tên hiện tại').toHaveValue(name);
      await expect(editor.descriptionInput, 'Ô Mô tả phải nạp sẵn mô tả hiện tại').toHaveValue(description);
      await expect(editor.sortOrderInput, 'Ô Thứ tự phải nạp sẵn giá trị 5').toHaveValue('5');
      await expect(editor.activeSwitch, 'Công tắc phải đang tắt').not.toBeChecked();
      await expect(editor.parentSelect, 'Không được có ô chọn danh mục cha').toHaveCount(0);
    });
  });

  test('Sửa tên danh mục cha và thấy tên mới ở danh sách lẫn trang chi tiết', { tag: [...SMOKE, '@critical-path'] }, async ({ categoriesPage, categoryDetailPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_022',
      description: 'Đổi tên danh mục cha rồi lưu: báo "Đã lưu", danh sách hiện tên mới, trang chi tiết có breadcrumb và tiêu đề theo tên mới.',
      severity: 'blocker',
      tags: ['smoke', 'categories', 'critical-path'],
    });
    const oldName = categoryData.name('Tem Phong Cảnh', '022');
    const newName = categoryData.name('Tem Thắng Cảnh', '022');
    await test.step('Arrange: Tạo danh mục cha và mở danh sách', async () => {
      await categoryData.create({ name: oldName });
      await categoriesPage.open();
    });
    await test.step('Act: Sửa tên danh mục rồi lưu', async () => {
      await categoriesPage.openEdit(oldName);
      await categoriesPage.editor.fill({ name: newName });
      await categoriesPage.editor.save();
    });
    await test.step('Assert: Danh sách hiện tên mới', async () => {
      await expect(categoriesPage.toast('Đã lưu'), 'Phải hiện thông báo "Đã lưu"').toBeVisible();
      await expect(categoriesPage.row(newName), 'Danh sách phải hiện tên mới').toBeVisible();
      await expect(categoriesPage.row(oldName), 'Tên cũ không còn trong danh sách').toHaveCount(0);
    });
    await test.step('Act: Mở trang chi tiết bằng tên mới', async () => {
      await categoriesPage.openDetail(newName);
    });
    await test.step('Assert: Trang chi tiết hiện tên mới', async () => {
      await expect(categoryDetailPage.breadcrumbCurrent(newName), 'Breadcrumb phải hiện tên mới').toBeVisible();
      await expect(categoryDetailPage.title, 'Tiêu đề trang chi tiết phải là tên mới').toHaveText(newName);
    });
  });

  test('Xoá danh mục cha không có con và không có tem', { tag: [...SMOKE, '@critical-path'] }, async ({ categoriesPage, categoryData }) => {
    await reportMeta({
      tcId: 'DSPEN_CAT_TC_023',
      description: 'Bấm Xoá ở danh mục cha không con, không tem: hiện hộp hỏi lại đúng tên; bấm Đồng ý thì báo "Đã xoá" và dòng biến mất.',
      severity: 'blocker',
      tags: ['smoke', 'categories', 'critical-path'],
    });
    const name = categoryData.name('Tem Xoá', '023');
    await test.step('Arrange: Tạo danh mục cha không con, không tem', async () => {
      await categoryData.create({ name });
      await categoriesPage.open();
    });
    await test.step('Act: Bấm Xoá ở dòng danh mục', async () => {
      await categoriesPage.askDelete(name);
    });
    await test.step('Assert: Hộp hỏi lại nêu đúng tên, có nút Không và Đồng ý', async () => {
      await expect(categoriesPage.deleteConfirm(name), 'Hộp hỏi lại phải nêu đúng tên danh mục').toBeVisible();
      await expect(categoriesPage.deleteCancelButton(name), 'Hộp hỏi lại phải có nút "Không"').toBeVisible();
      await expect(categoriesPage.deleteConfirmButton(name), 'Hộp hỏi lại phải có nút "Đồng ý"').toBeVisible();
    });
    await test.step('Act: Bấm Đồng ý', async () => {
      await categoriesPage.confirmDelete(name);
    });
    await test.step('Assert: Thông báo đã xoá và dòng biến mất', async () => {
      await expect(categoriesPage.toast('Đã xoá'), 'Phải hiện thông báo "Đã xoá"').toBeVisible();
      await expect(categoriesPage.row(name), 'Dòng đã xoá không còn trong bảng').toHaveCount(0);
    });
  });
});
