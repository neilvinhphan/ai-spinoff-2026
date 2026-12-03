import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  LayoutGrid,
  Search,
} from 'lucide-react';
import type { ClassKpiSummary, GradingBatch, KpiStats } from '../types/tracker';

export type WorkspaceTab = 'class' | 'overview';

interface ClassComparisonBarProps {
  classSummaries: ClassKpiSummary[];
  activeClassId: string;
  activeBatch: GradingBatch;
  classBatches: GradingBatch[];
  activeBatchKpi: KpiStats;
  workspaceTab: WorkspaceTab;
  onChangeWorkspaceTab: (tab: WorkspaceTab) => void;
  onSelectClass: (classId: string) => void;
  onSelectBatch: (batchId: string) => void;
}

export function sortClassSummariesByPriority(
  summaries: readonly ClassKpiSummary[],
): ClassKpiSummary[] {
  return [...summaries].sort((a, b) => {
    if (a.kpi.confirmationRate !== b.kpi.confirmationRate) {
      return a.kpi.confirmationRate - b.kpi.confirmationRate;
    }
    if (a.kpi.createdPending !== b.kpi.createdPending) {
      return b.kpi.createdPending - a.kpi.createdPending;
    }
    return 0;
  });
}

const WORKFLOW_COMPLETED_STEPS = ['Đề bài', 'Chấm bài', 'Kết quả'] as const;

