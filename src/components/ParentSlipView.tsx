import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  FileText,
  GraduationCap,
  MessageSquarePlus,
  PencilLine,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { QUICK_PARENT_REPLIES } from '../data/mockData';
import type { ClassRoom, GradingBatch, StudentSlip } from '../types/tracker';

interface ParentSlipViewProps {
  classRoom: ClassRoom;
  batch: GradingBatch;
  slip: StudentSlip;
  onConfirm: (studentId: string, parentMessage: string) => void;
  onBackToTeacher: (highlightStudentId?: string) => void;
}

export function ParentSlipView({
  classRoom,
  batch,
  slip,
  onConfirm,
  onBackToTeacher,
}: ParentSlipViewProps) {
  const [message, setMessage] = useState(slip.parentMessage ?? '');
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [isEditingConfirmedMessage, setIsEditingConfirmedMessage] = useState(false);
  const [confirmClearPreviousMessage, setConfirmClearPreviousMessage] = useState(false);

  const isConfirmed = slip.status === 'CONFIRMED';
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

  return (
    <div className="animate-view-enter mx-auto w-full max-w-lg space-y-3">
      {/* Thanh quay lại + badge mô phỏng nhẹ nhàng */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onBackToTeacher(justConfirmed ? slip.id : undefined)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#1E293B] ring-1 ring-stone-200/80 shadow-xs transition-all hover:bg-stone-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
          <span>Quay lại bảng Giáo viên</span>
        </button>

        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-[#B45309] ring-1 ring-amber-200/80">
          Bản mô phỏng góc nhìn phụ huynh
        </span>
      </div>

      {/* Phiếu liên lạc điện tử ấm áp (cảm giác mở từ Zalo) */}
      <section className="overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200/80 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
        <div
          aria-hidden="true"
          className="h-1.5 bg-gradient-to-r from-[#1F6E65] via-[#2B8A7E] to-[#1F6E65]"
        />

        <div className="p-5 sm:p-6">
          {/* Đầu phiếu */}
          <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1F6E65]/10 text-[#1F6E65]">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65]">
                  {classRoom.name} · Môn {batch.subject} · {batch.gradedAt}
                </p>
                <h2 className="mt-0.5 text-base font-bold text-[#1E293B] sm:text-lg">
                  {batch.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  Học sinh: <strong className="text-[#1E293B]">{slip.studentName}</strong> ({slip.studentCode})
                </p>
                <p className="text-xs text-slate-500">{slip.parentName}</p>
              </div>
            </div>

            <span
              className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                isConfirmed
                  ? 'bg-[#ECFDF5] text-[#047857]'
                  : 'bg-[#FFFBEB] text-[#B45309]'
              }`}
            >
              {isConfirmed ? 'Đã xác nhận' : 'Chờ xác nhận'}
            </span>
          </div>

          {/* Kết quả & Nhận xét */}
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl bg-[#FAF9F6] p-4 ring-1 ring-stone-200/60">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <FileText className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                <span>Kết quả chấm bài</span>
              </div>
              <p className="mt-1.5 text-base font-bold text-[#1F6E65] sm:text-lg">
                {slip.scoreSummary ?? '8.0/10 – Đạt yêu cầu kiến thức trọng tâm (Mẫu)'}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Nhận xét của giáo viên
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#1E293B]">
                {slip.teacherNote ??
                  'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.'}
              </p>
              {slip.createdAt ? (
                <p className="mt-2 text-[11px] tabular-nums text-slate-400">
                  Phiếu tạo lúc: {slip.createdAt}
                </p>
              ) : null}
            </div>

            {slip.reminderLogs.length > 0 ? (
              <div
                data-testid="parent-teacher-messages"
                className="rounded-2xl bg-[#FAF9F6] p-4 ring-1 ring-[#1F6E65]/15"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#1F6E65]">
                    <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Lời nhắn từ giáo viên ({slip.reminderLogs.length})</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Lưu trên máy này · Bản mô phỏng
                  </span>
                </div>

                <div className="mt-2.5 space-y-2">
                  {slip.reminderLogs.map((log, idx) => {
                    const isThankYou = log.scenario === 'THANK_YOU';
                    const isLatest = idx === slip.reminderLogs.length - 1;
                    return (
                      <div
                        key={`${log.round}-${idx}-${log.timestamp}`}
                        className="rounded-xl bg-white p-3 ring-1 ring-stone-200/70"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                isThankYou
                                  ? 'bg-[#ECFDF5] text-[#047857]'
                                  : 'bg-[#FFFBEB] text-[#B45309]'
                              }`}
                            >
                              {isThankYou ? 'Lời cảm ơn' : `Nhắc lần ${log.round}`}
                            </span>
                            {isLatest && slip.reminderLogs.length > 1 ? (
                              <span className="rounded-full bg-[#1F6E65]/10 px-2 py-0.5 text-[11px] font-semibold text-[#1F6E65]">
                                Mới nhất
                              </span>
                            ) : null}
                          </div>
                          <span className="font-mono text-[11px] tabular-nums text-slate-400">
                            {log.timestamp}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#1E293B] sm:text-sm">
                          {log.message || log.preview || 'Giáo viên đã ghi nhận lượt nhắc mẫu.'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          {/* Khu vực phản hồi của phụ huynh */}
          <div className="mt-5 border-t border-stone-100 pt-4">
            {isConfirmed ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-[#ECFDF5] p-4 text-[#047857] ring-1 ring-[#A7F3D0]/80">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Đã xác nhận phiếu kết quả</span>
                    </div>
                    {!isEditingConfirmedMessage ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMessage(slip.parentMessage ?? '');
                          setConfirmClearPreviousMessage(false);
                          setIsEditingConfirmedMessage(true);
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3 py-1 text-xs font-semibold text-[#047857] ring-1 ring-[#A7F3D0] transition-all hover:bg-emerald-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                      >
                        <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Chỉnh sửa lời nhắn</span>
                      </button>
                    ) : null}
                  </div>
                  {slip.confirmedAt ? (
                    <p className="mt-1 pl-6 text-xs tabular-nums">
                      Thời điểm xác nhận: {slip.confirmedAt}
                    </p>
                  ) : null}
                  <div className="mt-3 rounded-xl bg-white/90 p-3 text-sm text-[#1E293B]">
                    <span className="block text-[11px] font-semibold text-[#047857]">
                      Lời nhắn đã ghi nhận:
                    </span>
                    <p className="mt-0.5">
                      {slip.parentMessage ?? 'Phụ huynh đã xác nhận (không kèm lời nhắn).'}
                    </p>
                  </div>
                </div>

                {isEditingConfirmedMessage ? (
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-2.5 rounded-2xl bg-[#FAF9F6] p-4 ring-1 ring-stone-200/80"
                  >
                    <label
                      htmlFor="parent-message-edit-input"
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#1E293B]"
                    >
                      <MessageSquarePlus className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                      <span>Chỉnh sửa lời nhắn cho giáo viên</span>
                    </label>
                    <textarea
                      id="parent-message-edit-input"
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
                      className="w-full rounded-xl bg-white px-3 py-2 text-sm text-[#1E293B] ring-1 ring-stone-200/80 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35"
                    />
                    {isClearingPreviousMessage ? (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#FFFBEB] p-3 text-xs text-[#B45309] ring-1 ring-[#FDE68A]"
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <p className="font-medium leading-relaxed">
                            Bạn đang xóa trắng lời nhắn cũ đã lưu. Vui lòng đánh dấu xác nhận để xóa hoặc khôi phục lại lời nhắn trước đó.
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
                            <span>Xác nhận xóa lời nhắn cũ</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setMessage(slip.parentMessage ?? '');
                              setConfirmClearPreviousMessage(false);
                            }}
                            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#B45309] ring-1 ring-[#FDE68A] transition-colors hover:bg-amber-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Khôi phục lời nhắn trước đó</span>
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
                          className="min-h-[38px] rounded-xl bg-white px-2.5 py-1 text-left text-xs font-medium text-[#1E293B] ring-1 ring-stone-200/80 transition-all hover:ring-[#1F6E65]/40 active:scale-[0.98] cursor-pointer"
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
                        className="min-h-[38px] w-full rounded-xl bg-white px-4 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-stone-200/80 hover:bg-stone-50 active:scale-[0.98] sm:w-auto cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        disabled={!canSubmitEdit}
                        title={
                          !canSubmitEdit
                            ? 'Vui lòng đánh dấu “Xác nhận xóa lời nhắn cũ” hoặc khôi phục lời nhắn trước đó'
                            : undefined
                        }
                        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#185850] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Lưu cập nhật lời nhắn</span>
                      </button>
                    </div>
                  </form>
                ) : null}

                <button
                  type="button"
                  onClick={() => onBackToTeacher(slip.id)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1F6E65] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Quay lại bảng Giáo viên</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="parent-message-input"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#1E293B]"
                  >
                    <MessageSquarePlus className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                    <span>Lời nhắn cho giáo viên (không bắt buộc)</span>
                  </label>
                  <textarea
                    id="parent-message-input"
                    rows={3}
                    maxLength={300}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Nhập lời nhắn cho giáo viên…"
                    className="mt-1.5 w-full rounded-2xl bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1E293B] ring-1 ring-stone-200/80 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35"
                  />
                  <div className="mt-1 flex justify-end text-[11px] tabular-nums text-slate-400">
                    {message.length}/300 ký tự
                  </div>
                </div>

                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Sparkles className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                    <span>Chọn nhanh câu trả lời:</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_PARENT_REPLIES.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => setMessage(reply)}
                        className="min-h-[38px] rounded-xl bg-[#FAF9F6] px-3 py-1.5 text-left text-xs font-medium text-[#1E293B] ring-1 ring-stone-200/75 transition-all hover:bg-stone-100 hover:ring-[#1F6E65]/35 active:scale-[0.98] cursor-pointer"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1F6E65] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                >
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>Xác nhận đã xem phiếu</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
