import { CheckCircle2, Clock, FileQuestion, Percent } from 'lucide-react';
import type { FilterStatus, KpiStats } from '../types/tracker';

interface KpiSummaryCardsProps {
  kpi: KpiStats;
  filterStatus: FilterStatus;
  onSelectFilter: (status: FilterStatus) => void;
}

export function KpiSummaryCards({
  kpi,
  filterStatus,
  onSelectFilter,
}: KpiSummaryCardsProps) {
  const handleToggleFilter = (target: Exclude<FilterStatus, 'ALL'>) => {
    onSelectFilter(filterStatus === target ? 'ALL' : target);
  };

  return (
    <section
      aria-label="Thống kê tổng quan"
      className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4"
    >
      {/* Thẻ 1: Tỷ lệ xác nhận */}
      <div className="rounded-2xl border border-[#1F6E65]/30 bg-white p-3 shadow-xs sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65] sm:text-xs">
            Tỷ lệ xác nhận
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F6E65]/10 text-[#1F6E65] sm:h-8 sm:w-8">
            <Percent className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 sm:mt-2">
          <span
            data-testid="kpi-confirmation-rate"
            className="text-2xl font-bold tracking-tight text-[#1F6E65] sm:text-3xl"
          >
            {kpi.confirmationRate}%
          </span>
          <span className="text-[11px] font-medium text-[#4B5563] sm:text-xs">
            {kpi.confirmed}/{kpi.createdTotal} phiếu đã tạo
          </span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#4B5563] sm:mt-2 sm:text-xs">
          Không phải tỷ lệ đã gửi hay đã đọc
        </p>
      </div>

      {/* Thẻ 2: Chờ xác nhận */}
      <button
        type="button"
        onClick={() => handleToggleFilter('CREATED_PENDING')}
        aria-pressed={filterStatus === 'CREATED_PENDING'}
        className={`rounded-2xl border bg-white p-3 text-left transition-all sm:p-4 cursor-pointer ${
          filterStatus === 'CREATED_PENDING'
            ? 'border-[#B45309] ring-2 ring-[#B45309]/20'
            : 'border-[#E6E2D6] hover:border-[#B45309]/50'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#B45309] sm:text-xs">
            Chờ xác nhận
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#B45309] sm:h-8 sm:w-8">
            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <span
            data-testid="kpi-created-pending"
            className="text-2xl font-bold tracking-tight text-[#1F2937] sm:text-3xl"
          >
            {kpi.createdPending}
          </span>
          <span className="text-[11px] text-[#4B5563] sm:text-xs">học sinh</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#B45309] sm:mt-2 sm:text-xs">
          Nhấn để lọc cần nhắc
        </p>
      </button>

      {/* Thẻ 3: Đã xác nhận */}
      <button
        type="button"
        onClick={() => handleToggleFilter('CONFIRMED')}
        aria-pressed={filterStatus === 'CONFIRMED'}
        className={`rounded-2xl border bg-white p-3 text-left transition-all sm:p-4 cursor-pointer ${
          filterStatus === 'CONFIRMED'
            ? 'border-[#047857] ring-2 ring-[#047857]/20'
            : 'border-[#E6E2D6] hover:border-[#047857]/50'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#047857] sm:text-xs">
            Đã xác nhận
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#047857] sm:h-8 sm:w-8">
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <span
            data-testid="kpi-confirmed"
            className="text-2xl font-bold tracking-tight text-[#1F2937] sm:text-3xl"
          >
            {kpi.confirmed}
          </span>
          <span className="text-[11px] text-[#4B5563] sm:text-xs">học sinh</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#047857] sm:mt-2 sm:text-xs">
          Đã xác nhận trên phiếu
        </p>
      </button>

      {/* Thẻ 4: Chưa tạo phiếu */}
      <button
        type="button"
        onClick={() => handleToggleFilter('NOT_CREATED')}
        aria-pressed={filterStatus === 'NOT_CREATED'}
        className={`rounded-2xl border bg-white p-3 text-left transition-all sm:p-4 cursor-pointer ${
          filterStatus === 'NOT_CREATED'
            ? 'border-[#4B5563] ring-2 ring-[#4B5563]/20'
            : 'border-[#E6E2D6] hover:border-[#4B5563]/50'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">
            Chưa tạo phiếu
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#4B5563] sm:h-8 sm:w-8">
            <FileQuestion className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <span
            data-testid="kpi-not-created"
            className="text-2xl font-bold tracking-tight text-[#1F2937] sm:text-3xl"
          >
            {kpi.notCreated}
          </span>
          <span className="text-[11px] text-[#4B5563] sm:text-xs">học sinh</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#4B5563] sm:mt-2 sm:text-xs">
          Không tính vào mẫu số KPI
        </p>
      </button>
    </section>
  );
}