export function ClassComparisonBar({
  classSummaries,
  activeClassId,
  activeBatch,
  classBatches,
  activeBatchKpi,
  workspaceTab,
  onChangeWorkspaceTab,
  onSelectClass,
  onSelectBatch,
}: ClassComparisonBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [classSearch, setClassSearch] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const activeSummary =
    classSummaries.find((item) => item.classRoom.id === activeClassId) ?? classSummaries[0];

  const prioritizedClasses = useMemo(() => {
    const sorted = sortClassSummariesByPriority(classSummaries);
    const q = classSearch.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      ({ classRoom, batches }) =>
        classRoom.name.toLowerCase().includes(q) ||
        classRoom.id.toLowerCase().includes(q) ||
        batches.some((batch) => batch.title.toLowerCase().includes(q)),
    );
  }, [classSummaries, classSearch]);

  useEffect(() => {
    if (!dropdownOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [dropdownOpen]);

  useEffect(() => {
    if (dropdownOpen) {
      searchInputRef.current?.focus();
    } else {
      setClassSearch('');
    }
  }, [dropdownOpen]);

  const handleChooseClass = (classId: string) => {
    onSelectClass(classId);
    setDropdownOpen(false);
  };

  return (
    <section aria-label="Điều hướng lớp học" className="space-y-3">
      {/* Thanh chuyển 2 góc nhìn cấp cao (chuẩn scale 6-20+ lớp) */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Chế độ xem lớp học"
          className="grid w-full grid-cols-2 gap-1 rounded-2xl border border-[#E6E2D6] bg-white p-1 sm:inline-flex sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={workspaceTab === 'class'}
            data-testid="tab-active-class"
            onClick={() => onChangeWorkspaceTab('class')}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm cursor-pointer ${
              workspaceTab === 'class'
                ? 'bg-[#1F6E65] text-white shadow-xs'
                : 'text-[#4B5563] hover:bg-[#F7F5EE] hover:text-[#1F2937]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="truncate">Điều phối lớp đang chọn</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={workspaceTab === 'overview'}
            data-testid="tab-class-overview"
            onClick={() => {
              setDropdownOpen(false);
              onChangeWorkspaceTab('overview');
            }}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm cursor-pointer ${
              workspaceTab === 'overview'
                ? 'bg-[#1F6E65] text-white shadow-xs'
                : 'text-[#4B5563] hover:bg-[#F7F5EE] hover:text-[#1F2937]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="truncate">Tổng quan các lớp ({classSummaries.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-[11px] text-[#4B5563] sm:text-xs">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
          <span>Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc</span>
        </div>
      </div>

      {/* Thẻ lớp đang chọn + Thanh tiến trình 4 bước nối sản phẩm gốc v1.15.9 + Combobox lớp & Đợt chấm */}
      {workspaceTab === 'class' && activeSummary ? (
        <div className="space-y-3 rounded-2xl border border-[#E6E2D6] bg-white p-3.5 shadow-xs sm:p-4">
          {/* Thanh ngữ cảnh 4 bước nối khớp Trợ lý chấm bài v1.15.9 */}
          <nav
            aria-label="Tiến trình quy trình Trợ lý chấm bài"
            data-testid="workflow-context-bar"
            className="flex flex-wrap items-center gap-1.5 border-b border-[#E6E2D6]/70 pb-3 text-xs"
          >
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
              Luồng gốc v1.15.9:
            </span>
            {WORKFLOW_COMPLETED_STEPS.map((stepLabel) => (
              <span key={stepLabel} className="inline-flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5]/70 px-2.5 py-0.5 font-medium text-[#047857]">
                  <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{stepLabel}</span>
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-[#4B5563]/60" aria-hidden="true" />
              </span>
            ))}
            <span
              aria-current="step"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1F6E65] px-3 py-0.5 font-semibold text-white"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-200" aria-hidden="true" />
              <span>Bước 4 · Phản hồi PH (Đang xem)</span>
            </span>
          </nav>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            {/* Combobox chọn lớp + Bộ chọn Đợt chấm ngay cạnh */}
            <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-2">
              <div ref={containerRef} className="relative">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
                  Lớp đang điều phối ({classSummaries.length} lớp · ưu tiên tỷ lệ thấp)
                </span>
                <button
                  type="button"
                  data-testid="class-selector-trigger"
                  aria-haspopup="listbox"
                  aria-expanded={dropdownOpen}
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/70 px-3 py-2 text-left transition-colors hover:border-[#1F6E65]/50 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/30 cursor-pointer"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="rounded-lg bg-[#1F6E65] px-2.5 py-0.5 text-xs font-bold text-white">
                      {activeSummary.classRoom.name}
                    </span>
                    <span className="text-xs font-medium text-[#4B5563]">
                      {activeBatchKpi.total} HS
                    </span>
                    <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#047857]">
                      {activeBatchKpi.confirmationRate}% xác nhận
                    </span>
                    <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-xs font-semibold text-[#B45309]">
                      còn {activeBatchKpi.createdPending} chờ
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#4B5563] transition-transform ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {dropdownOpen ? (
                  <div
                    role="listbox"
                    aria-label="Danh sách lớp học"
                    className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white shadow-lg"
                  >
                    <div className="border-b border-[#E6E2D6] bg-[#F7F5EE]/60 p-2.5">
                      <div className="relative">
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4B5563]"
                          aria-hidden="true"
                        />
                        <input
                          ref={searchInputRef}
                          type="search"
                          value={classSearch}
                          onChange={(e) => setClassSearch(e.target.value)}
                          placeholder="Tìm nhanh theo tên lớp hoặc đợt chấm…"
                          aria-label="Tìm nhanh lớp học"
                          className="min-h-[36px] w-full rounded-xl border border-[#E6E2D6] bg-white py-1.5 pl-8 pr-3 text-xs text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="max-h-64 divide-y divide-[#E6E2D6]/60 overflow-y-auto">
                      {prioritizedClasses.length === 0 ? (
                        <p className="px-4 py-4 text-center text-xs text-[#4B5563]">
                          Không tìm thấy lớp phù hợp.
                        </p>
                      ) : (
                        prioritizedClasses.map(
                          ({ classRoom, kpi, batchCount, latestBatch }) => {
                            const isSelected = classRoom.id === activeClassId;
                            return (
                              <button
                                key={classRoom.id}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                data-testid={`class-tab-${classRoom.id}`}
                                onClick={() => handleChooseClass(classRoom.id)}
                                className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#1F6E65]/10'
                                    : 'hover:bg-[#F7F5EE]/80'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="truncate text-xs font-bold text-[#1F2937] sm:text-sm">
                                      {classRoom.name}
                                    </span>
                                    <span className="shrink-0 rounded-md bg-[#F7F5EE] px-1.5 py-0.5 text-[11px] font-medium text-[#4B5563]">
                                      {batchCount} đợt chấm
                                    </span>
                                  </div>
                                  <p className="mt-0.5 truncate text-[11px] text-[#4B5563]">
                                    {latestBatch.title} · {latestBatch.gradedAt}
                                  </p>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                  <div className="text-right">
                                    <span className="block text-xs font-bold text-[#1F6E65]">
                                      {kpi.confirmationRate}%
                                    </span>
                                    <span className="block text-[11px] font-medium text-[#B45309]">
                                      còn {kpi.createdPending} chờ
                                    </span>
                                  </div>
                                  {isSelected ? (
                                    <Check
                                      className="h-4 w-4 text-[#1F6E65]"
                                      aria-hidden="true"
                                    />
                                  ) : null}
                                </div>
                              </button>
                            );
                          },
                        )
                      )}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Bộ chọn Đợt chấm ngay cạnh combobox lớp */}
              <div>
                <label
                  htmlFor="batch-selector"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]"
                >
                  Đợt chấm ({classBatches.length} đợt)
                </label>
                <div className="relative">
                  <select
                    id="batch-selector"
                    data-testid="batch-selector"
                    value={activeBatch.id}
                    onChange={(e) => onSelectBatch(e.target.value)}
                    className="min-h-[44px] w-full appearance-none rounded-xl border border-[#E6E2D6] bg-white py-2 pl-3 pr-9 text-xs font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/50 focus-visible:border-[#1F6E65] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/30 sm:text-sm cursor-pointer"
                  >
                    {classBatches.map((batch) => (
                      <option key={batch.id} value={batch.id}>
                        {batch.title} ({batch.gradedAt})
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* Thông tin đợt chấm hiện tại + lối tắt sang Tổng quan */}
            <div className="flex flex-col gap-2 border-t border-[#E6E2D6]/70 pt-3 sm:flex-row sm:items-center sm:justify-between lg:border-t-0 lg:pt-0">
              <div className="lg:text-right">
                <p className="text-xs font-semibold text-[#1F2937] sm:text-sm">
                  Môn {activeBatch.subject}
                </p>
                <p className="text-[11px] text-[#4B5563] sm:text-xs">
                  Ngày chấm: {activeBatch.gradedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onChangeWorkspaceTab('overview');
                }}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs font-semibold text-[#1F6E65] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#EFECE2] cursor-pointer"
              >
                <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>So sánh các lớp</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
