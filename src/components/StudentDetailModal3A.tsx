import { useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  FileQuestion,
  Info,
  X,
} from 'lucide-react';
import type { ClassRoom, GradingBatch, SlipStatus, StudentSlip } from '../types/tracker';
import { getScoreBadgeClass, parseNumericScore } from '../utils/scoreUtils';

interface StudentDetailModal3AProps {
  slip: StudentSlip | null;
  classRoom: ClassRoom;
  batch: GradingBatch;
  onClose: () => void;
  onCreateMockSlip: (studentId: string) => void;
  onGoToStep4: () => void;
  onNotify: (message: string) => void;
}

const STATUS_DISPLAY: Record<
  SlipStatus,
  { label: string; badgeClass: string; Icon: typeof CheckCircle2 }
> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    badgeClass: 'bg-[#ECFDF5] text-[#047857] ring-1 ring-[#A7F3D0]/80',
    Icon: CheckCircle2,
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    badgeClass: 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#FDE68A]/90',
    Icon: Clock,
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    badgeClass: 'bg-[#F3F4F6] text-[#4B5563] ring-1 ring-stone-200/80',
    Icon: FileQuestion,
  },
};

function buildZaloShareText(
  slip: StudentSlip,
  classRoom: ClassRoom,
  batch: GradingBatch,
): string {
  const scoreText = slip.scoreSummary ?? '8.0/10 – Đạt yêu cầu kiến thức trọng tâm (Mẫu)';
  const noteText =
    slip.teacherNote ??
    'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.';
  return [
    `[MÔ PHỎNG PHIẾU ZALO · ${classRoom.name}]`,
    `Đợt chấm: ${batch.title} (${batch.gradedAt})`,
    `Học sinh: ${slip.studentName} (${slip.studentCode})`,
    `Kết quả: ${scoreText}`,
    `Nhận xét GV: ${noteText}`,
    'Lưu ý: Bản mô phỏng cục bộ, không gửi tin nhắn thật.',
  ].join('\n');
}

export function StudentDetailModal3A({
  slip,
  classRoom,
  batch,
  onClose,
  onCreateMockSlip,
  onGoToStep4,
  onNotify,
}: StudentDetailModal3AProps) {
  useEffect(() => {
    if (!slip) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slip, onClose]);

  if (!slip) return null;

  const numericScore = parseNumericScore(slip.scoreSummary);
  const statusConfig = STATUS_DISPLAY[slip.status];
  const StatusIcon = statusConfig.Icon;

  const handleShareOrCopy = async () => {
    const shareText = buildZaloShareText(slip, classRoom, batch);
    try {
      await navigator.clipboard?.writeText(shareText);
    } catch {
      // Bỏ qua nếu môi trường trình duyệt chặn Clipboard API
    }

    if (slip.status === 'NOT_CREATED') {
      onCreateMockSlip(slip.id);
      onNotify('Đã tạo phiếu mẫu & sao chép phiếu Zalo (mô phỏng)');
    } else {
      onNotify('Đã sao chép phiếu Zalo mẫu (mô phỏng, không gửi thật)');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-3a-title"
      data-testid="modal-3a"
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[2px] overscroll-contain"
      onClick={onClose}
    >
      <div
        className="animate-view-enter w-full max-w-lg overflow-hidden rounded-2xl border border-[#E6E2D6]/80 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-stone-100 px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65]">
              Nhánh 3A · Chi tiết bài chấm ({classRoom.name})
            </p>
            <h3 id="modal-3a-title" className="mt-0.5 truncate text-base font-bold text-[#1E293B]">
              {slip.studentName}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {slip.studentCode} · {slip.parentName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết học sinh"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] p-3.5 ring-1 ring-[#E6E2D6]/75">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-xl px-2.5 py-1 text-sm font-bold tabular-nums ring-1 ${getScoreBadgeClass(
                  numericScore,
                )}`}
              >
                {numericScore !== null ? `${numericScore.toFixed(1)}/10` : 'Chưa có điểm'}
              </span>
              <span className="text-xs font-medium text-slate-600">
                {slip.scoreSummary ?? 'Chưa tạo phiếu từ bảng kết quả'}
              </span>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${statusConfig.badgeClass}`}
            >
              <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{statusConfig.label}</span>
            </span>
          </div>

          <div className="rounded-xl bg-white p-3.5 ring-1 ring-[#E6E2D6]/75">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Lời phê / Nhận xét bài làm
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#1E293B]">
              {slip.teacherNote ??
                'Học sinh chưa có phiếu nhận xét ở đợt này. Có thể bấm Chia sẻ PH bên dưới để tạo phiếu mẫu.'}
            </p>
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
            <span>
              Mô phỏng cục bộ · Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc
            </span>
          </p>

          <div className="flex flex-col-reverse gap-2 border-t border-stone-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              data-testid="modal-3a-share-btn"
              onClick={handleShareOrCopy}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#FAF9F6] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
              <span>
                {slip.status === 'NOT_CREATED'
                  ? 'Chia sẻ PH (Tạo phiếu & Copy Zalo)'
                  : 'Copy phiếu Zalo'}
              </span>
            </button>

            <button
              type="button"
              data-testid="modal-3a-go-step4-btn"
              onClick={() => {
                onClose();
                onGoToStep4();
              }}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <span>Theo dõi trạng thái phản hồi ở Bước 4</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
