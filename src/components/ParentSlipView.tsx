import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  Bot,
  Calendar,
  CheckCircle2,
  ChevronDown,
  FileText,
  MessageSquarePlus,
  MessagesSquare,
  PencilLine,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DIRECT_CHAT_TIME_SLOTS,
  DIRECT_CHAT_TOPICS,
  getDirectChatTopicLabel,
  QUICK_DIRECT_CHAT_QUESTIONS,
  QUICK_PARENT_REPLIES,
} from '../data/mockData';
import type {
  ClassRoom,
  DirectChatTopic,
  GradingBatch,
  StudentSlip,
} from '../types/tracker';
import { extractScoreSummaryNote, parseNumericScore } from '../utils/scoreUtils';

interface ParentSlipViewProps {
  classRoom: ClassRoom;
  batch: GradingBatch;
  slip: StudentSlip;
  batchSlips?: readonly StudentSlip[];
  onSwitchStudent?: (studentId: string) => void;
  onConfirm: (studentId: string, parentMessage: string) => void;
  onRequestDirectChat?: (
    studentId: string,
    payload: {
      topic: DirectChatTopic;
      timeSlot: string;
      question: string;
      parentMessage?: string;
    },
  ) => void;
  onBackToTeacher: (highlightStudentId?: string) => void;
  isSplit?: boolean;
  onCloseSplit?: () => void;
}

