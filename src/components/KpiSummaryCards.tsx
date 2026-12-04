import type { KpiStats } from '../types/tracker';

interface KpiSummaryCardsProps {
  kpi: KpiStats;
}

export function KpiSummaryCards({ kpi }: KpiSummaryCardsProps) {
  return (
    <section
      aria-label="Tỷ lệ xác nhận"
      className="flex shrink-0 items-center justify-between gap-2.5 sm:justify-start"
    >
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <span className="text-xs font-medium text-slate-500">Xác nhận</span>
        <span
          data-testid="kpi-confirmation-rate"
          className="text-lg font-bold leading-none tracking-tight text-[#1F6E65]"
        >
          {kpi.confirmationRate}%
        </span>
        <span className="text-[11px] font-medium text-slate-400">
          ({kpi.confirmed}/{kpi.createdTotal})
        </span>
      </div>

      {/* Thanh tiến độ mượt 500ms */}
      <div
        aria-hidden="true"
        className="h-1.5 w-20 overflow-hidden rounded-full bg-stone-200/80 sm:w-16 xl:w-20"
      >
        <div
          className="h-full rounded-full bg-[#1F6E65] transition-[width] duration-500 ease-out"
          style={{ width: `${kpi.confirmationRate}%` }}
        />
      </div>
    </section>
  );
}
