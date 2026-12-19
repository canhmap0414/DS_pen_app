import { test, expect } from '../../fixtures/base.fixture';
import { USER_COLUMNS, UserRole, UserStatus } from '../../pages/users.page';
import { reportMeta } from '../../utils/report-meta';

const REGRESSION = ['@regression', '@users'];
const VALID_PASSWORD = 'Test@1234';

test.describe('Người dùng — Tìm kiếm & bộ lọc (V2)', () => {
  test('Tìm đúng người dùng theo email, tên hoặc ID', { tag: REGRESSION }, async ({ usersPage, userData }) => {
    // 5 biến thể, mỗi biến thể mở lại trang — cần nhiều thời gian hơn một test thường
    test.slow();
    await reportMeta({
      tcId: 'DSPEN_USER_TC_002',
      description: 'Tìm bằng email, email viết hoa, một phần tên, ID đầy đủ, email có khoảng trắng thừa — cách nào cũng ra đúng 1 người dùng.',
      severity: 'critical',
      tags: ['regression', 'users'],
    });
    const { email, username } = userData.identity('Auto Tìm Kiếm', '002');
    const id = await test.step('Arrange: Tạo người dùng để tìm', () =>
      userData.create({ email, username, password: VALID_PASSWORD }));
    const variants = [
      { code: 'a', label: 'email đầy đủ', keyword: email },
      { code: 'b', label: 'email viết hoa', keyword: email.toUpperCase() },
      { code: 'c', label: 'một phần tên', keyword: username.replace('Auto ', '') },
      { code: 'd', label: 'ID đầy đủ', keyword: id },
      { code: 'e', label: 'email có khoảng trắng đầu và cuối', keyword: `  ${email}  ` },
    ];
    for (const { code, label, keyword } of variants) {
      await test.step(`Act: ${code} — Tìm theo ${label}`, async () => {
        await usersPage.open();
        await usersPage.searchByEnter(keyword);
      });
      await test.step(`Assert: ${code} — Chỉ còn đúng người dùng đã tạo`, async () => {
        await expect(usersPage.totalOf(1), `[${code}] Phải ghi "Tổng 1 người dùng"`).toBeVisible();
        await expect(usersPage.dataRows, `[${code}] Bảng phải còn đúng 1 dòng`).toHaveCount(1);
        await expect(usersPage.row(email), `[${code}] Dòng đó phải là ${email}`).toBeVisible();
      });
    }
  });

  test('Tìm không có kết quả hiện thông báo rỗng, xoá từ khoá thì hiện lại danh sách', { tag: REGRESSION }, async ({ usersPage, userData }) => {
    await reportMeta({
      tcId: 'DSPEN_USER_TC_003',
      description: 'Từ khoá không tồn tại thì bảng ghi "Không có người dùng nào" và ẩn phân trang; bấm nút x thì danh sách đầy đủ hiện lại.',
      severity: 'normal',
      tags: ['regression', 'users'],
    });
    await test.step('Arrange: Mở danh sách đang có người dùng', async () => {
      await usersPage.open();
      await expect(usersPage.totalText, 'Danh sách phải có ít nhất 1 người dùng').toBeVisible();
    });
    await test.step('Act: Tìm từ khoá không tồn tại', async () => {
      await usersPage.searchByButton(userData.missingKeyword());
    });
    await test.step('Assert: Bảng giữ tiêu đề, báo rỗng và ẩn phân trang', async () => {
      await expect(usersPage.emptyText, 'Phải ghi "Không có người dùng nào"').toBeVisible();
      await expect(usersPage.columnHeaders, 'Hàng tiêu đề vẫn phải đủ 7 cột').toHaveText([...USER_COLUMNS]);
      await expect(usersPage.pageSize, 'Phân trang phải ẩn').toBeHidden();
    });
    await test.step('Act: Xoá từ khoá bằng nút x', async () => {
      await usersPage.clearSearch();
    });
    await test.step('Assert: Ô tìm kiếm trống, danh sách hiện lại', async () => {
      await expect(usersPage.searchInput, 'Ô tìm kiếm phải trống').toHaveValue('');
      await expect(usersPage.totalText, 'Dòng tổng phải hiện lại với n ≥ 1').toBeVisible();
      await expect(usersPage.emptyText, 'Không còn thông báo rỗng').toBeHidden();
    });
  });

  test('Lọc theo vai trò và trạng thái chỉ hiện người dùng khớp điều kiện', { tag: REGRESSION }, async ({ usersPage, userData }) => {
    // 4 biến thể, mỗi biến thể mở lại trang — cần nhiều thời gian hơn một test thường
    test.slow();
    await reportMeta({
      tcId: 'DSPEN_USER_TC_004',
      description: 'Lọc riêng Vai trò, riêng Trạng thái và kết hợp cả hai: mọi dòng trong bảng đều mang đúng giá trị đã lọc.',
      severity: 'critical',
      tags: ['regression', 'users'],
    });
    await test.step('Arrange: Có 1 người dùng thường đang hoạt động (admin đang đăng nhập là Quản trị)', async () => {
      await userData.create({ ...userData.identity('Auto Bộ Lọc', '004'), password: VALID_PASSWORD });
    });
    const variants: { code: string; role?: UserRole; status?: UserStatus }[] = [
      { code: 'a', role: 'Quản trị' },
      { code: 'b', role: 'Người dùng' },
      { code: 'c', status: 'Hoạt động' },
      { code: 'd', role: 'Người dùng', status: 'Hoạt động' },
    ];
    for (const { code, role, status } of variants) {
      const label = [role, status].filter(Boolean).join(' + ');
      await test.step(`Act: ${code} — Lọc ${label}`, async () => {
        await usersPage.open();
        if (role) await usersPage.filterByRole(role);
        if (status) await usersPage.filterByStatus(status);
      });
      await test.step(`Assert: ${code} — Mọi dòng đều là ${label}`, async () => {
        await expect(usersPage.totalText, `[${code}] Phải có ít nhất 1 kết quả`).toBeVisible();
        if (role) {
          await expect(usersPage.roleFilter, `[${code}] Bộ lọc phải hiện "${role}"`).toContainText(role);
          await expect(usersPage.rowsWithout(role), `[${code}] Không được có dòng khác vai trò ${role}`).toHaveCount(0);
        }
        if (status) {
          await expect(usersPage.statusFilter, `[${code}] Bộ lọc phải hiện "${status}"`).toContainText(status);
          await expect(usersPage.rowsWithout(status), `[${code}] Không được có dòng khác trạng thái ${status}`).toHaveCount(0);
        }
      });
    }
  });
});
