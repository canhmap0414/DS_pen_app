import { allure } from 'allure-playwright';
import { test, expect } from '../../fixtures/base.fixture';
import { env } from '../../utils/env.config';
import { TestData } from '../../utils/test-data';
import invalidCases from '../../../test-data/login-invalid.json';

const loginUrl = new RegExp(env.loginPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

type CredentialKind = 'valid' | 'random';

function resolveUsername(kind: CredentialKind, testName: string): string {
  return kind === 'valid' ? env.username : TestData.username(testName);
}

function resolvePassword(kind: CredentialKind, testName: string): string {
  return kind === 'valid' ? env.password : TestData.password(testName);
}

test.describe('Đăng nhập', () => {
  test('Đăng nhập thành công với tài khoản hợp lệ', { tag: ['@smoke', '@login'] }, async ({ page, loginPage }) => {
    await allure.description(
      'Kiểm tra người dùng đăng nhập bằng tài khoản và mật khẩu hợp lệ '
      + 'thì được chuyển khỏi trang đăng nhập.',
    );
    await allure.severity('blocker');
    await allure.tags('smoke', 'login');
    await allure.label('testId', 'DEMO_LOGIN_TC_001');

    await test.step('Arrange: Mở trang đăng nhập', async () => {
      await loginPage.open();
    });

    await test.step('Act: Đăng nhập bằng tài khoản test hợp lệ', async () => {
      await loginPage.login(env.username, env.password);
    });

    await test.step('Assert: Hệ thống chuyển khỏi trang đăng nhập', async () => {
      await expect(page, 'Sau khi đăng nhập hợp lệ, URL phải rời khỏi trang đăng nhập')
        .not.toHaveURL(loginUrl);
      await expect(loginPage.loginButton, 'Nút Đăng nhập không còn hiển thị sau khi đăng nhập')
        .toBeHidden();
    });
  });

  for (const data of invalidCases) {
    test(data.title, { tag: ['@regression', '@login'] }, async ({ page, loginPage }) => {
      await allure.description(data.description);
      await allure.severity('critical');
      await allure.tags('regression', 'login');
      await allure.label('testId', data.tcId);

      const username = resolveUsername(data.username as CredentialKind, 'loginInvalid');
      const password = resolvePassword(data.password as CredentialKind, 'loginInvalid');

      await test.step('Arrange: Mở trang đăng nhập', async () => {
        await loginPage.open();
      });

      await test.step('Act: Đăng nhập bằng thông tin không hợp lệ', async () => {
        await loginPage.login(username, password);
      });

      await test.step('Assert: Người dùng vẫn ở trang đăng nhập', async () => {
        await expect(page, 'Thông tin không hợp lệ thì URL phải giữ nguyên ở trang đăng nhập')
          .toHaveURL(loginUrl);
        await expect(loginPage.loginButton, 'Nút Đăng nhập vẫn hiển thị để người dùng thử lại')
          .toBeVisible();
      });
    });
  }
});
