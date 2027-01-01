import type { CatalogItem } from '../types/common';

export type VisitStatusTone = 'neutral' | 'primary' | 'warning' | 'success' | 'muted';

type VisitStatusDisplay = {
  tone: VisitStatusTone;
  /** Bước thứ mấy trong VISIT_STEP_COUNT bước. Không có với lượt khám đã hủy hoặc mã chưa biết. */
  step?: number;
  ticket: 'waiting' | 'current' | 'awaiting-payment' | 'completed' | 'cancelled';
};

export const VISIT_STEP_COUNT = 4;

/** Nơi duy nhất ánh xạ mã trạng thái lượt khám sang cách hiển thị. Tên trạng thái lấy từ API. */
const VISIT_STATUS_DISPLAY: Record<string, VisitStatusDisplay> = {
  waiting: { tone: 'neutral', step: 1, ticket: 'waiting' },
  in_progress: { tone: 'primary', step: 2, ticket: 'current' },
  awaiting_payment: { tone: 'warning', step: 3, ticket: 'awaiting-payment' },
  completed: { tone: 'success', step: 4, ticket: 'completed' },
  cancelled: { tone: 'muted', ticket: 'cancelled' },
};

export function visitStatusDisplay(code: string): VisitStatusDisplay {
  return VISIT_STATUS_DISPLAY[code] ?? { tone: 'muted', ticket: 'waiting' };
}

/** Phần trăm theo số bước, không phải theo thời gian khám. */
export function visitStepPercent(step: number): number {
  return Math.round((step / VISIT_STEP_COUNT) * 100);
}

/**
 * Đếm số lượt ở từng trạng thái, xếp theo các bước của lượt khám, trạng thái không có bước ở cuối.
 * `all` quyết định có những trạng thái nào (tên lấy từ API); `counted` là các lượt được đếm.
 */
export function countByStatus(all: CatalogItem[], counted: CatalogItem[]) {
  const byCode = new Map(all.map((status) => [status.code, status]));
  const stepOf = (code: string) => visitStatusDisplay(code).step ?? Infinity;
  return [...byCode.values()]
    .sort((a, b) => (stepOf(a.code) === stepOf(b.code) ? 0 : stepOf(a.code) - stepOf(b.code)))
    .map(({ code, name }) => ({ code, name, count: counted.filter((status) => status.code === code).length }));
}
