import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useTracker } from '../TrackerContext';
import { generateLocalAiMessageOptions } from '../utils/localAiSuggestion';
import { formatShortTime, STATUS_META } from '../utils/statusMeta';

interface SlipDetailDrawerProps {
  slipId: string | null;
  onClose: () => void;
}

export function SlipDetailDrawer({ slipId, onClose }: SlipDetailDrawerProps) {
  const { state, markSlipResolved, sendTeacherMessage } = useTracker();
  const [draftMessage, setDraftMessage] = useState('');
  const [showAiPanel, setShowAiPanel] = useState(false);

  const slip = useMemo(
    () => state.slips.find((s) => s.id === slipId) ?? null,
    [state.slips, slipId]
  );
  const student = useMemo(
    () => state.students.find((s) => s.id === slip?.studentId) ?? null,
    [state.students, slip]
  );
  const round = useMemo(
    () => state.rounds.find((r) => r.id === slip?.roundId) ?? null,
    [state.rounds, slip]
  );

  useEffect(() => {
    setDraftMessage('');
    setShowAiPanel(false);
  }, [slipId]);

  useEffect(() => {
    if (!slipId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slipId, onClose]);

  if (!slip || !student || !round) return null;

  const statusMeta = STATUS_META[slip.status];
  const aiOptions = generateLocalAiMessageOptions(student, round, slip);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftMessage.trim()) return;
    sendTeacherMessage(slip.id, draftMessage);
    setDraftMessage('');
    setShowAiPanel(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-[#0F172A]/40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="edu-modal-enter relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[#E2E8F0] bg-[#FFFFFF] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#0F172A]">{student.fullName}</h2>
              <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[11px] font-semibold text-[#475569] tabular-nums">
                {student.code}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                {statusMeta.label}
              </span>
            </div>
            <p className="mt-1 flex items-center gap-2 text-xs text-[#64748B]">
              <span>
                {student.parentRelation} {student.parentName}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Phone className="h-3 w-3" />
                {student.parentPhone}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng ngăn kéo chi tiết"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Grading Slip Context Card */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Phiếu chấm bài</p>
                <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">{round.title}</p>
              </div>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-right">
                <p className="text-[10px] font-medium text-[#64748B]">Điểm số</p>
                <p className="text-lg font-bold text-[#2563EB] tabular-nums">
                  {slip.score.toFixed(1)}/10
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-2.5">
                <p className="font-semibold text-[#16A34A]">Điểm mạnh</p>
                <p className="mt-0.5 leading-relaxed text-[#1E293B]">{slip.strengths}</p>
              </div>
              <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-2.5">
                <p className="font-semibold text-[#B45309]">Cần lưu ý</p>
                <p className="mt-0.5 leading-relaxed text-[#1E293B]">{slip.improvementNote}</p>
              </div>
            </div>

            {slip.status !== 'RESOLVED' && slip.status !== 'NOT_SENT' && (
              <div className="mt-3 flex justify-end border-t border-[#E2E8F0] pt-3">
                <button
                  type="button"
                  onClick={() => markSlipResolved(slip.id)}
                  className="edu-btn-secondary px-3 py-1.5 text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                  Đánh dấu "Đã giải quyết"
                </button>
              </div>
            )}
          </div>

          {/* Conversation History */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#64748B]">
                Lịch sử trao đổi ({slip.messages.length})
              </h3>
              <span className="text-[11px] text-[#64748B] tabular-nums">
                Đã nhắc: {slip.reminderCount} lần
              </span>
            </div>

            {slip.messages.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#CBD5E1] p-4 text-center text-xs text-[#64748B]">
                Phiếu chưa được gửi đi. Hãy gửi phiếu từ mục "Phiếu chấm bài & Gửi đi".
              </p>
            ) : (
              <div className="space-y-3">
                {slip.messages.map((msg) => {
                  const isTeacher = msg.sender === 'TEACHER';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isTeacher ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isTeacher
                            ? 'bg-[#2563EB] text-white'
                            : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]'
                        }`}
                      >
                        <p
                          className={`text-[10px] font-semibold ${
                            isTeacher ? 'text-blue-100' : 'text-[#64748B]'
                          }`}
                        >
                          {msg.senderName}
                        </p>
                        <p className="mt-1">{msg.content}</p>
                      </div>
                      <span className="mt-1 text-[10px] text-[#94A3B8] tabular-nums">
                        {formatShortTime(msg.sentAt)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Local AI Suggestion + Reply Composer */}
        <div className="shrink-0 border-t border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowAiPanel((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-[#DBEAFE]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Gợi ý lời nhắn (AI cục bộ)
            </button>
            <span className="text-[11px] text-[#64748B]">Ghi nhận nội bộ</span>
          </div>

          {showAiPanel && (
            <div className="edu-page-enter mb-3 rounded-lg border border-[#BFDBFE] bg-[#FFFFFF] p-3">
              <div className="flex items-start gap-1.5 text-[11px] text-[#1E3A8A]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                <span>
                  Đây là <strong>gợi ý tự động theo điểm số & trạng thái</strong> — giáo viên chọn
                  mẫu, chỉnh sửa lại và tự bấm gửi.
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {aiOptions.map((opt) => (
                  <button
                    key={opt.tone}
                    type="button"
                    onClick={() => setDraftMessage(opt.content)}
                    className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                  >
                    + {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSend} className="space-y-2.5">
            <textarea
              rows={3}
              value={draftMessage}
              onChange={(e) => setDraftMessage(e.target.value)}
              placeholder={`Nhắn cho ${student.parentRelation} ${student.parentName}...`}
              className="edu-input resize-none bg-[#FFFFFF] text-xs leading-relaxed"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="submit"
                disabled={!draftMessage.trim()}
                className="edu-btn-primary px-4 py-1.5 text-xs"
              >
                <Send className="h-3.5 w-3.5" />
                Xác nhận & Gửi lời nhắn
              </button>
            </div>
          </form>
        </div>
      </aside>
    </div>
  );
}
