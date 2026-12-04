import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquareText,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTracker } from '../TrackerContext';
import { generateLocalAiMessageOptions } from '../utils/localAiSuggestion';
import { formatShortTime, STATUS_META } from '../utils/statusMeta';

export function ParentInboxPage() {
  const { state, sendTeacherMessage, markSlipResolved } = useTracker();

  const [filter, setFilter] = useState<'ALL' | 'NEEDS_ACTION' | 'REPLIED'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedSlipId, setSelectedSlipId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [showAi, setShowAi] = useState(false);

  const threads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.slips
      .filter((s) => s.messages.length > 0 && s.status !== 'NOT_SENT')
      .filter((s) => {
        if (filter === 'NEEDS_ACTION' && s.status !== 'NEEDS_ACTION') return false;
        if (filter === 'REPLIED' && s.status !== 'REPLIED' && s.status !== 'RESOLVED') return false;
        if (q) {
          const stu = state.students.find((x) => x.id === s.studentId);
          return (
            stu?.fullName.toLowerCase().includes(q) ||
            stu?.parentName.toLowerCase().includes(q) ||
            stu?.code.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status === 'NEEDS_ACTION' && b.status !== 'NEEDS_ACTION') return -1;
        if (b.status === 'NEEDS_ACTION' && a.status !== 'NEEDS_ACTION') return 1;
        return b.lastUpdatedAt.localeCompare(a.lastUpdatedAt);
      });
  }, [state.slips, state.students, filter, search]);

  const activeSlip = threads.find((t) => t.id === selectedSlipId) ?? threads[0] ?? null;
  const activeStudent = state.students.find((s) => s.id === activeSlip?.studentId) ?? null;
  const activeRound = state.rounds.find((r) => r.id === activeSlip?.roundId) ?? null;

  const aiOptions =
    activeSlip && activeStudent && activeRound
      ? generateLocalAiMessageOptions(activeStudent, activeRound, activeSlip)
      : [];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSlip || !messageText.trim()) return;
    sendTeacherMessage(activeSlip.id, messageText);
    setMessageText('');
    setShowAi(false);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Conversation List */}
      <div className="edu-card flex flex-col overflow-hidden lg:col-span-4">
        <div className="space-y-3 border-b border-[#E2E8F0] p-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm học sinh / phụ huynh..."
              className="edu-input py-1.5 pl-8 text-xs"
            />
          </div>
          <div className="flex gap-1">
            {[
              { id: 'ALL' as const, label: 'Tất cả' },
              {
                id: 'NEEDS_ACTION' as const,
                label: `Cần xử lý (${state.slips.filter((s) => s.status === 'NEEDS_ACTION').length})`,
              },
              { id: 'REPLIED' as const, label: 'Đã phản hồi' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`flex-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  filter === item.id
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#F8FAFC] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[600px] divide-y divide-[#E2E8F0] overflow-y-auto">
          {threads.length === 0 ? (
            <p className="p-6 text-center text-xs text-[#64748B]">Không có hội thoại phù hợp.</p>
          ) : (
            threads.map((slip) => {
              const stu = state.students.find((s) => s.id === slip.studentId);
              const meta = STATUS_META[slip.status];
              const lastMsg = slip.messages[slip.messages.length - 1];
              const isSelected = activeSlip?.id === slip.id;

              return (
                <button
                  key={slip.id}
                  type="button"
                  onClick={() => {
                    setSelectedSlipId(slip.id);
                    setShowAi(false);
                  }}
                  className={`w-full px-3.5 py-3 text-left transition-colors ${
                    isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[#0F172A]">
                      {stu?.parentRelation} {stu?.parentName}
                    </span>
                    <span className="shrink-0 text-[11px] font-bold text-[#2563EB] tabular-nums">
                      {slip.score.toFixed(1)}đ
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] text-[#64748B]">
                      PH em {stu?.fullName} ({stu?.code})
                    </span>
                    <span
                      className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  {lastMsg && (
                    <p className="mt-1 line-clamp-1 text-xs text-[#475569]">{lastMsg.content}</p>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Chat Thread with Attached Score Context */}
      <div className="edu-card flex flex-col overflow-hidden lg:col-span-8">
        {activeSlip && activeStudent && activeRound ? (
          <>
            {/* Context Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-[#0F172A]">
                    {activeStudent.parentRelation} {activeStudent.parentName}
                  </h2>
                  <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-xs font-bold text-[#2563EB] tabular-nums">
                    {activeStudent.fullName}: {activeSlip.score.toFixed(1)}/10
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Ngữ cảnh: {activeRound.title} · SĐT: {activeStudent.parentPhone}
                </p>
              </div>

              {activeSlip.status !== 'RESOLVED' && (
                <button
                  type="button"
                  onClick={() => markSlipResolved(activeSlip.id)}
                  className="edu-btn-secondary px-3 py-1.5 text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                  Đã giải quyết
                </button>
              )}
            </div>

            {/* Messages */}
            <div className="max-h-[430px] flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-5">
              {activeSlip.messages.map((msg) => {
                const isTeacher = msg.sender === 'TEACHER';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isTeacher ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                        isTeacher
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A]'
                      }`}
                    >
                      <p
                        className={`text-[11px] font-semibold ${
                          isTeacher ? 'text-blue-100' : 'text-[#64748B]'
                        }`}
                      >
                        {msg.senderName}
                      </p>
                      <p className="mt-1">{msg.content}</p>
                    </div>
                    <span className="mt-1 text-[11px] text-[#94A3B8] tabular-nums">
                      {formatShortTime(msg.sentAt)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Reply + Local AI Suggestion */}
            <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowAi((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Gợi ý lời nhắn
                </button>
              </div>

              {showAi && (
                <div className="edu-page-enter mb-3 rounded-lg border border-[#BFDBFE] bg-[#F8FAFC] p-3">
                  <p className="flex items-center gap-1.5 text-[11px] text-[#1E3A8A]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                    Gợi ý AI cục bộ theo điểm {activeSlip.score.toFixed(1)}/10 — giáo viên kiểm tra
                    & chỉnh sửa trước khi gửi.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {aiOptions.map((opt) => (
                      <button
                        key={opt.tone}
                        type="button"
                        onClick={() => setMessageText(opt.content)}
                        className="rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB]"
                      >
                        + {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleSend} className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Nhập nội dung trả lời phụ huynh..."
                  className="edu-input flex-1 resize-none text-xs"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  className="edu-btn-primary h-10 px-4 text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  Gửi
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-[#64748B]">
            <MessageSquareText className="h-8 w-8 opacity-40" />
            <p className="mt-2 text-sm">Chọn một hội thoại phụ huynh bên trái.</p>
          </div>
        )}
      </div>
    </div>
  );
}
