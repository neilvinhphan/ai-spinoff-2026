import { AlertCircle, Calculator, Clock3, Flame, Search, X } from 'lucide-react';
import type { FilterStatus, KpiStats, OperationalImpact } from '../types/tracker';

interface FilterBarProps {
  kpi: KpiStats;
  operationalImpact: OperationalImpact;
  filterStatus: FilterStatus;
  onSelectFilter: (status: FilterStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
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
  const {
    pendingCount,
    overduePendingCount,
    overdue7DaysCount,
    znsUnitCostVnd,
    znsAllPendingCostVnd,
    znsOverdueOnlyCostVnd,
    znsOverdue7DaysCostVnd,
    znsSavingPercent,
    estimatedSavedMinutes,
  } = operationalImpact;

  return (
    <div className="space-y-3 rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Bộ lọc 1 chạm theo trạng thái — cuộn ngang mượt trên mobile */}
        <div
          className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
          aria-label="Lọc nhanh theo trạng thái"
        >
          <button
            type="button"
            onClick={() => onSelectFilter('ALL')}
            aria-pressed={filterStatus === 'ALL'}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors sm:text-sm cursor-pointer ${
              filterStatus === 'ALL'
                ? 'bg-[#1F6E65] text-white'
                : 'border border-[#E6E2D6] bg-[#F7F5EE] text-[#1F2937] hover:bg-[#EFECE2]'
            }`}
          >
            Tất cả ({kpi.total})
          </button>

          {/* Nút Chưa xác nhận đặt nổi bật để giáo viên lọc trong <= 15s */}
          <button
            type="button"
            onClick={() => onSelectFilter('CREATED_PENDING')}
            aria-pressed={filterStatus === 'CREATED_PENDING'}
            className={`inline-flex min-h-[40px] shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold tabular-nums transition-colors sm:text-sm cursor-pointer ${
              filterStatus === 'CREATED_PENDING'
                ? 'bg-[#1F6E65] text-white shadow-xs ring-2 ring-[#1F6E65]/25'
                : 'border border-amber-300 bg-[#FFFBEB] text-[#B45309] hover:bg-amber-100/80'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                filterStatus === 'CREATED_PENDING' ? 'bg-amber-300' : 'bg-[#B45309]'
              }`}
              aria-hidden="true"
            />
            <span>Chưa xác nhận ({kpi.createdPending})</span>
          </button>

          {/* Nút lọc 1 chạm Quá hạn > 72h */}
          <button
            type="button"
            data-testid="filter-overdue-72h"
            onClick={() => onSelectFilter('OVERDUE_72H')}
            aria-pressed={filterStatus === 'OVERDUE_72H'}
            className={`inline-flex min-h-[40px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs tabular-nums transition-colors sm:text-sm cursor-pointer ${
              filterStatus === 'OVERDUE_72H'
                ? 'bg-[#1F6E65] font-bold text-white shadow-xs ring-2 ring-[#1F6E65]/25'
                : overduePendingCount > 0
                  ? 'border border-[#FECACA] bg-[#FEF2F2] font-bold text-[#B91C1C] hover:bg-red-100/70'
                  : 'border border-[#E6E2D6] bg-white font-semibold text-[#4B5563] hover:bg-[#F7F5EE]'
            }`}
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Quá hạn &gt; 72h ({overduePendingCount})</span>
          </button>

          {/* Nút lọc 1 chạm Quá hạn > 7 ngày (bám sát dữ liệu đề: 27% chưa phản hồi sau 7 ngày) */}
          {overdue7DaysCount > 0 || filterStatus === 'OVERDUE_7D' ? (
            <button
              type="button"
              data-testid="filter-overdue-7d"
              onClick={() => onSelectFilter('OVERDUE_7D')}
              aria-pressed={filterStatus === 'OVERDUE_7D'}
              className={`inline-flex min-h-[40px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs tabular-nums transition-colors sm:text-sm cursor-pointer ${
                filterStatus === 'OVERDUE_7D'
                  ? 'bg-[#1F6E65] font-bold text-white shadow-xs ring-2 ring-[#1F6E65]/25'
                  : 'border border-red-300 bg-red-50 font-bold text-[#991B1B] hover:bg-red-100/80'
              }`}
            >
              <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Quá hạn &gt; 7 ngày ({overdue7DaysCount})</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => onSelectFilter('CONFIRMED')}
            aria-pressed={filterStatus === 'CONFIRMED'}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors sm:text-sm cursor-pointer ${
              filterStatus === 'CONFIRMED'
                ? 'bg-[#1F6E65] text-white'
                : 'border border-[#E6E2D6] bg-white text-[#047857] hover:bg-[#ECFDF5]'
            }`}
          >
            Đã xác nhận ({kpi.confirmed})
          </button>

          <button
            type="button"
            onClick={() => onSelectFilter('NOT_CREATED')}
            aria-pressed={filterStatus === 'NOT_CREATED'}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors sm:text-sm cursor-pointer ${
              filterStatus === 'NOT_CREATED'
                ? 'bg-[#1F6E65] text-white'
                : 'border border-[#E6E2D6] bg-white text-[#4B5563] hover:bg-[#F3F4F6]'
            }`}
          >
            Chưa tạo phiếu ({kpi.notCreated})
          </button>
        </div>

        {/* Ô tìm kiếm nhanh */}
        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên hoặc mã học sinh…"
            aria-label="Tìm theo tên hoặc mã học sinh"
            className="min-h-[40px] w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/60 py-2 pl-9 pr-9 text-sm text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/20"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#4B5563] hover:bg-gray-200/70 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Dải nối Business: Ước tính Zalo ZNS 250đ (so sánh >72h & >7 ngày) + Thời gian tiết kiệm */}
      {kpi.createdPending > 0 ? (
        <div
          data-testid="operational-impact-strip"
          className="flex flex-col gap-2.5 border-t border-[#E6E2D6]/80 pt-3 text-xs text-[#4B5563] lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex items-start gap-2">
            <Calculator className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6E65]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="leading-relaxed tabular-nums">
                <strong className="font-semibold text-[#1F2937]">
                  Ước tính Zalo ZNS ({znsUnitCostVnd}đ/tin · giả định, không gửi thật):
                </strong>{' '}
                nhắc toàn bộ {pendingCount} phiếu ={' '}
                <strong className="text-[#1F2937]">
                  {VND_FORMATTER.format(znsAllPendingCostVnd)}đ
                </strong>{' '}
                · chỉ nhắc quá hạn &gt;72h ({overduePendingCount} phiếu) ={' '}
                <strong className="text-[#1F6E65]">
                  {VND_FORMATTER.format(znsOverdueOnlyCostVnd)}đ
                </strong>{' '}
                <span className="font-semibold text-[#047857]">
                  (tiết kiệm {znsSavingPercent}%)
                </span>
                {overdue7DaysCount > 0 ? (
                  <>
                    {' '}
                    · riêng nhóm &gt;7 ngày ({overdue7DaysCount} phiếu) ={' '}
                    <strong className="text-[#B91C1C]">
                      {VND_FORMATTER.format(znsOverdue7DaysCostVnd)}đ
                    </strong>
                  </>
                ) : null}
                .
              </p>
              {znsSavingPercent > 0 ? (
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-32 overflow-hidden rounded-full bg-[#E6E2D6]">
                    <div
                      className="h-full rounded-full bg-[#1F6E65] transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(8, 100 - znsSavingPercent))}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#047857] tabular-nums">
                    Lọc đúng đối tượng giúp cắt giảm {znsSavingPercent}% tin nhắn thừa
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex items-start gap-2 lg:shrink-0">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6E65]" aria-hidden="true" />
            <p className="leading-relaxed tabular-nums">
              <strong className="font-semibold text-[#1F2937]">
                Ước tính thời gian rà soát tiết kiệm:
              </strong>{' '}
              <strong className="text-[#1F6E65]">~{estimatedSavedMinutes} phút/đợt</strong>{' '}
              so với rà thủ công{' '}
              <span className="text-[#4B5563]">
                (theo giả định của đề: 2 giờ/đợt ~36 HS)
              </span>
              .
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
