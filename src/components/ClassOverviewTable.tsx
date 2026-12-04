import { useMemo, useState } from 'react';
import { ArrowDownWideNarrow, ArrowRight, Search, X } from 'lucide-react';
import type { ClassKpiSummary, FilterStatus, KpiStats } from '../types/tracker';
import { normalizeVi } from '../utils/textUtils';

function sortClassSummariesByPriority(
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

interface ClassOverviewTableProps {
  classSummaries: ClassKpiSummary[];
  overallKpi: KpiStats;
  activeClassId: string;
  onJumpToClass: (classId: string, initialFilter?: FilterStatus, batchId?: string) => void;
}

export function ClassOverviewTable({
  classSummaries,
  overallKpi,
  activeClassId,
  onJumpToClass,
}: ClassOverviewTableProps) {
  const [query, setQuery] = useState('');

  const totalBatchCount = useMemo(
    () => classSummaries.reduce((sum, item) => sum + item.batchCount, 0),
    [classSummaries],
  );

  const filteredSummaries = useMemo(() => {
    const sorted = sortClassSummariesByPriority(classSummaries);
    const q = normalizeVi(query);
    if (!q) return sorted;
    return sorted.filter(
      ({ classRoom, batches }) =>
        normalizeVi(classRoom.name).includes(q) ||
        normalizeVi(classRoom.id).includes(q) ||
        batches.some((batch) => normalizeVi(batch.title).includes(q)),
    );
  }, [classSummaries, query]);

  return (
    <div className="animate-view-enter space-y-3">
      {/* Tóm tắt nhiều lớp thoáng sạch */}
      <section
        aria-label="Tổng hợp các lớp"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
      >
        <div className="rounded-2xl border border-[#E6E2D6]/75 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Tổng số lớp
          </span>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {classSummaries.length}
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            {totalBatchCount} đợt chấm · {overallKpi.total} học sinh
          </p>
        </div>

        <div className="rounded-2xl border border-[#1F6E65]/30 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65]">
            Tỷ lệ chung
          </span>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#1F6E65]">
            {overallKpi.confirmationRate}%
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            {overallKpi.confirmed}/{overallKpi.createdTotal} phiếu đã tạo
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E2D6]/75 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#B45309]">
            Chờ xác nhận
          </span>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#B45309]">
            {overallKpi.createdPending}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Cần ưu tiên nhắc</p>
        </div>

        <div className="rounded-2xl border border-[#E6E2D6]/75 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Chưa tạo phiếu
          </span>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {overallKpi.notCreated}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Không tính vào mẫu số tỷ lệ</p>
        </div>
      </section>

      {/* Thanh tìm lớp & chỉ dẫn sắp xếp */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#E6E2D6]/75 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-[#1F6E65]" aria-hidden="true" />
          <span>Ưu tiên lớp có tỷ lệ xác nhận thấp &amp; nhiều phiếu chờ lên đầu</span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm lớp theo tên hoặc mã…"
            aria-label="Tìm lớp theo tên hoặc mã"
            className="min-h-[38px] w-full rounded-xl bg-[#FAF9F6] py-1.5 pl-8 pr-8 text-xs text-slate-900 ring-1 ring-stone-200/80 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35 sm:min-h-[32px]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa tìm kiếm lớp"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-stone-200/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Bảng so sánh nhiều lớp trên desktop */}
      {filteredSummaries.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E2D6]/75 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          Không có lớp nào khớp với từ khóa tìm kiếm.
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-[#E6E2D6]/75 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6E2D6]/75 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5">Lớp &amp; Đợt chấm</th>
                  <th className="px-3 py-2.5">Sĩ số</th>
                  <th className="px-3 py-2.5">Chờ xác nhận</th>
                  <th className="px-3 py-2.5">Tỷ lệ xác nhận</th>
                  <th className="px-4 py-2.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredSummaries.map(({ classRoom, kpi, batchCount, latestBatch, pendingBatchId }) => {
                  const isCurrent = classRoom.id === activeClassId;
                  return (
                    <tr
                      key={classRoom.id}
                      data-testid={`overview-row-${classRoom.id}`}
                      className={`transition-colors ${
                        isCurrent ? 'bg-[#1F6E65]/5' : 'hover:bg-[#FAF9F6]/80'
                      }`}
                    >
                      <td className="px-4 py-3 align-middle">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{classRoom.name}</span>
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                            {batchCount} đợt
                          </span>
                          {isCurrent ? (
                            <span className="rounded-full bg-[#1F6E65]/12 px-2 py-0.5 text-[11px] font-semibold text-[#1F6E65]">
                              Đang chọn
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Mới nhất: {latestBatch.title} · {latestBatch.gradedAt}
                        </p>
                      </td>
                      <td className="px-3 py-3 align-middle text-xs tabular-nums text-slate-900 sm:text-sm">
                        {kpi.total} HS
                        <span className="block text-[11px] text-slate-500">
                          Chưa tạo: {kpi.notCreated}
                        </span>
                      </td>
                      <td className="px-3 py-3 align-middle">
                        <span className="inline-flex items-center rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#B45309] ring-1 ring-[#FDE68A]/90">
                          {kpi.createdPending} chờ xác nhận
                        </span>
                      </td>
                      <td className="w-52 px-3 py-3 align-middle">
                        <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                          <span className="font-bold text-[#1F6E65]">{kpi.confirmationRate}%</span>
                          <span className="text-slate-500">
                            {kpi.confirmed}/{kpi.createdTotal} phiếu
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200/80">
                          <div
                            className="h-full rounded-full bg-[#1F6E65] transition-[width] duration-500 ease-out"
                            style={{ width: `${kpi.confirmationRate}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right align-middle whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {kpi.createdPending > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                onJumpToClass(classRoom.id, 'CREATED_PENDING', pendingBatchId)
                              }
                              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-3 py-1 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                            >
                              <span>Lọc chờ ({kpi.createdPending})</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => onJumpToClass(classRoom.id, 'ALL', latestBatch.id)}
                            className="inline-flex min-h-[32px] items-center rounded-xl bg-stone-100 px-3 py-1 text-xs font-medium text-slate-900 transition-all hover:bg-stone-200/70 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                          >
                            Mở lớp
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Danh sách thẻ compact trên mobile */}
          <div className="space-y-2.5 md:hidden">
            {filteredSummaries.map(({ classRoom, kpi, batchCount, latestBatch, pendingBatchId }) => {
              const isCurrent = classRoom.id === activeClassId;
              return (
                <article
                  key={classRoom.id}
                  data-testid={`overview-card-${classRoom.id}`}
                  className={`rounded-2xl border bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${
                    isCurrent
                      ? 'border-[#1F6E65]/50 ring-1 ring-[#1F6E65]/25'
                      : 'border-[#E6E2D6]/75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {classRoom.name}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {batchCount} đợt chấm · {latestBatch.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] tabular-nums text-slate-500">
                        {kpi.total} HS · Chưa tạo: {kpi.notCreated}
                      </p>
                    </div>
                    <span className="shrink-0 text-lg font-bold tabular-nums text-[#1F6E65]">
                      {kpi.confirmationRate}%
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-200/80">
                    <div
                      className="h-full rounded-full bg-[#1F6E65] transition-[width] duration-500 ease-out"
                      style={{ width: `${kpi.confirmationRate}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs tabular-nums text-slate-500">
                    <span>
                      Chờ xác nhận:{' '}
                      <strong className="text-[#B45309]">{kpi.createdPending}</strong>
                    </span>
                    <span>
                      {kpi.confirmed}/{kpi.createdTotal} phiếu đã tạo
                    </span>
                  </div>

                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {kpi.createdPending > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToClass(classRoom.id, 'CREATED_PENDING', pendingBatchId)
                        }
                        className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-[#1F6E65] px-3 py-2 text-xs font-semibold text-white transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <span>Lọc chờ ({kpi.createdPending})</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onJumpToClass(classRoom.id, 'ALL', latestBatch.id)}
                      className={`inline-flex min-h-[40px] items-center justify-center rounded-xl bg-stone-100 px-3 py-2 text-xs font-semibold text-slate-900 transition-all active:scale-[0.98] cursor-pointer ${
                        kpi.createdPending === 0 ? 'col-span-2' : ''
                      }`}
                    >
                      Mở lớp
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
