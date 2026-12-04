import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Inbox,
  MessageSquareQuote,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { ClassRoom, GradingBatch, StudentSlip } from '../types/tracker';
import { normalizeVi } from '../utils/textUtils';

export interface ParentMessagesInboxProps {
  slips: readonly StudentSlip[];
  classes: readonly ClassRoom[];
  batches: readonly GradingBatch[];
  onReplyWithAi: (slip: StudentSlip) => void;
  onOpenParentSlip: (slip: StudentSlip) => void;
}

type InboxFilter = 'ALL' | 'UNREPLIED';

export function hasThankYouReply(slip: StudentSlip): boolean {
  return slip.reminderLogs.some((log) => log.scenario === 'THANK_YOU');
}

export function isUnrepliedParentMessageSlip(slip: StudentSlip): boolean {
  return (
    slip.status === 'CONFIRMED' &&
    Boolean(slip.parentMessage?.trim()) &&
    !hasThankYouReply(slip)
  );
}

export function ParentMessagesInbox({
  slips,
  classes,
  batches,
  onReplyWithAi,
  onOpenParentSlip,
}: ParentMessagesInboxProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<InboxFilter>('ALL');
  const [selectedSlipId, setSelectedSlipId] = useState<string | null>(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  const classMap = useMemo(
    () => new Map(classes.map((cls) => [cls.id, cls])),
    [classes],
  );
  const batchMap = useMemo(
    () => new Map(batches.map((batch) => [batch.id, batch])),
    [batches],
  );

  const messageSlips = useMemo(() => {
    return slips
      .filter(
        (slip) =>
          slip.status === 'CONFIRMED' &&
          Boolean(slip.parentMessage && slip.parentMessage.trim().length > 0),
      )
      .sort((a, b) => {
        const aReplied = hasThankYouReply(a) ? 1 : 0;
        const bReplied = hasThankYouReply(b) ? 1 : 0;
        if (aReplied !== bReplied) return aReplied - bReplied;
        return a.studentCode.localeCompare(b.studentCode);
      });
  }, [slips]);

  const unrepliedCount = useMemo(
    () => messageSlips.filter((slip) => !hasThankYouReply(slip)).length,
    [messageSlips],
  );

  const filteredSlips = useMemo(() => {
    const normalizedQuery = normalizeVi(query);
    return messageSlips.filter((slip) => {
      if (filter === 'UNREPLIED' && hasThankYouReply(slip)) {
        return false;
      }
      if (!normalizedQuery) return true;
      const clsName = classMap.get(slip.classId)?.name ?? slip.classId;
      const batchTitle = batchMap.get(slip.batchId)?.title ?? '';
      return (
        normalizeVi(slip.studentName).includes(normalizedQuery) ||
        normalizeVi(slip.studentCode).includes(normalizedQuery) ||
        normalizeVi(slip.parentName).includes(normalizedQuery) ||
        normalizeVi(slip.parentMessage ?? '').includes(normalizedQuery) ||
        normalizeVi(clsName).includes(normalizedQuery) ||
        normalizeVi(batchTitle).includes(normalizedQuery)
      );
    });
  }, [messageSlips, filter, query, classMap, batchMap]);

  const activeSlip = useMemo(() => {
    if (filteredSlips.length === 0) return null;
    if (selectedSlipId) {
      const found = filteredSlips.find((s) => s.id === selectedSlipId);
      if (found) return found;
    }
    return filteredSlips[0];
  }, [filteredSlips, selectedSlipId]);

  const activeClassRoom = activeSlip ? classMap.get(activeSlip.classId) : undefined;
  const activeBatch = activeSlip ? batchMap.get(activeSlip.batchId) : undefined;
  const activeThankYouLogs = activeSlip
    ? activeSlip.reminderLogs.filter((log) => log.scenario === 'THANK_YOU')
    : [];

  return (
    <div data-testid="parent-messages-inbox" className="animate-view-enter space-y-3">
      {/* Đầu trang Hộp thư lời nhắn */}
      <section className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6E2D6]/75 bg-white px-4 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1F6E65]/10 text-[#1F6E65]">
            <Inbox className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-[#1E293B] sm:text-lg">
              Lời nhắn từ Phụ huynh
            </h1>
            <p className="text-xs text-slate-500 tabular-nums">
              Tổng hợp {messageSlips.length} lời nhắn đã xác nhận ·{' '}
              <strong className="font-semibold text-[#B45309]">
                {unrepliedCount} chưa phản hồi
              </strong>
            </p>
          </div>
        </div>
      </section>

      {messageSlips.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E2D6]/75 bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          Chưa có phụ huynh nào để lại lời nhắn khi xác nhận phiếu.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* Cột trái: Tìm kiếm, lọc & danh sách lời nhắn */}
          <section
            aria-label="Danh sách lời nhắn phụ huynh"
            className={`flex flex-col overflow-hidden rounded-2xl border border-[#E6E2D6]/75 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${
              mobileShowDetail ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="space-y-2 border-b border-[#E6E2D6]/60 p-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  data-testid="inbox-search-input"
                  autoComplete="off"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm tên HS, lớp hoặc nội dung…"
                  aria-label="Tìm kiếm lời nhắn phụ huynh"
                  className="min-h-[34px] w-full rounded-xl bg-[#FAF9F6] py-1 pl-8 pr-7 text-xs text-slate-900 ring-1 ring-stone-200/80 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Xóa tìm kiếm lời nhắn"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-stone-200/60 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="flex items-center gap-1.5" role="group" aria-label="Lọc lời nhắn">
                <button
                  type="button"
                  data-testid="inbox-filter-all"
                  onClick={() => setFilter('ALL')}
                  aria-pressed={filter === 'ALL'}
                  className={`min-h-[30px] flex-1 rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    filter === 'ALL'
                      ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
                      : 'bg-stone-100/80 text-slate-600 hover:bg-stone-200/70'
                  }`}
                >
                  Tất cả ({messageSlips.length})
                </button>
                <button
                  type="button"
                  data-testid="inbox-filter-unreplied"
                  onClick={() => setFilter('UNREPLIED')}
                  aria-pressed={filter === 'UNREPLIED'}
                  className={`min-h-[30px] flex-1 rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    filter === 'UNREPLIED'
                      ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
                      : 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#FDE68A] hover:bg-amber-100/70'
                  }`}
                >
                  Chưa phản hồi ({unrepliedCount})
                </button>
              </div>
            </div>

            {filteredSlips.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                Không có lời nhắn nào khớp bộ lọc.
              </div>
            ) : (
              <div className="max-h-[540px] divide-y divide-[#E6E2D6]/60 overflow-y-auto overscroll-contain">
                {filteredSlips.map((slip) => {
                  const isSelected = activeSlip?.id === slip.id;
                  const isReplied = hasThankYouReply(slip);
                  const clsName = classMap.get(slip.classId)?.name ?? slip.classId;
                  const batchTitle = batchMap.get(slip.batchId)?.title ?? '';

                  return (
                    <button
                      key={slip.id}
                      type="button"
                      data-testid={`inbox-item-${slip.id}`}
                      onClick={() => {
                        setSelectedSlipId(slip.id);
                        setMobileShowDetail(true);
                      }}
                      className={`block w-full px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F6E65]/40 cursor-pointer ${
                        isSelected
                          ? 'bg-[#E6F4F1]/75'
                          : 'hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#1E293B]">
                            {slip.studentName}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {clsName} · {batchTitle}
                          </p>
                        </div>

                        {isReplied ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#047857] ring-1 ring-[#A7F3D0]/80">
                            <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>Đã cảm ơn</span>
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-semibold text-[#B45309] ring-1 ring-[#FDE68A]/90">
                            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>Chưa phản hồi</span>
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        “{slip.parentMessage}”
                      </p>

                      {slip.confirmedAt ? (
                        <p className="mt-1 text-[10px] tabular-nums text-slate-400">
                          Xác nhận lúc {slip.confirmedAt}
                        </p>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Cột phải: Chi tiết lời nhắn & thao tác phản hồi */}
          <section
            aria-label="Chi tiết lời nhắn phụ huynh"
            className={`rounded-2xl border border-[#E6E2D6]/75 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-5 ${
              mobileShowDetail ? 'block' : 'hidden lg:block'
            }`}
          >
            {activeSlip ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
                  <div className="min-w-0 space-y-1">
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-[#1F6E65] lg:hidden cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Quay lại danh sách</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-[#1E293B]">
                        {activeSlip.studentName}
                      </h2>
                      <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                        {activeSlip.studentCode}
                      </span>
                      {hasThankYouReply(activeSlip) ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] ring-1 ring-[#A7F3D0]/80">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Đã cảm ơn</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] ring-1 ring-[#FDE68A]/90">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>Chưa phản hồi</span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500">
                      {activeSlip.parentName} · {activeClassRoom?.name ?? activeSlip.classId} ·{' '}
                      {activeBatch?.title}
                      {activeSlip.confirmedAt ? ` · Xác nhận ${activeSlip.confirmedAt}` : ''}
                    </p>
                  </div>
                </div>

                {/* Tóm tắt kết quả & nhận xét của phiếu */}
                <div className="grid grid-cols-1 gap-2.5 rounded-2xl bg-[#FAF9F6] p-3.5 ring-1 ring-[#E6E2D6]/70 sm:grid-cols-2">
                  <div>
                    <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      <FileText className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                      <span>Kết quả phiếu</span>
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#1F6E65]">
                      {activeSlip.scoreSummary ?? '8.0/10 – Đạt yêu cầu kiến thức trọng tâm'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Nhận xét giáo viên
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {activeSlip.teacherNote ?? 'Không có ghi chú thêm.'}
                    </p>
                  </div>
                </div>

                {/* Bong bóng trích dẫn lời nhắn PH */}
                <div className="rounded-2xl bg-[#ECFDF5]/80 p-4 ring-1 ring-[#A7F3D0]/80">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#047857]">
                    <MessageSquareQuote className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Lời nhắn phụ huynh</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#1E293B]">
                    “{activeSlip.parentMessage}”
                  </p>
                </div>

                {/* Phản hồi giáo viên đã ghi nhận (nếu có) */}
                {activeThankYouLogs.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Phản hồi giáo viên đã lưu ({activeThankYouLogs.length})
                    </p>
                    <div className="space-y-2">
                      {activeThankYouLogs.map((log, idx) => (
                        <div
                          key={`${log.timestamp}-${idx}`}
                          className="rounded-2xl border border-[#E6E2D6]/75 bg-[#FAF9F6] p-3 text-xs text-[#1E293B]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#047857]">
                              Lời cảm ơn giáo viên
                            </span>
                            <span className="font-mono text-[11px] tabular-nums text-slate-400">
                              {log.timestamp}
                            </span>
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-700">
                            {log.message || log.preview}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* 2 nút hành động gọn */}
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-stone-100 pt-3">
                  <button
                    type="button"
                    data-testid="inbox-open-slip-btn"
                    onClick={() => onOpenParentSlip(activeSlip)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#FAF9F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                    <span>Xem phiếu PH</span>
                  </button>

                  <button
                    type="button"
                    data-testid="inbox-reply-ai-btn"
                    onClick={() => onReplyWithAi(activeSlip)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Phản hồi / Cảm ơn (AI)</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">
                Chọn một phụ huynh ở danh sách bên trái để xem chi tiết lời nhắn.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
