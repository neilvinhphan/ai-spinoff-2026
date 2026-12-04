import { useEffect, useRef, useState } from 'react';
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
  MoreHorizontal,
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
    className: 'bg-[#ECFDF5] text-[#047857] ring-1 ring-[#A7F3D0]/80',
    Icon: CheckCircle2,
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#FDE68A]/90',
    Icon: Clock,
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    className: 'bg-stone-100 text-slate-600 ring-1 ring-stone-200/80',
    Icon: FileQuestion,
  },
};

function StatusBadge({ status }: { status: SlipStatus }) {
  const config = STATUS_BADGE_MAP[status];
  const Icon = config.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${config.className}`}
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
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-medium text-[#B91C1C] ring-1 ring-[#FECACA]/90">
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Quá hạn &gt; 7 ngày</span>
      </span>
    );
  }
  if (slip.daysSinceCreated >= 3) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-medium text-[#B45309] ring-1 ring-[#FDE68A]/90">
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
      dotClass: 'bg-slate-400',
      textClass: 'text-slate-600',
    });
  }

  slip.reminderLogs.forEach((log, idx) => {
    const fullOrPreview = log.message || log.preview || undefined;
    if (log.scenario === 'THANK_YOU') {
      entries.push({
        key: `thank-${idx}-${log.timestamp}`,
        label: 'Lời cảm ơn (mô phỏng)',
        timestamp: log.timestamp,
        dotClass: 'bg-[#047857]',
        textClass: 'text-[#047857]',
        preview: fullOrPreview,
      });
    } else {
      entries.push({
        key: `rem-${log.round}-${idx}-${log.timestamp}`,
        label: `Nhắc lần ${log.round} (mô phỏng)`,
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
    <div className="mt-1">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        data-testid={`mini-log-toggle-${slip.id}`}
        className="inline-flex min-h-[38px] items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-500 transition-all hover:bg-stone-100 hover:text-slate-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[24px] cursor-pointer"
      >
        <History className="h-3 w-3 shrink-0 text-[#1F6E65]/80" aria-hidden="true" />
        <span>Nhật ký ({entries.length})</span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <div className="collapsible-grid" data-open={isOpen}>
        <div className="collapsible-grid-inner">
          <div
            data-testid={`mini-log-${slip.id}`}
            aria-hidden={!isOpen}
            className="mt-1.5 space-y-1.5 rounded-xl bg-[#FAF9F6] p-2.5 text-xs ring-1 ring-stone-200/70"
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
        </div>
      </div>
    </div>
  );
}

function MessagePreview({
  slip,
  onViewMessage,
}: {
  slip: StudentSlip;
  onViewMessage: (slip: StudentSlip) => void;
}) {
  if (slip.status === 'CONFIRMED') {
    return (
      <div className="space-y-0.5">
        <button
          type="button"
          onClick={() => onViewMessage(slip)}
          title="Bấm để xem đầy đủ lời nhắn của phụ huynh"
          className="line-clamp-2 text-left text-xs leading-relaxed text-[#1E293B] underline-offset-2 transition-colors hover:text-[#1F6E65] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 sm:text-[13px] cursor-pointer"
        >
          {slip.parentMessage
            ? `“${slip.parentMessage}”`
            : 'Phụ huynh đã xác nhận (không kèm lời nhắn).'}
        </button>
        <CollapsibleMiniLog slip={slip} />
      </div>
    );
  }

  if (slip.status === 'CREATED_PENDING') {
    return (
      <div className="space-y-0.5">
        <p className="text-xs text-slate-500 sm:text-[13px]">Chưa có phản hồi từ phụ huynh</p>
        <CollapsibleMiniLog slip={slip} />
      </div>
    );
  }

  return <p className="text-xs text-slate-400 sm:text-[13px]">Chưa phát sinh phiếu kết quả</p>;
}

function getReminderButtonLabel(reminderCount: number): string {
  if (reminderCount === 0) return 'Soạn nhắc';
  if (reminderCount === 1) return 'Nhắc lần 2';
  return `Nhắc lần ${reminderCount + 1}`;
}

function ConfirmedMoreMenu({
  slip,
  onOpenParentView,
  onViewMessage,
  isMobile = false,
}: {
  slip: StudentSlip;
  onOpenParentView: (studentId: string) => void;
  onViewMessage: (slip: StudentSlip) => void;
  isMobile?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const parallelHref = buildParallelParentUrl(slip);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Thao tác khác cho ${slip.studentName}`}
        title="Thao tác khác"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex shrink-0 items-center justify-center rounded-xl text-slate-500 transition-all hover:bg-stone-100 hover:text-[#1E293B] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
          isMobile
            ? 'min-h-[40px] min-w-[40px] ring-1 ring-stone-200/80'
            : 'min-h-[32px] min-w-[32px] opacity-75 group-hover:opacity-100 focus-visible:opacity-100'
        }`}
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={`Thao tác với ${slip.studentName}`}
          className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-xl bg-white py-1 text-left ring-1 ring-stone-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.10)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onViewMessage(slip);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#FAF9F6] cursor-pointer"
          >
            <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
            <span>Xem lời nhắn</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenParentView(slip.id);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#FAF9F6] cursor-pointer"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            <span>Xem / sửa phiếu</span>
          </button>

          <a
            href={parallelHref}
            target="_blank"
            rel="noopener noreferrer"
            role="menuitem"
            data-testid={`open-parallel-tab-${slip.id}`}
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#1F6E65] transition-colors hover:bg-[#FAF9F6]"
          >
            <SquareArrowOutUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Mở tab PH song song</span>
          </a>
        </div>
      ) : null}
    </div>
  );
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
            : 'inline-flex flex-nowrap items-center justify-end gap-1.5 whitespace-nowrap'
        }
      >
        <div className={isMobile ? 'flex items-center gap-1.5' : 'inline-flex items-center gap-1.5'}>
          {/* 1 nút hành động chính nổi bật */}
          <button
            type="button"
            onClick={() => onOpenParentView(slip.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
              isMobile ? 'min-h-[40px] flex-1' : 'min-h-[32px]'
            }`}
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Xem phiếu PH</span>
          </button>

          <a
            href={parallelHref}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`open-parallel-tab-${slip.id}`}
            aria-label={`Mở tab PH song song cho ${slip.studentName}`}
            title="Mở tab PH song song"
            className={`inline-flex shrink-0 items-center justify-center rounded-xl text-slate-500 transition-all hover:bg-stone-100 hover:text-[#1F6E65] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 ${
              isMobile
                ? 'min-h-[40px] min-w-[40px] ring-1 ring-stone-200/80'
                : 'min-h-[32px] min-w-[32px] opacity-75 group-hover:opacity-100 focus-visible:opacity-100'
            }`}
          >
            <SquareArrowOutUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>

        {/* Nút phụ gọn nhẹ, hiện rõ hơn khi hover dòng */}
        <button
          type="button"
          onClick={() => onOpenReminderDrawer(slip)}
          title={slip.reminderCount >= 1 ? 'Soạn lượt nhắc tiếp theo' : 'Soạn lời nhắc phụ huynh'}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
            slip.reminderCount >= 1
              ? 'bg-amber-50 text-[#B45309] ring-1 ring-amber-200/80 hover:bg-amber-100/70'
              : 'bg-stone-100/75 text-slate-700 hover:bg-stone-200/70 hover:text-[#1E293B]'
          } ${
            isMobile
              ? 'min-h-[40px] w-full'
              : 'min-h-[32px] opacity-85 group-hover:opacity-100 focus-visible:opacity-100'
          }`}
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
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#1F6E65] ring-1 ring-[#1F6E65]/40 transition-all hover:bg-[#1F6E65]/5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
          isMobile ? 'min-h-[40px] w-full' : 'min-h-[32px] whitespace-nowrap'
        }`}
      >
        <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Tạo phiếu</span>
      </button>
    );
  }

  return (
    <div
      className={
        isMobile
          ? 'flex items-center gap-1.5'
          : 'inline-flex flex-nowrap items-center justify-end gap-1.5 whitespace-nowrap'
      }
    >
      <button
        type="button"
        onClick={() => onOpenReminderDrawer(slip)}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold text-[#047857] ring-1 ring-[#A7F3D0]/80 transition-all hover:bg-emerald-100/70 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
          isMobile ? 'min-h-[40px] flex-1' : 'min-h-[32px]'
        }`}
      >
        <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Cảm ơn</span>
      </button>

      <ConfirmedMoreMenu
        slip={slip}
        onOpenParentView={onOpenParentView}
        onViewMessage={onViewMessage}
        isMobile={isMobile}
      />
    </div>
  );
}

const PAGE_SIZE = 20;

export function StudentTable({
  slips,
  resetPageKey,
  highlightedStudentId,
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

  if (slips.length === 0) {
    return (
      <div className="rounded-2xl bg-white px-6 py-10 text-center ring-1 ring-stone-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <p className="text-sm font-medium text-[#1E293B]">
          Không có học sinh nào khớp với bộ lọc hiện tại.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-3 inline-flex min-h-[38px] items-center rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white transition-all hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
        >
          Xem tất cả học sinh
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Bảng phẳng tối giản cho tablet / desktop */}
      <div className="hidden overflow-visible rounded-2xl bg-white ring-1 ring-stone-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-stone-200/75 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-2">Học sinh</th>
              <th className="px-3 py-2">Trạng thái</th>
              <th className="px-3 py-2">Lời nhắn &amp; Nhật ký</th>
              <th className="px-4 py-2 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {visibleSlips.map((slip) => {
              const isHighlighted = slip.id === highlightedStudentId;
              return (
                <tr
                  key={slip.id}
                  data-testid={`student-row-${slip.id}`}
                  className={`group transition-colors ${
                    isHighlighted ? 'animate-tlcb-highlight' : 'hover:bg-[#FAF9F6]/80'
                  }`}
                >
                  <td className="px-4 py-2.5 align-middle">
                    <div className="text-sm font-semibold text-[#1E293B]">{slip.studentName}</div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {slip.studentCode} · {slip.parentName}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-middle">
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge status={slip.status} />
                      <OverdueBadge slip={slip} />
                    </div>
                  </td>
                  <td className="max-w-sm px-3 py-2.5 align-middle">
                    <MessagePreview slip={slip} onViewMessage={onViewMessage} />
                  </td>
                  <td className="px-4 py-2.5 text-right align-middle whitespace-nowrap">
                    <SlipActions
                      slip={slip}
                      onOpenParentView={onOpenParentView}
                      onCreateMockSlip={onCreateMockSlip}
                      onOpenReminderDrawer={onOpenReminderDrawer}
                      onViewMessage={onViewMessage}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Thẻ dọc gọn mobile-first */}
      <div className="space-y-2.5 md:hidden">
        {visibleSlips.map((slip) => {
          const isHighlighted = slip.id === highlightedStudentId;
          return (
            <article
              key={slip.id}
              data-testid={`student-card-${slip.id}`}
              className={`rounded-2xl bg-white p-3.5 ring-1 ring-stone-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${
                isHighlighted ? 'animate-tlcb-highlight' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-[#1E293B]">
                    {slip.studentName}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {slip.studentCode} · {slip.parentName}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <StatusBadge status={slip.status} />
                  <OverdueBadge slip={slip} />
                </div>
              </div>

              <div className="mt-2.5 rounded-xl bg-[#FAF9F6] p-2.5">
                <MessagePreview slip={slip} onViewMessage={onViewMessage} />
              </div>

              <div className="mt-2.5">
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

      {/* Phân trang tự động khi lớp > 20 HS */}
      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-2 text-xs tabular-nums text-slate-500 ring-1 ring-stone-200/80">
          <span>
            Hiển thị {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, slips.length)} / {slips.length} học sinh
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#FAF9F6] px-2.5 py-1 font-medium text-[#1E293B] ring-1 ring-stone-200/80 transition-all hover:bg-stone-100 active:scale-[0.98] disabled:opacity-40 sm:min-h-[30px] cursor-pointer disabled:cursor-not-allowed"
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
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#FAF9F6] px-2.5 py-1 font-medium text-[#1E293B] ring-1 ring-stone-200/80 transition-all hover:bg-stone-100 active:scale-[0.98] disabled:opacity-40 sm:min-h-[30px] cursor-pointer disabled:cursor-not-allowed"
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
