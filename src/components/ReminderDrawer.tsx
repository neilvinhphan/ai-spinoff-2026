import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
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
  renderBatchMessageTemplate,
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
  batchSlips?: StudentSlip[];
  batch: GradingBatch;
  onClose: () => void;
  onLogReminder: (studentId: string, payload?: LogReminderPayload) => void;
  onLogBatchReminder?: (slipIds: string[], payload: LogReminderPayload) => void;
  onNotify?: (message: string) => void;
}

const VND_FORMATTER = new Intl.NumberFormat('vi-VN');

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
  batchSlips,
  batch,
  onClose,
  onLogReminder,
  onLogBatchReminder,
  onNotify,
}: ReminderDrawerProps) {
  const examTitle = batch.title;
  const titleId = useId();
  const textareaId = useId();
  const teacherNoteId = useId();

  const isBatchMode = Boolean(batchSlips && batchSlips.length > 0);
  const batchSlipIdsKey = (batchSlips ?? []).map((s) => s.id).join(',');

  const [scenario, setScenario] = useState<ReminderScenario>('REMIND_1');
  const [tone, setTone] = useState<MessageTone>('neutral');
  const [teacherNote, setTeacherNote] = useState('');
  const [draftText, setDraftText] = useState('');
  const [variantIndex, setVariantIndex] = useState(0);
  const [isRefining, setIsRefining] = useState(false);
  const [refineMeta, setRefineMeta] = useState<RefineMetaState | null>(null);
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
  const canLogReminder =
    hasContent && passedAllGates && (isBatchMode || Boolean(slip));

  useEffect(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsRefining(false);
    setRefineMeta(null);
    setCopied(false);
    setTeacherNote('');

    if (!isOpen) {
      return;
    }

    if (isBatchMode && batchSlips && batchSlips.length > 0) {
      const allRemindedOnce = batchSlips.every((s) => s.reminderCount >= 1);
      const defaultScenario: ReminderScenario = allRemindedOnce ? 'REMIND_2' : 'REMIND_1';
      const defaultTone: MessageTone = 'neutral';

      setScenario(defaultScenario);
      setTone(defaultTone);
      setVariantIndex(0);
      setDraftText(renderBatchMessageTemplate(defaultScenario, defaultTone, examTitle));
      return;
    }

    if (!slip) {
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
  }, [isOpen, slip, isBatchMode, batchSlipIdsKey, examTitle]);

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

  if (!isOpen || (!slip && !isBatchMode)) {
    return null;
  }

  const activeBatchSlips = isBatchMode && batchSlips ? batchSlips : [];
  const batchCount = activeBatchSlips.length;
  const statusBadge = slip ? STATUS_BADGE_MAP[slip.status] : STATUS_BADGE_MAP.CREATED_PENDING;
  const nextReminderCount = slip ? slip.reminderCount + 1 : 1;
  const parentMessageQuote = !isBatchMode ? slip?.parentMessage?.trim() : undefined;

  const isScenarioDisabled = (optionValue: ReminderScenario): boolean => {
    if (isBatchMode) {
      return optionValue === 'THANK_YOU';
    }
    if (slip?.status === 'CREATED_PENDING') {
      return optionValue === 'THANK_YOU';
    }
    if (slip?.status === 'CONFIRMED') {
      return optionValue !== 'THANK_YOU';
    }
    return optionValue === 'THANK_YOU';
  };

  const applyTemplate = (nextScenario: ReminderScenario, nextTone: MessageTone) => {
    if (isBatchMode) {
      setDraftText(renderBatchMessageTemplate(nextScenario, nextTone, examTitle));
      setRefineMeta(null);
      return;
    }
    if (!slip) return;
    const template = getTemplateByScenarioAndTone(nextScenario, nextTone);
    setDraftText(
      renderMessageTemplate(template.content, {
        studentName: slip.studentName,
        examTitle,
        parentName: slip.parentName,
      }),
    );
    setRefineMeta(null);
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
  };

  const handleAiRefine = async () => {
    if (isRefining) {
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsRefining(true);

    const result = isBatchMode
      ? await refineReminderMessage({
          isBatch: true,
          studentName: `nhóm ${batchCount} học sinh (${batch.classId})`,
          parentName: 'Quý phụ huynh',
          examTitle,
          scenario,
          tone,
          currentDraft: draftText,
          teacherNote: teacherNote.trim() || undefined,
          variantIndex,
          signal: controller.signal,
        })
      : await refineReminderMessage({
          studentName: slip!.studentName,
          examTitle,
          parentName: slip!.parentName,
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
    if (isBatchMode) {
      onLogBatchReminder?.(
        activeBatchSlips.map((s) => s.id),
        {
          message: trimmedMessage,
          scenario,
          tone,
        },
      );
      onNotify?.(`Đã lưu lời nhắc hàng loạt cho ${batchCount} phụ huynh`);
      onClose();
      return;
    }

    if (!slip) {
      return;
    }

    onLogReminder(slip.id, {
      message: trimmedMessage,
      scenario,
      tone,
    });

    const feedbackText =
      scenario === 'THANK_YOU' && slip.status === 'CONFIRMED'
        ? 'Đã lưu phản hồi cho phụ huynh'
        : `Đã lưu lời nhắc lần ${nextReminderCount}`;

    onNotify?.(feedbackText);
    onClose();
  };

  const primaryActionLabel = isBatchMode
    ? `Lưu lời nhắc cho ${batchCount} PH`
    : scenario === 'THANK_YOU' && slip?.status === 'CONFIRMED'
      ? 'Lưu phản hồi'
      : `Lưu lời nhắc lần ${nextReminderCount}`;

  const aiTraceBadgeText = refineMeta
    ? refineMeta.source === 'ai-api'
      ? `AI Gemini · ${refineMeta.latencyMs ?? 0}ms · An toàn ${passedGateCount}/3`
      : `Mẫu cục bộ · An toàn ${passedGateCount}/3`
    : '';

  const techTraceDetail = refineMeta
    ? refineMeta.source === 'ai-api'
      ? `Gemini · ${refineMeta.model ?? 'gemini-2.5-flash'} · ${refineMeta.latencyMs ?? 0}ms`
      : 'Mẫu cục bộ'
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
        className="animate-drawer-in flex h-full w-full flex-col bg-[#FAF9F6] text-slate-900 shadow-2xl sm:max-w-xl sm:border-l sm:border-[#E6E2D6]/80"
      >
        {/* Header cố định */}
        <header className="border-b border-[#E6E2D6]/80 bg-white px-4 py-2 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F6E65]/10 text-[#1F6E65]">
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2
                id={titleId}
                className="truncate text-sm font-semibold text-slate-900 sm:text-[15px]"
              >
                {isBatchMode
                  ? `Nhắc hàng loạt · ${batchCount} phụ huynh`
                  : `Nhắn phụ huynh · ${slip?.studentName ?? ''}`}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng khung soạn lời nhắn"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Nội dung gọn trên 1280×720 */}
        <div className="flex-1 space-y-2 overflow-y-auto overscroll-contain px-4 py-2.5 sm:px-5">
          {/* Thông tin học sinh hoặc nhóm phụ huynh */}
          {isBatchMode ? (
            <section
              data-testid="batch-reminder-summary"
              className="rounded-2xl border border-[#1F6E65]/25 bg-white p-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#1F6E65] tabular-nums">
                  Đang soạn nhắc chung cho {batchCount} phụ huynh · Ước tính ZNS:{' '}
                  {VND_FORMATTER.format(batchCount * 250)}đ
                </p>
                <span className="inline-flex shrink-0 items-center rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-medium text-[#B45309]">
                  Chờ xác nhận
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                {batch.title} ({batch.gradedAt})
              </p>
              <div className="mt-1.5 flex max-h-16 flex-wrap gap-1 overflow-y-auto">
                {activeBatchSlips.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-md bg-[#FAF9F6] px-1.5 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-stone-200/80"
                  >
                    {item.studentName}
                  </span>
                ))}
              </div>
            </section>
          ) : slip ? (
            <section className="rounded-2xl border border-[#E6E2D6]/75 bg-white p-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-slate-900">
                      {slip.studentName}
                    </span>
                    <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                      {slip.studentCode}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-slate-500">
                      <Clock className="h-3 w-3 text-[#1F6E65]" aria-hidden="true" />
                      Đã nhắc: <strong className="text-slate-900">{slip.reminderCount}</strong>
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
                  className="mt-2 flex items-start gap-2 rounded-xl bg-[#ECFDF5]/75 px-2.5 py-1.5 text-[11px] text-[#047857]"
                >
                  <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="font-semibold">
                      Lời nhắn phụ huynh:
                    </span>
                    <p className="mt-0.5 line-clamp-2 text-slate-900">“{parentMessageQuote}”</p>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}

          {/* Kịch bản, Giọng văn & Tinh chỉnh AI */}
          <section className="space-y-2 rounded-2xl border border-[#E6E2D6]/75 bg-white p-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-stone-100 p-0.5">
              {SCENARIO_OPTIONS.map((option) => {
                const active = scenario === option.value;
                const disabled = isScenarioDisabled(option.value);
                const disabledTitle = disabled
                  ? isBatchMode
                    ? 'Chỉ dùng kịch bản cảm ơn khi phụ huynh đã xác nhận phiếu'
                    : slip?.status === 'CONFIRMED'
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
                    className={`rounded-[10px] px-2 py-1 text-center text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 ${
                      disabled
                        ? 'cursor-not-allowed text-slate-400 opacity-60'
                        : active
                          ? 'bg-white font-semibold text-[#1F6E65] shadow-xs cursor-pointer'
                          : 'text-slate-600 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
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
                      className={`rounded-lg px-2.5 py-0.5 text-xs font-medium transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                        active
                          ? 'bg-[#1F6E65]/10 font-semibold text-[#1F6E65] ring-1 ring-[#1F6E65]/30'
                          : 'bg-stone-50 text-slate-600 hover:bg-stone-100 hover:text-slate-900'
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
                className="min-h-[30px] w-full flex-1 rounded-lg bg-[#FAF9F6] px-2.5 py-1 text-xs text-slate-900 ring-1 ring-stone-200/80 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleAiRefine}
                disabled={isRefining}
                className="inline-flex min-h-[32px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-3.5 py-1 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {isRefining ? 'Đang tinh chỉnh…' : 'AI tinh chỉnh lời nhắn'}
              </button>

              <button
                type="button"
                onClick={handleResetToTemplate}
                className="inline-flex min-h-[32px] w-full items-center justify-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium text-slate-500 transition-all hover:bg-stone-100 hover:text-slate-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 sm:w-auto cursor-pointer"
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
                className={`rounded-xl px-2.5 py-1 text-[11px] font-medium ${
                  refineMeta.source === 'ai-api'
                    ? 'bg-[#ECFDF5]/80 text-[#047857]'
                    : 'bg-[#FAF9F6] text-slate-600 ring-1 ring-stone-200/70'
                }`}
              >
                {aiTraceBadgeText}
              </div>
            ) : null}
          </section>

          {/* Ô soạn thảo giáo viên duyệt */}
          <section className="rounded-2xl border border-[#E6E2D6]/75 bg-white p-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={textareaId}
                className="text-[11px] font-semibold uppercase tracking-wide text-slate-600"
              >
                Nội dung lời nhắn
              </label>
              <button
                type="button"
                onClick={handleCopyText}
                disabled={!canCopyText}
                title={copyDisabledTitle}
                className="inline-flex items-center gap-1 rounded-lg bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-stone-200/70 transition-all hover:bg-stone-100 hover:text-slate-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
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
              className="mt-1.5 w-full rounded-xl bg-[#FAF9F6] p-2 text-xs leading-relaxed text-slate-900 ring-1 ring-stone-200/80 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F6E65]/35"
            />

            <div className="mt-1 flex justify-end text-[11px] text-slate-500">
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
        <footer className="border-t border-[#E6E2D6]/80 bg-white px-4 py-2 sm:px-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-slate-500">
              Giáo viên duyệt trước khi lưu
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[34px] whitespace-nowrap rounded-xl px-3.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-stone-200/80 transition-all hover:bg-stone-50 hover:text-slate-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                data-testid="drawer-submit-reminder-btn"
                onClick={handleLogReminder}
                disabled={!canLogReminder}
                className="inline-flex min-h-[34px] whitespace-nowrap items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-400 disabled:shadow-none cursor-pointer"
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
