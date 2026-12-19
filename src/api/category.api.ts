import { APIRequestContext } from '@playwright/test';
import { logger } from '../utils/logger';
import { loginForToken } from './auth.api';

export interface CategoryInput {
  name: string;
  parentId?: string | null;
  description?: string;
  sortOrder?: number;
  active?: boolean;
}

interface CategoryRecord {
  id: string;
  name: string;
  children?: CategoryRecord[];
}

/**
 * Dựng & dọn dữ liệu danh mục qua API — chỉ dùng cho Arrange/teardown.
 * Hành vi cần kiểm vẫn đi qua giao diện.
 */
export class CategoryApi {
  private constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  static async login(request: APIRequestContext, email: string, password: string): Promise<CategoryApi> {
    return new CategoryApi(request, await loginForToken(request, email, password));
  }

  private get headers() {
    return { Authorization: `Bearer ${this.token}` };
  }

  async create(input: CategoryInput): Promise<string> {
    const res = await this.request.post('/api/v1/admin/categories', {
      headers: this.headers,
      data: {
        parent_id: input.parentId ?? null,
        name: input.name,
        description: input.description ?? '',
        is_active: input.active ?? true,
        sort_order: input.sortOrder ?? 0,
      },
    });
    if (!res.ok()) throw new Error(`Tạo danh mục "${input.name}" qua API thất bại: ${res.status()}`);
    return ((await res.json()) as { id: string }).id;
  }

  /** Xoá mọi danh mục có tên trong danh sách — con trước, cha sau. Bản ghi đã không còn thì bỏ qua */
  async removeByNames(names: string[]): Promise<void> {
    if (names.length === 0) return;
    const res = await this.request.get('/api/v1/admin/categories', { headers: this.headers });
    const parents = (await res.json()) as CategoryRecord[];
    const children = parents.flatMap((p) => p.children ?? []);
    const targets = [...children, ...parents].filter((c) => names.includes(c.name));
    for (const c of targets) {
      const del = await this.request.delete(`/api/v1/admin/categories/${c.id}`, { headers: this.headers });
      if (!del.ok() && del.status() !== 404) {
        logger.warn(`Không dọn được danh mục "${c.name}" (${c.id}): ${del.status()}`);
      }
    }
  }
}
