import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns2,
  ExternalLink,
  Eye,
  FilePlus2,
  FileQuestion,
  HeartHandshake,
  MessageSquareQuote,
  MessagesSquare,
  SquareArrowOutUpRight,
} from 'lucide-react';
import { getDirectChatTopicLabel } from '../data/mockData';
import { isOverduePendingSlip } from '../hooks/useTrackerStore';
import type {
  FilterStatus,
  KpiStats,
  SlipStatus,
  StudentSlip,
} from '../types/tracker';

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

export interface StudentTableProps {
  slips: StudentSlip[];
  kpi: KpiStats;
  filterStatus: FilterStatus;
  selectedIds: string[];
  resetPageKey: string;
  highlightedStudentId: string | null;
  isSplitActive: boolean;
  activeSplitSlipId: string | null;
  onToggleSelectSlip: (studentId: string) => void;
  onSetSelectedIds: (ids: string[]) => void;
  onOpenParentView: (studentId: string) => void;
  onOpenSplitForStudent: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onCreateBatchMockSlips: () => void;
  onOpenReminderDrawer: (slip: StudentSlip) => void;
  onTriggerSystemReminder: (slip: StudentSlip) => void;
  onTriggerBatchSystemReminder: () => void;
  onViewMessage: (slip: StudentSlip) => void;
  onResetFilters: () => void;
}

const VND_FORMATTER = new Intl.NumberFormat('vi-VN');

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
    className: 'bg-[#ECFDF5] text-[#047857] ring-1 ring-[#A7F3D0]/80',
    Icon: CheckCircle2,
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#FDE68A]/90',
    Icon: Clock,
  },
  NOT_CREATED: {
    label: 'Chưa tạo',
    className: 'bg-[#F3F4F6] text-[#4B5563] ring-1 ring-stone-200/80',
    Icon: FileQuestion,
  },
};

