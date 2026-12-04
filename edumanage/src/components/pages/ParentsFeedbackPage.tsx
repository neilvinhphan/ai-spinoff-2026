import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, MessageSquareText, Plus, Send, X } from 'lucide-react';
import { useEduManage } from '../../store/EduManageContext';
import { formatDateTimeVi } from '../../utils/format';

const QUICK_TOPICS = [
  'Xin phép cho con nghỉ học có phép',
  'Trao đổi về điểm kiểm tra giữa kỳ',
  'Hỏi về kế hoạch phụ đạo cuối tuần',
];

export function ParentsFeedbackPage() {
  const { state, replyFeedbackThread, updateFeedbackStatus, createParentFeedbackThread } =
    useEduManage();

  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [newThreadOpen, setNewThreadOpen] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newContent, setNewContent] = useState('');

  const activeTeacher = state.teachers.find((t) => t.id === state.activeTeacherId);
  const activeParent = state.parents.find((p) => p.id === state.activeParentId);

  const visibleThreads = useMemo(() => {
    return state.feedbackThreads.filter((th) => {
      if (state.currentRole === 'PARENT' && th.parentId !== state.activeParentId) return false;
      if (statusFilter !== 'ALL' && th.status !== statusFilter) return false;
      return true;
    });
  }, [state.feedbackThreads, state.currentRole, state.activeParentId, statusFilter]);

  const activeThread =
    visibleThreads.find((t) => t.id === selectedThreadId) ?? visibleThreads[0] ?? null;

  const activeStudent = state.students.find((s) => s.id === activeThread?.studentId);
  const threadParent = state.parents.find((p) => p.id === activeThread?.parentId);
  const threadTeacher = state.teachers.find((t) => t.id === activeThread?.teacherId);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    const isParent = state.currentRole === 'PARENT';
    const senderName = isParent
      ? activeParent
        ? `${activeParent.relationship} ${activeParent.fullName}`
        : 'Phụ huynh'
      : state.currentRole === 'ADMIN'
      ? 'Ban Giám hiệu'
      : activeTeacher?.fullName ?? 'Giáo viên chủ nhiệm';

    replyFeedbackThread(activeThread.id, replyText, isParent ? 'PARENT' : 'TEACHER', senderName);
    setReplyText('');
  };

  return (
    <div className="space-y-5">
      {/* Filter Header */}
      <div className="edu-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'ALL' as const, label: `Tất cả (${state.feedbackThreads.length})` },
            {
              id: 'OPEN' as const,
              label: `Cần xử lý (${state.feedbackThreads.filter((f) => f.status === 'OPEN').length})`,
            },
            {
              id: 'RESOLVED' as const,
              label: `Đã giải quyết (${
                state.feedbackThreads.filter((f) => f.status === 'RESOLVED').length
              })`,
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === item.id
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          {state.currentRole === 'PARENT' ? (
            <button
              type="button"
              onClick={() => setNewThreadOpen(true)}
              className="edu-btn-primary text-xs"
            >
              <Plus className="h-4 w-4" />
              Gửi phản hồi mới tới GVCN
            </button>
          ) : (
            <p className="text-xs text-[#64748B]">
              Hộp thư trao đổi 2 chiều giữa Phụ huynh & Giáo viên chủ nhiệm
            </p>
          )}
        </div>
      </div>

      {/* Split Thread View */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Thread List */}
        <div className="edu-card overflow-hidden lg:col-span-4">
          <div className="max-h-[600px] divide-y divide-[#E2E8F0] overflow-y-auto">
            {visibleThreads.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#64748B]">
                Chưa có luồng trao đổi nào trong bộ lọc này.
              </p>
            ) : (
              visibleThreads.map((th) => {
                const p = state.parents.find((x) => x.id === th.parentId);
                const s = state.students.find((x) => x.id === th.studentId);
                const isSelected = activeThread?.id === th.id;

                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setSelectedThreadId(th.id)}
                    className={`w-full px-4 py-3.5 text-left transition-colors ${
                      isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-[#0F172A]">
                        {p?.relationship} {p?.fullName}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          th.status === 'RESOLVED'
                            ? 'bg-[#F0FDF4] text-[#16A34A]'
                            : 'bg-[#FFFBEB] text-[#B45309]'
                        }`}
                      >
                        {th.status === 'RESOLVED' ? 'Đã giải quyết' : 'Cần xử lý'}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-sm font-medium text-[#1E293B]">
                      {th.subject}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      PH em {s?.fullName} ({s?.code}) · {th.messages.length} tin nhắn
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Conversation */}
        <div className="edu-card flex flex-col overflow-hidden lg:col-span-8">
          {activeThread ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A]">{activeThread.subject}</h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    {threadParent?.relationship} {threadParent?.fullName} ({threadParent?.phone}) ↔{' '}
                    {threadTeacher?.fullName} · Học sinh: {activeStudent?.fullName}
                  </p>
                </div>

                {state.currentRole !== 'PARENT' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateFeedbackStatus(
                        activeThread.id,
                        activeThread.status === 'OPEN' ? 'RESOLVED' : 'OPEN'
                      )
                    }
                    className="edu-btn-secondary px-3 py-1.5 text-xs"
                  >
                    {activeThread.status === 'OPEN' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                        Đánh dấu đã giải quyết
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                        Mở lại cần xử lý
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-5 max-h-[420px]">
                {activeThread.messages.map((msg) => {
                  const isMine =
                    (state.currentRole === 'PARENT' && msg.senderRole === 'PARENT') ||
                    (state.currentRole !== 'PARENT' && msg.senderRole === 'TEACHER');
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                          isMine
                            ? 'bg-[#2563EB] text-white'
                            : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#1E293B]'
                        }`}
                      >
                        <p
                          className={`text-[11px] font-semibold ${
                            isMine ? 'text-blue-100' : 'text-[#64748B]'
                          }`}
                        >
                          {msg.senderName}
                        </p>
                        <p className="mt-1">{msg.content}</p>
                      </div>
                      <span className="mt-1 text-[11px] text-[#94A3B8] tabular-nums">
                        {formatDateTimeVi(msg.sentAt)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Reply box */}
              <form
                onSubmit={handleSendReply}
                className="flex items-center gap-2.5 border-t border-[#E2E8F0] bg-[#FFFFFF] p-4"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Nhập nội dung phản hồi..."
                  className="edu-input flex-1"
                />
                <button type="submit" disabled={!replyText.trim()} className="edu-btn-primary">
                  <Send className="h-4 w-4" />
                  Gửi
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-[#64748B]">
              <MessageSquareText className="h-8 w-8 opacity-40" />
              <p className="mt-2 text-sm">Chọn một luồng trao đổi bên trái để xem hộp thư.</p>
            </div>
          )}
        </div>
      </div>
      {/* Parent New Feedback Thread Modal */}
      {newThreadOpen && activeParent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="edu-card edu-modal-enter w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-base font-semibold text-[#0F172A]">
                Tạo phản hồi mới gửi Giáo viên chủ nhiệm
              </h3>
              <button
                type="button"
                onClick={() => setNewThreadOpen(false)}
                className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newSubject.trim() || !newContent.trim()) return;
                createParentFeedbackThread({
                  studentId: activeParent.studentId,
                  parentId: activeParent.id,
                  teacherId: state.teachers[0]?.id ?? 'tea-1',
                  subject: newSubject,
                  content: newContent,
                  senderName: `${activeParent.relationship} ${activeParent.fullName}`,
                });
                setNewSubject('');
                setNewContent('');
                setNewThreadOpen(false);
              }}
              className="mt-4 space-y-4"
            >
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setNewSubject(topic)}
                    className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    + {topic}
                  </button>
                ))}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">Chủ đề *</label>
                <input
                  required
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="VD: Xin phép cho con nghỉ học sáng Thứ Sáu"
                  className="edu-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Nội dung gửi GVCN *
                </label>
                <textarea
                  required
                  rows={4}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Nhập lời nhắn chi tiết..."
                  className="edu-input resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewThreadOpen(false)}
                  className="edu-btn-secondary"
                >
                  Hủy
                </button>
                <button type="submit" className="edu-btn-primary">
                  <Send className="h-4 w-4" />
                  Gửi ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
