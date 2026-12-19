# Playwright + TypeScript Automation Framework

Framework automation web dùng Playwright Test, POM, Allure 3, chạy song song mặc định 5 luồng.

## ⚠️ Việc cần làm trước khi chạy test

1. **Tạo `.env`** từ `.env.example` và điền `BASE_URL`, `LOGIN_PATH`, `TEST_USERNAME`, `TEST_PASSWORD`.
2. **Thay locator placeholder** — các file sau chứa locator `⚠️ PLACEHOLDER` chưa inspect DOM:
   - `src/pages/login.page.ts` — `usernameInput`, `passwordInput`, `loginButton`

   Inspect trang thật bằng Playwright MCP hoặc chạy `/generate-locator`, rồi thay.
3. **Đổi tiền tố TC ID** `DEMO_LOGIN_TC_xxx` (trong `login.spec.ts` và `test-data/login-invalid.json`) sang tiền tố thật của hệ thống, VD `CRM_LOGIN_TC_001`.

## Yêu cầu

| Công cụ | Phiên bản |
|---|---|
| Node.js | ≥ 20 (đã kiểm trên 24) |
| Java | **Không cần** — Allure 3 chạy thuần Node |

## Cài đặt

```bash
npm install
npx playwright install chromium
cp .env.example .env      # Windows: copy .env.example .env
```

## Chạy test

| Lệnh | Việc |
|---|---|
| `npm test` | Chạy toàn bộ (headless theo `.env`, 5 luồng) |
| `npm run test:headed` | Mở browser thật — dùng khi debug |
| `npm run test:smoke` | Chỉ test gắn tag `@smoke` |
| `npm run test:list` | Liệt kê test, không chạy |
| `npm run typecheck` | Kiểm tra TypeScript |
| `npm run report` | Sinh + mở Allure report |
| `npm run report:html` | Mở HTML report của Playwright |

Đổi số luồng: sửa `WORKERS` trong `.env` (hoặc `WORKERS=2 npm test`), **không** sửa `playwright.config.ts`.

## Cấu trúc

```text
├── playwright.config.ts      # viewport 1920×1080, parallel, reporter → reports/
├── allurerc.mjs              # output Allure → reports/allure-report
├── .env.example              # mẫu biến môi trường (không chứa credentials)
├── src/
│   ├── pages/                # Page Object — locator + hành vi người dùng
│   │   ├── base.page.ts      # goto · clickWhenReady · fillField · textOf · waitForUrl
│   │   └── login.page.ts
│   ├── fixtures/
│   │   └── base.fixture.ts   # inject Page Object + tự đính ảnh cuối MỌI test
│   ├── utils/
│   │   ├── env.config.ts     # đọc .env, biến bắt buộc báo lỗi rõ ràng
│   │   ├── logger.ts         # winston → reports/logs/test-execution.log
│   │   ├── test-data.ts      # sinh data unique + traceable
│   │   └── screenshot.util.ts
│   └── tests/<feature>/*.spec.ts
├── test-data/                # data ngoài cho data-driven test
├── .github/workflows/playwright.yml
└── reports/                  # TOÀN BỘ output (git-ignored)
```

## Quy ước

- **Page class**: `<tên>.page.ts`, class `<Tên>Page` kế thừa `BasePage`; locator khai ở đầu class, không viết inline trong test. Method POM bọc `test.step` để hiện sub-step trong report.
- **Test file**: `<tên>.spec.ts` kebab-case, import `test`/`expect` từ `src/fixtures/base.fixture.ts` (không import thẳng từ `@playwright/test` — sẽ mất ảnh cuối test).
- **Mỗi test bắt buộc**: tên Tiếng Việt · `allure.description` · `allure.severity` · `allure.tags` · `allure.label('testId', ...)` · step `Arrange:` / `Act:` / `Assert:` · assertion có message.
- **Wait**: chỉ web-first assertion (`expect(...).toBeVisible()`…). Cấm `waitForTimeout`.
- **Test data**: field unique sinh qua `TestData` — dạng `auto_<testName>_<timestamp>_<hex>`.
- **Log**: dùng `logger`, không `console.log` (để report không có stdout).
- **Thêm page mới**: tạo class ở `src/pages/`, đăng ký fixture trong `base.fixture.ts`.

## CI (GitHub Actions)

Khai Secrets `BASE_URL`, `TEST_USERNAME`, `TEST_PASSWORD` (và Variable `LOGIN_PATH` nếu khác `/login`). Pipeline chạy headless, sinh Allure bằng CLI trong project, upload một artifact `reports/`.
