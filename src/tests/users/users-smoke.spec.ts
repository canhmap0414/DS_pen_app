import { test, expect } from '../../fixtures/base.fixture';
import { USER_FORM_LABELS, USER_REQUIRED_LABELS } from '../../pages/user-create.page';
import { USER_COLUMNS } from '../../pages/users.page';
import { reportMeta } from '../../utils/report-meta';

const SMOKE = ['@smoke', '@users'];

test.describe('Người dùng — Smoke (V1)', () => {
  test('Trang danh sách người dùng hiển thị đủ thành phần', { tag: SMOKE }, async ({ usersPage, page }) => {
    await reportMeta({
      tcId: 'DSPEN_USER_TC_001',
      description: 'Mở trang Người dùng từ menu trái thì thấy tiêu đề, nút thêm, ô tìm kiếm, 2 bộ lọc chưa chọn, bảng 7 cột đúng thứ tự và dòng tổng số.',
      severity: 'critical',
      tags: ['smoke', 'users'],
    });
    await test.step('Arrange: Đã đăng nhập, menu trái có mục Người dùng', async () => {
      await expect(usersPage.menuItem, 'Menu trái phải có mục "Người dùng"').toBeVisible();
    });
    await test.step('Act: Bấm mục Người dùng ở menu trái', async () => {
      await usersPage.openFromMenu();
    });
    await test.step('Assert: Trang đúng địa chỉ, mục menu được tô sáng', async () => {
      await expect(page, 'URL phải là /users').toHaveURL(/\/users$/);
      await expect(usersPage.menuItem, 'Mục "Người dùng" phải được tô sáng').toHaveClass(/ant-menu-item-selected/);
    });
    await test.step('Assert: a — Tiêu đề thẻ và nút Thêm người dùng', async () => {
      await expect(usersPage.cardTitle, 'Tiêu đề thẻ phải là "Người dùng"').toHaveText('Người dùng');
      await expect(usersPage.addButton, 'Phải có nút "Thêm người dùng"').toBeVisible();
    });
    await test.step('Assert: b, c — Ô tìm kiếm trống, hai bộ lọc chưa chọn', async () => {
      await expect(usersPage.searchInput, 'Ô tìm kiếm phải trống').toHaveValue('');
      await expect(usersPage.searchButton, 'Phải có nút kính lúp').toBeVisible();
      await expect(usersPage.roleFilter, 'Bộ lọc Vai trò phải chưa chọn').toHaveText('Vai trò');
      await expect(usersPage.statusFilter, 'Bộ lọc Trạng thái phải chưa chọn').toHaveText('Trạng thái');
    });
    await test.step('Assert: d, e — Bảng 7 cột đúng thứ tự, có dòng tổng và cỡ trang', async () => {
      await expect(usersPage.columnHeaders, 'Bảng phải có đủ 7 cột đúng thứ tự').toHaveText([...USER_COLUMNS]);
      await expect(usersPage.totalText, 'Phải có dòng "Tổng <n> người dùng" với n ≥ 1').toBeVisible();
      await expect(usersPage.pageSize, 'Cỡ trang mặc định phải là 20').toBeVisible();
    });
  });

  test('Form thêm người dùng hiển thị đúng trường và giá trị mặc định', { tag: SMOKE }, async ({ usersPage, userCreatePage, page }) => {
    await reportMeta({
      tcId: 'DSPEN_USER_TC_005',
      description: 'Form "Thêm người dùng mới" có 7 trường đúng thứ tự, chỉ 4 trường đầu có dấu bắt buộc, mọi ô đều trống, bộ đếm giới thiệu là 0 / 2000.',
      severity: 'critical',
      tags: ['smoke', 'users'],
    });
    await test.step('Arrange: Mở trang danh sách người dùng', async () => {
      await usersPage.open();
    });
    await test.step('Act: Bấm nút Thêm người dùng', async () => {
      await usersPage.openCreate();
    });
    await test.step('Assert: a — Địa chỉ, đường dẫn đầu trang và tiêu đề thẻ', async () => {
      await expect(page, 'URL phải là /users/new').toHaveURL(/\/users\/new$/);
      await expect(userCreatePage.breadcrumb, 'Đường dẫn phải là "Người dùng / Thêm người dùng mới"').toHaveText(/^Người dùng\s*\/\s*Thêm người dùng mới$/);
      await expect(userCreatePage.cardTitle, 'Tiêu đề thẻ phải là "Thêm người dùng mới"').toHaveText('Thêm người dùng mới');
    });
    await test.step('Assert: b, c — 7 trường đúng thứ tự, 4 trường đầu bắt buộc', async () => {
      await expect(userCreatePage.fieldLabels, 'Thứ tự 7 trường phải đúng').toHaveText([...USER_FORM_LABELS]);
      await expect(userCreatePage.requiredLabels, 'Chỉ 4 trường đầu có dấu *').toHaveText([...USER_REQUIRED_LABELS]);
    });
    await test.step('Assert: d — Mọi ô đều trống', async () => {
      for (const [i, input] of userCreatePage.allInputs.entries()) {
        await expect(input, `Ô "${USER_FORM_LABELS[i]}" phải trống`).toHaveValue('');
      }
      await expect(userCreatePage.birthDateInput, 'Ô Ngày sinh phải có chữ mờ').toHaveAttribute('placeholder', 'Chọn thời điểm');
      await expect(userCreatePage.bioCounter, 'Bộ đếm phải là 0 / 2000').toHaveText(/^0\s*\/\s*2000$/);
    });
    await test.step('Assert: e — Có nút Lưu và Huỷ', async () => {
      await expect(userCreatePage.saveButton, 'Phải có nút "Lưu"').toBeVisible();
      await expect(userCreatePage.cancelButton, 'Phải có nút "Huỷ"').toBeVisible();
    });
  });

  test('Thêm người dùng với đầy đủ thông tin hợp lệ thành công', { tag: SMOKE }, async ({ usersPage, userCreatePage, userDetailPage, userData, page }) => {
    await reportMeta({
      tcId: 'DSPEN_USER_TC_006',
      description: 'Nhập đủ 7 trường hợp lệ (mật khẩu đúng 8 ký tự) rồi lưu thì tạo được người dùng; danh sách và trang chi tiết hiện đúng dữ liệu vừa nhập.',
      severity: 'blocker',
      tags: ['smoke', 'critical-path', 'users'],
    });
    const { email, username } = userData.identity('Nguyễn Văn An', '006');
    await test.step('Arrange: Mở trang thêm người dùng', async () => {
      await userCreatePage.open();
    });
    await test.step('Act: Nhập tài khoản và chọn ngày sinh trên lịch', async () => {
      await userCreatePage.fillAccount({ email, username, password: 'Test@123' });
      await userCreatePage.pickBirthDate('15', '08', '1995');
    });
    await test.step('Assert: Ngày sinh đã nhận, form chưa bị gửi đi', async () => {
      await expect(userCreatePage.birthDateInput, 'Ô Ngày sinh phải là 15/08/1995').toHaveValue('15/08/1995');
      await expect(page, 'Phải vẫn ở trang thêm người dùng').toHaveURL(/\/users\/new$/);
    });
    await test.step('Act: Nhập thông tin cá nhân và lưu', async () => {
      await userCreatePage.fillProfile('Hà Nội', 'Người sưu tầm tem');
      await userCreatePage.save();
    });
    await test.step('Assert: Báo tạo thành công và về danh sách', async () => {
      await expect(userCreatePage.toast('Đã tạo người dùng'), 'Phải hiện thông báo "Đã tạo người dùng"').toBeVisible();
      await expect(page, 'Phải tự về trang /users').toHaveURL(/\/users$/);
    });
    await test.step('Act: Tìm người dùng vừa tạo', async () => {
      await usersPage.searchByEnter(email);
    });
    await test.step('Assert: Danh sách có đúng 1 dòng với dữ liệu đúng', async () => {
      await expect(usersPage.totalOf(1), 'Phải tìm thấy đúng 1 người dùng').toBeVisible();
      await expect(usersPage.cell(email, 'Người dùng'), 'Dòng phải hiện đúng tên').toContainText(username);
      await expect(usersPage.cell(email, 'Vai trò'), 'Vai trò phải là Người dùng').toHaveText('Người dùng');
      await expect(usersPage.cell(email, 'Trạng thái'), 'Trạng thái phải là Hoạt động').toHaveText('Hoạt động');
      await expect(usersPage.cell(email, 'Point'), 'Point ban đầu phải là 0').toHaveText('0');
      await expect(usersPage.cell(email, 'Đăng nhập gần nhất'), 'Chưa từng đăng nhập phải hiện —').toHaveText('—');
    });
    await test.step('Act: Mở trang chi tiết', async () => {
      await usersPage.openDetail(email);
    });
    await test.step('Assert: Trang chi tiết hiện đúng dữ liệu đã nhập', async () => {
      const expected = {
        Email: email,
        'Tên người dùng': username,
        'Ngày sinh': '15/08/1995',
        'Nơi sống': 'Hà Nội',
        'Giới thiệu': 'Người sưu tầm tem',
      };
      for (const [label, value] of Object.entries(expected)) {
        await expect(userDetailPage.value(label), `"${label}" phải đúng giá trị đã nhập`).toHaveText(value);
      }
    });
  });
});
