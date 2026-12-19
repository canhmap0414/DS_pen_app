import * as dotenv from 'dotenv';

dotenv.config();

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Thiếu biến môi trường bắt buộc: ${key}. Kiểm tra file .env (mẫu ở .env.example)`);
  }
  return value;
}

/**
 * Biến bắt buộc đọc lười (getter) — `playwright test --list` và typecheck
 * vẫn chạy được khi chưa có .env; thiếu biến chỉ báo lỗi lúc test thật sự dùng tới.
 */
export const env = {
  get baseURL(): string {
    return required('BASE_URL');
  },
  get username(): string {
    return required('TEST_USERNAME');
  },
  get password(): string {
    return required('TEST_PASSWORD');
  },
  loginPath: process.env.LOGIN_PATH ?? '/login',
  headless: process.env.HEADLESS !== 'false',
  workers: Number(process.env.WORKERS ?? 5),
  timeout: Number(process.env.TIMEOUT ?? 30_000),
  logLevel: process.env.LOG_LEVEL ?? 'info',
};
