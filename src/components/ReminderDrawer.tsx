import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Copy,
  MessageSquareQuote,
  MessageSquareText,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getDefaultScenarioForSlip,
  getTemplateByScenarioAndTone,
  renderMessageTemplate,
  SCENARIO_OPTIONS,
  TONE_OPTIONS,
} from '../data/messageTemplates';
import type {
  GradingBatch,
  MessageTone,
  RefineFallbackReason,
  ReminderScenario,
  SlipStatus,
  StudentSlip,
} from '../types/tracker';
import {
  GUARDRAIL_DEMO_VIOLATION_TEXT,
  isGuardrailPassed,
  refineReminderMessage,
  runGuardrailCheck,
} from '../utils/aiGuardrail';
import { GuardrailPanel } from './GuardrailPanel';

export interface LogReminderPayload {
  message: string;
  scenario: ReminderScenario;
  tone: MessageTone;
}

export interface ReminderDrawerProps {
  isOpen: boolean;
  slip: StudentSlip | null;
  batch: GradingBatch;
  onClose: () => void;
  onLogReminder: (studentId: string, payload?: LogReminderPayload) => void;
  onNotify?: (message: string) => void;
}

interface StatusBadgeStyle {
  label: string;
  className: string;
}

const STATUS_BADGE_MAP: Record<SlipStatus, StatusBadgeStyle> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'bg-[#ECFDF5] text-[#047857]',
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'bg-[#FFFBEB] text-[#B45309]',
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    className: 'bg-stone-100 text-slate-600',
  },
};

interface RefineMetaState {
  source: 'ai-api' | 'local-fallback';
  provider: 'gemini' | 'local-template';
  model?: string;
  latencyMs?: number;
  fallbackReason?: RefineFallbackReason;
}

