import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, LayoutGrid, Search } from 'lucide-react';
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
    <section aria-label="Điều hướng lớp học" className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
      {workspaceTab === 'class' && activeSummary ? (
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          {/* Combobox chọn lớp phẳng sạch trên nền canvas */}
          <div ref={containerRef} className="relative sm:w-72 lg:w-[290px]">
            <button
              type="button"
              data-testid="class-selector-trigger"
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              aria-label={`Chọn lớp học, hiện tại ${activeSummary.classRoom.name}`}
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl bg-white px-3 py-1.5 text-left ring-1 ring-stone-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:ring-stone-300 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <div className="flex min-w-0 items-center gap-1.5 text-xs sm:text-[13px]">
                <span className="truncate font-semibold text-[#1E293B]">
                  {activeSummary.classRoom.name}
                </span>
                <span className="shrink-0 tabular-nums text-xs text-slate-500">
                  · {activeBatchKpi.total} HS
                </span>
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {dropdownOpen ? (
              <div
                role="listbox"
                aria-label="Danh sách lớp học"
                className="absolute left-0 right-0 z-40 mt-1.5 min-w-[290px] overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.10)]"
              >
                <div className="border-b border-stone-100 bg-[#FAF9F6] p-2">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      type="search"
                      autoComplete="off"
                      value={classSearch}
                      onChange={(e) => setClassSearch(e.target.value)}
                      placeholder="Tìm theo tên lớp hoặc đợt chấm…"
                      aria-label="Tìm nhanh lớp học"
                      className="min-h-[36px] w-full rounded-xl bg-white py-1 pl-8 pr-3 text-xs text-[#1E293B] ring-1 ring-stone-200/80 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35"
                    />
                  </div>
                </div>

                <div className="max-h-64 divide-y divide-stone-100 overflow-y-auto overscroll-contain">
                  {prioritizedClasses.length === 0 ? (
                    <p className="px-4 py-4 text-center text-xs text-slate-500">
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
                                ? 'bg-[#1F6E65]/8'
                                : 'hover:bg-[#FAF9F6]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-xs font-semibold text-[#1E293B] sm:text-sm">
                                  {classRoom.name}
                                </span>
                                <span className="shrink-0 rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                                  {batchCount} đợt
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                {latestBatch.title} · {latestBatch.gradedAt}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <div className="text-right tabular-nums">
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

          {/* Bộ chọn Đợt chấm */}
          <div className="relative min-w-0 flex-1 lg:max-w-md">
            <select
              id="batch-selector"
              data-testid="batch-selector"
              aria-label="Chọn đợt chấm"
              value={activeBatch.id}
              onChange={(e) => onSelectBatch(e.target.value)}
              className="min-h-[38px] w-full appearance-none truncate rounded-xl bg-white py-1.5 pl-3 pr-8 text-xs font-semibold text-[#1E293B] ring-1 ring-stone-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:ring-stone-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 sm:text-[13px] cursor-pointer"
            >
              {classBatches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.title} ({batch.gradedAt})
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : (
        <div className="text-xs font-medium text-slate-500 sm:text-[13px]">
          Tổng quan tiến độ xác nhận toàn bộ các lớp (xếp lớp cần chú ý lên đầu)
        </div>
      )}

      {/* Segmented control kiểu Notion/Linear */}
      <div
        role="tablist"
        aria-label="Chế độ xem lớp học"
        className="grid w-full shrink-0 grid-cols-2 gap-0.5 rounded-xl bg-stone-200/65 p-0.5 lg:inline-flex lg:w-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={workspaceTab === 'class'}
          data-testid="tab-active-class"
          onClick={() => onChangeWorkspaceTab('class')}
          className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[10px] px-3 py-1 text-xs font-semibold transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[32px] cursor-pointer ${
            workspaceTab === 'class'
              ? 'bg-white text-[#1F6E65] shadow-xs'
              : 'text-slate-600 hover:text-[#1E293B]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Lớp hiện tại</span>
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
          className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[10px] px-3 py-1 text-xs font-semibold transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:min-h-[32px] cursor-pointer ${
            workspaceTab === 'overview'
              ? 'bg-white text-[#1F6E65] shadow-xs'
              : 'text-slate-600 hover:text-[#1E293B]'
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Tổng quan ({classSummaries.length})</span>
        </button>
      </div>
    </section>
  );
}