function StatusBadge({ status }: { status: SlipStatus }) {
  const config = STATUS_BADGE_MAP[status];
  const Icon = config.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${config.className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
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
      <span
        title="Quá hạn hơn 7 ngày"
        className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-medium text-[#B91C1C] ring-1 ring-[#FECACA]/90 whitespace-nowrap"
      >
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>&gt; 7 ngày</span>
      </span>
    );
  }
  if (slip.daysSinceCreated >= 3) {
    return (
      <span
        title="Quá hạn hơn 72 giờ"
        className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-medium text-[#B45309] ring-1 ring-[#FDE68A]/90 whitespace-nowrap"
      >
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>&gt; 72h</span>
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
  isSystem?: boolean;
  preview?: string;
}

function buildLogEntries(slip: StudentSlip): LogEntry[] {
  const entries: LogEntry[] = [];

  if (slip.createdAt) {
    entries.push({
      key: 'created',
      label: 'Đã tạo phiếu',
      timestamp: slip.createdAt,
      dotClass: 'bg-slate-400',
      textClass: 'text-slate-600',
    });
  }

  slip.reminderLogs.forEach((log, idx) => {
    const fullOrPreview = log.message || log.preview || undefined;
    if (log.scenario === 'THANK_YOU') {
      entries.push({
        key: `thank-${idx}-${log.timestamp}`,
        label: 'Đã lưu phản hồi',
        timestamp: log.timestamp,
        dotClass: 'bg-[#047857]',
        textClass: 'text-[#047857]',
        preview: fullOrPreview,
      });
    } else {
      entries.push({
        key: `rem-${log.round}-${idx}-${log.timestamp}`,
        label: `Nhắc lần ${log.round}`,
        timestamp: log.timestamp,
        dotClass: 'bg-slate-400',
        textClass: 'text-slate-600',
        isSystem: true,
        preview: fullOrPreview,
      });
    }
  });

  if (slip.directChatRequest) {
    const isPendingDirect = slip.directChatRequest.status === 'PENDING';
    const isDeclinedDirect = slip.directChatRequest.status === 'DECLINED';
    entries.push({
      key: `direct-${slip.directChatRequest.requestedAt}`,
      label: isPendingDirect
        ? 'Yêu cầu trao đổi'
        : isDeclinedDirect
          ? 'Từ chối lịch hẹn'
          : 'Đã xác nhận lịch hẹn',
      timestamp: slip.directChatRequest.resolvedAt ?? slip.directChatRequest.requestedAt,
      dotClass: isPendingDirect
        ? 'bg-[#B45309]'
        : isDeclinedDirect
          ? 'bg-[#B91C1C]'
          : 'bg-[#047857]',
      textClass: isPendingDirect
        ? 'text-[#B45309] font-semibold'
        : isDeclinedDirect
          ? 'text-[#B91C1C] font-semibold'
          : 'text-[#047857] font-semibold',
      preview: `${getDirectChatTopicLabel(slip.directChatRequest.topic)} · ${slip.directChatRequest.timeSlot}`,
    });
  }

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

function extractShortDate(timestamp?: string): string | null {
  if (!timestamp) return null;
  const part = timestamp.split(' ')[0];
  return part || timestamp;
}

function buildMiniLogSummary(slip: StudentSlip): string {
  const parts: string[] = [];
  if (slip.status === 'CONFIRMED') {
    if (slip.directChatRequest) {
      parts.push(
        slip.directChatRequest.status === 'PENDING'
          ? 'Yêu cầu trao đổi'
          : slip.directChatRequest.status === 'DECLINED'
            ? 'Từ chối lịch TĐ'
            : 'Đã hẹn lịch TĐ',
      );
    } else if (slip.parentMessage?.trim()) {
      parts.push('Phản hồi PH');
    }
    if (slip.reminderCount > 0) {
      parts.push(`Nhắc ${slip.reminderCount}×`);
    }
    const confirmedDate = extractShortDate(slip.confirmedAt);
    if (confirmedDate) {
      parts.push(`XN ${confirmedDate}`);
    }
  } else {
    const createdDate = extractShortDate(slip.createdAt);
    if (createdDate) {
      parts.push(`Tạo ${createdDate}`);
    }
    if (slip.reminderCount > 0) {
      parts.push(`Nhắc ${slip.reminderCount}×`);
    }
  }
  return parts.length > 0 ? parts.join(' · ') : 'Nhật ký';
}

function SmoothMiniLog({
  slip,
  onViewMessage,
}: {
  slip: StudentSlip;
  onViewMessage: (slip: StudentSlip) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (slip.status === 'NOT_CREATED') {
    return null;
  }

  const trimmedParentMessage = slip.parentMessage?.trim() ?? '';
  const hasDirectRequest = Boolean(slip.directChatRequest);
  const hasParentMessage =
    slip.status === 'CONFIRMED' && (trimmedParentMessage.length > 0 || hasDirectRequest);
  const entries = buildLogEntries(slip);
  if (entries.length === 0 && !hasParentMessage) {
    return null;
  }

  const summary = buildMiniLogSummary(slip);
  const isPendingDirect = slip.directChatRequest?.status === 'PENDING';
  const isDeclinedDirect = slip.directChatRequest?.status === 'DECLINED';

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        data-testid={`mini-log-toggle-${slip.id}`}
        className={`inline-flex min-h-[30px] items-center gap-1 rounded-md py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[22px] cursor-pointer ${
          isPendingDirect
            ? 'text-[#B45309] hover:text-[#92400E]'
            : isDeclinedDirect
              ? 'text-[#B91C1C] hover:text-[#991B1B]'
              : hasParentMessage
                ? 'text-[#047857] hover:text-[#065F46]'
                : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        {hasDirectRequest ? (
          <MessagesSquare className="h-3 w-3 shrink-0" aria-hidden="true" />
        ) : hasParentMessage ? (
          <MessageSquareQuote className="h-3 w-3 shrink-0" aria-hidden="true" />
        ) : null}
        <span className="tabular-nums">{summary}</span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            data-testid={`mini-log-${slip.id}`}
            aria-hidden={!isOpen}
            className="mt-1.5 space-y-2 rounded-xl bg-[#FAF9F6] p-2.5 text-xs ring-1 ring-[#E6E2D6]/75"
          >
            {hasParentMessage ? (
              <button
                type="button"
                data-testid={`parent-feedback-preview-${slip.id}`}
                tabIndex={isOpen ? undefined : -1}
                onClick={() => onViewMessage(slip)}
                title="Bấm để mở hộp thoại xem chi tiết lời nhắn phụ huynh"
                className={`block w-full rounded-xl px-2.5 py-2 text-left text-xs leading-relaxed ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                  isPendingDirect
                    ? 'bg-[#FFFBEB]/85 text-[#92400E] ring-[#FDE68A] hover:bg-[#FFFBEB]'
                    : isDeclinedDirect
                      ? 'bg-[#FEF2F2]/85 text-[#991B1B] ring-[#FECACA] hover:bg-[#FEF2F2]'
                      : 'bg-[#ECFDF5]/80 text-[#065F46] ring-[#A7F3D0]/70 hover:bg-[#ECFDF5]'
                }`}
              >
                <span
                  className={`block text-[10px] font-semibold uppercase tracking-wide ${
                    isPendingDirect
                      ? 'text-[#B45309]'
                      : isDeclinedDirect
                        ? 'text-[#B91C1C]'
                        : 'text-[#047857]'
                  }`}
                >
                  {slip.directChatRequest
                    ? `Trao đổi trực tiếp · ${getDirectChatTopicLabel(slip.directChatRequest.topic)}`
                    : 'Lời phản hồi phụ huynh'}
                </span>
                <span className="mt-0.5 block">
                  “{slip.directChatRequest?.question ?? trimmedParentMessage}”
                </span>
              </button>
            ) : null}

            {entries.length > 0 ? (
              <div className="space-y-1.5">
                {entries.map((entry) => (
                  <div key={entry.key} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 ${entry.textClass}`}>
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${entry.dotClass}`}
                          aria-hidden="true"
                        />
                        <span>{entry.label}</span>
                        {entry.isSystem ? (
                          <span className="rounded bg-slate-100 px-1 py-px text-[10px] font-medium text-slate-600 ring-1 ring-slate-200/80">
                            [Hệ thống]
                          </span>
                        ) : null}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500">
                        {entry.timestamp}
                      </span>
                    </div>
                    {entry.preview ? (
                      <p className="line-clamp-3 pl-3 text-[11px] leading-relaxed text-slate-500">
                        {entry.preview}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function getReminderButtonLabel(reminderCount: number): string {
  if (reminderCount === 0) return 'Nhắc PH';
  if (reminderCount === 1) return 'Nhắc lần 2';
  return `Nhắc lần ${reminderCount + 1}`;
}

const DESKTOP_ACTION_GRID_CLASS =
  'grid w-full grid-cols-2 gap-2 md:w-auto md:grid-cols-[98px_112px_32px] md:items-center md:gap-1.5 xl:grid-cols-[98px_112px_32px_32px]';

const CONFIRMED_ACTION_GRID_CLASS =
  'flex w-full items-center gap-2 md:w-auto md:grid md:grid-cols-[98px_112px_32px] md:items-center md:gap-1.5 xl:grid-cols-[98px_112px_32px_32px]';

const NOT_CREATED_ACTION_GRID_CLASS =
  'w-full md:w-auto md:grid md:grid-cols-[98px_112px_32px] md:items-center md:gap-1.5 xl:grid-cols-[98px_112px_32px_32px]';

function RowActions({
  slip,
  isSplitSelected,
  onOpenParentView,
  onOpenSplitForStudent,
  onCreateMockSlip,
  onOpenReminderDrawer,
  onTriggerSystemReminder,
  onViewMessage,
}: {
  slip: StudentSlip;
  isSplitSelected: boolean;
  onOpenParentView: (studentId: string) => void;
  onOpenSplitForStudent: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onOpenReminderDrawer: (slip: StudentSlip) => void;
  onTriggerSystemReminder: (slip: StudentSlip) => void;
  onViewMessage: (slip: StudentSlip) => void;
}) {
  if (slip.status === 'CREATED_PENDING') {
    const parallelHref = buildParallelParentUrl(slip);
    const hasPriorReminder = slip.reminderCount >= 1;
    return (
      <div className={DESKTOP_ACTION_GRID_CLASS}>
        <button
          type="button"
          onClick={() => onOpenParentView(slip.id)}
          className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-3 py-1 text-xs font-semibold text-white whitespace-nowrap shadow-xs transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:col-start-1 md:min-h-[32px] cursor-pointer"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Phiếu PH</span>
        </button>

        <button
          type="button"
          data-testid={hasPriorReminder ? `system-remind-btn-${slip.id}` : `remind-btn-${slip.id}`}
          onClick={() => onTriggerSystemReminder(slip)}
          title="Phát thông báo nhắc tự động từ Hệ thống (Bot, 1 chạm)"
          className={`inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-medium tabular-nums whitespace-nowrap transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:col-start-2 md:min-h-[32px] cursor-pointer ${
            hasPriorReminder
              ? 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#FDE68A] hover:bg-amber-100/70'
              : 'bg-slate-100/90 text-slate-700 ring-1 ring-slate-200/80 hover:bg-slate-200/70 hover:text-[#1E293B]'
          }`}
        >
          <Bot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{getReminderButtonLabel(slip.reminderCount)}</span>
        </button>

        <button
          type="button"
          data-testid={`split-view-btn-${slip.id}`}
          onClick={() => onOpenSplitForStudent(slip.id)}
          title="Chia đôi 2 vai"
          aria-label={`Chia đôi 2 vai với ${slip.studentName}`}
          aria-pressed={isSplitSelected}
          className={`hidden xl:inline-flex xl:col-start-3 min-h-[36px] min-w-[36px] items-center justify-center rounded-xl transition-colors active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[32px] md:min-w-[32px] cursor-pointer ${
            isSplitSelected
              ? 'bg-[#E6F4F1] text-[#1F6E65] ring-1 ring-[#1F6E65]/30'
              : 'text-slate-400 hover:bg-stone-100 hover:text-[#1F6E65]'
          }`}
        >
          <Columns2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>

        <a
          href={parallelHref}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`open-parallel-tab-${slip.id}`}
          title="Mở tab PH song song"
          aria-label={`Mở tab PH song song cho ${slip.studentName}`}
          className="hidden md:inline-flex md:col-start-3 xl:col-start-4 min-h-[32px] min-w-[32px] items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-stone-100 hover:text-[#1F6E65] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35"
        >
          <SquareArrowOutUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (slip.status === 'CONFIRMED') {
    const directReq = slip.directChatRequest;
    return (
      <div className={CONFIRMED_ACTION_GRID_CLASS}>
        {directReq ? (
          <button
            type="button"
            onClick={() => onViewMessage(slip)}
            title="Xem chi tiết yêu cầu trao đổi trực tiếp"
            className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold whitespace-nowrap ring-1 transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:flex-none md:col-start-2 md:min-h-[32px] md:w-full cursor-pointer ${
              directReq.status === 'PENDING'
                ? 'bg-[#FFFBEB] text-[#B45309] ring-[#FDE68A] hover:bg-amber-100/70'
                : directReq.status === 'DECLINED'
                  ? 'bg-[#FEF2F2] text-[#B91C1C] ring-[#FECACA] hover:bg-red-100/70'
                  : 'bg-[#ECFDF5] text-[#047857] ring-[#A7F3D0]/80 hover:bg-emerald-100/70'
            }`}
          >
            <MessagesSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {directReq.status === 'PENDING'
                ? 'Lịch hẹn'
                : directReq.status === 'DECLINED'
                  ? 'Đã từ chối'
                  : 'Đã hẹn lịch'}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onOpenReminderDrawer(slip)}
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857] whitespace-nowrap ring-1 ring-[#A7F3D0]/80 transition-colors hover:bg-emerald-100/70 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:flex-none md:col-start-2 md:min-h-[32px] md:w-full cursor-pointer"
          >
            <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Phản hồi</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onOpenParentView(slip.id)}
          title="Xem phiếu phụ huynh"
          aria-label={`Xem phiếu của ${slip.studentName}`}
          className="inline-flex min-h-[38px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 ring-1 ring-[#E6E2D6]/90 transition-colors hover:bg-stone-100 hover:text-[#1F6E65] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:col-start-3 xl:col-start-4 md:min-h-[32px] md:min-w-[32px] md:text-slate-400 md:ring-0 cursor-pointer"
        >
          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className={NOT_CREATED_ACTION_GRID_CLASS}>
      <button
        type="button"
        onClick={() => onCreateMockSlip(slip.id)}
        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#1F6E65]/40 bg-white px-3 py-1 text-xs font-semibold text-[#1F6E65] whitespace-nowrap transition-colors hover:bg-[#1F6E65]/5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:col-start-2 md:min-h-[32px] cursor-pointer"
      >
        <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Tạo phiếu</span>
      </button>
    </div>
  );
}

