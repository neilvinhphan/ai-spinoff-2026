import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Clock3,
  Columns2,
  ExternalLink,
  Eye,
  FilePlus2,
  FileQuestion,
  HeartHandshake,
  SquareArrowOutUpRight,
} from 'lucide-react';
import type { KpiStats, OperationalImpact, SlipStatus, StudentSlip } from '../types/tracker';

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
  operationalImpact: OperationalImpact;
  resetPageKey: string;
  highlightedStudentId: string | null;
  isSplitActive: boolean;
  activeSplitSlipId: string | null;
  onOpenParentView: (studentId: string) => void;
  onOpenSplitForStudent: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onOpenReminderDrawer: (slip: StudentSlip) => void;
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
    label: 'Chưa tạo phiếu',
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
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-medium text-[#B91C1C] ring-1 ring-[#FECACA]/90 whitespace-nowrap">
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Quá hạn &gt; 7 ngày</span>
      </span>
    );
  }
  if (slip.daysSinceCreated >= 3) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-medium text-[#B45309] ring-1 ring-[#FDE68A]/90 whitespace-nowrap">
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

function extractShortDate(timestamp?: string): string | null {
  if (!timestamp) return null;
  const part = timestamp.split(' ')[0];
  return part || timestamp;
}

function buildMiniLogSummary(slip: StudentSlip): string {
  const parts: string[] = [];
  const createdDate = extractShortDate(slip.createdAt);
  if (createdDate) {
    parts.push(`Tạo ${createdDate}`);
  }
  if (slip.reminderCount > 0) {
    parts.push(`Đã nhắc ${slip.reminderCount} lần`);
  } else if (slip.status === 'CREATED_PENDING') {
    parts.push('Chưa nhắc');
  }
  const confirmedDate = extractShortDate(slip.confirmedAt);
  if (confirmedDate) {
    parts.push(`Xác nhận ${confirmedDate}`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Nhật ký phiếu';
}

function SmoothMiniLog({ slip }: { slip: StudentSlip }) {
  const [isOpen, setIsOpen] = useState(false);

  if (slip.status === 'NOT_CREATED') {
    return null;
  }

  const entries = buildLogEntries(slip);
  if (entries.length === 0) {
    return null;
  }

  const summary = buildMiniLogSummary(slip);

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        data-testid={`mini-log-toggle-${slip.id}`}
        className="inline-flex min-h-[30px] items-center gap-1 rounded-md py-0.5 text-[11px] font-medium text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[22px] cursor-pointer"
      >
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
            className="mt-1 space-y-1.5 rounded-xl bg-[#FAF9F6] p-2.5 text-xs ring-1 ring-[#E6E2D6]/75"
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

function getReminderButtonLabel(reminderCount: number): string {
  if (reminderCount === 0) return 'Soạn nhắc';
  if (reminderCount === 1) return 'Nhắc lần 2';
  return `Nhắc lần ${reminderCount + 1}`;
}

function RowActions({
  slip,
  isSplitSelected,
  onOpenParentView,
  onOpenSplitForStudent,
  onCreateMockSlip,
  onOpenReminderDrawer,
}: {
  slip: StudentSlip;
  isSplitSelected: boolean;
  onOpenParentView: (studentId: string) => void;
  onOpenSplitForStudent: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onOpenReminderDrawer: (slip: StudentSlip) => void;
}) {
  if (slip.status === 'CREATED_PENDING') {
    const parallelHref = buildParallelParentUrl(slip);
    return (
      <div className="flex flex-wrap items-center gap-1.5 md:flex-nowrap md:justify-end">
        <button
          type="button"
          onClick={() => onOpenParentView(slip.id)}
          className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-3 py-1 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[32px] cursor-pointer"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Mở phiếu PH</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenReminderDrawer(slip)}
          title={slip.reminderCount >= 1 ? 'Soạn lượt nhắc tiếp theo' : 'Soạn lời nhắc phụ huynh'}
          className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-medium transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[32px] cursor-pointer ${
            slip.reminderCount >= 1
              ? 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#FDE68A] hover:bg-amber-100/70'
              : 'bg-stone-100/80 text-slate-700 hover:bg-stone-200/70 hover:text-[#1E293B]'
          }`}
        >
          <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{getReminderButtonLabel(slip.reminderCount)}</span>
        </button>

        <button
          type="button"
          data-testid={`split-view-btn-${slip.id}`}
          onClick={() => onOpenSplitForStudent(slip.id)}
          title="Chia đôi 2 vai"
          aria-label={`Chia đôi 2 vai với ${slip.studentName}`}
          aria-pressed={isSplitSelected}
          className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl transition-colors active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[32px] md:min-w-[32px] cursor-pointer ${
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
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-stone-100 hover:text-[#1F6E65] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[32px] md:min-w-[32px]"
        >
          <SquareArrowOutUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (slip.status === 'CONFIRMED') {
    return (
      <div className="flex flex-wrap items-center gap-1.5 md:flex-nowrap md:justify-end">
        <button
          type="button"
          onClick={() => onOpenReminderDrawer(slip)}
          className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857] ring-1 ring-[#A7F3D0]/80 transition-colors hover:bg-emerald-100/70 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[32px] cursor-pointer"
        >
          <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Phản hồi / Cảm ơn</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenParentView(slip.id)}
          title="Xem phiếu phụ huynh"
          aria-label={`Xem phiếu của ${slip.studentName}`}
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-stone-100 hover:text-[#1F6E65] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[32px] md:min-w-[32px] cursor-pointer"
        >
          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onCreateMockSlip(slip.id)}
      className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-[#1F6E65]/40 bg-white px-3 py-1 text-xs font-semibold text-[#1F6E65] transition-colors hover:bg-[#1F6E65]/5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 md:min-h-[32px] whitespace-nowrap cursor-pointer"
    >
      <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>+ Tạo phiếu mẫu</span>
    </button>
  );
}

const PAGE_SIZE = 20;

export function StudentTable({
  slips,
  kpi,
  operationalImpact,
  resetPageKey,
  highlightedStudentId,
  isSplitActive,
  activeSplitSlipId,
  onOpenParentView,
  onOpenSplitForStudent,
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

  const {
    pendingCount,
    overduePendingCount,
    znsUnitCostVnd,
    znsAllPendingCostVnd,
    znsOverdueOnlyCostVnd,
    znsSavingPercent,
    estimatedSavedMinutes,
  } = operationalImpact;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E6E2D6]/75 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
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

            return (
              <article
                key={slip.id}
                data-testid={`student-row-${slip.id}`}
                className={`group flex flex-col gap-2 px-4 py-2.5 transition-colors md:flex-row md:items-center md:justify-between md:gap-4 ${
                  isHighlighted
                    ? 'animate-tlcb-highlight'
                    : isSplitSelected
                      ? 'bg-[#F0FDF9]/75 ring-1 ring-inset ring-[#1F6E65]/25'
                      : isNotCreated
                        ? 'opacity-75 hover:bg-[#FAF9F6]/80 hover:opacity-100'
                        : 'hover:bg-[#FAF9F6]/80'
                }`}
              >
                {/* Khối thông tin bên trái */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold text-[#1E293B]">
                      {slip.studentName}
                    </span>
                    <span className="text-xs text-slate-500">
                      {slip.studentCode} · {slip.parentName}
                    </span>
                    <StatusBadge status={slip.status} />
                    <OverdueBadge slip={slip} />
                  </div>

                  {slip.status === 'CONFIRMED' ? (
                    <div className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => onViewMessage(slip)}
                        title="Bấm để xem đầy đủ lời nhắn của phụ huynh"
                        className="inline-block max-w-2xl rounded-xl bg-[#ECFDF5]/75 px-3 py-1.5 text-left text-xs leading-relaxed text-[#065F46] ring-1 ring-[#A7F3D0]/60 transition-colors hover:bg-[#ECFDF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                      >
                        <span className="line-clamp-2">
                          {slip.parentMessage
                            ? `“${slip.parentMessage}”`
                            : 'Phụ huynh đã xác nhận (không kèm lời nhắn).'}
                        </span>
                      </button>
                      <SmoothMiniLog slip={slip} />
                    </div>
                  ) : slip.status === 'CREATED_PENDING' ? (
                    <SmoothMiniLog slip={slip} />
                  ) : (
                    <p className="text-xs text-slate-400">
                      Chưa tạo phiếu (từ Kết quả / Nhận xét)
                    </p>
                  )}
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
            Hiển thị {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, slips.length)} / {slips.length}{' '}
            học sinh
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

      {/* Dải Insight ZNS & Thời gian tiết kiệm ở chân card danh sách */}
      {kpi.createdPending > 0 ? (
        <div
          data-testid="operational-impact-strip"
          aria-label="Ước tính Zalo ZNS và thời gian tiết kiệm"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-[#1F6E65]/15 bg-[#F0FDF9]/75 px-4 py-2 text-xs tabular-nums text-slate-600"
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1F6E65]">
              <Calculator className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Zalo ZNS ({znsUnitCostVnd}đ/tin giả định):</span>
            </span>
            <span>
              Toàn bộ {pendingCount} phiếu chờ ={' '}
              <strong className="font-semibold text-[#1E293B]">
                {VND_FORMATTER.format(znsAllPendingCostVnd)}đ
              </strong>
            </span>
            <span className="text-[#1F6E65]/30" aria-hidden="true">
              ·
            </span>
            <span>
              Chỉ nhắc quá hạn &gt;72h ({overduePendingCount} phiếu) ={' '}
              <strong className="font-semibold text-[#1F6E65]">
                {VND_FORMATTER.format(znsOverdueOnlyCostVnd)}đ
              </strong>{' '}
              <strong className="font-semibold text-[#047857]">
                (tiết kiệm {znsSavingPercent}%)
              </strong>
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
            <span>
              Tiết kiệm rà soát:{' '}
              <strong className="font-semibold text-[#1F6E65]">
                ~{estimatedSavedMinutes} phút/đợt
              </strong>
            </span>
          </span>
        </div>
      ) : null}
    </div>
  );
}
