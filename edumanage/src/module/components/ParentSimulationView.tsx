import { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { BATCH_INFO } from '../seedData';
import type { StudentSlip } from '../types';
import { StatusBadge } from './StatusBadge';

interface ParentSimulationViewProps {
  slip: StudentSlip;
  onConfirm: (studentId: string, parentMessage: string) => void;
  onBackToTeacher: (highlightStudentId?: string) => void;
}

const QUICK_REPLIES = [
  'Gia đình đã xem kết quả, cảm ơn thầy/cô.',
  'Cảm ơn thầy/cô, tối nay gia đình sẽ cùng con ôn thêm ạ.',
  'Gia đình đã nắm thông tin đợt chấm giữa kỳ của con.',
] as const;

export function ParentSimulationView({
  slip,
  onConfirm,
  onBackToTeacher,
}: ParentSimulationViewProps) {
  const [messageInput, setMessageInput] = useState(slip.parentMessage ?? '');
  const [justConfirmed, setJustConfirmed] = useState(false);

  const isConfirmed = slip.status === 'CONFIRMED';

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onConfirm(slip.id, messageInput);
    setJustConfirmed(true);
  };

  return (
    <div className="ed-enter mx-auto max-w-[460px] py-4 sm:py-8">
      <p className="mb-3 text-center text-[13px] text-[#64748B]">
        Chế độ mô phỏng cục bộ – không phải hệ thống bảo mật dữ liệu thật
      </p>

      <article className="ed-card p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div>
            <p className="text-[13px] text-[#64748B]">
              {BATCH_INFO.batchName}, Lớp {slip.className}
            </p>
            <h1 className="font-display mt-1 text-[21px] font-bold tracking-tight text-[#0F172A]">
              {slip.studentName}
            </h1>
          </div>
          <div className="text-right">
            <span className="font-display tabular-nums text-[30px] font-extrabold tracking-tight text-[#0F172A] leading-none">
              {slip.score.toFixed(1)}
            </span>
            <span className="tabular-nums text-[14px] text-[#94A3B8]">
              /{slip.maxScore}
            </span>
          </div>
        </div>

        <div className="space-y-4 py-5">
          <StatusBadge status={slip.status} />

          <div>
            <div className="text-[13px] font-medium text-[#64748B]">
              Nhận xét của giáo viên
            </div>
            <p className="mt-1 text-[14px] leading-relaxed text-[#0F172A]">
              {slip.teacherNote}
            </p>
          </div>
        </div>

        <div className="border-t border-[#E5E7EB] pt-5">
          {isConfirmed ? (
            <div className="space-y-4">
              <div className="border-l-2 border-[#16A34A] pl-4">
                <p className="flex items-center gap-1.5 text-[14px] font-semibold text-[#15803D]">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>
                    {justConfirmed
                      ? 'Đã xác nhận xem kết quả thành công'
                      : 'Phiếu kết quả đã được xác nhận'}
                  </span>
                </p>
                {slip.confirmedAt ? (
                  <p className="tabular-nums mt-0.5 text-[13px] text-[#64748B]">
                    Thời điểm ghi nhận: {slip.confirmedAt.replace(' · ', ', ')}
                  </p>
                ) : null}
                {slip.parentMessage ? (
                  <p className="mt-2 text-[14px] text-[#0F172A]">
                    “{slip.parentMessage}”
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => onBackToTeacher(slip.id)}
                className="ed-btn-primary !min-h-[42px] w-full text-[14px]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Quay lại bảng giáo viên</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="parent-message-input"
                  className="block text-[13px] font-medium text-[#0F172A]"
                >
                  Lời nhắn gửi giáo viên (giả lập)
                </label>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_REPLIES.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => setMessageInput(reply)}
                      className="cursor-pointer rounded-md border border-[#E5E7EB] px-2.5 py-1 text-left text-[13px] text-[#334155] hover:border-[#2563EB]/40 hover:text-[#0F172A]"
                    >
                      {reply}
                    </button>
                  ))}
                </div>

                <textarea
                  id="parent-message-input"
                  rows={3}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Nhập lời nhắn ngắn (không bắt buộc)..."
                  className="ed-input mt-2.5 p-3 text-[14px]"
                />
              </div>

              <button
                type="submit"
                className="ed-btn-primary !min-h-[42px] w-full text-[14px]"
              >
                Xác nhận đã xem kết quả
              </button>
            </form>
          )}
        </div>
      </article>
    </div>
  );
}
