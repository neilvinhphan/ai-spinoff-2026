import { useMemo, useState } from 'react';
import { useTracker } from '../TrackerContext';
import { STATUS_META } from '../utils/statusMeta';

interface GradingSlipsPageProps {
  onOpenSlipDrawer: (slipId: string) => void;
}

export function GradingSlipsPage({ onOpenSlipDrawer }: GradingSlipsPageProps) {
  const { state, activeClassId, activeBatchId, selectBatch, createMockSlip, createBatchMockSlips } =
    useTracker();
  const [filterMode, setFilterMode] = useState<'ALL' | 'NOT_CREATED' | 'CREATED'>('ALL');

  const classBatches = state.batches.filter((b) => b.classId === activeClassId);
  const activeBatch =
    classBatches.find((b) => b.id === activeBatchId) ?? classBatches[0] ?? state.batches[0];

  const batchSlips = useMemo(
    () => state.slips.filter((s) => s.batchId === activeBatch.id),
    [state.slips, activeBatch.id]
  );

  const notCreatedIds = useMemo(
    () => batchSlips.filter((s) => s.status === 'NOT_CREATED').map((s) => s.id),
    [batchSlips]
  );

  const visible = useMemo(() => {
    return batchSlips.filter((s) => {
      if (filterMode === 'NOT_CREATED') return s.status === 'NOT_CREATED';
      if (filterMode === 'CREATED') return s.status !== 'NOT_CREATED';
      return true;
    });
  }, [batchSlips, filterMode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917]">
            Tạo phiếu kết quả
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Kiểm tra những học sinh chưa có phiếu trong đợt chấm để hoàn thiện trước khi theo dõi
            xác nhận.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Chọn đợt chấm"
            value={activeBatch.id}
            onChange={(e) => selectBatch(e.target.value)}
            className="ts-input w-auto font-medium"
          >
            {state.batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.classId} · {b.title}
              </option>
            ))}
          </select>

          {notCreatedIds.length > 0 && (
            <button
              type="button"
              onClick={() => createBatchMockSlips(notCreatedIds)}
              className="ts-btn-primary"
            >
              Tạo tất cả phiếu còn thiếu ({notCreatedIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-6 border-b border-[#E5E1D8]">
        {[
          { id: 'ALL' as const, label: `Tất cả (${batchSlips.length})` },
          { id: 'NOT_CREATED' as const, label: `Chưa tạo phiếu (${notCreatedIds.length})` },
          {
            id: 'CREATED' as const,
            label: `Đã tạo phiếu (${batchSlips.length - notCreatedIds.length})`,
          },
        ].map((tab) => {
          const active = filterMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`relative pb-3 text-sm tabular-nums transition-colors cursor-pointer ${
                active ? 'font-semibold text-[#1C1917]' : 'font-medium text-[#78716C] hover:text-[#1C1917]'
              }`}
            >
              {tab.label}
              {active && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1F6E65]" />}
            </button>
          );
        })}
      </div>

      {/* Flat Row List */}
      <div className="ts-sheet divide-y divide-[#E5E1D8]">
        {visible.map((slip) => {
          const stu = state.students.find((s) => s.id === slip.studentId);
          const meta = STATUS_META[slip.status];
          const isUncreated = slip.status === 'NOT_CREATED';

          return (
            <div
              key={slip.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[15px] font-medium text-[#1C1917]">{stu?.fullName}</span>
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium">
                    <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                    <span className={meta.textClass}>{meta.label}</span>
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-[#78716C]">
                  {slip.scoreSummary ?? 'Chưa phát sinh phiếu kết quả · Không tính vào mẫu số KPI'}
                </p>
              </div>

              <div className="shrink-0">
                {isUncreated ? (
                  <button
                    type="button"
                    onClick={() => createMockSlip(slip.id)}
                    className="ts-btn-primary"
                  >
                    Tạo phiếu kết quả
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenSlipDrawer(slip.id)}
                    className="ts-btn-secondary"
                  >
                    Chi tiết &amp; Soạn nhắc
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
