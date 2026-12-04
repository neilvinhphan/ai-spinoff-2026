import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FilePlus2,
  FileQuestion,
  HeartHandshake,
  History,
  MessageSquareText,
  SquareArrowOutUpRight,
} from 'lucide-react';
import type { SlipStatus, StudentSlip } from '../types/tracker';

function buildParallelParentUrl(slip: StudentSlip): string {
  const params = new URLSearchParams({
    class: slip.classId,
    batch: slip.batchId,
    tab: 'class',
    view: 'parent',
    student: slip.id,
  });
  return `?${params.toString()}`;
}

interface StudentTableProps {
  slips: StudentSlip[];
  resetPageKey: string;
  highlightedStudentId: string | null;
  selectedPendingIds: string[];
  onToggleSelectPending: (studentId: string) => void;
  onSelectPendingBatch: (studentIds: string[]) => void;
  onOpenBatchReminder: () => void;
  onOpenParentView: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onOpenReminderDrawer: (slip: StudentSlip) => void;
  onViewMessage: (slip: StudentSlip) => void;
  onResetFilters: () => void;
}

const STATUS_BADGE_MAP: Record<
  SlipStatus,
  {
    label: string;
    className: string;
    Icon: typeof CheckCircle2;
  }
> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]',
    Icon: CheckCircle2,
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
    Icon: Clock,
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    className: 'border-[#E5E7EB] bg-[#F3F4F6] text-[#4B5563]',
    Icon: FileQuestion,
  },
};

function StatusBadge({ status }: { status: SlipStatus }) {
  const config = STATUS_BADGE_MAP[status];
  const Icon = config.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${config.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}

function OverdueBadge({ slip }: { slip: StudentSlip }) {
  if (slip.status !== 'CREATED_PENDING' || slip.daysSinceCreated === undefined) {
    return null;
  }
  if (slip.daysSinceCreated >= 7) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#B91C1C]">
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Quá hạn &gt; 7 ngày</span>
      </span>
    );
  }
  if (slip.daysSinceCreated >= 3) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Quá hạn &gt; 72h</span>
      </span>
    );
  }
  return null;
}

interface LogEntry {
  key: string;
  label: string;
  timestamp: string;
  dotClass: string;
  textClass: string;
  preview?: string;
}

function buildLogEntries(slip: StudentSlip): LogEntry[] {
  const entries: LogEntry[] = [];

  if (slip.createdAt) {
    entries.push({
      key: 'created',
      label: 'Đã tạo phiếu',
      timestamp: slip.createdAt,
      dotClass: 'bg-[#4B5563]',
      textClass: 'text-[#4B5563]',
    });
  }

  slip.reminderLogs.forEach((log, idx) => {
    const fullOrPreview = log.message || log.preview || undefined;
    if (log.scenario === 'THANK_YOU') {
      entries.push({
        key: `thank-${idx}-${log.timestamp}`,
        label: 'Cảm ơn (mẫu)',
        timestamp: log.timestamp,
        dotClass: 'bg-[#047857]',
        textClass: 'text-[#047857]',
        preview: fullOrPreview,
      });
    } else {
      entries.push({
        key: `rem-${log.round}-${idx}-${log.timestamp}`,
        label: `Mô phỏng nhắc lần ${log.round}`,
        timestamp: log.timestamp,
        dotClass: 'bg-[#B45309]',
        textClass: 'text-[#B45309]',
        preview: fullOrPreview,
      });
    }
  });

  if (slip.confirmedAt) {
    entries.push({
      key: 'confirmed',
      label: 'PH xác nhận',
      timestamp: slip.confirmedAt,
      dotClass: 'bg-[#047857]',
      textClass: 'text-[#047857] font-semibold',
    });
  }

  return entries;
}

