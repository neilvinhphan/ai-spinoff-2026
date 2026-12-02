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
    <section aria-label="Thống kê tổng quan" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {/* Thẻ 1: Tỷ lệ xác nhận */}
      <div className="col-span-2 sm:col-span-1 rounded-2xl border border-[#1F6E65]/30 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#1F6E65]">
            Tỷ lệ xác nhận
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1F6E65]/10 text-[#1F6E65]">
            <Percent className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            data-testid="kpi-confirmation-rate"
            className="text-3xl font-bold tracking-tight text-[#1F6E65]"
          >
            {kpi.confirmationRate}%
          </span>
          <span className="text-xs font-medium text-[#4B5563]">
            {kpi.confirmed} / {kpi.createdTotal} phiếu đã tạo
          </span>
        </div>
        <p className="mt-2 text-xs text-[#4B5563]">
          Không phải tỷ lệ đã gửi hay đã đọc
        </p>
      </div>

      {/* Thẻ 2: Chờ xác nhận */}
      <button
        type="button"
        onClick={() => handleToggleFilter('CREATED_PENDING')}
        aria-pressed={filterStatus === 'CREATED_PENDING'}
        className={`rounded-2xl border bg-white p-4 text-left transition-all cursor-pointer ${
          filterStatus === 'CREATED_PENDING'
            ? 'border-[#B45309] ring-2 ring-[#B45309]/20'
            : 'border-[#E6E2D6] hover:border-[#B45309]/50'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#B45309]">
            Chờ xác nhận
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#B45309]">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            data-testid="kpi-created-pending"
            className="text-3xl font-bold tracking-tight text-[#1F2937]"
          >
            {kpi.createdPending}
          </span>
          <span className="text-xs text-[#4B5563]">học sinh</span>
        </div>
        <p className="mt-2 text-xs text-[#B45309]">
          Nhấn để lọc danh sách cần nhắc
        </p>
      </button>

      {/* Thẻ 3: Đã xác nhận */}
      <button
        type="button"
        onClick={() => handleToggleFilter('CONFIRMED')}
        aria-pressed={filterStatus === 'CONFIRMED'}
        className={`rounded-2xl border bg-white p-4 text-left transition-all cursor-pointer ${
          filterStatus === 'CONFIRMED'
            ? 'border-[#047857] ring-2 ring-[#047857]/20'
            : 'border-[#E6E2D6] hover:border-[#047857]/50'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#047857]">
            Đã xác nhận
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#047857]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            data-testid="kpi-confirmed"
            className="text-3xl font-bold tracking-tight text-[#1F2937]"
          >
            {kpi.confirmed}
          </span>
          <span className="text-xs text-[#4B5563]">học sinh</span>
        </div>
        <p className="mt-2 text-xs text-[#047857]">
          Đã phản hồi từ màn phụ huynh
        </p>
      </button>

      {/* Thẻ 4: Chưa tạo phiếu */}
      <button
        type="button"
        onClick={() => handleToggleFilter('NOT_CREATED')}
        aria-pressed={filterStatus === 'NOT_CREATED'}
        className={`rounded-2xl border bg-white p-4 text-left transition-all cursor-pointer ${
          filterStatus === 'NOT_CREATED'
            ? 'border-[#4B5563] ring-2 ring-[#4B5563]/20'
            : 'border-[#E6E2D6] hover:border-[#4B5563]/50'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
            Chưa tạo phiếu
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#4B5563]">
            <FileQuestion className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            data-testid="kpi-not-created"
            className="text-3xl font-bold tracking-tight text-[#1F2937]"
          >
            {kpi.notCreated}
          </span>
          <span className="text-xs text-[#4B5563]">học sinh</span>
        </div>
        <p className="mt-2 text-xs text-[#4B5563]">
          Không tính vào mẫu số KPI
        </p>
      </button>
    </section>
  );
}
