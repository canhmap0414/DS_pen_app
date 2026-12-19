import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { CategoriesPage } from '../pages/categories.page';
import { CategoryDetailPage } from '../pages/category-detail.page';
import { UsersPage } from '../pages/users.page';
import { UserCreatePage } from '../pages/user-create.page';
import { UserDetailPage } from '../pages/user-detail.page';
import { CategoryApi, CategoryInput } from '../api/category.api';
import { UserApi, UserInput } from '../api/user.api';
import { attachFinalScreenshot } from '../utils/screenshot.util';
import { env } from '../utils/env.config';
import { logger } from '../utils/logger';
import { TestData } from '../utils/test-data';

/** Dữ liệu danh mục của một test — tên sinh ra ở đây đều được dọn sau test */
export interface CategoryData {
  name(label: string, tcNo: string): string;
  create(input: CategoryInput): Promise<string>;
}

/** Dữ liệu người dùng của một test — hệ thống không có chức năng xoá nên dữ liệu ở lại, nhận ra bằng tiền tố `auto_` */
export interface UserData {
  identity(label: string, tcNo: string): { email: string; username: string };
  missingKeyword(): string;
  create(input: UserInput): Promise<string>;
}

type Pages = {
  loginPage: LoginPage;
  categoriesPage: CategoriesPage;
  categoryDetailPage: CategoryDetailPage;
  usersPage: UsersPage;
  userCreatePage: UserCreatePage;
  userDetailPage: UserDetailPage;
};

type Data = {
  categoryData: CategoryData;
  userData: UserData;
};

type Session = {
  adminSession: void;
};

type AutoFixtures = {
  finalScreenshot: void;
};

export const test = base.extend<Pages & Session & Data & AutoFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  /**
   * Đăng nhập admin qua giao diện — một lần cho mỗi test, dùng chung cho mọi trang quản trị.
   * Có hạn thời gian riêng: lúc mọi luồng cùng khởi động, đăng nhập mất tới 17s và ăn hết thời gian của thân test.
   */
  adminSession: [
    async ({ loginPage }, use) => {
      await loginPage.loginAsAdmin();
      await use();
    },
    { timeout: 60_000 },
  ],

  categoriesPage: async ({ page, adminSession }, use) => {
    void adminSession;
    await use(new CategoriesPage(page));
  },

  categoryDetailPage: async ({ page, adminSession }, use) => {
    void adminSession;
    await use(new CategoryDetailPage(page));
  },

  usersPage: async ({ page, adminSession }, use) => {
    void adminSession;
    await use(new UsersPage(page));
  },

  userCreatePage: async ({ page, adminSession }, use) => {
    void adminSession;
    await use(new UserCreatePage(page));
  },

  userDetailPage: async ({ page, adminSession }, use) => {
    void adminSession;
    await use(new UserDetailPage(page));
  },

  userData: async ({ request }, use) => {
    await use({
      identity: (label, tcNo) => TestData.userIdentity(label, tcNo),
      missingKeyword: () => TestData.code('khong_ton_tai'),
      create: async (input) => {
        const api = await UserApi.login(request, env.username, env.password);
        return api.create(input);
      },
    });
  },

  categoryData: async ({ request }, use) => {
    const api = await CategoryApi.login(request, env.username, env.password);
    const names: string[] = [];
    await use({
      name: (label, tcNo) => {
        const name = TestData.categoryName(label, tcNo);
        names.push(name);
        return name;
      },
      create: (input) => api.create(input),
    });
    await api.removeByNames(names);
  },

  /** Tự chạy cho MỌI test: ghi log vào/ra và đính ảnh trạng thái cuối (cả PASS lẫn FAIL) */
  finalScreenshot: [
    async ({ page }, use, testInfo) => {
      logger.info(`BẮT ĐẦU ${testInfo.title}`);
      await use();
      await attachFinalScreenshot(page, testInfo);
      logger.info(`KẾT THÚC ${testInfo.title} — ${testInfo.status}`);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
