import { allure } from 'allure-playwright';

export type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

export interface ReportMeta {
  tcId: string;
  description: string;
  severity: Severity;
  tags: string[];
}

/** Gắn đủ 5 mục metadata bắt buộc của reporting_rules.md cho một test */
export async function reportMeta(meta: ReportMeta): Promise<void> {
  await allure.description(meta.description);
  await allure.severity(meta.severity);
  await allure.tags(...meta.tags);
  await allure.label('testId', meta.tcId);
}
