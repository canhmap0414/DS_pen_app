import { APIRequestContext } from '@playwright/test';
import { loginForToken } from './auth.api';

export interface UserInput {
  email: string;
  username: string;
  password: string;
}

/**
 * Dựng người dùng qua API — chỉ dùng cho Arrange, hành vi cần kiểm vẫn đi qua giao diện.
 * Hệ thống không có chức năng xoá người dùng nên không dọn được sau test.
 */
export class UserApi {
  private constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  static async login(request: APIRequestContext, email: string, password: string): Promise<UserApi> {
    return new UserApi(request, await loginForToken(request, email, password));
  }

  /** Trả về ID của người dùng vừa tạo */
  async create(input: UserInput): Promise<string> {
    const res = await this.request.post('/api/v1/admin/users', {
      headers: { Authorization: `Bearer ${this.token}` },
      data: input,
    });
    if (!res.ok()) throw new Error(`Tạo người dùng "${input.email}" qua API thất bại: ${res.status()}`);
    return ((await res.json()) as { id: string }).id;
  }
}