export function ParentSlipView({
  classRoom,
  batch,
  slip,
  batchSlips,
  onSwitchStudent,
  onConfirm,
  onRequestDirectChat,
  onBackToTeacher,
  isSplit = false,
  onCloseSplit,
}: ParentSlipViewProps) {
  const [message, setMessage] = useState(slip.parentMessage ?? '');
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [isEditingConfirmedMessage, setIsEditingConfirmedMessage] = useState(false);
  const [confirmClearPreviousMessage, setConfirmClearPreviousMessage] = useState(false);
  const [directChatOpen, setDirectChatOpen] = useState(false);
  const [directTopic, setDirectTopic] = useState<DirectChatTopic>('DETAIL_WORK');
  const [directTimeSlot, setDirectTimeSlot] = useState<string>(
    DIRECT_CHAT_TIME_SLOTS[1],
  );
  const [directQuestion, setDirectQuestion] = useState('');

  const isConfirmed = slip.status === 'CONFIRMED';
  const numericScore = parseNumericScore(slip.scoreSummary);
  const scoreNote = extractScoreSummaryNote(slip.scoreSummary);
  const switchableSlips = (batchSlips ?? []).filter(
    (item) => item.status !== 'NOT_CREATED',
  );
  const showStudentSwitcher = switchableSlips.length > 1 && Boolean(onSwitchStudent);
  const previousMessage = slip.parentMessage?.trim() ?? '';
  const isClearingPreviousMessage =
    isConfirmed &&
    isEditingConfirmedMessage &&
    previousMessage.length > 0 &&
    message.trim() === '';
  const canSubmitEdit = !isClearingPreviousMessage || confirmClearPreviousMessage;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isClearingPreviousMessage && !confirmClearPreviousMessage) {
      return;
    }
    onConfirm(slip.id, message);
    setJustConfirmed(true);
    setIsEditingConfirmedMessage(false);
    setConfirmClearPreviousMessage(false);
  };

  const handleSubmitDirectChat = () => {
    const trimmedQuestion = directQuestion.trim();
    if (!trimmedQuestion || !onRequestDirectChat) return;
    onRequestDirectChat(slip.id, {
      topic: directTopic,
      timeSlot: directTimeSlot,
      question: trimmedQuestion,
      parentMessage: !isConfirmed && message.trim() ? message.trim() : undefined,
    });
    setJustConfirmed(true);
    setDirectChatOpen(false);
    setDirectQuestion('');
  };

  return (
    <div
      className={
        isSplit
          ? 'w-full'
          : 'animate-view-enter mx-auto w-full max-w-lg space-y-3'
      }
    >
      {/* Thanh quay lại + chọn nhanh học sinh + pill góc nhìn phụ huynh */}
      {!isSplit ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onBackToTeacher(justConfirmed ? slip.id : undefined)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#1E293B] ring-1 ring-[#E6E2D6] shadow-xs transition-colors hover:bg-stone-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
            <span>Về bảng GV</span>
          </button>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {showStudentSwitcher ? (
              <div className="relative min-w-0 max-w-full">
                <select
                  data-testid="parent-student-switcher"
                  aria-label="Đổi nhanh học sinh"
                  value={slip.id}
                  onChange={(e) => onSwitchStudent?.(e.target.value)}
                  className="min-h-[36px] max-w-[235px] appearance-none truncate rounded-xl bg-white py-1 pl-3 pr-7 text-xs font-medium text-[#1E293B] ring-1 ring-[#E6E2D6] shadow-xs transition-colors hover:ring-stone-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                >
                  {switchableSlips.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.studentName} · {item.status === 'CONFIRMED' ? '✓' : 'Chờ'}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
            ) : null}

            <span className="inline-flex shrink-0 items-center rounded-full bg-[#FFFBEB] px-2.5 py-1 text-[11px] font-medium text-[#B45309] ring-1 ring-[#FDE68A] sm:hidden">
              Phụ huynh
            </span>
          </div>
        </div>
      ) : null}

      {/* Phiếu liên lạc điện tử ấm áp */}
      <section className="overflow-hidden rounded-3xl border border-[#E6E2D6]/80 bg-white shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
        {/* Dải header gradient xanh ngọc #1F6E65 -> #268076 */}
        <header
          className={`bg-gradient-to-r from-[#1F6E65] to-[#268076] text-white ${
            isSplit ? 'px-4 py-3.5' : 'px-5 py-4 sm:px-6'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <img
                src="/favicon.png?v=2"
                alt="Đồng hành cùng con"
                className="h-7 w-7 shrink-0 rounded-full bg-white/95 object-contain p-0.5 shadow-xs"
                draggable={false}
              />
              <div className="min-w-0 leading-tight">
                <span className="block truncate text-[11px] font-bold tracking-wide text-white">
                  Đồng hành cùng con
                </span>
                <span className="block truncate text-[10px] font-medium uppercase tracking-wider text-emerald-100/90">
                  Phiếu kết quả
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isConfirmed
                    ? 'bg-[#ECFDF5] text-[#047857]'
                    : 'bg-[#FFFBEB] text-[#B45309]'
                }`}
              >
                {isConfirmed ? 'Đã xác nhận' : 'Chờ xác nhận'}
              </span>

              {isSplit && onCloseSplit ? (
                <button
                  type="button"
                  data-testid="close-split-view"
                  onClick={onCloseSplit}
                  aria-label="Đóng chế độ chia đôi 2 vai"
                  title="Đóng chế độ chia đôi"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-2.5">
            <p className="text-[11px] font-medium text-emerald-100/90 tabular-nums">
              {classRoom.name} · {batch.gradedAt}
            </p>
            <h2 className="mt-0.5 text-base font-bold leading-snug text-white">
              {batch.title}
            </h2>
            <p className="mt-1 text-xs text-emerald-50">
              <strong className="text-white">{slip.studentName}</strong> · {slip.studentCode}
            </p>
          </div>
        </header>

        <div className={isSplit ? 'space-y-3 p-4' : 'space-y-3.5 p-5 sm:p-6'}>
          {/* Kết quả chấm bài */}
          <div className="rounded-2xl bg-[#FAF9F6] p-3.5 ring-1 ring-[#E6E2D6]/70">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <FileText className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                <span>Kết quả</span>
              </span>
              {numericScore !== null ? (
                <span className="rounded-lg bg-[#E6F4F1] px-2 py-0.5 text-xs font-bold tabular-nums text-[#1F6E65]">
                  {numericScore.toFixed(1)}/10
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-sm font-bold text-[#1F6E65] sm:text-[15px]">
              {numericScore !== null
                ? scoreNote
                : (slip.scoreSummary ?? 'Đạt yêu cầu kiến thức trọng tâm')}
            </p>
          </div>

          {/* Nhận xét của giáo viên tách rõ */}
          <div className="rounded-2xl border-l-4 border-l-[#1F6E65] bg-white p-3.5 ring-1 ring-[#E6E2D6]/75">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65]">
              Nhận xét GV
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#1E293B] sm:text-sm">
              {slip.teacherNote ??
                'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.'}
            </p>
            {slip.createdAt ? (
              <p className="mt-2 text-[11px] tabular-nums text-slate-400">
                Tạo {slip.createdAt}
              </p>
            ) : null}
          </div>

          {/* Lịch sử thông báo hệ thống & lời nhắn từ cô giáo */}
          {slip.reminderLogs.length > 0 ? (
            <div
              data-testid="parent-teacher-messages"
              className="rounded-2xl bg-[#FAF9F6] p-3.5 ring-1 ring-[#1F6E65]/15"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65]">
                <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Thông báo &amp; Tin nhắn ({slip.reminderLogs.length})</span>
              </div>

              <div className="mt-2.5 space-y-2.5">
                {slip.reminderLogs.map((log, idx) => {
                  const isThankYou = log.scenario === 'THANK_YOU';
                  const isSystem = log.senderType === 'system' || !isThankYou;
                  const isLatest = idx === slip.reminderLogs.length - 1;
                  const isDeclineLog = Boolean(
                    isThankYou && log.message?.startsWith('Cô/thầy chưa thể sắp xếp lịch'),
                  );
                  const isScheduleConfirmLog = Boolean(
                    isThankYou && log.message?.startsWith('Cô/thầy đã xác nhận lịch hẹn'),
                  );

                  if (isSystem) {
                    return (
                      <div
                        key={`${log.round}-${idx}-${log.timestamp}`}
                        data-testid="parent-system-notification"
                        className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200/80 text-slate-600"
                            >
                              <Bot className="h-3 w-3" />
                            </span>
                            <span className="text-[11px] font-semibold text-slate-700">
                              Thông báo tự động · Hệ thống
                            </span>
                            {log.round > 0 ? (
                              <span className="rounded-full bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 tabular-nums">
                                Lần {log.round}
                              </span>
                            ) : null}
                            {isLatest && slip.reminderLogs.length > 1 ? (
                              <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                Mới nhất
                              </span>
                            ) : null}
                          </div>
                          <span className="font-mono text-[10px] tabular-nums text-slate-400">
                            {log.timestamp}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                          {log.message || log.preview || 'Hệ thống đã ghi nhận thông báo tự động.'}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={`${log.round}-${idx}-${log.timestamp}`}
                      className="flex items-start gap-2"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1F6E65] text-[10px] font-bold text-white"
                      >
                        GV
                      </span>
                      <div
                        className={`min-w-0 flex-1 rounded-2xl rounded-tl-sm p-2.5 ring-1 ${
                          isDeclineLog
                            ? 'bg-[#FEF2F2]/80 ring-[#FECACA]/80'
                            : isThankYou
                              ? 'bg-[#ECFDF5]/80 ring-[#A7F3D0]/80'
                              : 'bg-white ring-[#E6E2D6]/80'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[11px] font-semibold ${
                                isDeclineLog
                                  ? 'text-[#B91C1C]'
                                  : isThankYou
                                    ? 'text-[#047857]'
                                    : 'text-[#B45309]'
                              }`}
                            >
                              {isDeclineLog
                                ? 'Thông báo lịch hẹn'
                                : isScheduleConfirmLog
                                  ? 'Xác nhận lịch hẹn'
                                  : isThankYou
                                    ? 'Phản hồi xác nhận'
                                    : `Nhắc lần ${log.round}`}
                            </span>
                            {isLatest && slip.reminderLogs.length > 1 ? (
                              <span className="rounded-full bg-[#1F6E65]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#1F6E65]">
                                Mới nhất
                              </span>
                            ) : null}
                          </div>
                          <span className="font-mono text-[10px] tabular-nums text-slate-400">
                            {log.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#1E293B]">
                          {log.message || log.preview || 'Giáo viên đã lưu lời nhắc.'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Khu vực phản hồi / xác nhận của phụ huynh */}
          <div className="border-t border-stone-100 pt-3.5">
            {isConfirmed ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-[#ECFDF5] p-3.5 text-[#047857] ring-1 ring-[#A7F3D0]/80">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-sm font-bold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Đã xác nhận</span>
                    </div>
                    {!isEditingConfirmedMessage ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMessage(slip.parentMessage ?? '');
                          setConfirmClearPreviousMessage(false);
                          setIsEditingConfirmedMessage(true);
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-white px-2.5 py-1 text-xs font-semibold text-[#047857] ring-1 ring-[#A7F3D0] transition-colors hover:bg-emerald-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                      >
                        <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sửa</span>
                      </button>
                    ) : null}
                  </div>
                  {slip.confirmedAt ? (
                    <p className="mt-1 pl-5.5 text-[11px] tabular-nums">
                      {slip.confirmedAt}
                    </p>
                  ) : null}
                  {slip.parentMessage?.trim() ? (
                    <div className="mt-2.5 rounded-xl bg-white/90 p-3 text-xs text-[#1E293B] sm:text-sm">
                      <span className="block text-[11px] font-semibold text-[#047857]">
                        Lời nhắn PH:
                      </span>
                      <p className="mt-0.5">{slip.parentMessage}</p>
                    </div>
                  ) : null}
                </div>

                {isEditingConfirmedMessage ? (
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-2.5 rounded-2xl bg-[#FAF9F6] p-3.5 ring-1 ring-[#E6E2D6]/80"
                  >
                    <label
                      htmlFor={`parent-message-edit-input-${slip.id}`}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#1E293B]"
                    >
                      <MessageSquarePlus className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                      <span>Sửa lời nhắn</span>
                    </label>
                    <textarea
                      id={`parent-message-edit-input-${slip.id}`}
                      rows={3}
                      maxLength={300}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (e.target.value.trim().length > 0) {
                          setConfirmClearPreviousMessage(false);
                        }
                      }}
                      placeholder="Nhập lời nhắn cập nhật…"
                      className="w-full rounded-xl bg-white px-3 py-2 text-xs text-[#1E293B] ring-1 ring-[#E6E2D6] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35 sm:text-sm"
                    />
                    {isClearingPreviousMessage ? (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#FFFBEB] p-3 text-xs text-[#B45309] ring-1 ring-[#FDE68A]"
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <p className="font-medium leading-relaxed">
                            Đang xóa lời nhắn cũ. Tích xác nhận để xóa hoặc bấm Khôi phục.
                          </p>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pl-6">
                          <label className="inline-flex cursor-pointer select-none items-center gap-2 font-semibold text-[#92400E]">
                            <input
                              type="checkbox"
                              checked={confirmClearPreviousMessage}
                              onChange={(e) => setConfirmClearPreviousMessage(e.target.checked)}
                              className="h-4 w-4 cursor-pointer rounded border-amber-400 accent-[#1F6E65]"
                            />
                            <span>Xác nhận xóa</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setMessage(slip.parentMessage ?? '');
                              setConfirmClearPreviousMessage(false);
                            }}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#B45309] ring-1 ring-[#FDE68A] transition-colors hover:bg-amber-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Khôi phục</span>
                          </button>
                        </div>
                      </div>
                    ) : null}
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_PARENT_REPLIES.map((reply) => (
                        <button
                          key={reply}
                          type="button"
                          onClick={() => {
                            setMessage(reply);
                            setConfirmClearPreviousMessage(false);
                          }}
                          className="min-h-[34px] rounded-xl bg-white px-2.5 py-1 text-left text-xs font-medium text-[#1E293B] ring-1 ring-[#E6E2D6] transition-colors hover:ring-[#1F6E65]/40 active:scale-[0.98] cursor-pointer"
                        >
                          {reply}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmClearPreviousMessage(false);
                          setIsEditingConfirmedMessage(false);
                        }}
                        className="min-h-[36px] w-full rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-[#E6E2D6] hover:bg-stone-50 active:scale-[0.98] sm:w-auto cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        disabled={!canSubmitEdit}
                        title={
                          !canSubmitEdit
                            ? 'Vui lòng đánh dấu “Xác nhận xóa” hoặc bấm Khôi phục'
                            : undefined
                        }
                        className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#185850] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Lưu lời nhắn</span>
                      </button>
                    </div>
                  </form>
                ) : null}

                {isSplit ? (
                  <p className="text-center text-[11px] font-medium text-[#047857]">
                    Đã cập nhật sang bảng Giáo viên
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => onBackToTeacher(slip.id)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1F6E65] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Về bảng GV</span>
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor={`parent-message-input-${slip.id}`}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#1E293B] sm:text-sm"
                  >
                    <MessageSquarePlus className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                    <span>Lời nhắn cho GV (tùy chọn)</span>
                  </label>
                  <textarea
                    id={`parent-message-input-${slip.id}`}
                    rows={isSplit ? 2 : 3}
                    maxLength={300}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Nhập lời nhắn cho cô giáo…"
                    className="mt-1.5 w-full rounded-2xl bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1E293B] ring-1 ring-[#E6E2D6] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35 sm:text-sm"
                  />
                  <div className="mt-1 flex justify-end text-[11px] tabular-nums text-slate-400">
                    {message.length}/300
                  </div>
                </div>

                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Sparkles className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                    <span>Gợi ý:</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {QUICK_PARENT_REPLIES.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => setMessage(reply)}
                        className="min-h-[34px] rounded-xl bg-[#FAF9F6] px-2.5 py-1 text-left text-xs font-medium text-[#1E293B] ring-1 ring-[#E6E2D6]/80 transition-colors hover:bg-stone-100 hover:ring-[#1F6E65]/40 active:scale-[0.98] cursor-pointer"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  data-testid="parent-confirm-btn"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1F6E65] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                >
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>Xác nhận đã xem phiếu</span>
                </button>
              </form>
            )}

            {/* Yêu cầu trao đổi trực tiếp với GV (hiển thị cho cả Chờ xác nhận & Đã xác nhận) */}
            {slip.directChatRequest ? (
              <div
                data-testid="parent-direct-chat-status"
                className={`mt-3 rounded-2xl p-3.5 ring-1 ${
                  slip.directChatRequest.status === 'PENDING'
                    ? 'bg-[#FFFBEB] text-[#B45309] ring-[#FDE68A]'
                    : slip.directChatRequest.status === 'DECLINED'
                      ? 'bg-[#FEF2F2] text-[#B91C1C] ring-[#FECACA]'
                      : 'bg-[#ECFDF5] text-[#047857] ring-[#A7F3D0]/80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <MessagesSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {slip.directChatRequest.status === 'PENDING'
                        ? 'Yêu cầu trao đổi trực tiếp · Chờ GV xác nhận lịch'
                        : slip.directChatRequest.status === 'DECLINED'
                          ? 'GV chưa sắp xếp được lịch hẹn'
                          : 'GV đã xác nhận lịch hẹn trao đổi'}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium tabular-nums">
                    {slip.directChatRequest.resolvedAt ?? slip.directChatRequest.requestedAt}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-[#1E293B]">
                  <span className="inline-flex items-center rounded-lg bg-white/90 px-2 py-0.5 font-semibold ring-1 ring-[#E6E2D6]/70">
                    Chủ đề: {getDirectChatTopicLabel(slip.directChatRequest.topic)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white/90 px-2 py-0.5 font-medium ring-1 ring-[#E6E2D6]/70">
                    <Calendar className="h-3 w-3 text-[#1F6E65]" aria-hidden="true" />
                    <span>{slip.directChatRequest.timeSlot}</span>
                  </span>
                </div>

                <div className="mt-2 rounded-xl bg-white/90 p-2.5 text-xs leading-relaxed text-[#1E293B]">
                  “{slip.directChatRequest.question}”
                </div>

                {slip.directChatRequest.status === 'DECLINED' &&
                slip.directChatRequest.declineReason ? (
                  <div className="mt-2 rounded-xl border border-[#FECACA] bg-white/90 p-2.5 text-xs leading-relaxed text-[#B91C1C]">
                    <span className="font-semibold">Lý do từ GV: </span>
                    <span className="text-[#1E293B]">
                      {slip.directChatRequest.declineReason}
                    </span>
                  </div>
                ) : null}
              </div>
            ) : onRequestDirectChat ? (
              <div className="mt-3 space-y-2.5">
                <button
                  type="button"
                  data-testid="parent-direct-chat-toggle"
                  aria-expanded={directChatOpen}
                  onClick={() => setDirectChatOpen((prev) => !prev)}
                  className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-2xl border border-[#1F6E65]/30 bg-[#E6F4F1]/60 px-3.5 py-2 text-left text-xs font-semibold text-[#1F6E65] transition-colors hover:bg-[#E6F4F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <MessagesSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Cần hỏi sâu? Yêu cầu trao đổi trực tiếp với GV</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      directChatOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {directChatOpen ? (
                  <div className="space-y-3 rounded-2xl bg-[#FAF9F6] p-3.5 ring-1 ring-[#E6E2D6]/80">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#1E293B]">
                        1. Chủ đề muốn hỏi sâu
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {DIRECT_CHAT_TOPICS.map((item) => {
                          const isSelected = directTopic === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setDirectTopic(item.id)}
                              className={`min-h-[32px] rounded-xl px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                                isSelected
                                  ? 'bg-[#1F6E65] text-white shadow-xs'
                                  : 'bg-white text-[#1E293B] ring-1 ring-[#E6E2D6] hover:ring-[#1F6E65]/40'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <p className="text-xs font-semibold text-[#1E293B]">
                          2. Khung giờ thuận tiện
                        </p>
                        <span className="text-[11px] text-slate-500">
                          Không cần nhập SĐT cá nhân
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {DIRECT_CHAT_TIME_SLOTS.map((slot) => {
                          const isSelected = directTimeSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setDirectTimeSlot(slot)}
                              className={`min-h-[32px] rounded-xl px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                                isSelected
                                  ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
                                  : 'bg-white text-[#1E293B] ring-1 ring-[#E6E2D6] hover:ring-[#1F6E65]/40'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`parent-direct-question-${slip.id}`}
                          className="text-xs font-semibold text-[#1E293B]"
                        >
                          3. Nội dung câu hỏi sâu
                        </label>
                        <span className="text-[11px] tabular-nums text-slate-400">
                          {directQuestion.length}/300
                        </span>
                      </div>
                      <textarea
                        id={`parent-direct-question-${slip.id}`}
                        rows={isSplit ? 2 : 3}
                        maxLength={300}
                        value={directQuestion}
                        onChange={(e) => setDirectQuestion(e.target.value)}
                        placeholder="Nhập điều gia đình muốn hỏi thêm cô/thầy…"
                        className="w-full rounded-xl bg-white px-3 py-2 text-xs text-[#1E293B] ring-1 ring-[#E6E2D6] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35 sm:text-sm"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_DIRECT_CHAT_QUESTIONS.map((sample) => (
                          <button
                            key={sample}
                            type="button"
                            onClick={() => setDirectQuestion(sample)}
                            className="min-h-[32px] rounded-xl bg-white px-2.5 py-1 text-left text-xs font-medium text-[#1E293B] ring-1 ring-[#E6E2D6] transition-colors hover:ring-[#1F6E65]/40 active:scale-[0.98] cursor-pointer"
                          >
                            {sample}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid="parent-direct-chat-submit"
                      disabled={directQuestion.trim().length === 0}
                      onClick={handleSubmitDirectChat}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E65] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                      <MessagesSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isConfirmed
                          ? 'Gửi yêu cầu trao đổi trực tiếp'
                          : 'Xác nhận phiếu & Yêu cầu trao đổi'}
                      </span>
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
