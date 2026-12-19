import { test, expect } from '../../fixtures/base.fixture';
import { reportMeta } from '../../utils/report-meta';

const REGRESSION = ['@regression', '@users'];
const VALID_PASSWORD = 'Test@1234';

test.describe('Người dùng — Validation form thêm mới (V2)', () => {
  test('Bỏ trống toàn bộ form thì báo lỗi ở đủ 4 trường bắt buộc', { tag: REGRESSION }, async ({ userCreatePage, page }) => {
    await reportMeta({
      tcId: 'DSPEN_USER_TC_007',
      description: 'Không nhập gì mà bấm Lưu thì 4 trường bắt buộc báo lỗi đúng câu dưới đúng ô, 3 trường còn lại không báo lỗi, không tạo người dùng.',
      severity: 'critical',
      tags: ['regression', 'users'],
    });
    await test.step('Arrange: Mở trang thêm người dùng', async () => {
      await userCreatePage.open();
    });
    await test.step('Act: Bấm Lưu khi chưa nhập gì', async () => {
      await userCreatePage.save();
    });
    await test.step('Assert: Đúng 4 câu lỗi dưới đúng 4 ô', async () => {
      const expected = [
        { input: userCreatePage.emailInput, message: 'Vui lòng nhập email' },
        { input: userCreatePage.usernameInput, message: 'Vui lòng nhập tên người dùng' },
        { input: userCreatePage.passwordInput, message: 'Vui lòng nhập mật khẩu' },
        { input: userCreatePage.passwordConfirmInput, message: 'Vui lòng nhập lại mật khẩu' },
      ];
      await expect(userCreatePage.errorMessages, 'Chỉ được có đúng 4 câu lỗi').toHaveText(expected.map((e) => e.message));
      for (const { input, message } of expected) {
        await expect(input, `Câu "${message}" phải gắn với đúng ô`).toHaveAccessibleDescription(message);
      }
    });
    await test.step('Assert: Không tạo người dùng', async () => {
      await expect(page, 'Phải vẫn ở trang thêm người dùng').toHaveURL(/\/users\/new$/);
      await expect(userCreatePage.toast('Đã tạo người dùng'), 'Không được báo tạo thành công').toBeHidden();
    });
  });

  test('Email sai định dạng bị chặn', { tag: REGRESSION }, async ({ userCreatePage, userData, page }) => {
    await reportMeta({
      tcId: 'DSPEN_USER_TC_008',
      description: 'Sáu kiểu email sai định dạng đều bị chặn với câu "Email không hợp lệ" dưới ô Email, các ô khác không báo lỗi.',
      severity: 'critical',
      tags: ['regression', 'users'],
    });
    await test.step('Arrange: Mở form, nhập sẵn tên và mật khẩu hợp lệ', async () => {
      const { username } = userData.identity('Auto Email Sai', '008');
      await userCreatePage.open();
      await userCreatePage.fillAccount({ username, password: VALID_PASSWORD });
    });
    const variants = [
      { code: 'a', label: 'thiếu @', email: 'abc' },
      { code: 'b', label: 'thiếu tên miền', email: 'abc@' },
      { code: 'c', label: 'thiếu phần trước @', email: '@auto.test' },
      { code: 'd', label: 'hai dấu @', email: 'a@b@auto.test' },
      { code: 'e', label: 'có khoảng trắng ở giữa', email: 'auto user@auto.test' },
      { code: 'f', label: 'tên miền thiếu đuôi', email: 'abc@auto' },
    ];
    for (const { code, label, email } of variants) {
      await test.step(`Act: ${code} — Nhập email ${label} rồi lưu`, async () => {
        await userCreatePage.fillEmail(email);
        await userCreatePage.save();
      });
      await test.step(`Assert: ${code} — Báo "Email không hợp lệ" và không lưu`, async () => {
        await expect(userCreatePage.errorMessages, `[${code}] Chỉ được có lỗi của ô Email`).toHaveText(['Email không hợp lệ']);
        await expect(userCreatePage.emailInput, `[${code}] Câu lỗi phải gắn với ô Email`).toHaveAccessibleDescription('Email không hợp lệ');
        await expect(page, `[${code}] Phải vẫn ở trang thêm người dùng`).toHaveURL(/\/users\/new$/);
      });
      // Không xoá thì câu lỗi của biến thể trước còn đó, biến thể sau xanh giả
      await test.step(`Arrange: ${code} — Xoá ô Email, câu lỗi cũ biến mất`, async () => {
        await userCreatePage.fillEmail('');
        await expect(userCreatePage.errorMessages, `[${code}] Lỗi cũ phải được thay`).toHaveText(['Vui lòng nhập email']);
      });
    }
  });

  test('Mật khẩu ngoài khoảng 8–72 ký tự bị chặn', { tag: REGRESSION }, async ({ userCreatePage, userData, page }) => {
    await reportMeta({
      tcId: 'DSPEN_USER_TC_009',
      description: 'Mật khẩu 7 ký tự và 73 ký tự đều bị chặn với câu "Mật khẩu phải từ 8 đến 72 ký tự"; ô nhập lại khớp nên không báo lỗi.',
      severity: 'critical',
      tags: ['regression', 'boundary', 'users'],
    });
    const message = 'Mật khẩu phải từ 8 đến 72 ký tự';
    await test.step('Arrange: Mở form, nhập sẵn email và tên hợp lệ', async () => {
      await userCreatePage.open();
      await userCreatePage.fillAccount(userData.identity('Auto Mật Khẩu', '009'));
    });
    const variants = [
      { code: 'a', label: '7 ký tự', password: 'Aa1@xyz' },
      { code: 'b', label: '73 ký tự', password: `${'Aa1@'.repeat(18)}A` },
    ];
    for (const { code, label, password } of variants) {
      await test.step(`Act: ${code} — Nhập mật khẩu ${label} rồi lưu`, async () => {
        await userCreatePage.fillPasswords(password);
        await userCreatePage.save();
      });
      await test.step(`Assert: ${code} — Báo sai độ dài và không lưu`, async () => {
        await expect(userCreatePage.errorMessages, `[${code}] Chỉ được có lỗi độ dài mật khẩu`).toHaveText([message]);
        await expect(userCreatePage.passwordInput, `[${code}] Câu lỗi phải gắn với ô Mật khẩu`).toHaveAccessibleDescription(message);
        await expect(page, `[${code}] Phải vẫn ở trang thêm người dùng`).toHaveURL(/\/users\/new$/);
      });
      await test.step(`Arrange: ${code} — Xoá 2 ô mật khẩu, câu lỗi cũ biến mất`, async () => {
        await userCreatePage.fillPasswords('');
        await expect(userCreatePage.errorMessages, `[${code}] Lỗi cũ phải được thay`)
          .toHaveText(['Vui lòng nhập mật khẩu', 'Vui lòng nhập lại mật khẩu']);
      });
    }
  });

  test('Không tạo được người dùng có email đã tồn tại', { tag: REGRESSION }, async ({ usersPage, userCreatePage, userData, page }) => {
    await reportMeta({
      tcId: 'DSPEN_USER_TC_010',
      description: 'Dùng lại email đã có (giống hệt hoặc viết hoa) thì báo "Email này đã được sử dụng", form giữ dữ liệu, danh sách vẫn chỉ có người dùng tạo trước.',
      severity: 'critical',
      tags: ['regression', 'users'],
    });
    const original = userData.identity('Auto Người Trước', '010');
    const duplicateName = userData.identity('Auto Trùng', '010').username;
    await test.step('Arrange: Đã có người dùng dùng email này', async () => {
      await userData.create({ ...original, password: VALID_PASSWORD });
    });
    const variants = [
      { code: 'a', label: 'giống hệt', email: original.email },
      { code: 'b', label: 'viết hoa', email: original.email.toUpperCase() },
    ];
    for (const { code, label, email } of variants) {
      await test.step(`Act: ${code} — Tạo người dùng với email ${label}`, async () => {
        await userCreatePage.open();
        await userCreatePage.fillAccount({ email, username: duplicateName, password: VALID_PASSWORD });
        await userCreatePage.save();
      });
      await test.step(`Assert: ${code} — Báo trùng email, ở lại form và giữ dữ liệu`, async () => {
        await expect(userCreatePage.toast('Email này đã được sử dụng'), `[${code}] Phải báo email đã được sử dụng`).toBeVisible();
        await expect(page, `[${code}] Phải vẫn ở trang thêm người dùng`).toHaveURL(/\/users\/new$/);
        await expect(userCreatePage.emailInput, `[${code}] Email đã nhập phải còn nguyên`).toHaveValue(email);
        await expect(userCreatePage.usernameInput, `[${code}] Tên đã nhập phải còn nguyên`).toHaveValue(duplicateName);
      });
    }
    await test.step('Act: Tìm email này trên danh sách', async () => {
      await usersPage.open();
      await usersPage.searchByEnter(original.email);
    });
    await test.step('Assert: Chỉ có 1 người dùng, tên của người tạo trước', async () => {
      await expect(usersPage.totalOf(1), 'Phải chỉ có 1 người dùng mang email này').toBeVisible();
      await expect(usersPage.cell(original.email, 'Người dùng'), 'Tên phải là của người tạo trước').toContainText(original.username);
    });
  });

  // Đang ĐỎ vì bug của app, không phải lỗi script — user xác nhận là bug 19-12-2026 (docs/bugs/users/web)
  test('Nhấn Enter trong ô Ngày sinh chỉ chốt ngày, không gửi form', { tag: REGRESSION }, async ({ userCreatePage, userData, page }) => {
    await reportMeta({
      tcId: 'DSPEN_USER_TC_011',
      description: 'Đã nhập đủ 4 trường bắt buộc, gõ ngày sinh rồi nhấn Enter thì ngày được nhận và form vẫn mở để nhập tiếp, không được tạo người dùng.',
      severity: 'critical',
      tags: ['regression', 'users'],
    });
    await test.step('Arrange: Mở form và nhập đủ 4 trường bắt buộc', async () => {
      await userCreatePage.open();
      await userCreatePage.fillAccount({ ...userData.identity('Auto Enter', '011'), password: VALID_PASSWORD });
    });
    const submitted = await test.step('Act: Gõ ngày sinh rồi nhấn Enter', () =>
      userCreatePage.typeBirthDateAndEnter('15/08/1995'));
    await test.step('Assert: Form chưa bị gửi, ngày sinh đã nhận', async () => {
      expect(submitted, 'REQ-USER-16: nhấn Enter trong ô Ngày sinh không được gửi form').toBe(false);
      await expect(page, 'Phải vẫn ở trang thêm người dùng').toHaveURL(/\/users\/new$/);
      await expect(userCreatePage.birthDateInput, 'Ô Ngày sinh phải là 15/08/1995').toHaveValue('15/08/1995');
    });
  });
});