const PAGE_SIZE = 20;

export function StudentTable({
  slips,
  kpi,
  filterStatus,
  selectedIds,
  resetPageKey,
  highlightedStudentId,
  isSplitActive,
  activeSplitSlipId,
  onToggleSelectSlip,
  onSetSelectedIds,
  onOpenParentView,
  onOpenSplitForStudent,
  onCreateMockSlip,
  onCreateBatchMockSlips,
  onOpenReminderDrawer,
  onTriggerSystemReminder,
  onTriggerBatchSystemReminder,
  onViewMessage,
  onResetFilters,
}: StudentTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const selectAllRef = useRef<HTMLInputElement | null>(null);

  const totalPages = Math.max(1, Math.ceil(slips.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [resetPageKey]);

  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleSlips =
    slips.length > PAGE_SIZE ? slips.slice(startIdx, startIdx + PAGE_SIZE) : slips;

  const visiblePendingSlips = visibleSlips.filter(
    (slip) => slip.status === 'CREATED_PENDING',
  );
  const overdueInList = slips.filter(isOverduePendingSlip);
  const selectedIdSet = new Set(selectedIds);
  const allVisiblePendingSelected =
    visiblePendingSlips.length > 0 &&
    visiblePendingSlips.every((slip) => selectedIdSet.has(slip.id));
  const someVisiblePendingSelected =
    !allVisiblePendingSelected &&
    visiblePendingSlips.some((slip) => selectedIdSet.has(slip.id));

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someVisiblePendingSelected;
    }
  }, [someVisiblePendingSelected]);

  const handleToggleSelectAllVisible = () => {
    if (allVisiblePendingSelected) {
      const visiblePendingIdSet = new Set(visiblePendingSlips.map((s) => s.id));
      onSetSelectedIds(selectedIds.filter((id) => !visiblePendingIdSet.has(id)));
    } else {
      const nextSet = new Set(selectedIds);
      for (const slip of visiblePendingSlips) {
        nextSet.add(slip.id);
      }
      onSetSelectedIds(Array.from(nextSet));
    }
  };

  const handleSelectOverdue = () => {
    onSetSelectedIds(overdueInList.map((slip) => slip.id));
  };

  const showToolbar =
    visiblePendingSlips.length > 0 ||
    overdueInList.length > 0 ||
    kpi.notCreated > 0;

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-2xl border border-[#E6E2D6]/75 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        {showToolbar ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E2D6]/60 bg-[#FAF9F6]/70 px-3 py-2 sm:px-4">
            <div className="flex flex-wrap items-center gap-2">
              {visiblePendingSlips.length > 0 ? (
                <label className="inline-flex cursor-pointer select-none items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    data-testid="select-all-pending-checkbox"
                    checked={allVisiblePendingSelected}
                    onChange={handleToggleSelectAllVisible}
                    className="h-4 w-4 cursor-pointer rounded border-stone-300 accent-[#1F6E65]"
                  />
                  <span>Chọn chờ ({visiblePendingSlips.length})</span>
                </label>
              ) : null}

              {overdueInList.length > 0 ? (
                <button
                  type="button"
                  data-testid="select-overdue-72h-btn"
                  onClick={handleSelectOverdue}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-lg bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-semibold text-[#B45309] ring-1 ring-[#FDE68A] transition-colors hover:bg-amber-100/70 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                >
                  <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Chọn &gt; 72h ({overdueInList.length})</span>
                </button>
              ) : null}
            </div>

            {kpi.notCreated > 0 ? (
              <button
                type="button"
                data-testid="batch-create-slips-btn"
                onClick={onCreateBatchMockSlips}
                className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                  filterStatus === 'NOT_CREATED'
                    ? 'bg-[#1F6E65] text-white shadow-xs hover:bg-[#185850]'
                    : 'border border-[#1F6E65]/40 bg-white text-[#1F6E65] hover:bg-[#1F6E65]/5'
                }`}
              >
                <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Tạo {kpi.notCreated} phiếu</span>
              </button>
            ) : null}
          </div>
        ) : null}

        {slips.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-[#1E293B]">
              Không có học sinh nào khớp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-3 inline-flex min-h-[38px] items-center rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              Xem tất cả học sinh
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E6E2D6]/60">
            {visibleSlips.map((slip) => {
              const isHighlighted = slip.id === highlightedStudentId;
              const isSplitSelected = isSplitActive && activeSplitSlipId === slip.id;
              const isNotCreated = slip.status === 'NOT_CREATED';
              const isPending = slip.status === 'CREATED_PENDING';
              const isSelected = isPending && selectedIdSet.has(slip.id);

              return (
                <article
                  key={slip.id}
                  data-testid={`student-row-${slip.id}`}
                  className={`group flex flex-col gap-2 px-3 py-2 transition-colors sm:px-4 md:flex-row md:items-center md:justify-between md:gap-4 md:py-2.5 ${
                    isHighlighted
                      ? 'animate-tlcb-highlight'
                      : isSplitSelected
                        ? 'bg-[#F0FDF9]/75 ring-1 ring-inset ring-[#1F6E65]/25'
                        : isSelected
                          ? 'bg-[#F0FDF9]/60'
                          : isNotCreated
                            ? 'opacity-75 hover:bg-[#FAF9F6]/80 hover:opacity-100'
                            : 'hover:bg-[#FAF9F6]/80'
                  }`}
                >
                  {/* Khối thông tin bên trái */}
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    {isPending ? (
                      <label className="mt-0.5 flex shrink-0 cursor-pointer items-center">
                        <input
                          type="checkbox"
                          data-testid={`select-slip-${slip.id}`}
                          checked={isSelected}
                          onChange={() => onToggleSelectSlip(slip.id)}
                          aria-label={`Chọn ${slip.studentName}`}
                          className="h-4 w-4 cursor-pointer rounded border-stone-300 accent-[#1F6E65]"
                        />
                      </label>
                    ) : visiblePendingSlips.length > 0 ? (
                      <span aria-hidden="true" className="hidden h-4 w-4 shrink-0 md:block" />
                    ) : null}

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-semibold text-[#1E293B]">
                          {slip.studentName}
                        </span>
                        <span className="text-xs text-slate-500 tabular-nums">
                          {slip.studentCode}
                        </span>
                        <StatusBadge status={slip.status} />
                        <OverdueBadge slip={slip} />
                      </div>

                      {slip.status === 'CONFIRMED' || slip.status === 'CREATED_PENDING' ? (
                        <SmoothMiniLog slip={slip} onViewMessage={onViewMessage} />
                      ) : null}
                    </div>
                  </div>

                  {/* Hành động bên phải */}
                  <div className="shrink-0">
                    <RowActions
                      slip={slip}
                      isSplitSelected={isSplitSelected}
                      onOpenParentView={onOpenParentView}
                      onOpenSplitForStudent={onOpenSplitForStudent}
                      onCreateMockSlip={onCreateMockSlip}
                      onOpenReminderDrawer={onOpenReminderDrawer}
                      onTriggerSystemReminder={onTriggerSystemReminder}
                      onViewMessage={onViewMessage}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Phân trang tự động khi lớp > 20 HS */}
        {totalPages > 1 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E2D6]/60 bg-[#FAF9F6]/60 px-4 py-2 text-xs tabular-nums text-slate-500">
            <span>
              {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, slips.length)} / {slips.length} HS
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-medium text-[#1E293B] ring-1 ring-stone-200/80 transition-colors hover:bg-stone-100 active:scale-[0.98] disabled:opacity-40 sm:min-h-[28px] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Trước</span>
              </button>
              <span className="px-2 font-semibold text-[#1E293B]">
                Trang {safePage}/{totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-medium text-[#1E293B] ring-1 ring-stone-200/80 transition-colors hover:bg-stone-100 active:scale-[0.98] disabled:opacity-40 sm:min-h-[28px] cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Sau</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Thanh thao tác nổi khi chọn checkbox phiếu chờ */}
      {selectedIds.length > 0 ? (
        <div
          data-testid="batch-action-bar"
          role="region"
          aria-label="Thao tác nhắc hàng loạt"
          className="animate-toast-up sticky bottom-[66px] z-30 flex flex-col gap-2 rounded-2xl bg-[#1F6E65] px-4 py-2.5 text-white shadow-lg ring-1 ring-white/15 sm:flex-row sm:items-center sm:justify-between lg:bottom-12"
        >
          <p className="text-xs font-medium tabular-nums sm:text-[13px]">
            Đã chọn <strong className="font-bold">{selectedIds.length}</strong> phiếu · ZNS ~
            <strong className="font-bold">
              {VND_FORMATTER.format(selectedIds.length * 250)}đ
            </strong>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="clear-selection-btn"
              onClick={() => onSetSelectedIds([])}
              className="inline-flex min-h-[34px] items-center justify-center rounded-xl bg-white/10 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
            >
              Bỏ chọn
            </button>
            <button
              type="button"
              data-testid="batch-system-reminder-btn"
              onClick={onTriggerBatchSystemReminder}
              className="inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-1 text-xs font-bold text-[#1F6E65] shadow-xs transition-colors hover:bg-emerald-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Nhắc hệ thống 1 chạm ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
