import { randomBytes } from 'crypto';

/** Sinh data unique + traceable: nhìn vào DB biết ngay test nào tạo ra */
export class TestData {
  private static stamp(): string {
    const random = randomBytes(2).toString('hex').toUpperCase();
    return `${Date.now()}_${random}`;
  }

  static email(testName: string): string {
    return `auto_${testName}_${this.stamp()}@auto.test`;
  }

  static username(testName: string): string {
    return `auto_${testName}_${this.stamp()}`;
  }

  static password(testName: string): string {
    return `Pw_${testName}_${this.stamp()}!`;
  }

  static code(prefix: string): string {
    return `${prefix}_${this.stamp()}`;
  }

  /** Tên danh mục truy ngược được về TC: `Tem Phong Cảnh AT011_1793431908240_A3F2` */
  static categoryName(label: string, tcNo: string): string {
    return `${label} AT${tcNo}_${this.stamp()}`;
  }

  /** Email + tên của một người dùng. Email viết thường vì hệ thống lưu email ở dạng viết thường */
  static userIdentity(label: string, tcNo: string): { email: string; username: string } {
    const stamp = this.stamp();
    return { email: `auto_user${tcNo}_${stamp}@auto.test`.toLowerCase(), username: `${label} AT${tcNo}_${stamp}` };
  }
}
