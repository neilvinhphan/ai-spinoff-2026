import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileQuestion,
  Sparkles,
} from 'lucide-react';
import type {
  ClassRoom,
  GradingBatch,
  KpiStats,
  SlipStatus,
  StudentSlip,
} from '../types/tracker';
import { extractScoreSummaryNote, getScoreBadgeClass, parseNumericScore } from '../utils/scoreUtils';
import { StudentDetailModal3A } from './StudentDetailModal3A';

interface Step3ResultsViewProps {
  classRoom: ClassRoom;
  batch: GradingBatch;
  slips: StudentSlip[];
  kpi: KpiStats;
  onCreateMockSlip: (studentId: string) => void;
  onGoToStep4: () => void;
  onGoToBranch3B?: () => void;
  onNotify: (message: string) => void;
}

const STATUS_PILL_MAP: Record<
  SlipStatus,
  { label: string; className: string; Icon: typeof CheckCircle2 }
> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'bg-[#ECFDF5] text-[#047857]',
    Icon: CheckCircle2,
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'bg-[#FFFBEB] text-[#B45309]',
    Icon: Clock,
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    className: 'bg-[#F3F4F6] text-[#4B5563]',
    Icon: FileQuestion,
  },
};

export function Step3ResultsView({
  classRoom,
  batch,
  slips,
  kpi,
  onCreateMockSlip,
  onGoToStep4,
  onGoToBranch3B: _onGoToBranch3B,
  onNotify,
}: Step3ResultsViewProps) {
  const [selectedSlipId, setSelectedSlipId] = useState<string | null>(null);

  const selectedSlip = useMemo(
    () => (selectedSlipId ? slips.find((s) => s.id === selectedSlipId) ?? null : null),
    [slips, selectedSlipId],
  );

  // Sắp xếp danh sách kết quả theo điểm từ cao xuống thấp (phiếu chưa có điểm xếp cuối)
  const sortedSlips = useMemo(() => {
    return [...slips].sort((a, b) => {
      const scoreA = parseNumericScore(a.scoreSummary);
      const scoreB = parseNumericScore(b.scoreSummary);
      if (scoreA === null && scoreB === null) {
        return a.studentCode.localeCompare(b.studentCode);
      }
      if (scoreA === null) return 1;
      if (scoreB === null) return -1;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return a.studentCode.localeCompare(b.studentCode);
    });
  }, [slips]);

  return (
    <div key={`step3-${batch.id}`} className="animate-fade-in space-y-3">
      {/* Đầu trang Kết quả & nút chuyển sang Đồng hành cùng con */}
      <section
        aria-label="Tổng quan kết quả chấm bài"
        className="flex flex-col gap-3 rounded-2xl border border-[#1F6E65]/20 bg-[#F0FDF9] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#1E293B] sm:text-base">
            Tổng hợp kết quả
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 tabular-nums">
            <strong>{kpi.createdTotal}/{kpi.total}</strong> phiếu · {kpi.confirmed} xác nhận ·{' '}
            {kpi.createdPending} chờ · Điểm cao đến thấp
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {/* Tạm ẩn nút Nhận xét màu vàng
          <button
            type="button"
            onClick={onGoToBranch3B}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#B45309] ring-1 ring-[#FDE68A] transition-colors hover:bg-amber-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]/35 cursor-pointer"
          >
            <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nhận xét</span>
          </button>
          */}

          <button
            type="button"
            data-testid="step3-go-step4-btn"
            onClick={onGoToStep4}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Đồng hành cùng con</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Tạm ẩn dải tóm tắt phổ điểm theo yêu cầu
      ...
      */}

      {/* Lưới thẻ điểm học sinh (sắp xếp từ cao xuống thấp) */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {sortedSlips.map((slip) => {
          const score = parseNumericScore(slip.scoreSummary);
          const statusMeta = STATUS_PILL_MAP[slip.status];
          const StatusIcon = statusMeta.Icon;

          return (
            <button
              key={slip.id}
              type="button"
              data-testid={`step3-student-card-${slip.id}`}
              onClick={() => setSelectedSlipId(slip.id)}
              className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-[#E6E2D6]/75 bg-white p-3.5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all hover:border-[#1F6E65]/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1E293B] group-hover:text-[#1F6E65]">
                    {slip.studentName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums">
                    {slip.studentCode}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-xl px-2 py-0.5 text-xs font-bold tabular-nums ring-1 ${getScoreBadgeClass(
                    score,
                  )}`}
                >
                  {score !== null ? `${score.toFixed(1)}đ` : '—'}
                </span>
              </div>

              <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                {score !== null ? extractScoreSummaryNote(slip.scoreSummary) : 'Chưa tạo phiếu'}
              </p>

              <div className="flex w-full items-center justify-between gap-2 border-t border-stone-100 pt-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
                >
                  <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{statusMeta.label}</span>
                </span>
                <span className="text-[11px] font-medium text-[#1F6E65] opacity-80 group-hover:opacity-100">
                  Chi tiết →
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <StudentDetailModal3A
        slip={selectedSlip}
        classRoom={classRoom}
        batch={batch}
        onClose={() => setSelectedSlipId(null)}
        onCreateMockSlip={onCreateMockSlip}
        onGoToStep4={onGoToStep4}
        onNotify={onNotify}
      />
    </div>
  );
}
