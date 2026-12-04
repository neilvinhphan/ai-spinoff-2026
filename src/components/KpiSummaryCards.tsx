import { CheckCircle2, Clock, FileQuestion, Percent } from 'lucide-react';
import type { FilterStatus, KpiStats } from '../types/tracker';

interface KpiSummaryCardsProps {
  kpi: KpiStats;
  activeFilter: FilterStatus;
  onSelectFilter: (status: FilterStatus) => void;
}

export function KpiSummaryCards({
  kpi,
  activeFilter,
  onSelectFilter,
}: KpiSummaryCardsProps) {
  const isAllActive = activeFilter === 'ALL';
  const isPendingActive =
    activeFilter === 'CREATED_PENDING' ||
    activeFilter === 'OVERDUE_72H' ||
    activeFilter === 'OVERDUE_7D';
  const isConfirmedActive = activeFilter === 'CONFIRMED';
  const isNotCreatedActive = activeFilter === 'NOT_CREATED';

  return (
    <section
      aria-label="Thống kê tổng quan (bấm thẻ để lọc nhanh)"
      className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4"
    >
      {/* Thẻ 1: Tỷ lệ xác nhận -> Lọc Tất cả */}
      <button
        type="button"
        onClick={() => onSelectFilter('ALL')}
        aria-pressed={isAllActive}
        title="Bấm để xem toàn bộ danh sách đợt chấm"
        className={`rounded-2xl border bg-white p-3 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-sm sm:p-4 cursor-pointer ${
          isAllActive
            ? 'border-[#1F6E65] ring-2 ring-[#1F6E65]/20'
            : 'border-[#1F6E65]/30 hover:border-[#1F6E65]/60'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-semibold text-[#1F6E65]">
            Tỷ lệ xác nhận
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F6E65]/10 text-[#1F6E65] sm:h-8 sm:w-8">
            <Percent className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 sm:mt-2">
          <span
            data-testid="kpi-confirmation-rate"
            className="text-2xl font-bold tracking-tight text-[#1F6E65] tabular-nums sm:text-3xl"
          >
            {kpi.confirmationRate}%
          </span>
          <span className="text-[11px] font-medium text-[#4B5563] tabular-nums sm:text-xs">
            {kpi.confirmed}/{kpi.createdTotal} phiếu đã tạo
          </span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#4B5563] sm:mt-2 sm:text-xs">
          Không phải tỷ lệ đã gửi hay đã đọc
        </p>
      </button>

      {/* Thẻ 2: Chờ xác nhận -> Lọc CREATED_PENDING */}
      <button
        type="button"
        onClick={() =>
          onSelectFilter(activeFilter === 'CREATED_PENDING' ? 'ALL' : 'CREATED_PENDING')
        }
        aria-pressed={isPendingActive}
        title="Bấm để lọc nhanh nhóm Chưa xác nhận"
        className={`rounded-2xl border bg-white p-3 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-sm sm:p-4 cursor-pointer ${
          isPendingActive
            ? 'border-[#B45309] ring-2 ring-amber-400/25'
            : 'border-[#E6E2D6] hover:border-amber-300'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-semibold text-[#B45309]">
            Chờ xác nhận
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#B45309] sm:h-8 sm:w-8">
            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <span
            data-testid="kpi-created-pending"
            className="text-2xl font-bold tracking-tight text-[#1F2937] tabular-nums sm:text-3xl"
          >
            {kpi.createdPending}
          </span>
          <span className="text-[11px] text-[#4B5563] sm:text-xs">học sinh</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#B45309] sm:mt-2 sm:text-xs">
          Đã tạo phiếu, chờ phản hồi · Bấm để lọc
        </p>
      </button>

      {/* Thẻ 3: Đã xác nhận -> Lọc CONFIRMED */}
      <button
        type="button"
        onClick={() =>
          onSelectFilter(activeFilter === 'CONFIRMED' ? 'ALL' : 'CONFIRMED')
        }
        aria-pressed={isConfirmedActive}
        title="Bấm để lọc nhanh nhóm Đã xác nhận"
        className={`rounded-2xl border bg-white p-3 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-sm sm:p-4 cursor-pointer ${
          isConfirmedActive
            ? 'border-[#047857] ring-2 ring-emerald-500/20'
            : 'border-[#E6E2D6] hover:border-[#A7F3D0]'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-semibold text-[#047857]">
            Đã xác nhận
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#047857] sm:h-8 sm:w-8">
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <span
            data-testid="kpi-confirmed"
            className="text-2xl font-bold tracking-tight text-[#1F2937] tabular-nums sm:text-3xl"
          >
            {kpi.confirmed}
          </span>
          <span className="text-[11px] text-[#4B5563] sm:text-xs">học sinh</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#047857] sm:mt-2 sm:text-xs">
          Đã xác nhận trên phiếu · Bấm để lọc
        </p>
      </button>

      {/* Thẻ 4: Chưa tạo phiếu -> Lọc NOT_CREATED */}
      <button
        type="button"
        onClick={() =>
          onSelectFilter(activeFilter === 'NOT_CREATED' ? 'ALL' : 'NOT_CREATED')
        }
        aria-pressed={isNotCreatedActive}
        title="Bấm để lọc nhanh nhóm Chưa tạo phiếu"
        className={`rounded-2xl border bg-white p-3 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-sm sm:p-4 cursor-pointer ${
          isNotCreatedActive
            ? 'border-[#4B5563] ring-2 ring-gray-400/25'
            : 'border-[#E6E2D6] hover:border-gray-300'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-semibold text-[#4B5563]">
            Chưa tạo phiếu
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#4B5563] sm:h-8 sm:w-8">
            <FileQuestion className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
          <span
            data-testid="kpi-not-created"
            className="text-2xl font-bold tracking-tight text-[#1F2937] tabular-nums sm:text-3xl"
          >
            {kpi.notCreated}
          </span>
          <span className="text-[11px] text-[#4B5563] sm:text-xs">học sinh</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-[#4B5563] sm:mt-2 sm:text-xs">
          Không tính vào mẫu số KPI · Bấm để lọc
        </p>
      </button>
    </section>
  );
}