function CollapsibleMiniLog({ slip }: { slip: StudentSlip }) {
  const [isOpen, setIsOpen] = useState(false);

  if (slip.status === 'NOT_CREATED') {
    return null;
  }

  const entries = buildLogEntries(slip);
  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="mt-1.5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        data-testid={`mini-log-toggle-${slip.id}`}
        className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE]/80 px-2.5 py-1 text-xs font-medium text-[#4B5563] transition-colors hover:border-[#1F6E65]/40 hover:text-[#1F2937] cursor-pointer"
      >
        <History className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
        <span>Nhật ký ({entries.length} mốc)</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div
          data-testid={`mini-log-${slip.id}`}
          className="mt-2 space-y-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/70 p-2.5 text-xs"
        >
          {entries.map((entry) => (
            <div key={entry.key} className="space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 ${entry.textClass}`}>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${entry.dotClass}`}
                    aria-hidden="true"
                  />
                  <span>{entry.label}</span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-[#4B5563]">
                  {entry.timestamp}
                </span>
              </div>
              {entry.preview ? (
                <p className="line-clamp-3 pl-3 text-[11px] leading-relaxed text-[#4B5563]/90">
                  {entry.preview}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function MessagePreview({ slip }: { slip: StudentSlip }) {
  if (slip.status === 'CONFIRMED') {
    return (
      <div className="space-y-1">
        <p className="line-clamp-2 text-sm text-[#1F2937]">
          {slip.parentMessage
            ? `“${slip.parentMessage}”`
            : 'Phụ huynh đã xác nhận (không kèm lời nhắn).'}
        </p>
        <CollapsibleMiniLog slip={slip} />
      </div>
    );
  }

  if (slip.status === 'CREATED_PENDING') {
    return (
      <div className="space-y-1">
        <p className="text-sm text-[#4B5563]">Chưa có phản hồi từ phụ huynh</p>
        <CollapsibleMiniLog slip={slip} />
      </div>
    );
  }

  return <p className="text-sm text-[#4B5563]">Chưa phát sinh phiếu kết quả</p>;
}

function getReminderButtonLabel(reminderCount: number): string {
  if (reminderCount === 0) return 'Soạn nhắc';
  if (reminderCount === 1) return 'Mô phỏng nhắc lần 2';
  return `Mô phỏng nhắc lần ${reminderCount + 1}`;
}

function SlipActions({
  slip,
  onOpenParentView,
  onCreateMockSlip,
  onOpenReminderDrawer,
  onViewMessage,
  isMobile = false,
}: {
  slip: StudentSlip;
  onOpenParentView: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onOpenReminderDrawer: (slip: StudentSlip) => void;
  onViewMessage: (slip: StudentSlip) => void;
  isMobile?: boolean;
}) {
  if (slip.status === 'CREATED_PENDING') {
    const parallelHref = buildParallelParentUrl(slip);
    return (
      <div
        className={
          isMobile
            ? 'flex flex-col gap-2'
            : 'flex flex-wrap items-center justify-end gap-2'
        }
      >
        <div className={isMobile ? 'flex items-center gap-2' : 'inline-flex items-center gap-1.5'}>
          <button
            type="button"
            onClick={() => onOpenParentView(slip.id)}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer ${
              isMobile ? 'flex-1' : ''
            }`}
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Mở màn hình Phụ huynh</span>
          </button>
          <a
            href={parallelHref}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`open-parallel-tab-${slip.id}`}
            aria-label={`Mở tab PH song song cho ${slip.studentName}`}
            title="Mở tab PH song song"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white px-2.5 py-2 text-[#1F6E65] transition-colors hover:border-[#1F6E65]/50 hover:bg-[#F7F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/30"
          >
            <SquareArrowOutUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
        <button
          type="button"
          onClick={() => onOpenReminderDrawer(slip)}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            slip.reminderCount >= 1
              ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] hover:bg-amber-100/80'
              : 'border-[#E6E2D6] bg-white text-[#1F2937] hover:border-[#1F6E65]/40 hover:bg-[#F7F5EE]'
          } ${isMobile ? 'w-full' : ''}`}
        >
          <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{getReminderButtonLabel(slip.reminderCount)}</span>
        </button>
      </div>
    );
  }

  if (slip.status === 'NOT_CREATED') {
    return (
      <button
        type="button"
        onClick={() => onCreateMockSlip(slip.id)}
        className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#1F6E65] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F6E65] transition-colors hover:bg-[#1F6E65]/5 cursor-pointer ${
          isMobile ? 'w-full' : ''
        }`}
      >
        <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Tạo phiếu (mô phỏng)</span>
      </button>
    );
  }

  const parallelHref = buildParallelParentUrl(slip);

  if (isMobile) {
    return (
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onViewMessage(slip)}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#EFECE2] cursor-pointer"
        >
          <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
          <span>Xem lời nhắn</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenReminderDrawer(slip)}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#047857] transition-colors hover:bg-emerald-100/70 cursor-pointer"
        >
          <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Cảm ơn (mẫu)</span>
        </button>
        <div className="col-span-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenParentView(slip.id)}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border border-[#E6E2D6] bg-white px-3 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:bg-gray-50 cursor-pointer"
          >
            <span>Xem / sửa phiếu</span>
          </button>
          <a
            href={parallelHref}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`open-parallel-tab-${slip.id}`}
            aria-label={`Mở tab PH song song cho ${slip.studentName}`}
            title="Mở tab PH song song"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white px-2.5 py-2 text-[#1F6E65] transition-colors hover:border-[#1F6E65]/50 hover:bg-[#F7F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/30"
          >
            <SquareArrowOutUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <button
        type="button"
        onClick={() => onViewMessage(slip)}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#EFECE2] cursor-pointer"
      >
        <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
        <span>Xem lời nhắn</span>
      </button>
      <button
        type="button"
        onClick={() => onOpenReminderDrawer(slip)}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#047857] transition-colors hover:bg-emerald-100/70 cursor-pointer"
      >
        <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Cảm ơn (mẫu)</span>
      </button>
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onOpenParentView(slip.id)}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#E6E2D6] bg-white px-3 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:bg-gray-50 cursor-pointer"
        >
          <span>Xem / sửa phiếu</span>
        </button>
        <a
          href={parallelHref}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`open-parallel-tab-${slip.id}`}
          aria-label={`Mở tab PH song song cho ${slip.studentName}`}
          title="Mở tab PH song song"
          className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-[#E6E2D6] bg-white px-2.5 py-2 text-[#1F6E65] transition-colors hover:border-[#1F6E65]/50 hover:bg-[#F7F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/30"
        >
          <SquareArrowOutUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

const PAGE_SIZE = 20;

export function StudentTable({
  slips,
  resetPageKey,
  highlightedStudentId,
  selectedPendingIds,
  onToggleSelectPending,
  onSelectPendingBatch,
  onOpenBatchReminder,
  onOpenParentView,
  onCreateMockSlip,
  onOpenReminderDrawer,
  onViewMessage,
  onResetFilters,
}: StudentTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(slips.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [resetPageKey]);

  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleSlips =
    slips.length > PAGE_SIZE ? slips.slice(startIdx, startIdx + PAGE_SIZE) : slips;

  const allPendingInSlips = slips.filter((s) => s.status === 'CREATED_PENDING');
  const overduePendingInSlips = allPendingInSlips.filter((s) => (s.daysSinceCreated ?? 0) >= 3);
  const showBatchToolbar = allPendingInSlips.length >= 2 || selectedPendingIds.length > 0;
  const selectedSet = new Set(selectedPendingIds);
  const allVisiblePending = visibleSlips.filter((s) => s.status === 'CREATED_PENDING');
  const allVisiblePendingChecked =
    allVisiblePending.length > 0 && allVisiblePending.every((s) => selectedSet.has(s.id));

  if (slips.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E6E2D6] bg-white px-6 py-10 text-center">
        <p className="text-sm font-medium text-[#1F2937]">
          Không có học sinh nào khớp với bộ lọc hiện tại.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-3 inline-flex min-h-[40px] items-center rounded-xl bg-[#1F6E65] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
        >
          Xem tất cả học sinh
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Thanh thao tác chọn nhanh & mô phỏng nhắc hàng loạt (khi có >= 2 phiếu chờ xác nhận) */}
      {showBatchToolbar ? (
        <div
          data-testid="batch-reminder-toolbar"
          className="flex flex-col gap-2.5 rounded-2xl border border-[#1F6E65]/25 bg-white px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#1F2937]">
              Chọn nhanh phiếu chờ xác nhận:
            </span>
            <button
              type="button"
              onClick={() =>
                onSelectPendingBatch(
                  selectedPendingIds.length === allPendingInSlips.length
                    ? []
                    : allPendingInSlips.map((s) => s.id),
                )
              }
              className="rounded-lg border border-[#E6E2D6] bg-[#F7F5EE] px-2.5 py-1 font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 cursor-pointer tabular-nums"
            >
              {selectedPendingIds.length === allPendingInSlips.length
                ? 'Bỏ chọn tất cả'
                : `Tất cả chưa xác nhận (${allPendingInSlips.length})`}
            </button>
            {overduePendingInSlips.length > 0 ? (
              <button
                type="button"
                onClick={() => onSelectPendingBatch(overduePendingInSlips.map((s) => s.id))}
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 font-semibold text-[#B91C1C] transition-colors hover:bg-red-100/70 cursor-pointer tabular-nums"
              >
                Nhóm quá hạn &gt;72h ({overduePendingInSlips.length})
              </button>
            ) : null}
          </div>

          <button
            type="button"
            disabled={selectedPendingIds.length === 0}
            data-testid="open-batch-reminder-btn"
            onClick={onOpenBatchReminder}
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#185850] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer tabular-nums"
          >
            <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Mô phỏng nhắc hàng loạt
              {selectedPendingIds.length > 0 ? ` (${selectedPendingIds.length})` : ''}
            </span>
          </button>
        </div>
      ) : null}

      {/* Dạng bảng sạch cho tablet / desktop */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white shadow-xs md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E6E2D6] bg-[#F7F5EE]/70 text-xs font-semibold text-[#4B5563]">
              {showBatchToolbar ? (
                <th className="w-10 py-3.5 pl-4 pr-1">
                  <input
                    type="checkbox"
                    aria-label="Chọn tất cả phiếu chờ xác nhận trên trang này"
                    checked={allVisiblePendingChecked}
                    onChange={() =>
                      onSelectPendingBatch(
                        allVisiblePendingChecked ? [] : allVisiblePending.map((s) => s.id),
                      )
                    }
                    className="h-4 w-4 rounded border-[#E6E2D6] accent-[#1F6E65] cursor-pointer"
                  />
                </th>
              ) : null}
              <th className="px-5 py-3.5">Học sinh</th>
              <th className="px-4 py-3.5">Trạng thái</th>
              <th className="px-4 py-3.5">Lời nhắn &amp; Nhật ký</th>
              <th className="px-5 py-3.5 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2D6]">
            {visibleSlips.map((slip) => {
              const isHighlighted = slip.id === highlightedStudentId;
              const isSelectable = slip.status === 'CREATED_PENDING';
              const isChecked = isSelectable && selectedSet.has(slip.id);
              return (
                <tr
                  key={slip.id}
                  data-testid={`student-row-${slip.id}`}
                  className={`transition-colors ${
                    isHighlighted
                      ? 'animate-tlcb-highlight'
                      : isChecked
                        ? 'bg-[#ECFDF5]/40'
                        : 'hover:bg-[#F7F5EE]/40'
                  }`}
                >
                  {showBatchToolbar ? (
                    <td className="py-4 pl-4 pr-1 align-top">
                      {isSelectable ? (
                        <input
                          type="checkbox"
                          aria-label={`Chọn ${slip.studentName} để nhắc hàng loạt`}
                          checked={isChecked}
                          onChange={() => onToggleSelectPending(slip.id)}
                          className="mt-1 h-4 w-4 rounded border-[#E6E2D6] accent-[#1F6E65] cursor-pointer"
                        />
                      ) : null}
                    </td>
                  ) : null}
                  <td className="px-5 py-4 align-top">
                    <div className="font-semibold text-[#1F2937]">{slip.studentName}</div>
                    <div className="mt-0.5 text-xs text-[#4B5563]">
                      Mã: {slip.studentCode} · {slip.parentName}
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col items-start gap-1.5">
                      <StatusBadge status={slip.status} />
                      <OverdueBadge slip={slip} />
                    </div>
                  </td>
                  <td className="max-w-md px-4 py-4 align-top">
                    <MessagePreview slip={slip} />
                  </td>
                  <td className="px-5 py-4 text-right align-top">
                    <div className="inline-flex justify-end">
                      <SlipActions
                        slip={slip}
                        onOpenParentView={onOpenParentView}
                        onCreateMockSlip={onCreateMockSlip}
                        onOpenReminderDrawer={onOpenReminderDrawer}
                        onViewMessage={onViewMessage}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Dạng thẻ dọc mobile-first */}
      <div className="space-y-3 md:hidden">
        {visibleSlips.map((slip) => {
          const isHighlighted = slip.id === highlightedStudentId;
          return (
            <article
              key={slip.id}
              data-testid={`student-card-${slip.id}`}
              className={`rounded-2xl border border-[#E6E2D6] bg-white p-3.5 shadow-xs ${
                isHighlighted ? 'animate-tlcb-highlight' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2.5">
                  {showBatchToolbar && slip.status === 'CREATED_PENDING' ? (
                    <input
                      type="checkbox"
                      aria-label={`Chọn ${slip.studentName}`}
                      checked={selectedSet.has(slip.id)}
                      onChange={() => onToggleSelectPending(slip.id)}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-[#E6E2D6] accent-[#1F6E65] cursor-pointer"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[#1F2937]">
                      {slip.studentName}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[#4B5563]">
                      {slip.studentCode} · {slip.parentName}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <StatusBadge status={slip.status} />
                  <OverdueBadge slip={slip} />
                </div>
              </div>

              <div className="mt-2.5 rounded-xl border border-[#E6E2D6]/70 bg-[#F7F5EE]/50 p-3">
                <MessagePreview slip={slip} />
              </div>

              <div className="mt-3">
                <SlipActions
                  slip={slip}
                  onOpenParentView={onOpenParentView}
                  onCreateMockSlip={onCreateMockSlip}
                  onOpenReminderDrawer={onOpenReminderDrawer}
                  onViewMessage={onViewMessage}
                  isMobile
                />
              </div>
            </article>
          );
        })}
      </div>

      {/* Phân trang tự động bật khi lớp có > 20 học sinh */}
      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6E2D6] bg-white px-4 py-2.5 text-xs text-[#4B5563]">
          <span>
            Hiển thị {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, slips.length)} / {slips.length} học sinh
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE] px-2.5 py-1 font-semibold text-[#1F2937] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Trước</span>
            </button>
            <span className="px-2 font-semibold text-[#1F2937]">
              Trang {safePage}/{totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE] px-2.5 py-1 font-semibold text-[#1F2937] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Sau</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
