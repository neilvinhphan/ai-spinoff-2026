import { Search, X } from 'lucide-react';
import type { FilterStatus, KpiStats } from '../types/tracker';

interface FilterBarProps {
  kpi: KpiStats;
  filterStatus: FilterStatus;
  onSelectFilter: (status: FilterStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function FilterBar({
  kpi,
  filterStatus,
  onSelectFilter,
  searchQuery,
  onSearchChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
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
          className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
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
          className={`inline-flex min-h-[40px] shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm cursor-pointer ${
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

        <button
          type="button"
          onClick={() => onSelectFilter('CONFIRMED')}
          aria-pressed={filterStatus === 'CONFIRMED'}
          className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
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
          className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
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
          placeholder="Tìm theo tên hoặc mã học sinh..."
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
  );
}
