import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  GraduationCap,
  MessageSquareText,
  Search,
  Send,
  X,
} from 'lucide-react';
import { useTracker } from '../TrackerContext';
import { formatShortTime, STATUS_META } from '../utils/statusMeta';

const QUICK_REPLY_PRESETS = [
  {
    label: 'Đã nắm thông tin',
    text: 'Cảm ơn cô, gia đình đã xem và nắm thông tin học tập của cháu ạ.',
  },
  {
    label: 'Xin thêm bài tập',
    text: 'Nhờ cô gửi thêm giúp 2-3 bài tập phần này để tối nay gia đình kèm cháu ôn lại ạ?',
  },
  {
    label: 'Hẹn trao đổi thêm',
    text: 'Gia đình xin phép hẹn cô trao đổi thêm 10 phút vào cuối tuần này ạ.',
  },
];

function normalizeVi(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function ParentPortalPage() {
  const { state, setActiveParentStudent, parentMarkViewed, sendParentMessage } = useTracker();

  const [studentQuery, setStudentQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const student =
    state.students.find((s) => s.id === state.activeParentStudentId) ?? state.students[0];

  const searchResults = useMemo(() => {
    const q = normalizeVi(studentQuery.trim());
    if (!q) return [];
    return state.students
      .filter(
        (s) =>
          normalizeVi(s.fullName).includes(q) ||
          normalizeVi(s.code).includes(q) ||
          normalizeVi(s.parentName).includes(q) ||
          s.parentPhone.includes(q)
      )
      .slice(0, 8);
  }, [state.students, studentQuery]);

  const mySlips = useMemo(() => {
    return state.slips.filter(
      (s) => s.studentId === student.id && s.status !== 'NOT_SENT'
    );
  }, [state.slips, student.id]);

  const [selectedSlipId, setSelectedSlipId] = useState<string | null>(mySlips[0]?.id ?? null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    if (!mySlips.some((s) => s.id === selectedSlipId)) {
      setSelectedSlipId(mySlips[0]?.id ?? null);
    }
    setReplyText('');
  }, [student.id, mySlips, selectedSlipId]);

  const activeSlip = mySlips.find((s) => s.id === selectedSlipId) ?? mySlips[0] ?? null;
  const activeRound = state.rounds.find((r) => r.id === activeSlip?.roundId) ?? null;

  const avgScore =
    mySlips.length > 0
      ? mySlips.reduce((sum, s) => sum + s.score, 0) / mySlips.length
      : 0;
  const unviewedCount = mySlips.filter((s) => s.status === 'UNVIEWED_OVERDUE').length;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Parent Student Search Bar (supports accented & unaccented Vietnamese) */}
      <div className="relative">
        <div className="edu-card flex items-center gap-3 px-4 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-[#64748B]" />
          <input
            type="text"
            value={studentQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
            onChange={(e) => setStudentQuery(e.target.value)}
            placeholder="Tìm học sinh theo tên, mã HS (VD: HS05, Khang, Linh) hoặc tên phụ huynh..."
            className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
          />
          {studentQuery && (
            <button
              type="button"
              onClick={() => setStudentQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Instant Search Results Dropdown */}
        {searchFocused && studentQuery.trim().length > 0 && (
          <div className="edu-card edu-modal-enter absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden shadow-lg">
            {searchResults.length === 0 ? (
              <p className="px-4 py-3 text-xs text-[#64748B]">
                Không tìm thấy học sinh phù hợp với "{studentQuery}".
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {searchResults.map((stu) => {
                  const isCurrent = stu.id === student.id;
                  return (
                    <button
                      key={stu.id}
                      type="button"
                      onMouseDown={() => {
                        setActiveParentStudent(stu.id);
                        setStudentQuery('');
                        setSearchFocused(false);
                      }}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors ${
                        isCurrent ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A]">
                          {stu.fullName}{' '}
                          <span className="text-xs font-normal text-[#64748B] tabular-nums">
                            ({stu.code})
                          </span>
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {stu.parentRelation} {stu.parentName} · {stu.parentPhone}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-[#2563EB]">
                        {isCurrent ? 'Đang xem' : 'Chọn xem'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Clean, Calm Student Header */}
      <section className="edu-card flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8FAFC] text-[#2563EB] ring-1 ring-[#E2E8F0]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#64748B]">
              {student.parentRelation} {student.parentName} · Giáo viên: {state.teacherName}
            </p>
            <h2 className="mt-0.5 text-lg font-semibold text-[#0F172A]">
              Em {student.fullName}{' '}
              <span className="text-sm font-normal text-[#64748B]">
                ({student.code} · Lớp {state.className})
              </span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-6 border-t border-[#E2E8F0] pt-3 sm:border-t-0 sm:pt-0">
          <div>
            <p className="text-xs text-[#64748B]">Điểm TB</p>
            <p className="text-lg font-bold text-[#0F172A] tabular-nums">
              {avgScore.toFixed(1)}
            </p>
          </div>
          <div className="h-7 w-px bg-[#E2E8F0]" />
          <div>
            <p className="text-xs text-[#64748B]">Phiếu nhận xét</p>
            <p className="text-lg font-bold text-[#0F172A] tabular-nums">{mySlips.length}</p>
          </div>
          <div className="h-7 w-px bg-[#E2E8F0]" />
          <div>
            <p className="text-xs text-[#64748B]">Chưa xem</p>
            <p
              className={`text-lg font-bold tabular-nums ${
                unviewedCount > 0 ? 'text-[#EF4444]' : 'text-[#16A34A]'
              }`}
            >
              {unviewedCount}
            </p>
          </div>
        </div>
      </section>

      {mySlips.length === 0 ? (
        <div className="edu-card px-6 py-12 text-center text-sm text-[#64748B]">
          Hiện chưa có phiếu nhận xét nào được gửi cho em {student.fullName}.
        </div>
      ) : (
        /* Master-Detail: Select 1 slip on the left, read & reply calmly on the right */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Compact Slip Selector */}
          <div className="space-y-2.5 lg:col-span-4">
            <p className="px-1 text-xs font-semibold text-[#64748B]">
              Các đợt nhận xét ({mySlips.length})
            </p>
            <div className="space-y-2">
              {mySlips.map((slip) => {
                const round = state.rounds.find((r) => r.id === slip.roundId);
                const meta = STATUS_META[slip.status];
                const isSelected = activeSlip?.id === slip.id;

                return (
                  <button
                    key={slip.id}
                    type="button"
                    onClick={() => {
                      setSelectedSlipId(slip.id);
                      setReplyText('');
                    }}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#FFFFFF] shadow-xs ring-2 ring-[#2563EB]/10'
                        : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                        <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                        {meta.label}
                      </span>
                      <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                        {slip.score.toFixed(1)}/10
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <p className="line-clamp-2 text-sm font-semibold text-[#0F172A]">
                        {round?.title}
                      </p>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          isSelected ? 'translate-x-0.5 text-[#2563EB]' : 'text-[#CBD5E1]'
                        }`}
                      />
                    </div>

                    <p className="mt-1.5 text-xs text-[#94A3B8] tabular-nums">
                      Cập nhật {formatShortTime(slip.lastUpdatedAt)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Single Focused Slip Detail & Clean Chat */}
          {activeSlip && activeRound && (
            <div className="edu-card edu-page-enter overflow-hidden lg:col-span-8">
              {/* Top Result Bar */}
              <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium text-[#2563EB]">{activeRound.subject}</p>
                  <h3 className="mt-0.5 text-base font-semibold text-[#0F172A]">
                    {activeRound.title}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-2xl font-bold text-[#0F172A] tabular-nums">
                      {activeSlip.score.toFixed(1)}
                    </span>
                    <span className="text-xs text-[#64748B]"> / 10</span>
                  </div>

                  {activeSlip.status === 'UNVIEWED_OVERDUE' ? (
                    <button
                      type="button"
                      onClick={() => parentMarkViewed(activeSlip.id)}
                      className="edu-btn-primary text-xs"
                    >
                      <Eye className="h-4 w-4" />
                      Xác nhận Đã xem
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F0FDF4] px-3 py-2 text-xs font-semibold text-[#16A34A]">
                      <CheckCircle2 className="h-4 w-4" />
                      Đã xác nhận xem
                    </span>
                  )}
                </div>
              </div>

              {/* Clean Teacher Remarks */}
              <div className="space-y-4 border-b border-[#E2E8F0] px-6 py-5">
                <div className="border-l-2 border-[#16A34A] pl-3.5">
                  <p className="text-xs font-semibold text-[#0F172A]">Điểm mạnh của con</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                    {activeSlip.strengths}
                  </p>
                </div>

                <div className="border-l-2 border-[#F59E0B] pl-3.5">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Gợi ý gia đình hỗ trợ thêm
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                    {activeSlip.improvementNote}
                  </p>
                </div>
              </div>

              {/* Airy 2-Way Messages */}
              <div className="px-6 py-5">
                <div className="mb-4 flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B]">
                    <MessageSquareText className="h-3.5 w-3.5 text-[#2563EB]" />
                    Trao đổi với {state.teacherName}
                  </p>
                  <span className="text-xs text-[#94A3B8] tabular-nums">
                    {activeSlip.messages.length} tin nhắn
                  </span>
                </div>

                <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                  {activeSlip.messages.map((msg) => {
                    const isParent = msg.sender === 'PARENT';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isParent ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                            isParent
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-[#F8FAFC] text-[#1E293B] ring-1 ring-[#E2E8F0]'
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                        </div>
                        <span className="mt-1 px-1 text-xs text-[#94A3B8] tabular-nums">
                          {isParent ? 'Bạn' : state.teacherName} · {formatShortTime(msg.sentAt)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Compact Short Quick Replies */}
                <div className="mt-5 border-t border-[#E2E8F0] pt-4">
                  <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-[#94A3B8]">Trả lời nhanh:</span>
                    {QUICK_REPLY_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setReplyText(preset.text)}
                        className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#475569] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!replyText.trim()) return;
                      sendParentMessage(activeSlip.id, replyText);
                      setReplyText('');
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Nhập lời nhắn gửi cô giáo..."
                      className="edu-input flex-1"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim()}
                      className="edu-btn-primary shrink-0 px-4 py-2"
                    >
                      <Send className="h-4 w-4" />
                      Gửi
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
