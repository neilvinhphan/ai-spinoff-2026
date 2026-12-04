import { Search, X } from 'lucide-react';
import type {
  ClassFilter,
  ClassMetric,
  KpiMetrics,
  StatusFilter,
  StudentSlip,
} from '../types';
import { ModalShell } from './ModalShell';
import { StatusBadge } from './StatusBadge';

interface FeedbackTableProps {
  slips: readonly StudentSlip[];
  kpi: KpiMetrics;
  classMetrics: readonly ClassMetric[];
  selectedClass: ClassFilter;
  onSelectClass: (classFilter: ClassFilter) => void;
  statusFilter: StatusFilter;
  onSelectStatus: (status: StatusFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  highlightedStudentId: string | null;
  compareOpen: boolean;
  onCloseCompare: () => void;
  onCreateQuickSlip: (studentId: string) => void;
  onOpenDetail: (studentId: string) => void;
  onOpenParentSimulation: (studentId: string) => void;
}

export function FeedbackTable({
  slips,
  kpi,
  classMetrics,
  selectedClass,
  onSelectClass,
  statusFilter,
  onSelectStatus,
  searchQuery,
  onSearchChange,
  highlightedStudentId,
  compareOpen,
  onCloseCompare,
  onCreateQuickSlip,
  onOpenDetail,
  onOpenParentSimulation,
}: FeedbackTableProps) {
  const filterTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'ALL', label: 'Tất cả', count: kpi.totalStudents },
    { id: 'CREATED_PENDING', label: 'Chưa xác nhận', count: kpi.pendingCount },
    { id: 'CONFIRMED', label: 'Đã xác nhận', count: kpi.confirmedCount },
    { id: 'NOT_CREATED', label: 'Chưa tạo phiếu', count: kpi.notCreatedCount },
  ];

  const hasActiveFilters = statusFilter !== 'ALL' || searchQuery.trim().length > 0;

  return (
    <>
      <section aria-label="Danh sách theo dõi phiếu phản hồi" className="ed-card overflow-hidden">
        {/* Minimal Clean Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#E5E7EB] px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {filterTabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectStatus(tab.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums text-[13px] ${
                      active ? 'text-[#CBD5E1]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Chọn lớp theo dõi"
              value={selectedClass}
              onChange={(e) => onSelectClass(e.target.value as ClassFilter)}
              className="ed-input h-9 w-auto cursor-pointer px-3 text-[13px] font-medium"
            >
              <option value="ALL">Tất cả lớp (10A1, 10A2)</option>
              <option value="10A1">Lớp 10A1</option>
              <option value="10A2">Lớp 10A2</option>
            </select>

            <div className="relative w-full sm:w-[220px]">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm tên học sinh..."
                aria-label="Tìm kiếm học sinh"
                className="ed-input h-9 pr-7 pl-8 text-[13px]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Empty state */}
        {slips.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] font-medium text-[#0F172A]">
              Không có học sinh phù hợp bộ lọc hiện tại
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  onSelectStatus('ALL');
                  onSearchChange('');
                }}
                className="ed-btn-secondary mt-3"
              >
                Xem lại tất cả
              </button>
            ) : null}
          </div>
        ) : (
          <>
            {/* Desktop 5-Column Clean Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[13px] font-medium text-[#64748B]">
                    <th className="py-3 pr-3 pl-5">Học sinh</th>
                    <th className="px-3 py-3 whitespace-nowrap">Điểm</th>
                    <th className="px-3 py-3 whitespace-nowrap">Trạng thái</th>
                    <th className="px-3 py-3">Phản hồi mới nhất</th>
                    <th className="py-3 pr-5 pl-3 text-right whitespace-nowrap">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {slips.map((slip) => {
                    const isHighlighted = highlightedStudentId === slip.id;
                    const reminderCount = slip.reminderHistory.length;

                    return (
                      <tr
                        key={slip.id}
                        className={`transition-colors hover:bg-[#F8FAFC] ${
                          isHighlighted ? 'ed-row-highlight' : ''
                        }`}
                      >
                        <td className="py-3.5 pr-3 pl-5 align-middle whitespace-nowrap">
                          <span className="font-medium text-[#0F172A]">
                            {slip.studentName}
                          </span>
                          <span className="ml-2 rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[13px] text-[#475569]">
                            {slip.className}
                          </span>
                        </td>

                        <td className="tabular-nums px-3 py-3.5 align-middle font-semibold text-[#0F172A] whitespace-nowrap">
                          {slip.score.toFixed(1)}
                          <span className="font-normal text-[#94A3B8]">
                            /{slip.maxScore}
                          </span>
                        </td>

                        <td className="px-3 py-3.5 align-middle">
                          <StatusBadge status={slip.status} />
                        </td>

                        <td className="max-w-[300px] px-3 py-3.5 align-middle">
                          {slip.status === 'CONFIRMED' && slip.parentMessage ? (
                            <button
                              type="button"
                              onClick={() => onOpenDetail(slip.id)}
                              className="block w-full cursor-pointer truncate text-left text-[13px] text-[#334155] hover:text-[#2563EB]"
                              title={slip.parentMessage}
                            >
                              “{slip.parentMessage}”
                            </button>
                          ) : slip.status === 'CREATED_PENDING' ? (
                            <span className="tabular-nums text-[13px] text-[#64748B]">
                              {reminderCount > 0
                                ? `Đã ghi nhận nhắc ${reminderCount} lần`
                                : 'Chưa ghi nhận nhắc'}
                            </span>
                          ) : (
                            <span className="text-[13px] text-[#94A3B8]">
                              Chưa xuất phiếu
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 pr-5 pl-3 text-right align-middle whitespace-nowrap">
                          {slip.status === 'NOT_CREATED' ? (
                            <button
                              type="button"
                              onClick={() => onCreateQuickSlip(slip.id)}
                              className="ed-btn-primary !min-h-[32px] !px-3"
                            >
                              Tạo phiếu
                            </button>
                          ) : slip.status === 'CREATED_PENDING' ? (
                            <div className="inline-flex items-center justify-end gap-3">
                              <button
                                type="button"
                                onClick={() => onOpenDetail(slip.id)}
                                className="ed-link-action"
                              >
                                Chi tiết
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenParentSimulation(slip.id)}
                                className="ed-btn-primary !min-h-[32px] !px-3"
                              >
                                Xem như phụ huynh
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenDetail(slip.id)}
                              className="ed-btn-secondary !min-h-[32px] !px-3"
                            >
                              Xem phản hồi
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked rows (< 768px) */}
            <div className="divide-y divide-[#E5E7EB] md:hidden">
              {slips.map((slip) => (
                <div key={slip.id} className="space-y-2.5 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-medium text-[#0F172A]">
                        {slip.studentName}
                      </span>
                      <span className="ml-2 text-[13px] text-[#64748B]">
                        Lớp {slip.className}
                      </span>
                    </div>
                    <span className="tabular-nums font-semibold text-[#0F172A]">
                      {slip.score.toFixed(1)}/{slip.maxScore}
                    </span>
                  </div>

                  <StatusBadge status={slip.status} />

                  <div className="flex gap-2 pt-1">
                    {slip.status === 'NOT_CREATED' ? (
                      <button
                        type="button"
                        onClick={() => onCreateQuickSlip(slip.id)}
                        className="ed-btn-primary w-full"
                      >
                        Tạo phiếu
                      </button>
                    ) : slip.status === 'CREATED_PENDING' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenDetail(slip.id)}
                          className="ed-btn-secondary flex-1"
                        >
                          Chi tiết
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenParentSimulation(slip.id)}
                          className="ed-btn-primary flex-1"
                        >
                          Xem như phụ huynh
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenDetail(slip.id)}
                        className="ed-btn-secondary w-full"
                      >
                        Xem phản hồi
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Quiet footer note */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] bg-[#F8F9FB] px-5 py-2.5 text-[13px] text-[#64748B]">
          <span>
            Lưu ý: Trạng thái “Đã tạo phiếu” không đồng nghĩa với đã gửi, đã nhận hay đã đọc.
          </span>
          <span className="tabular-nums">
            Hiển thị {slips.length} trên {kpi.totalStudents} học sinh
          </span>
        </div>
      </section>

      {/* Class Comparison Pop-up */}
      <ModalShell
        isOpen={compareOpen}
        onClose={onCloseCompare}
        title="So sánh tỷ lệ xác nhận theo lớp"
        subtitle="Công thức bằng số phiếu đã xác nhận chia số phiếu đã tạo (không tính nhóm chưa tạo phiếu)."
        maxWidthClass="max-w-[500px]"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                onSelectClass('ALL');
                onCloseCompare();
              }}
              className="ed-link-action"
            >
              Hiển thị tất cả lớp
            </button>
            <button
              type="button"
              onClick={onCloseCompare}
              className="ed-btn-secondary"
            >
              Đóng
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {classMetrics.map((cls) => (
            <button
              key={cls.className}
              type="button"
              onClick={() => {
                onSelectClass(cls.className);
                onCloseCompare();
              }}
              className={`block w-full cursor-pointer rounded-lg border p-4 text-left transition-colors ${
                selectedClass === cls.className
                  ? 'border-[#2563EB] bg-[#F8FAFF]'
                  : 'border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#CBD5E1]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-[15px] font-semibold text-[#0F172A]">
                  Lớp {cls.className}
                </span>
                <span className="font-display tabular-nums text-[20px] font-bold text-[#0F172A]">
                  {cls.confirmationRate}%
                </span>
              </div>

              <div
                className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-[#2563EB]"
                  style={{ width: `${cls.confirmationRate}%` }}
                />
              </div>

              <div className="tabular-nums mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[#64748B]">
                <span>Đã xác nhận: {cls.confirmedCount}</span>
                <span className="text-[#B45309]">Chưa xác nhận: {cls.pendingCount}</span>
                <span>Chưa tạo phiếu: {cls.notCreatedCount}</span>
              </div>
            </button>
          ))}
        </div>
      </ModalShell>
    </>
  );
}
