import { AlertCircle, Info, Search, X } from 'lucide-react';
import type { FilterStatus, KpiStats, OperationalImpact } from '../types/tracker';

interface FilterBarProps {
  kpi: KpiStats;
  operationalImpact: OperationalImpact;
  filterStatus: FilterStatus;
  onSelectFilter: (status: FilterStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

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
    <section
      aria-label="Tổng quan xác nhận và bộ lọc"
      className="rounded-2xl border border-[#E6E2D6]/75 bg-white px-3.5 py-2 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
    >
      <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        {/* Bên trái: Tỷ lệ xác nhận + số phiếu + thanh tiến độ mượt */}
        <div className="flex flex-wrap items-center gap-2.5 tabular-nums">
          <div className="flex items-baseline gap-1.5">
            <span
              data-testid="kpi-confirmation-rate"
              className="text-xl font-bold leading-none tracking-tight text-[#1F6E65]"
            >
              {kpi.confirmationRate}%
            </span>
            <span className="text-xs font-medium text-slate-600">
              {kpi.confirmed}/{kpi.createdTotal} phiếu đã tạo
            </span>
          </div>

          <div
            aria-hidden="true"
            className="h-1.5 w-20 overflow-hidden rounded-full bg-[#E6E2D6]/70 sm:w-24"
          >
            <div
              className="h-full rounded-full bg-[#1F6E65] transition-all duration-500 ease-out"
              style={{ width: `${kpi.confirmationRate}%` }}
            />
          </div>
        </div>

        {/* Bên phải: Hàng nút lọc 1 chạm + ô tìm kiếm gọn */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Lọc nhanh theo trạng thái"
          >
            <button
              type="button"
              onClick={() => onSelectFilter('ALL')}
              aria-pressed={filterStatus === 'ALL'}
              className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] cursor-pointer ${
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
              className={`inline-flex min-h-[36px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] cursor-pointer ${
                filterStatus === 'CREATED_PENDING'
                  ? 'bg-[#1F6E65] text-white shadow-xs'
                  : 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#FDE68A] hover:bg-amber-100/70'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  filterStatus === 'CREATED_PENDING' ? 'bg-amber-200' : 'bg-[#B45309]'
                }`}
                aria-hidden="true"
              />
              <span>
                Chờ xác nhận (<span data-testid="kpi-created-pending">{kpi.createdPending}</span>)
              </span>
            </button>

            {overduePendingCount > 0 ? (
              <button
                type="button"
                data-testid="filter-overdue-72h"
                onClick={() => onSelectFilter('OVERDUE_72H')}
                aria-pressed={filterStatus === 'OVERDUE_72H'}
                className={`inline-flex min-h-[36px] shrink-0 whitespace-nowrap items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] cursor-pointer ${
                  filterStatus === 'OVERDUE_72H'
                    ? 'bg-[#1F6E65] text-white shadow-xs'
                    : 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA] hover:bg-red-100/70'
                }`}
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Quá hạn &gt; 72h ({overduePendingCount})</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => onSelectFilter('CONFIRMED')}
              aria-pressed={filterStatus === 'CONFIRMED'}
              className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] cursor-pointer ${
                filterStatus === 'CONFIRMED'
                  ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
                  : 'bg-[#ECFDF5]/80 text-[#047857] hover:bg-emerald-100/70'
              }`}
            >
              Đã xác nhận (<span data-testid="kpi-confirmed">{kpi.confirmed}</span>)
            </button>

            <button
              type="button"
              onClick={() => onSelectFilter('NOT_CREATED')}
              aria-pressed={filterStatus === 'NOT_CREATED'}
              className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[30px] cursor-pointer ${
                filterStatus === 'NOT_CREATED'
                  ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
                  : 'bg-stone-100/70 text-slate-600 hover:bg-stone-200/60'
              }`}
            >
              Chưa tạo (<span data-testid="kpi-not-created">{kpi.notCreated}</span>)
            </button>
          </div>

          <div className="relative w-full sm:w-44">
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
              className="min-h-[36px] w-full rounded-lg bg-[#FAF9F6] py-1 pl-8 pr-7 text-xs text-[#1E293B] ring-1 ring-stone-200/80 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35 lg:min-h-[30px]"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-stone-200/60 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Dòng chú thích ngữ nghĩa bắt buộc */}
      <p className="mt-1.5 flex items-center gap-1.5 border-t border-stone-100 pt-1.5 text-[11px] text-slate-500">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
        <span>
          Chỉ tính trên phiếu đã tạo · Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc
        </span>
      </p>
    </section>
  );
}
