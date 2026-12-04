import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FileQuestion,
  MessageSquareQuote,
  Sparkles,
} from 'lucide-react';
import type {
  ClassRoom,
  GradingBatch,
  KpiStats,
  SlipStatus,
  StudentSlip,
} from '../types/tracker';
import { getScoreBadgeClass, parseNumericScore } from '../utils/scoreUtils';
import { StudentDetailModal3A } from './StudentDetailModal3A';

interface Step3ResultsViewProps {
  classRoom: ClassRoom;
  batch: GradingBatch;
  slips: StudentSlip[];
  kpi: KpiStats;
  onCreateMockSlip: (studentId: string) => void;
  onGoToStep4: () => void;
  onGoToBranch3B: () => void;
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
  onGoToBranch3B,
  onNotify,
}: Step3ResultsViewProps) {
  const [selectedSlipId, setSelectedSlipId] = useState<string | null>(null);

  const selectedSlip = useMemo(
    () => (selectedSlipId ? slips.find((s) => s.id === selectedSlipId) ?? null : null),
    [slips, selectedSlipId],
  );

  const scoreStats = useMemo(() => {
    const scores: number[] = [];
    let highCount = 0;
    let midCount = 0;
    let needsSupportCount = 0;
    let ungradedCount = 0;

    for (const slip of slips) {
      const score = parseNumericScore(slip.scoreSummary);
      if (score === null) {
        ungradedCount += 1;
        continue;
      }
      scores.push(score);
      if (score >= 8.5) highCount += 1;
      else if (score >= 7.0) midCount += 1;
      else needsSupportCount += 1;
    }

    const avg =
      scores.length > 0
        ? (scores.reduce((sum, val) => sum + val, 0) / scores.length).toFixed(1)
        : '—';
    const max = scores.length > 0 ? Math.max(...scores).toFixed(1) : '—';
    const min = scores.length > 0 ? Math.min(...scores).toFixed(1) : '—';

    return {
      gradedCount: scores.length,
      avg,
      max,
      min,
      highCount,
      midCount,
      needsSupportCount,
      ungradedCount,
    };
  }, [slips]);

  return (
    <div key={`step3-${batch.id}`} className="animate-fade-in space-y-3">
      {/* Banner cầu nối nổi bật từ Bước 3 sang Bước 4 */}
      <section
        aria-label="Cầu nối sang Bước 4 theo dõi phản hồi phụ huynh"
        className="flex flex-col gap-3 rounded-2xl border border-[#1F6E65]/20 bg-[#F0FDF9] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#1F6E65]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#1F6E65]">
            Bước 3 · Bảng kết quả chấm bài (v1.15.12)
          </span>
          <h2 className="text-sm font-bold text-[#1E293B] sm:text-base">
            {classRoom.name} · {batch.title}
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 tabular-nums">
            Đã có <strong>{kpi.createdTotal}/{kpi.total}</strong> phiếu kết quả ({kpi.confirmed}{' '}
            đã xác nhận, {kpi.createdPending} chờ xác nhận). Đã tạo phiếu không đồng nghĩa với đã
            gửi hay đã đọc.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onGoToBranch3B}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#B45309] ring-1 ring-[#FDE68A] transition-colors hover:bg-amber-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]/35 cursor-pointer"
          >
            <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nhận xét bài (Nhánh 3B)</span>
          </button>

          <button
            type="button"
            data-testid="step3-go-step4-btn"
            onClick={onGoToStep4}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sang Bước 4 · Theo dõi phản hồi PH</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Dải tóm tắt phổ điểm tính trực tiếp từ batchSlips */}
      <section
        aria-label="Tóm tắt phổ điểm"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E2D6]/75 bg-white px-4 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.05)] tabular-nums"
      >
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E293B]">
            <BarChart3 className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
            <span>Phổ điểm ({scoreStats.gradedCount}/{slips.length} bài):</span>
          </span>
          <span className="text-slate-600">
            Trung bình <strong className="text-[#1F6E65]">{scoreStats.avg}/10</strong>
          </span>
          <span className="text-stone-300" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-600">
            Cao nhất <strong>{scoreStats.max}</strong> · Thấp nhất <strong>{scoreStats.min}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
          <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[#047857]">
            ≥ 8.5: {scoreStats.highCount} HS
          </span>
          <span className="rounded-full bg-[#E6F4F1] px-2.5 py-0.5 text-[#1F6E65]">
            7.0–8.4: {scoreStats.midCount} HS
          </span>
          {scoreStats.needsSupportCount > 0 ? (
            <span className="rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[#B45309]">
              &lt; 7.0: {scoreStats.needsSupportCount} HS
            </span>
          ) : null}
          {scoreStats.ungradedCount > 0 ? (
            <span className="rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[#4B5563]">
              Chưa tạo phiếu: {scoreStats.ungradedCount} HS
            </span>
          ) : null}
        </div>
      </section>

      {/* Lưới thẻ điểm học sinh giống v1.15.12 */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {slips.map((slip) => {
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
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {slip.studentCode} · {slip.parentName}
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
                {slip.scoreSummary ?? 'Chưa tạo phiếu kết quả (bấm để xem chi tiết & tạo mẫu)'}
              </p>

              <div className="flex w-full items-center justify-between gap-2 border-t border-stone-100 pt-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
                >
                  <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{statusMeta.label}</span>
                </span>
                <span className="text-[11px] font-medium text-[#1F6E65] opacity-80 group-hover:opacity-100">
                  Xem chi tiết →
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
