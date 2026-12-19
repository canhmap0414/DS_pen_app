import { APIRequestContext } from '@playwright/test';

/** Lấy token đăng nhập để dựng dữ liệu qua API — chỉ dùng cho Arrange/teardown */
export async function loginForToken(request: APIRequestContext, email: string, password: string): Promise<string> {
  const res = await request.post('/api/v1/auth/login', { data: { email, password } });
  if (!res.ok()) throw new Error(`Đăng nhập API để dựng dữ liệu thất bại: ${res.status()}`);
  return ((await res.json()) as { token: string }).token;
}
