import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Paperclip,
  PenTool,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useEduManage } from '../../store/EduManageContext';
import type { AiGradingSuggestion, Assignment, Submission } from '../../types/edumanage';
import { formatDateTimeVi } from '../../utils/format';
import { ConfirmModal } from '../ui/ConfirmModal';

type LineMark = 'CORRECT' | 'ERROR';

const QUICK_STAMPS = [
  'Lời giải chuẩn xác, lập luận chặt chẽ.',
  'Thiếu bước kiểm tra điều kiện tham số.',
  'Cẩn thận nhầm dấu khi lập bảng xét dấu.',
  'Trình bày sạch đẹp, có kết luận rõ ràng.',
];

function analyzeSubmissionWithRubric(
  assignment: Assignment,
  submission: Submission
): AiGradingSuggestion {
  const text = submission.content.trim();
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const hasConclusion = /kết luận|suy ra|vì vậy|therefore|within one semester/i.test(text);
  const hasMistakeHint = /nhầm|thiếu/i.test(text);

  const qualityRatio = hasMistakeHint
    ? 0.72
    : wordCount >= 55 && hasConclusion
    ? 0.91
    : wordCount >= 35
    ? 0.82
    : 0.68;

  const rubricBreakdown = assignment.rubric.map((criterion, idx) => {
    const variance = idx === 1 && hasMistakeHint ? -0.15 : idx === 2 && hasConclusion ? 0.04 : 0;
    const raw = Math.min(
      criterion.maxPoints,
      Math.max(criterion.maxPoints * 0.45, criterion.maxPoints * (qualityRatio + variance))
    );
    const score = Math.round(raw * 4) / 4;
    return {
      criterionId: criterion.id,
      label: criterion.label,
      score,
      maxPoints: criterion.maxPoints,
      note:
        score / criterion.maxPoints >= 0.85
          ? 'Đáp ứng tốt yêu cầu tiêu chí, trình bày rõ ràng.'
          : 'Đạt mức cơ bản, cần bổ sung lập luận hoặc kiểm tra lại bước tính.',
    };
  });

  const totalScore = Math.min(
    assignment.maxScore,
    Math.round(rubricBreakdown.reduce((sum, r) => sum + r.score, 0) * 2) / 2
  );

  const strengths = [
    hasConclusion
      ? 'Bài làm có cấu trúc rõ ràng và nêu được kết luận cuối cùng.'
      : 'Học sinh nắm được hướng tiếp cận chính của đề bài.',
    wordCount >= 45
      ? 'Trình bày chi tiết các bước biến đổi / lập luận theo đúng yêu cầu.'
      : 'Diễn đạt ngắn gọn, đi thẳng vào trọng tâm câu hỏi.',
  ];

  const improvements = hasMistakeHint
    ? [
        'Rà soát kỹ dấu và xét đầy đủ các trường hợp đặc biệt của tham số trước khi kết luận.',
        'Kiểm tra lại bước bảng xét dấu để tránh sai sót đáng tiếc.',
      ]
    : [
        'Có thể bổ sung thêm một ví dụ minh họa hoặc kiểm chứng ngược kết quả.',
        'Chú ý trình bày tách dòng rõ hơn ở bước kết luận để đạt điểm tối đa.',
      ];

  const draftFeedback = `Bài làm thể hiện sự chủ động và bám sát yêu cầu của đề "${assignment.title}". Điểm mạnh: ${strengths[0]} Gợi ý cải thiện: ${improvements[0]}`;

  return {
    suggestedScore: totalScore,
    rubricBreakdown,
    strengths,
    improvements,
    draftFeedback,
    generatedAt: new Date().toISOString(),
  };
}

