import { useState } from 'react';
import { AlertCircle, Calculator, ChevronDown, Clock3, Search, X } from 'lucide-react';
import type { FilterStatus, KpiStats, OperationalImpact } from '../types/tracker';

interface FilterBarProps {
  kpi: KpiStats;
  operationalImpact: OperationalImpact;
  filterStatus: FilterStatus;
  onSelectFilter: (status: FilterStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

interface OperationalImpactStripProps {
  kpi: KpiStats;
  operationalImpact: OperationalImpact;
}

const VND_FORMATTER = new Intl.NumberFormat('vi-VN');

export function FilterBar({
  kpi,
  operationalImpact,
  filterStatus,
  onSelectFilter,
  searchQuery,
  onSearchChange,
}: FilterBarProps) {
  const { overduePendingCount } = operationalImpact;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
      {/* Bộ lọc 1 chạm tinh gọn */}
      <div
        className="flex flex-wrap items-center gap-1.5 lg:flex-nowrap lg:gap-1"
        role="group"
        aria-label="Lọc nhanh theo trạng thái"
      >
        <button
          type="button"
          onClick={() => onSelectFilter('ALL')}
          aria-pressed={filterStatus === 'ALL'}
          className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] lg:px-2 lg:text-[11.5px] xl:px-2.5 xl:text-xs cursor-pointer ${
            filterStatus === 'ALL'
              ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
              : 'bg-stone-100/80 text-slate-600 hover:bg-stone-200/70 hover:text-[#1E293B]'
          }`}
        >
          Tất cả ({kpi.total})
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter('CREATED_PENDING')}
          aria-pressed={filterStatus === 'CREATED_PENDING'}
          className={`inline-flex min-h-[38px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] lg:px-2 lg:text-[11.5px] xl:px-2.5 xl:text-xs cursor-pointer ${
            filterStatus === 'CREATED_PENDING'
              ? 'bg-[#1F6E65] text-white shadow-xs'
              : 'bg-amber-50 text-[#B45309] ring-1 ring-amber-200/80 hover:bg-amber-100/70'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              filterStatus === 'CREATED_PENDING' ? 'bg-amber-200' : 'bg-[#B45309]'
            }`}
            aria-hidden="true"
          />
          <span>
            Chưa xác nhận (<span data-testid="kpi-created-pending">{kpi.createdPending}</span>)
          </span>
        </button>

        <button
          type="button"
          data-testid="filter-overdue-72h"
          onClick={() => onSelectFilter('OVERDUE_72H')}
          aria-pressed={filterStatus === 'OVERDUE_72H'}
          className={`inline-flex min-h-[38px] shrink-0 whitespace-nowrap items-center gap-1 rounded-lg px-2.5 py-1 text-xs tabular-nums transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] lg:px-2 lg:text-[11.5px] xl:px-2.5 xl:text-xs cursor-pointer ${
            filterStatus === 'OVERDUE_72H'
              ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
              : overduePendingCount > 0
                ? 'bg-red-50/90 font-semibold text-[#B91C1C] ring-1 ring-red-200/80 hover:bg-red-100/70'
                : 'bg-stone-100/70 font-medium text-slate-500 hover:bg-stone-200/60'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Quá hạn &gt; 72h ({overduePendingCount})</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter('CONFIRMED')}
          aria-pressed={filterStatus === 'CONFIRMED'}
          className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] lg:px-2 lg:text-[11.5px] xl:px-2.5 xl:text-xs cursor-pointer ${
            filterStatus === 'CONFIRMED'
              ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
              : 'bg-emerald-50/60 text-[#047857] hover:bg-emerald-100/70'
          }`}
        >
          Đã xác nhận (<span data-testid="kpi-confirmed">{kpi.confirmed}</span>)
        </button>

        <button
          type="button"
          onClick={() => onSelectFilter('NOT_CREATED')}
          aria-pressed={filterStatus === 'NOT_CREATED'}
          className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] lg:px-2 lg:text-[11.5px] xl:px-2.5 xl:text-xs cursor-pointer ${
            filterStatus === 'NOT_CREATED'
              ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
              : 'bg-stone-100/70 text-slate-600 hover:bg-stone-200/60'
          }`}
        >
          Chưa tạo phiếu (<span data-testid="kpi-not-created">{kpi.notCreated}</span>)
        </button>
      </div>

      {/* Tìm kiếm tối giản */}
      <div className="relative w-full lg:w-36 xl:w-44">
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          autoComplete="off"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm tên, mã HS…"
          aria-label="Tìm theo tên hoặc mã học sinh"
          className="min-h-[38px] w-full rounded-lg bg-[#FAF9F6] py-1 pl-8 pr-7 text-xs text-[#1E293B] ring-1 ring-stone-200/80 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35 lg:min-h-[30px]"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-stone-200/60 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function OperationalImpactStrip({
  kpi,
  operationalImpact,
}: OperationalImpactStripProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  if (kpi.createdPending <= 0) {
    return null;
  }

  const {
    pendingCount,
    overduePendingCount,
    znsUnitCostVnd,
    znsAllPendingCostVnd,
    znsOverdueOnlyCostVnd,
    znsSavingPercent,
    estimatedSavedMinutes,
  } = operationalImpact;

  return (
    <section
      data-testid="operational-impact-strip"
      aria-label="Ước tính vận hành"
      className="rounded-2xl bg-white/80 px-3.5 py-2 text-xs text-slate-500 ring-1 ring-stone-200/70"
    >
      <div className="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <Calculator className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
            <span>Ước tính vận hành (minh họa, không nhắn tin thật):</span>
          </span>
          <span>
            Nhắc toàn bộ {pendingCount} phiếu ={' '}
            <strong className="font-semibold text-[#1E293B]">
              {VND_FORMATTER.format(znsAllPendingCostVnd)}đ
            </strong>
          </span>
          <span className="text-stone-300" aria-hidden="true">
            ·
          </span>
          <span>
            Chỉ nhắc quá hạn &gt;72h ({overduePendingCount} phiếu) ={' '}
            <strong className="font-semibold text-[#1F6E65]">
              {VND_FORMATTER.format(znsOverdueOnlyCostVnd)}đ
            </strong>{' '}
            <strong className="font-semibold text-[#047857]">
              (tiết kiệm {znsSavingPercent}%)
            </strong>
          </span>
          <span className="text-stone-300" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
            <span>
              Tiết kiệm{' '}
              <strong className="font-semibold text-[#1F6E65]">
                ~{estimatedSavedMinutes} phút/đợt
              </strong>
            </span>
          </span>
        </div>

        <button
          type="button"
          aria-expanded={detailsOpen}
          onClick={() => setDetailsOpen((prev) => !prev)}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1 self-start rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 transition-all hover:bg-stone-100 hover:text-slate-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[26px] lg:self-auto cursor-pointer"
        >
          <span>Chi tiết tính</span>
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-150 ${
              detailsOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="collapsible-grid" data-open={detailsOpen}>
        <div className="collapsible-grid-inner">
          <p className="mt-2 border-t border-stone-100 pt-2 text-[11px] leading-relaxed text-slate-500">
            Chi phí tham chiếu theo đơn giá Zalo ZNS giả định{' '}
            <strong className="font-semibold text-slate-700">{znsUnitCostVnd}đ/tin</strong>; thời gian
            tiết kiệm ước tính so với rà soát thủ công (định mức giả định 2 giờ/đợt cho lớp ~36 học sinh).
          </p>
        </div>
      </div>
    </section>
  );
}
