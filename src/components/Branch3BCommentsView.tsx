import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  FilePlus2,
  Sparkles,
  Wallet,
} from 'lucide-react';
import type { ClassRoom, GradingBatch, SlipStatus, StudentSlip } from '../types/tracker';
import { getScoreBadgeClass, parseNumericScore } from '../utils/scoreUtils';

interface Branch3BCommentsViewProps {
  classRoom: ClassRoom;
  batch: GradingBatch;
  slips: StudentSlip[];
  onCreateMockSlip: (studentId: string) => void;
  onCreateBatchMockSlips: () => void;
  onBackToStep3: () => void;
  onGoToStep4: () => void;
  onNotify: (message: string) => void;
}

const TEACHER_X_UNIT_COST_VND = 150;
const VND_FORMATTER = new Intl.NumberFormat('vi-VN');

const STATUS_LABEL_MAP: Record<SlipStatus, { label: string; className: string }> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'bg-[#ECFDF5] text-[#047857]',
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'bg-[#FFFBEB] text-[#B45309]',
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    className: 'bg-[#F3F4F6] text-[#4B5563]',
  },
};

export function Branch3BCommentsView({
  classRoom,
  batch,
  slips,
  onCreateMockSlip,
  onCreateBatchMockSlips,
  onBackToStep3,
  onGoToStep4,
  onNotify,
}: Branch3BCommentsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const estimatedTotalCostVnd = slips.length * TEACHER_X_UNIT_COST_VND;
  const notCreatedCount = slips.filter((s) => s.status === 'NOT_CREATED').length;

  const handleCopyZalo = async (slip: StudentSlip) => {
    const scoreLine = slip.scoreSummary ?? '8.0/10 – Đạt yêu cầu kiến thức trọng tâm';
    const noteLine =
      slip.teacherNote ??
      'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.';
    const text = [
      `[${classRoom.name} · ${batch.title}]`,
      `Học sinh: ${slip.studentName} (${slip.studentCode})`,
      `Kết quả: ${scoreLine}`,
      `Nhận xét bài: ${noteLine}`,
    ].join('\n');

    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Bỏ qua nếu môi trường chặn clipboard
    }

    setCopiedId(slip.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === slip.id ? null : prev));
    }, 1500);
    onNotify(`Đã sao chép nhận xét Zalo của ${slip.studentName}`);
  };

  return (
    <div key={`branch3b-${batch.id}`} className="animate-fade-in space-y-3">
      {/* Đầu trang Nhận xét bài làm */}
      <section
        aria-label="Điều hướng Nhận xét bài"
        className="flex flex-col gap-3 rounded-2xl border border-[#FDE68A]/80 bg-white px-4 py-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 className="text-sm font-bold text-[#1E293B] sm:text-base">
            Nhận xét bài làm · {classRoom.name} ({slips.length} HS)
          </h2>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {notCreatedCount > 0 ? (
            <button
              type="button"
              data-testid="branch3b-batch-create-slips-btn"
              onClick={onCreateBatchMockSlips}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#1F6E65]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#1F6E65] transition-colors hover:bg-[#1F6E65]/5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>+ Tạo tất cả phiếu chưa tạo ({notCreatedCount})</span>
            </button>
          ) : null}

          <button
            type="button"
            data-testid="branch3b-back-step3-btn"
            onClick={onBackToStep3}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#FAF9F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
            <span>Về kết quả</span>
          </button>

          <button
            type="button"
            data-testid="branch3b-go-step4-btn"
            onClick={onGoToStep4}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Phản hồi PH</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Thanh ước tính chi phí Teacher X */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6E2D6]/75 bg-[#FAF9F6] px-4 py-2.5 text-xs tabular-nums text-slate-600">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#1E293B]">
          <Wallet className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
          <span>
            Chi phí Teacher X ước tính:{' '}
            <strong className="text-[#1F6E65]">
              {VND_FORMATTER.format(TEACHER_X_UNIT_COST_VND)}đ/bài × {slips.length} HS ={' '}
              {VND_FORMATTER.format(estimatedTotalCostVnd)}đ
            </strong>
          </span>
        </span>
        <span className="text-[11px] text-slate-500">
          Số dư ví: 17.928đ
        </span>
      </div>

      {/* Lưới thẻ nhận xét bài */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {slips.map((slip) => {
          const score = parseNumericScore(slip.scoreSummary);
          const statusMeta = STATUS_LABEL_MAP[slip.status];
          const isCopied = copiedId === slip.id;

          return (
            <article
              key={slip.id}
              data-testid={`branch3b-card-${slip.id}`}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E6E2D6]/75 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[#1E293B]">
                      {slip.studentName}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {slip.studentCode} · {slip.parentName}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-bold tabular-nums ring-1 ${getScoreBadgeClass(
                        score,
                      )}`}
                    >
                      {score !== null ? `${score.toFixed(1)}đ` : '—'}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>
                </div>

                <p className="rounded-xl bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#1E293B] ring-1 ring-[#E6E2D6]/60">
                  {slip.teacherNote ??
                    'Chưa tạo phiếu nhận xét cho học sinh này.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-stone-100 pt-2.5">
                {slip.status === 'NOT_CREATED' ? (
                  <button
                    type="button"
                    onClick={() => onCreateMockSlip(slip.id)}
                    className="inline-flex min-h-[32px] items-center gap-1.5 rounded-xl border border-[#1F6E65]/40 bg-white px-3 py-1 text-xs font-semibold text-[#1F6E65] transition-colors hover:bg-[#1F6E65]/5 cursor-pointer"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>+ Tạo phiếu</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  data-testid={`branch3b-copy-${slip.id}`}
                  onClick={() => handleCopyZalo(slip)}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                    isCopied
                      ? 'bg-[#ECFDF5] text-[#047857] ring-1 ring-[#A7F3D0]'
                      : 'bg-stone-100/90 text-[#1E293B] hover:bg-stone-200/75'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                      <span>Copy Zalo</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
