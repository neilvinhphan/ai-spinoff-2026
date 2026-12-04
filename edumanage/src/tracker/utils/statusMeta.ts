import type { FeedbackSlip, KpiStats, OperationalImpact, SlipStatus } from '../types';

export const ZNS_UNIT_COST_VND = 250;
export const MANUAL_MINUTES_PER_STUDENT = 120 / 36;
export const TRACKED_MINUTES_PER_STUDENT = 0.25;

/**
 * Quiet editorial status indicators:
 * Restrained ink + small semantic dot (no noisy pastel pill walls).
 */
export const STATUS_META: Record<
  SlipStatus,
  { label: string; textClass: string; dotClass: string }
> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    textClass: 'text-[#15803D]',
    dotClass: 'bg-[#15803D]',
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    textClass: 'text-[#B45309]',
    dotClass: 'bg-[#D97706]',
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    textClass: 'text-[#78716C]',
    dotClass: 'bg-[#A8A29E]',
  },
};

export function calcConfirmationRate(createdPending: number, confirmed: number): number {
  const denom = createdPending + confirmed;
  if (denom === 0) return 0;
  return Math.round((confirmed / denom) * 100);
}

export function computeKpi(slips: readonly FeedbackSlip[]): KpiStats {
  let notCreated = 0;
  let createdPending = 0;
  let confirmed = 0;

  for (const slip of slips) {
    if (slip.status === 'NOT_CREATED') notCreated += 1;
    else if (slip.status === 'CREATED_PENDING') createdPending += 1;
    else if (slip.status === 'CONFIRMED') confirmed += 1;
  }

  const createdTotal = createdPending + confirmed;
  return {
    total: slips.length,
    notCreated,
    createdPending,
    confirmed,
    createdTotal,
    confirmationRate: calcConfirmationRate(createdPending, confirmed),
  };
}

export function isOverdue72h(slip: FeedbackSlip): boolean {
  return slip.status === 'CREATED_PENDING' && (slip.daysSinceCreated ?? 0) >= 3;
}

export function isOverdue7d(slip: FeedbackSlip): boolean {
  return slip.status === 'CREATED_PENDING' && (slip.daysSinceCreated ?? 0) >= 7;
}

export function computeOperationalImpact(slips: readonly FeedbackSlip[]): OperationalImpact {
  const kpi = computeKpi(slips);
  const pendingCount = kpi.createdPending;
  const overdue72hCount = slips.filter(isOverdue72h).length;
  const overdue7dCount = slips.filter(isOverdue7d).length;

  const znsAllPendingCostVnd = pendingCount * ZNS_UNIT_COST_VND;
  const znsOverdue72hCostVnd = overdue72hCount * ZNS_UNIT_COST_VND;
  const znsOverdue7dCostVnd = overdue7dCount * ZNS_UNIT_COST_VND;
  const znsSavingPercent =
    pendingCount === 0
      ? 0
      : Math.round(((pendingCount - overdue72hCount) / pendingCount) * 100);

  const estimatedSavedMinutes = Math.max(
    0,
    Math.round(slips.length * (MANUAL_MINUTES_PER_STUDENT - TRACKED_MINUTES_PER_STUDENT))
  );

  return {
    pendingCount,
    overdue72hCount,
    overdue7dCount,
    znsUnitCostVnd: ZNS_UNIT_COST_VND,
    znsAllPendingCostVnd,
    znsOverdue72hCostVnd,
    znsOverdue7dCostVnd,
    znsSavingPercent,
    estimatedSavedMinutes,
  };
}

export function formatNowStamp(date: Date = new Date()): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${d}/${m} ${h}:${min}`;
}

export function buildParallelParentUrl(slip: FeedbackSlip): string {
  const params = new URLSearchParams({
    class: slip.classId,
    batch: slip.batchId,
    role: 'parent',
    student: slip.studentId,
    slip: slip.id,
  });
  return `?${params.toString()}`;
}