export function GradingAssistantPage() {
  const { state, saveAiSuggestion, publishGrade, pushToast } = useEduManage();

  const [assignmentFilter, setAssignmentFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Azota-style inline paper line marks keyed by `${submissionId}-${lineIdx}`
  const [lineMarks, setLineMarks] = useState<Record<string, LineMark>>({});

  const [scoreInput, setScoreInput] = useState<string>('');
  const [feedbackInput, setFeedbackInput] = useState<string>('');
  const [teacherVerified, setTeacherVerified] = useState<boolean>(false);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);

  const filteredSubmissions = useMemo(() => {
    return state.submissions.filter((sub) => {
      if (sub.status === 'NOT_SUBMITTED') return false;
      if (assignmentFilter !== 'ALL' && sub.assignmentId !== assignmentFilter) return false;
      if (statusFilter !== 'ALL' && sub.status !== statusFilter) return false;
      return true;
    });
  }, [state.submissions, assignmentFilter, statusFilter]);

  const activeIndex = useMemo(() => {
    const idx = filteredSubmissions.findIndex((s) => s.id === selectedSubmissionId);
    return idx >= 0 ? idx : 0;
  }, [filteredSubmissions, selectedSubmissionId]);

  const activeSubmission = filteredSubmissions[activeIndex] ?? null;

  const activeAssignment = useMemo(
    () => state.assignments.find((a) => a.id === activeSubmission?.assignmentId) ?? null,
    [state.assignments, activeSubmission]
  );

  const activeStudent = useMemo(
    () => state.students.find((s) => s.id === activeSubmission?.studentId) ?? null,
    [state.students, activeSubmission]
  );

  const activeTeacher = state.teachers.find((t) => t.id === state.activeTeacherId);

  const gradedTotal = filteredSubmissions.filter((s) => s.status === 'GRADED').length;
  const progressPercent =
    filteredSubmissions.length > 0
      ? Math.round((gradedTotal / filteredSubmissions.length) * 100)
      : 0;

  useEffect(() => {
    if (!activeSubmission) return;
    if (activeSubmission.finalScore !== undefined) {
      setScoreInput(String(activeSubmission.finalScore));
      setFeedbackInput(activeSubmission.teacherFeedback ?? '');
      setTeacherVerified(Boolean(activeSubmission.teacherVerified));
    } else if (activeSubmission.aiSuggestion) {
      setScoreInput(String(activeSubmission.aiSuggestion.suggestedScore));
      setFeedbackInput(activeSubmission.aiSuggestion.draftFeedback);
      setTeacherVerified(false);
    } else {
      setScoreInput('');
      setFeedbackInput('');
      setTeacherVerified(false);
    }
  }, [
    activeSubmission?.id,
    activeSubmission?.aiSuggestion?.generatedAt,
    activeSubmission?.finalScore,
  ]);

  // Keyboard navigation (← / →) between submissions like Azota grading studio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' && activeIndex < filteredSubmissions.length - 1) {
        setSelectedSubmissionId(filteredSubmissions[activeIndex + 1].id);
      } else if (e.key === 'ArrowLeft' && activeIndex > 0) {
        setSelectedSubmissionId(filteredSubmissions[activeIndex - 1].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filteredSubmissions]);

  const handleToggleLineMark = (lineIdx: number) => {
    if (!activeSubmission) return;
    const key = `${activeSubmission.id}-${lineIdx}`;
    setLineMarks((prev) => {
      const current = prev[key];
      const next = { ...prev };
      if (!current) next[key] = 'CORRECT';
      else if (current === 'CORRECT') next[key] = 'ERROR';
      else delete next[key];
      return next;
    });
  };

  const handleAppendStamp = (stamp: string) => {
    setFeedbackInput((prev) => (prev.trim() ? `${prev.trim()} ${stamp}` : stamp));
  };

  const handleRunAiSuggestion = () => {
    if (!activeSubmission || !activeAssignment) return;
    setIsAnalyzing(true);
    window.setTimeout(() => {
      const suggestion = analyzeSubmissionWithRubric(activeAssignment, activeSubmission);
      saveAiSuggestion(activeSubmission.id, suggestion);
      setScoreInput(String(suggestion.suggestedScore));
      setFeedbackInput(suggestion.draftFeedback);
      setTeacherVerified(false);
      setIsAnalyzing(false);
      pushToast({
        type: 'info',
        title: 'Đã phân tích xong bài làm theo Rubric',
        description: 'Vui lòng kiểm tra dấu chấm trên giấy và tích xác nhận trước khi công bố.',
      });
    }, 850);
  };

  const handleConfirmPublish = () => {
    if (!activeSubmission) return;
    const score = Number(scoreInput);
    if (Number.isNaN(score) || score < 0 || score > 10) {
      pushToast({ type: 'error', title: 'Điểm công bố phải từ 0 đến 10' });
      return;
    }
    publishGrade({
      submissionId: activeSubmission.id,
      finalScore: Math.round(score * 10) / 10,
      teacherFeedback: feedbackInput.trim(),
      gradedBy:
        state.currentRole === 'ADMIN'
          ? 'Ban Giám hiệu'
          : activeTeacher?.fullName ?? 'Giáo viên bộ môn',
    });
    setConfirmPublishOpen(false);
  };

  const submissionLines = useMemo(() => {
    if (!activeSubmission) return [];
    return activeSubmission.content.split('\n').filter((l) => l.trim().length > 0);
  }, [activeSubmission]);

  const lineMarkCounts = useMemo(() => {
    if (!activeSubmission) return { correct: 0, error: 0 };
    let correct = 0;
    let error = 0;
    submissionLines.forEach((_, idx) => {
      const m = lineMarks[`${activeSubmission.id}-${idx}`];
      if (m === 'CORRECT') correct++;
      if (m === 'ERROR') error++;
    });
    return { correct, error };
  }, [activeSubmission, submissionLines, lineMarks]);

  return (
    <div className="space-y-5">
      {/* Transparency Banner + Azota Live Progress Bar */}
      <div className="edu-card p-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex items-start gap-2.5 text-xs text-[#1E3A8A]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <p className="leading-relaxed">
              <strong>Studio Chấm bài tương tác (kiểu Azota + AI Rubric):</strong> Bấm trực tiếp lên
              từng dòng bài làm để đóng dấu <strong className="text-[#16A34A]">✓ Đúng</strong> /{' '}
              <strong className="text-[#EF4444]">✕ Cần sửa</strong>. AI chỉ gợi ý tham khảo — giáo
              viên bắt buộc kiểm duyệt trước khi công bố.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="w-40">
              <div className="flex justify-between text-[11px] font-medium text-[#475569] tabular-nums">
                <span>Tiến độ chấm</span>
                <span>
                  {gradedTotal}/{filteredSubmissions.length} ({progressPercent}%)
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full bg-[#16A34A] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Prev/Next Bar */}
      <div className="edu-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Chọn bài tập"
            value={assignmentFilter}
            onChange={(e) => setAssignmentFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
          >
            <option value="ALL">Tất cả bài tập ({state.assignments.length})</option>
            {state.assignments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc trạng thái chấm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
          >
            <option value="ALL">Mọi trạng thái ({filteredSubmissions.length})</option>
            <option value="PENDING_GRADE">Chờ chấm</option>
            <option value="AI_SUGGESTED">AI đã gợi ý</option>
            <option value="GRADED">Đã công bố</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={activeIndex <= 0}
            onClick={() => setSelectedSubmissionId(filteredSubmissions[activeIndex - 1].id)}
            className="edu-btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40"
            title="Phím tắt: Mũi tên trái"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Bài trước
          </button>
          <span className="px-2 text-xs font-medium text-[#475569] tabular-nums">
            {filteredSubmissions.length > 0 ? `${activeIndex + 1}/${filteredSubmissions.length}` : '0/0'}
          </span>
          <button
            type="button"
            disabled={activeIndex >= filteredSubmissions.length - 1}
            onClick={() => setSelectedSubmissionId(filteredSubmissions[activeIndex + 1].id)}
            className="edu-btn-secondary px-2.5 py-1.5 text-xs disabled:opacity-40"
            title="Phím tắt: Mũi tên phải"
          >
            Bài tiếp <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Submission Queue */}
        <div className="edu-card overflow-hidden lg:col-span-4">
          <div className="border-b border-[#E2E8F0] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Hàng đợi bài nộp ({filteredSubmissions.length})
            </h2>
          </div>
          <div className="max-h-[680px] divide-y divide-[#E2E8F0] overflow-y-auto">
            {filteredSubmissions.map((sub) => {
              const stu = state.students.find((s) => s.id === sub.studentId);
              const asg = state.assignments.find((a) => a.id === sub.assignmentId);
              const isSelected = activeSubmission?.id === sub.id;

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubmissionId(sub.id)}
                  className={`flex w-full items-start justify-between gap-2 px-4 py-3 text-left transition-colors ${
                    isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                      {stu?.fullName}{' '}
                      <span className="text-xs font-normal text-[#64748B]">({stu?.code})</span>
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#64748B]">{asg?.title}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    {sub.status === 'GRADED' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-semibold text-[#16A34A] tabular-nums">
                        {sub.finalScore?.toFixed(1)}đ
                      </span>
                    ) : sub.status === 'AI_SUGGESTED' ? (
                      <span className="inline-flex rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#2563EB]">
                        AI gợi ý
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-medium text-[#B45309]">
                        Chờ chấm
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Azota Paper Canvas + AI Rubric + Publish */}
        <div className="space-y-5 lg:col-span-8">
          {activeSubmission && activeAssignment && activeStudent ? (
            <>
              <div className="edu-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                  <div>
                    <p className="text-xs font-semibold text-[#2563EB]">
                      {activeStudent.fullName} ({activeStudent.code})
                    </p>
                    <h3 className="mt-0.5 text-base font-semibold text-[#0F172A]">
                      {activeAssignment.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Nộp lúc:{' '}
                      {activeSubmission.submittedAt
                        ? formatDateTimeVi(activeSubmission.submittedAt)
                        : '—'}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={handleRunAiSuggestion}
                    className="edu-btn-primary"
                  >
                    <Sparkles className="h-4 w-4" />
                    {isAnalyzing ? 'Đang quét Rubric...' : 'Gợi ý chấm bằng AI'}
                  </button>
                </div>

                {/* Prompt */}
                <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Đề bài
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {activeAssignment.prompt}
                  </p>
                </div>

                {/* Azota Interactive Paper Sheet */}
                <div className="mt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                      <PenTool className="h-3.5 w-3.5 text-[#2563EB]" />
                      <span>Tờ bài làm (bấm từng dòng để chấm ✓ / ✕)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-md bg-[#F0FDF4] px-2 py-0.5 font-semibold text-[#16A34A] tabular-nums">
                        ✓ {lineMarkCounts.correct}
                      </span>
                      <span className="rounded-md bg-[#FEF2F2] px-2 py-0.5 font-semibold text-[#EF4444] tabular-nums">
                        ✕ {lineMarkCounts.error}
                      </span>
                      {activeSubmission.attachments.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] text-[#475569]">
                          <Paperclip className="h-3 w-3" />
                          {activeSubmission.attachments[0].name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="edu-paper-sheet relative mt-2 overflow-hidden rounded-xl border border-[#CBD5E1] p-4 shadow-inner">
                    {/* Animated AI Scan Overlay while analyzing */}
                    {isAnalyzing && (
                      <div className="pointer-events-none absolute inset-0 z-10 bg-[#2563EB]/5">
                        <div className="edu-ai-scan-bar h-16 w-full bg-gradient-to-b from-transparent via-[#2563EB]/25 to-transparent" />
                      </div>
                    )}

                    <div className="space-y-1">
                      {submissionLines.map((line, idx) => {
                        const mark = lineMarks[`${activeSubmission.id}-${idx}`];
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleToggleLineMark(idx)}
                            className={`group flex w-full items-start justify-between gap-3 rounded-md px-2.5 py-1 text-left text-sm leading-7 transition-colors ${
                              mark === 'CORRECT'
                                ? 'bg-[#F0FDF4]/90 text-[#0F172A]'
                                : mark === 'ERROR'
                                ? 'bg-[#FEF2F2]/90 text-[#0F172A]'
                                : 'hover:bg-[#F8FAFC]'
                            }`}
                          >
                            <span className="flex-1">{line}</span>
                            <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all">
                              {mark === 'CORRECT' ? (
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#16A34A] text-white">
                                  <Check className="h-3.5 w-3.5" />
                                </span>
                              ) : mark === 'ERROR' ? (
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EF4444] text-white">
                                  <X className="h-3.5 w-3.5" />
                                </span>
                              ) : (
                                <span className="text-[10px] font-medium text-[#94A3B8] opacity-0 group-hover:opacity-100">
                                  ✓/✕
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Suggestion Breakdown */}
              {activeSubmission.aiSuggestion && (
                <div className="edu-card edu-page-enter border-[#BFDBFE] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#2563EB]" />
                      <h4 className="text-sm font-semibold text-[#0F172A]">
                        Phân tích gợi ý theo Rubric
                      </h4>
                      <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
                        AI chỉ gợi ý — Cần GV kiểm duyệt
                      </span>
                    </div>
                    <span className="text-sm font-bold text-[#2563EB] tabular-nums">
                      Đề xuất: {activeSubmission.aiSuggestion.suggestedScore.toFixed(1)}/10
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    {activeSubmission.aiSuggestion.rubricBreakdown.map((item) => (
                      <div
                        key={item.criterionId}
                        className="flex items-start justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F172A]">{item.label}</p>
                          <p className="mt-0.5 text-[#64748B]">{item.note}</p>
                        </div>
                        <span className="shrink-0 font-bold text-[#0F172A] tabular-nums">
                          {item.score.toFixed(2)} / {item.maxPoints}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Teacher Final Verification & Quick Stamps */}
              <div className="edu-card p-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-[#0F172A]">
                    Xác nhận & Công bố điểm của Giáo viên
                  </h4>
                  {activeSubmission.status === 'GRADED' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                      <CheckCircle2 className="h-4 w-4" />
                      Đã công bố ({activeSubmission.gradedBy})
                    </span>
                  )}
                </div>

                {/* Azota-style Quick Stamp Chips */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-[#64748B]">Mẫu nhận xét nhanh:</span>
                  {QUICK_STAMPS.map((stamp) => (
                    <button
                      key={stamp}
                      type="button"
                      onClick={() => handleAppendStamp(stamp)}
                      className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#475569] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                    >
                      + {stamp}
                    </button>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
                  <div className="sm:col-span-1">
                    <label className="mb-1 block text-xs font-medium text-[#475569]">
                      Điểm chính thức *
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="10"
                      value={scoreInput}
                      onChange={(e) => setScoreInput(e.target.value)}
                      placeholder="VD: 8.5"
                      className="edu-input font-semibold tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-xs font-medium text-[#475569]">
                      Nhận xét gửi học sinh & phụ huynh *
                    </label>
                    <textarea
                      rows={3}
                      value={feedbackInput}
                      onChange={(e) => setFeedbackInput(e.target.value)}
                      placeholder="Nhập nhận xét, bấm mẫu nhanh phía trên hoặc dùng 'Gợi ý chấm bằng AI'..."
                      className="edu-input resize-none"
                    />
                  </div>
                </div>

                <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#1E293B]">
                  <input
                    type="checkbox"
                    checked={teacherVerified}
                    onChange={(e) => setTeacherVerified(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
                  />
                  <span>
                    Tôi xác nhận đã trực tiếp kiểm tra bài làm của học sinh{' '}
                    <strong>{activeStudent.fullName}</strong>, đối chiếu rubric và chịu trách nhiệm
                    về điểm số công bố.
                  </span>
                </label>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                    <AlertTriangle className="h-3.5 w-3.5 text-[#F59E0B]" />
                    Bắt buộc tích xác nhận trước khi công bố
                  </span>
                  <button
                    type="button"
                    disabled={!teacherVerified || !scoreInput.trim() || !feedbackInput.trim()}
                    onClick={() => setConfirmPublishOpen(true)}
                    className="edu-btn-primary"
                  >
                    <FileText className="h-4 w-4" />
                    Xác nhận & Công bố điểm
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="edu-card p-8 text-center text-sm text-[#64748B]">
              Chọn một bài nộp bên trái để bắt đầu chấm bài.
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={confirmPublishOpen}
        title="Xác nhận công bố điểm chính thức?"
        description={`Điểm số ${scoreInput}/10 và nhận xét của bạn sẽ được lưu vào hệ thống cho học sinh ${activeStudent?.fullName ?? ''}.`}
        confirmLabel="Công bố điểm"
        onConfirm={handleConfirmPublish}
        onCancel={() => setConfirmPublishOpen(false)}
      />
    </div>
  );
}
