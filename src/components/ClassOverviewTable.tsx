import { useMemo, useState } from 'react';
import { ArrowDownWideNarrow, ArrowRight, Search, X } from 'lucide-react';
import type { ClassKpiSummary, FilterStatus, KpiStats } from '../types/tracker';
import { sortClassSummariesByPriority } from './ClassComparisonBar';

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
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      ({ classRoom, batches }) =>
        classRoom.name.toLowerCase().includes(q) ||
        classRoom.id.toLowerCase().includes(q) ||
        batches.some((batch) => batch.title.toLowerCase().includes(q)),
    );
  }, [classSummaries, query]);

  return (
    <div className="space-y-4">
      {/* Tóm tắt toàn khối / nhiều lớp */}
      <section
        aria-label="Tổng hợp các lớp"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
      >
        <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">
            Tổng số lớp
          </span>
          <p className="mt-1 text-2xl font-bold text-[#1F2937] sm:text-3xl">
            {classSummaries.length}
          </p>
          <p className="mt-1 text-[11px] text-[#4B5563]">
            {totalBatchCount} đợt chấm · {overallKpi.total} lượt phiếu (mẫu)
          </p>
        </div>

        <div className="rounded-2xl border border-[#1F6E65]/30 bg-white p-3 sm:p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65] sm:text-xs">
            Tỷ lệ chung
          </span>
          <p className="mt-1 text-2xl font-bold text-[#1F6E65] sm:text-3xl">
            {overallKpi.confirmationRate}%
          </p>
          <p className="mt-1 text-[11px] text-[#4B5563]">
            {overallKpi.confirmed}/{overallKpi.createdTotal} phiếu đã tạo
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#B45309] sm:text-xs">
            Chờ xác nhận
          </span>
          <p className="mt-1 text-2xl font-bold text-[#B45309] sm:text-3xl">
            {overallKpi.createdPending}
          </p>
          <p className="mt-1 text-[11px] text-[#4B5563]">Cần ưu tiên rà soát</p>
        </div>

        <div className="rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">
            Chưa tạo phiếu
          </span>
          <p className="mt-1 text-2xl font-bold text-[#1F2937] sm:text-3xl">
            {overallKpi.notCreated}
          </p>
          <p className="mt-1 text-[11px] text-[#4B5563]">Không tính vào mẫu số KPI</p>
        </div>
      </section>

      {/* Thanh tìm lớp & chỉ dẫn sắp xếp */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#E6E2D6] bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-[#4B5563]">
          <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-[#1F6E65]" aria-hidden="true" />
          <span>Xếp hạng ưu tiên: tỷ lệ xác nhận thấp nhất &amp; nhiều phiếu chờ nhất lên đầu</span>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm lớp theo tên hoặc mã..."
            aria-label="Tìm lớp theo tên hoặc mã"
            className="min-h-[40px] w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/60 py-2 pl-9 pr-9 text-sm text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:bg-white focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa tìm kiếm lớp"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#4B5563] hover:bg-gray-200/70 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Bảng so sánh nhiều lớp trên desktop */}
      {filteredSummaries.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E2D6] bg-white px-6 py-10 text-center text-sm text-[#4B5563]">
          Không có lớp nào khớp với từ khóa tìm kiếm.
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white shadow-xs md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E6E2D6] bg-[#F7F5EE]/70 text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
                  <th className="px-5 py-3.5">Lớp &amp; Đợt chấm</th>
                  <th className="px-4 py-3.5">Sĩ số</th>
                  <th className="px-4 py-3.5">Chờ xác nhận</th>
                  <th className="px-4 py-3.5">Tỷ lệ xác nhận</th>
                  <th className="px-5 py-3.5 text-right">Đi tới lớp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2D6]">
                {filteredSummaries.map(({ classRoom, kpi, batchCount, latestBatch, pendingBatchId }) => {
                  const isCurrent = classRoom.id === activeClassId;
                  return (
                    <tr
                      key={classRoom.id}
                      data-testid={`overview-row-${classRoom.id}`}
                      className={isCurrent ? 'bg-[#1F6E65]/5' : 'hover:bg-[#F7F5EE]/40'}
                    >
                      <td className="px-5 py-4 align-middle">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#1F2937]">{classRoom.name}</span>
                          <span className="rounded-md bg-[#F7F5EE] px-2 py-0.5 text-[11px] font-medium text-[#4B5563]">
                            {batchCount} đợt chấm
                          </span>
                          {isCurrent ? (
                            <span className="rounded-full bg-[#1F6E65]/15 px-2 py-0.5 text-[11px] font-semibold text-[#1F6E65]">
                              Đang chọn
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs text-[#4B5563]">
                          Mới nhất: {latestBatch.title} · {latestBatch.gradedAt}
                        </p>
                      </td>
                      <td className="px-4 py-4 align-middle text-sm text-[#1F2937]">
                        {kpi.total} HS
                        <span className="block text-xs text-[#4B5563]">
                          Chưa tạo: {kpi.notCreated}
                        </span>
                      </td>
                      <td className="px-4 py-4 align-middle">
                        <span className="inline-flex items-center rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-xs font-bold text-[#B45309]">
                          {kpi.createdPending} chờ xác nhận
                        </span>
                      </td>
                      <td className="w-56 px-4 py-4 align-middle">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-bold text-[#1F6E65]">{kpi.confirmationRate}%</span>
                          <span className="text-[#4B5563]">
                            {kpi.confirmed}/{kpi.createdTotal} phiếu
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F7F5EE]">
                          <div
                            className="h-full rounded-full bg-[#1F6E65]"
                            style={{ width: `${kpi.confirmationRate}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right align-middle">
                        <div className="inline-flex items-center gap-2">
                          {kpi.createdPending > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                onJumpToClass(classRoom.id, 'CREATED_PENDING', pendingBatchId)
                              }
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
                            >
                              <span>Lọc chờ ({kpi.createdPending})</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => onJumpToClass(classRoom.id, 'ALL', latestBatch.id)}
                            className="inline-flex min-h-[38px] items-center rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-xs font-semibold text-[#1F2937] transition-colors hover:bg-[#F7F5EE] cursor-pointer"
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
                  className={`rounded-2xl border bg-white p-3.5 shadow-xs ${
                    isCurrent ? 'border-[#1F6E65] ring-1 ring-[#1F6E65]/20' : 'border-[#E6E2D6]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[#1F2937]">
                        {classRoom.name}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-[#4B5563]">
                        {batchCount} đợt chấm · {latestBatch.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#4B5563]">
                        {kpi.total} HS · Chưa tạo: {kpi.notCreated}
                      </p>
                    </div>
                    <span className="shrink-0 text-lg font-bold text-[#1F6E65]">
                      {kpi.confirmationRate}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F7F5EE]">
                    <div
                      className="h-full rounded-full bg-[#1F6E65]"
                      style={{ width: `${kpi.confirmationRate}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs text-[#4B5563]">
                    <span>
                      Chờ xác nhận:{' '}
                      <strong className="text-[#B45309]">{kpi.createdPending}</strong>
                    </span>
                    <span>
                      {kpi.confirmed}/{kpi.createdTotal} phiếu đã tạo
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {kpi.createdPending > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToClass(classRoom.id, 'CREATED_PENDING', pendingBatchId)
                        }
                        className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-[#1F6E65] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        <span>Lọc chờ ({kpi.createdPending})</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onJumpToClass(classRoom.id, 'ALL', latestBatch.id)}
                      className={`inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs font-semibold text-[#1F2937] cursor-pointer ${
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
