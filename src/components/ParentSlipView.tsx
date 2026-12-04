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
  ShieldAlert,
  ShieldCheck,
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
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Dải cảnh báo góc nhìn mô phỏng */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-[#FFFBEB] px-4 py-3 text-sm text-[#B45309]">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="font-medium leading-relaxed">
          Đang mô phỏng góc nhìn Phụ huynh của em{' '}
          <span className="font-bold">{slip.studentName}</span> — Chỉ dùng cho mục đích trình diễn trên cùng thiết bị.
        </p>
      </div>

      {/* Thanh quay lại */}
      <div>
        <button
          type="button"
          onClick={() => onBackToTeacher(justConfirmed ? slip.id : undefined)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#E6E2D6] bg-white px-4 py-2 text-sm font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#F7F5EE] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
          <span>Quay lại bảng Giáo viên</span>
        </button>
      </div>

      {/* Thẻ phiếu kết quả giả lập */}
      <section className="rounded-2xl border border-[#E6E2D6] bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6E2D6] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1F6E65]/10 text-[#1F6E65]">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#1F6E65]">
                {classRoom.name} · Môn {batch.subject} · Ngày {batch.gradedAt}
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-[#1F2937]">
                {batch.title}
              </h2>
              <p className="mt-1 text-sm text-[#4B5563]">
                Học sinh: <span className="font-semibold text-[#1F2937]">{slip.studentName}</span> ({slip.studentCode})
              </p>
              <p className="text-xs text-[#4B5563]">{slip.parentName}</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              isConfirmed
                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                : 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
            }`}
          >
            {isConfirmed ? 'Đã xác nhận' : 'Chờ xác nhận'}
          </span>
        </div>

        {/* Nội dung kết quả giả lập */}
        <div className="mt-4 space-y-3">
          <div className="rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
              <FileText className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
              <span>Kết quả chấm bài (Mẫu)</span>
            </div>
            <p className="mt-1.5 text-base font-bold text-[#1F6E65]">
              {slip.scoreSummary ?? '8.0/10 – Đạt yêu cầu kiến thức trọng tâm (Mẫu)'}
            </p>
          </div>

          <div className="rounded-xl border border-[#E6E2D6] bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
              Nhận xét của giáo viên (Mẫu)
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#1F2937]">
              {slip.teacherNote ??
                'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.'}
            </p>
            {slip.createdAt ? (
              <p className="mt-2 text-xs text-[#4B5563]">
                Phiếu tạo lúc: {slip.createdAt}
              </p>
            ) : null}
          </div>

          {slip.reminderLogs.length > 0 ? (
            <div
              data-testid="parent-teacher-messages"
              className="rounded-xl border border-[#1F6E65]/25 bg-[#F7F5EE]/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#1F6E65]">
                  <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Lời nhắn từ giáo viên (Mô phỏng · {slip.reminderLogs.length})</span>
                </div>
                <span className="text-[11px] text-[#4B5563]">
                  Lưu cục bộ trên thiết bị, không gửi tin thật
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {slip.reminderLogs.map((log, idx) => {
                  const isThankYou = log.scenario === 'THANK_YOU';
                  const isLatest = idx === slip.reminderLogs.length - 1;
                  return (
                    <div
                      key={`${log.round}-${idx}-${log.timestamp}`}
                      className="rounded-xl border border-[#E6E2D6] bg-white p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                              isThankYou
                                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                                : 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
                            }`}
                          >
                            {isThankYou ? 'Cảm ơn (mẫu)' : `Nhắc lần ${log.round}`}
                          </span>
                          {isLatest && slip.reminderLogs.length > 1 ? (
                            <span className="rounded-full bg-[#1F6E65]/10 px-2 py-0.5 text-[11px] font-semibold text-[#1F6E65]">
                              Mới nhất
                            </span>
                          ) : null}
                        </div>
                        <span className="font-mono text-[11px] text-[#4B5563]">
                          {log.timestamp}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#1F2937]">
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
        <div className="mt-6 border-t border-[#E6E2D6] pt-5">
          {isConfirmed ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-[#047857]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Đã xác nhận phiếu kết quả thành công</span>
                  </div>
                  {!isEditingConfirmedMessage ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMessage(slip.parentMessage ?? '');
                        setConfirmClearPreviousMessage(false);
                        setIsEditingConfirmedMessage(true);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#A7F3D0] bg-white px-3 py-1 text-xs font-semibold text-[#047857] transition-colors hover:bg-emerald-50 cursor-pointer"
                    >
                      <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Cập nhật lời nhắn giả lập</span>
                    </button>
                  ) : null}
                </div>
                {slip.confirmedAt ? (
                  <p className="mt-1 pl-7 text-xs">
                    Thời điểm xác nhận: {slip.confirmedAt}
                  </p>
                ) : null}
                <div className="mt-3 rounded-lg border border-[#A7F3D0]/80 bg-white/80 p-3 text-sm text-[#1F2937]">
                  <span className="block text-xs font-semibold text-[#047857]">
                    Lời nhắn đã ghi nhận:
                  </span>
                  <p className="mt-1">
                    {slip.parentMessage ?? 'Phụ huynh đã xác nhận (không kèm lời nhắn).'}
                  </p>
                </div>
              </div>

              {isEditingConfirmedMessage ? (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-3 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/50 p-4"
                >
                  <label
                    htmlFor="parent-message-edit-input"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#1F2937]"
                  >
                    <MessageSquarePlus className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                    <span>Cập nhật lời nhắn gửi giáo viên (giả lập)</span>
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
                    placeholder="Nhập lời nhắn cập nhật của phụ huynh..."
                    className="w-full rounded-xl border border-[#E6E2D6] bg-white px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/20"
                  />
                  {isClearingPreviousMessage ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#B45309]"
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <p className="font-medium leading-relaxed">
                          Bạn đang xóa trắng lời nhắn cũ đã lưu. Vui lòng tick xác nhận để xóa hoặc khôi phục lại lời nhắn trước đó.
                        </p>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pl-6">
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
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#FDE68A] bg-white px-2.5 py-1 text-xs font-semibold text-[#B45309] transition-colors hover:bg-amber-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Khôi phục lời nhắn trước đó</span>
                        </button>
                      </div>
                    </div>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PARENT_REPLIES.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => {
                          setMessage(reply);
                          setConfirmClearPreviousMessage(false);
                        }}
                        className="rounded-xl border border-[#E6E2D6] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#1F2937] transition-colors hover:border-[#1F6E65]/50 cursor-pointer"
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
                      className="min-h-[40px] w-full rounded-xl border border-[#E6E2D6] bg-white px-4 py-2 text-xs font-semibold text-[#4B5563] hover:bg-gray-50 sm:w-auto cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={!canSubmitEdit}
                      title={
                        !canSubmitEdit
                          ? 'Vui lòng tick "Xác nhận xóa lời nhắn cũ" hoặc khôi phục lời nhắn trước đó'
                          : undefined
                      }
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-2 text-xs font-semibold text-white hover:bg-[#185850] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto cursor-pointer"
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
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E65] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Quay lại bảng Giáo viên</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="parent-message-input"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#1F2937]"
                >
                  <MessageSquarePlus className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                  <span>Lời nhắn gửi giáo viên (giả lập)</span>
                </label>
                <textarea
                  id="parent-message-input"
                  rows={3}
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Nhập lời nhắn của phụ huynh (không bắt buộc)..."
                  className="mt-2 w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/50 px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/20"
                />
                <div className="mt-1 flex justify-end text-xs text-[#4B5563]">
                  {message.length}/300 ký tự
                </div>
              </div>

              {/* Gợi ý nhanh 1 chạm */}
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5563]">
                  <Sparkles className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                  <span>Chọn nhanh câu phản hồi mẫu:</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_PARENT_REPLIES.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => setMessage(reply)}
                      className="rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-1.5 text-left text-xs font-medium text-[#1F2937] transition-colors hover:border-[#1F6E65]/50 hover:bg-[#EFECE2] cursor-pointer"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E65] px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#185850] cursor-pointer"
              >
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>Xác nhận đã xem phiếu</span>
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Thông điệp minh bạch quyền riêng tư & bảo mật (trả lời tiêu chí Truyền thông & Bảo mật Đề 08) */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#E6E2D6] bg-white/80 px-4 py-3 text-xs text-[#4B5563]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6E65]" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-[#1F2937]">
            Cam kết quyền riêng tư &amp; phạm vi mô phỏng:
          </strong>{' '}
          Dữ liệu hiển thị hoàn toàn giả lập và chỉ lưu cục bộ trên trình duyệt này. Khi triển khai
          thực tế tại nhà trường, cần áp dụng kiểm soát truy cập theo từng học sinh/phụ huynh và
          không công khai điểm số nhạy cảm trong tin nhắn nhắc chung.
        </p>
      </div>
    </div>
  );
}