export function ReminderDrawer({
  isOpen,
  slip,
  batch,
  onClose,
  onLogReminder,
  onNotify,
}: ReminderDrawerProps) {
  const examTitle = batch.title;
  const titleId = useId();
  const textareaId = useId();
  const teacherNoteId = useId();

  const [scenario, setScenario] = useState<ReminderScenario>('REMIND_1');
  const [tone, setTone] = useState<MessageTone>('neutral');
  const [teacherNote, setTeacherNote] = useState('');
  const [draftText, setDraftText] = useState('');
  const [variantIndex, setVariantIndex] = useState(0);
  const [isRefining, setIsRefining] = useState(false);
  const [refineMeta, setRefineMeta] = useState<RefineMetaState | null>(null);
  const [techDetailsOpen, setTechDetailsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const guardrail = useMemo(() => runGuardrailCheck(draftText), [draftText]);
  const passedAllGates = isGuardrailPassed(guardrail);
  const passedGateCount =
    Number(guardrail.noSensitiveScoreExposed) +
    Number(guardrail.politeNeutralTone) +
    Number(guardrail.noRealContactInfo);
  const hasContent = draftText.trim().length > 0;
  const canCopyText = hasContent && passedAllGates;
  const copyDisabledTitle = !hasContent
    ? 'Chưa có nội dung để sao chép'
    : !passedAllGates
      ? 'Không thể sao chép khi nội dung chưa đạt đủ 3 tiêu chí an toàn'
      : undefined;
  const canLogReminder = hasContent && passedAllGates && Boolean(slip);

  useEffect(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsRefining(false);
    setRefineMeta(null);
    setTechDetailsOpen(false);
    setCopied(false);
    setTeacherNote('');

    if (!isOpen || !slip) {
      return;
    }

    const defaultScenario = getDefaultScenarioForSlip(slip);
    const defaultTone: MessageTone = 'neutral';
    const template = getTemplateByScenarioAndTone(defaultScenario, defaultTone);

    setScenario(defaultScenario);
    setTone(defaultTone);
    setVariantIndex(0);
    setDraftText(
      renderMessageTemplate(template.content, {
        studentName: slip.studentName,
        examTitle,
        parentName: slip.parentName,
      }),
    );
  }, [isOpen, slip, examTitle]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen || !slip) {
    return null;
  }

  const statusBadge = STATUS_BADGE_MAP[slip.status];
  const nextReminderCount = slip.reminderCount + 1;
  const parentMessageQuote = slip.parentMessage?.trim();

  const isScenarioDisabled = (optionValue: ReminderScenario): boolean => {
    if (slip.status === 'CREATED_PENDING') {
      return optionValue === 'THANK_YOU';
    }
    if (slip.status === 'CONFIRMED') {
      return optionValue !== 'THANK_YOU';
    }
    return optionValue === 'THANK_YOU';
  };

  const applyTemplate = (nextScenario: ReminderScenario, nextTone: MessageTone) => {
    const template = getTemplateByScenarioAndTone(nextScenario, nextTone);
    setDraftText(
      renderMessageTemplate(template.content, {
        studentName: slip.studentName,
        examTitle,
        parentName: slip.parentName,
      }),
    );
    setRefineMeta(null);
    setTechDetailsOpen(false);
  };

  const handleSelectScenario = (nextScenario: ReminderScenario) => {
    if (isScenarioDisabled(nextScenario)) {
      return;
    }
    setScenario(nextScenario);
    setVariantIndex(0);
    applyTemplate(nextScenario, tone);
  };

  const handleSelectTone = (nextTone: MessageTone) => {
    setTone(nextTone);
    setVariantIndex(0);
    applyTemplate(scenario, nextTone);
  };

  const handleResetToTemplate = () => {
    setVariantIndex(0);
    applyTemplate(scenario, tone);
  };

  const handleInsertViolationDemo = () => {
    abortControllerRef.current?.abort();
    setIsRefining(false);
    setDraftText(GUARDRAIL_DEMO_VIOLATION_TEXT);
    setRefineMeta(null);
    setTechDetailsOpen(false);
  };

  const handleAiRefine = async () => {
    if (isRefining) {
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsRefining(true);

    const result = await refineReminderMessage({
      studentName: slip.studentName,
      examTitle,
      parentName: slip.parentName,
      scenario,
      tone,
      currentDraft: draftText,
      teacherNote: teacherNote.trim() || undefined,
      parentMessage: parentMessageQuote || undefined,
      variantIndex,
      signal: controller.signal,
    });

    if (controller.signal.aborted) {
      return;
    }

    setDraftText(result.text);
    setVariantIndex(result.variantIndex);
    setRefineMeta({
      source: result.source,
      provider: result.provider,
      model: result.model,
      latencyMs: result.latencyMs,
      fallbackReason: result.fallbackReason,
    });
    setIsRefining(false);
  };

  const handleCopyText = async () => {
    if (!canCopyText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      // Bỏ qua lỗi quyền clipboard trong môi trường hạn chế
    }
  };

  const handleLogReminder = () => {
    if (!canLogReminder) {
      return;
    }

    const trimmedMessage = draftText.trim();
    onLogReminder(slip.id, {
      message: trimmedMessage,
      scenario,
      tone,
    });

    const feedbackText =
      scenario === 'THANK_YOU' && slip.status === 'CONFIRMED'
        ? 'Đã lưu lời cảm ơn (mô phỏng, không nhắn tin thật)'
        : `Đã lưu lượt nhắc lần ${nextReminderCount} (mô phỏng, không nhắn tin thật)`;

    onNotify?.(feedbackText);
    onClose();
  };

  const primaryActionLabel =
    scenario === 'THANK_YOU' && slip.status === 'CONFIRMED'
      ? 'Lưu lời cảm ơn (mô phỏng)'
      : `Lưu lượt nhắc lần ${nextReminderCount} (mô phỏng)`;

  const techTraceDetail = refineMeta
    ? refineMeta.source === 'ai-api'
      ? `Gemini API · /api/refine-message · ${refineMeta.model ?? 'gemini-2.5-flash'} · ${refineMeta.latencyMs ?? 0}ms · Dữ liệu giả lập`
      : `Bộ mẫu cục bộ (Offline-safe Fallback) · Không lệ thuộc mạng${refineMeta.fallbackReason ? ` (${refineMeta.fallbackReason})` : ''}`
    : '';

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-drawer-in flex h-full w-full flex-col bg-[#FAF9F6] text-[#1E293B] shadow-2xl sm:max-w-xl sm:border-l sm:border-stone-200/80"
      >
        {/* Header cố định */}
        <header className="border-b border-stone-200/80 bg-white px-4 py-2.5 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F6E65]/10 text-[#1F6E65]">
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 id={titleId} className="text-sm font-semibold text-[#1E293B] sm:text-[15px]">
                  Soạn lời nhắn cho phụ huynh
                </h2>
                <p className="text-[11px] leading-tight text-slate-500">
                  Bản mô phỏng · Không nhắn tin thật · Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng khung soạn lời nhắn"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Nội dung cuộn thoáng */}
        <div className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-4 py-3 sm:px-5">
          {/* Thông tin học sinh */}
          <section className="rounded-2xl bg-white p-3 ring-1 ring-stone-200/80">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-semibold text-[#1E293B]">
                    {slip.studentName}
                  </span>
                  <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                    {slip.studentCode}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-slate-500">
                    <Clock className="h-3 w-3 text-[#1F6E65]" aria-hidden="true" />
                    Đã nhắc: <strong className="text-[#1E293B]">{slip.reminderCount}</strong>
                    {slip.lastRemindedAt ? ` (${slip.lastRemindedAt})` : ''}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                  {slip.parentName} · {batch.title} ({batch.gradedAt})
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusBadge.className}`}
              >
                {statusBadge.label}
              </span>
            </div>

            {slip.status === 'CONFIRMED' && parentMessageQuote ? (
              <div
                data-testid="drawer-parent-quote"
                className="mt-2.5 flex items-start gap-2 rounded-xl bg-[#ECFDF5]/75 px-3 py-2 text-[11px] text-[#047857]"
              >
                <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="font-semibold">
                    Lời nhắn phụ huynh đã ghi nhận (AI tham khảo để soạn phản hồi phù hợp):
                  </span>
                  <p className="mt-0.5 line-clamp-2 text-[#1E293B]">“{parentMessageQuote}”</p>
                </div>
              </div>
            ) : null}
          </section>

          {/* Kịch bản, Giọng văn & Tinh chỉnh AI */}
          <section className="space-y-2.5 rounded-2xl bg-white p-3 ring-1 ring-stone-200/80">
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-stone-100 p-0.5">
              {SCENARIO_OPTIONS.map((option) => {
                const active = scenario === option.value;
                const disabled = isScenarioDisabled(option.value);
                const disabledTitle = disabled
                  ? slip.status === 'CONFIRMED'
                    ? 'Phiếu đã xác nhận, chỉ sử dụng kịch bản cảm ơn'
                    : 'Chỉ dùng kịch bản cảm ơn khi phụ huynh đã xác nhận phiếu'
                  : undefined;
                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={disabled}
                    title={disabledTitle}
                    onClick={() => handleSelectScenario(option.value)}
                    className={`rounded-[10px] px-2 py-1.5 text-center text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 ${
                      disabled
                        ? 'cursor-not-allowed text-slate-400 opacity-60'
                        : active
                          ? 'bg-white font-semibold text-[#1F6E65] shadow-xs cursor-pointer'
                          : 'text-slate-600 hover:text-[#1E293B] cursor-pointer'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Giọng văn
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {TONE_OPTIONS.map((option) => {
                  const active = tone === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectTone(option.value)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                        active
                          ? 'bg-[#1F6E65]/10 font-semibold text-[#1F6E65] ring-1 ring-[#1F6E65]/30'
                          : 'bg-stone-50 text-slate-600 hover:bg-stone-100 hover:text-[#1E293B]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
              <label
                htmlFor={teacherNoteId}
                className="shrink-0 text-[11px] font-medium text-slate-500"
              >
                Ghi chú thêm cho AI
              </label>
              <input
                id={teacherNoteId}
                type="text"
                autoComplete="off"
                maxLength={200}
                value={teacherNote}
                onChange={(event) => setTeacherNote(event.target.value)}
                placeholder="VD: Nhắc phụ huynh cuối tuần ôn đổi đơn vị đo…"
                className="min-h-[32px] w-full flex-1 rounded-lg bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#1E293B] ring-1 ring-stone-200/80 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleAiRefine}
                disabled={isRefining}
                className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {isRefining ? 'Đang tinh chỉnh…' : 'AI tinh chỉnh lời nhắn'}
              </button>

              <button
                type="button"
                onClick={handleResetToTemplate}
                className="inline-flex min-h-[34px] w-full items-center justify-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium text-slate-500 transition-all hover:bg-stone-100 hover:text-[#1E293B] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 sm:w-auto cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Khôi phục mẫu gốc
              </button>
            </div>

            {refineMeta ? (
              <div
                data-testid="ai-trace-badge"
                aria-live="polite"
                title={techTraceDetail}
                className={`rounded-xl px-3 py-1.5 text-[11px] ${
                  refineMeta.source === 'ai-api'
                    ? 'bg-[#ECFDF5]/80 text-[#047857]'
                    : 'bg-[#FAF9F6] text-slate-600 ring-1 ring-stone-200/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-medium">
                    {refineMeta.source === 'ai-api'
                      ? `Đã tinh chỉnh bằng AI · Đạt ${passedGateCount}/3 tiêu chí`
                      : `Chế độ ngoại tuyến · Dùng mẫu có sẵn (${passedGateCount}/3 tiêu chí)`}
                  </span>
                  <button
                    type="button"
                    aria-expanded={techDetailsOpen}
                    onClick={() => setTechDetailsOpen((prev) => !prev)}
                    className="inline-flex items-center gap-0.5 rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-stone-200/70 transition-colors hover:bg-white cursor-pointer"
                  >
                    <span>Chi tiết kỹ thuật</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-150 ${
                        techDetailsOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="collapsible-grid" data-open={techDetailsOpen}>
                  <div className="collapsible-grid-inner">
                    <p className="mt-1.5 border-t border-stone-200/60 pt-1.5 font-mono text-[10px] leading-snug">
                      {techTraceDetail}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </section>

          {/* Ô soạn thảo giáo viên duyệt */}
          <section className="rounded-2xl bg-white p-3 ring-1 ring-stone-200/80">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={textareaId}
                className="text-[11px] font-semibold uppercase tracking-wide text-slate-500"
              >
                Nội dung lời nhắn (giáo viên chỉnh sửa trực tiếp)
              </label>
              <button
                type="button"
                onClick={handleCopyText}
                disabled={!canCopyText}
                title={copyDisabledTitle}
                className="inline-flex items-center gap-1 rounded-lg bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-stone-200/70 transition-all hover:bg-stone-100 hover:text-[#1E293B] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-[#047857]" aria-hidden="true" />
                    Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Sao chép
                  </>
                )}
              </button>
            </div>

            <textarea
              id={textareaId}
              rows={3}
              value={draftText}
              onChange={(event) => setDraftText(event.target.value)}
              placeholder="Nhập hoặc chọn mẫu lời nhắn nhắc phụ huynh…"
              className="mt-1.5 w-full rounded-xl bg-[#FAF9F6] p-2.5 text-xs leading-relaxed text-[#1E293B] ring-1 ring-stone-200/80 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35"
            />

            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>Thử nhập “4/10”, “yếu kém” hoặc SĐT để kiểm tra bộ lọc an toàn.</span>
              <span className="tabular-nums">{draftText.trim().length} ký tự</span>
            </div>
          </section>

          {/* Khối kiểm tra 3 tiêu chí an toàn */}
          <GuardrailPanel
            guardrail={guardrail}
            hasContent={hasContent}
            onInsertViolationDemo={handleInsertViolationDemo}
          />
        </div>

        {/* Footer cố định */}
        <footer className="border-t border-stone-200/80 bg-white px-4 py-2.5 sm:px-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-slate-500">
              Giáo viên duyệt cuối · Lưu cục bộ.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[36px] whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-stone-200/80 transition-all hover:bg-stone-50 hover:text-[#1E293B] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleLogReminder}
                disabled={!canLogReminder}
                className="inline-flex min-h-[36px] whitespace-nowrap items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-400 disabled:shadow-none cursor-pointer"
              >
                <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                {primaryActionLabel}
              </button>
            </div>
          </div>
        </footer>
      </aside>
    </div>
  );
}
