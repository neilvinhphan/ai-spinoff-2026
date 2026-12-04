import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  ClipboardCheck,
  Clock,
  Copy,
  MessageSquareQuote,
  MessageSquareText,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  WifiOff,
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
    className: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    className: 'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]',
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
  const [forceOfflineDemo, setForceOfflineDemo] = useState(false);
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
      ? 'Không thể sao chép khi nội dung đang vi phạm chốt an toàn Guardrail'
      : undefined;
  const canLogReminder = hasContent && passedAllGates && Boolean(slip);

  // Khởi tạo mẫu mặc định mỗi khi mở Drawer hoặc đổi học sinh
  useEffect(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsRefining(false);
    setRefineMeta(null);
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

  // Hỗ trợ đóng bằng phím Escape và dọn dẹp timer/request khi unmount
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
      forceOffline: forceOfflineDemo,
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
        ? 'Đã ghi nhận mô phỏng lời cảm ơn (không gửi tin thật)'
        : `Đã ghi nhận mô phỏng nhắc lần ${nextReminderCount} (không gửi tin thật)`;

    onNotify?.(feedbackText);
    onClose();
  };

  const primaryActionLabel =
    scenario === 'THANK_YOU' && slip.status === 'CONFIRMED'
      ? 'Ghi nhận mô phỏng cảm ơn'
      : `Ghi nhận mô phỏng nhắc lần ${nextReminderCount}`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1F2937]/40 backdrop-blur-[1px]"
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
        className="flex h-full w-full flex-col bg-[#F7F5EE] text-[#1F2937] shadow-2xl sm:max-w-xl sm:border-l sm:border-[#E6E2D6]"
      >
        {/* Header cố định */}
        <header className="border-b border-[#E6E2D6] bg-[#FFFFFF] px-4 py-2 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F6E65]/10 text-[#1F6E65]">
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 id={titleId} className="text-sm font-semibold text-[#1F2937] sm:text-base">
                  Soạn lời nhắn &amp; Kiểm duyệt AI
                </h2>
                <p className="text-[11px] leading-tight text-[#4B5563]">
                  Chế độ mô phỏng · Không gửi tin thật. Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng khung soạn lời nhắn"
              className="rounded-lg border border-[#E6E2D6] bg-[#FFFFFF] p-1.5 text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Nội dung cuộn nén gọn chuẩn 1280×720 */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-2.5 sm:px-5">
          {/* Thẻ thông tin học sinh */}
          <section className="rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-2.5 sm:p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-semibold text-[#1F2937]">
                    {slip.studentName}
                  </span>
                  <span className="rounded-md bg-[#F7F5EE] px-1.5 py-0.5 text-[11px] font-medium text-[#4B5563]">
                    {slip.studentCode}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#4B5563]">
                    <Clock className="h-3 w-3 text-[#1F6E65]" aria-hidden="true" />
                    Nhắc: <strong className="text-[#1F2937]">{slip.reminderCount}</strong>
                    {slip.lastRemindedAt ? ` (${slip.lastRemindedAt})` : ''}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[#4B5563]">
                  {slip.parentName} · {batch.title} ({batch.gradedAt})
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusBadge.className}`}
              >
                {statusBadge.label}
              </span>
            </div>

            {slip.status === 'CONFIRMED' && parentMessageQuote ? (
              <div
                data-testid="drawer-parent-quote"
                className="mt-2 flex items-start gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/80 px-2.5 py-1.5 text-[11px] text-[#047857]"
              >
                <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="font-semibold">
                    Lời nhắn phụ huynh vừa gửi (AI sẽ đọc để phản hồi sát ngữ cảnh):
                  </span>
                  <p className="mt-0.5 line-clamp-2 text-[#1F2937]">“{parentMessageQuote}”</p>
                </div>
              </div>
            ) : null}
          </section>

          {/* Kịch bản, Giọng văn & Tinh chỉnh AI */}
          <section className="space-y-2 rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-2.5 sm:p-3">
            <div className="grid grid-cols-3 gap-1.5">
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
                    className={`rounded-xl border px-2 py-1 text-center text-xs font-medium transition-colors ${
                      disabled
                        ? 'cursor-not-allowed border-[#E5E7EB] bg-[#F3F4F6] text-[#9CA3AF] opacity-70'
                        : active
                          ? 'border-[#1F6E65] bg-[#1F6E65] text-[#FFFFFF] cursor-pointer'
                          : 'border-[#E6E2D6] bg-[#F7F5EE]/60 text-[#1F2937] hover:border-[#1F6E65]/50 hover:bg-[#FFFFFF] cursor-pointer'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E2D6]/70 pt-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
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
                      className={`rounded-lg border px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1F6E65] bg-[#1F6E65]/10 text-[#1F6E65]'
                          : 'border-[#E6E2D6] bg-[#FFFFFF] text-[#4B5563] hover:text-[#1F2937]'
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
                className="shrink-0 text-[11px] font-medium text-[#4B5563]"
              >
                Ghi chú thêm cho AI (tùy chọn)
              </label>
              <input
                id={teacherNoteId}
                type="text"
                maxLength={200}
                value={teacherNote}
                onChange={(event) => setTeacherNote(event.target.value)}
                placeholder="VD: Nhắc phụ huynh cuối tuần ôn đổi đơn vị đo..."
                className="min-h-[30px] w-full flex-1 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE]/50 px-2.5 py-1 text-xs text-[#1F2937] placeholder:text-[#4B5563]/70 focus:border-[#1F6E65] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  onClick={handleAiRefine}
                  disabled={isRefining}
                  className="inline-flex min-h-[32px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-3 py-1 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#185850] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {isRefining ? 'Đang tinh chỉnh lời nhắn...' : 'AI tinh chỉnh lời nhắn'}
                </button>

                <button
                  type="button"
                  onClick={handleInsertViolationDemo}
                  className="inline-flex min-h-[32px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-red-100/70 sm:w-auto cursor-pointer"
                >
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Thử chèn lỗi để test Guardrail
                </button>

                <button
                  type="button"
                  data-testid="toggle-offline-fallback-demo"
                  aria-pressed={forceOfflineDemo}
                  onClick={() => setForceOfflineDemo((prev) => !prev)}
                  title="Bật để trình diễn đường demo Offline không cần API/LLM"
                  className={`inline-flex min-h-[32px] w-full items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors sm:w-auto cursor-pointer ${
                    forceOfflineDemo
                      ? 'border-amber-300 bg-[#FFFBEB] text-[#B45309]'
                      : 'border-[#E6E2D6] bg-[#FFFFFF] text-[#4B5563] hover:bg-[#F7F5EE]'
                  }`}
                >
                  <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{forceOfflineDemo ? 'Đang thử Offline' : 'Thử Offline Fallback'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleResetToTemplate}
                className="inline-flex min-h-[32px] w-full items-center justify-center gap-1 rounded-xl border border-[#E6E2D6] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937] sm:w-auto cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {hasContent && !passedAllGates ? 'Làm sạch về mẫu an toàn' : 'Khôi phục mẫu gốc'}
              </button>
            </div>

            {refineMeta ? (
              <p
                data-testid="ai-trace-badge"
                aria-live="polite"
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                  refineMeta.source === 'ai-api'
                    ? 'border-[#1F6E65]/30 bg-[#ECFDF5] text-[#047857]'
                    : 'border-[#E6E2D6] bg-[#F7F5EE] text-[#4B5563]'
                }`}
              >
                {refineMeta.source === 'ai-api'
                  ? `Nguồn: Gemini API (/api/refine-message · ${refineMeta.model ?? 'gemini-2.5-flash'}) · ${refineMeta.latencyMs ?? 0}ms · Kiểm duyệt ${passedGateCount}/3 · Dữ liệu giả lập`
                  : `Nguồn: Bộ mẫu cục bộ (Offline-safe Fallback) · Kiểm duyệt ${passedGateCount}/3 · Không lệ thuộc mạng`}
              </p>
            ) : null}
          </section>

          {/* Ô soạn thảo Human-in-the-loop */}
          <section className="rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-2.5 sm:p-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={textareaId}
                className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]"
              >
                Nội dung lời nhắn (Giáo viên duyệt &amp; sửa trực tiếp)
              </label>
              <button
                type="button"
                onClick={handleCopyText}
                disabled={!canCopyText}
                title={copyDisabledTitle}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E6E2D6] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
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
              rows={4}
              value={draftText}
              onChange={(event) => setDraftText(event.target.value)}
              placeholder="Nhập hoặc chọn mẫu lời nhắn nhắc phụ huynh..."
              className="mt-1.5 w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/40 p-2 text-xs leading-[18px] text-[#1F2937] outline-none transition-colors focus:border-[#1F6E65] focus:bg-[#FFFFFF]"
            />

            <div className="mt-1 flex items-center justify-between text-[11px] text-[#4B5563]">
              <span>Thử nhập "4/10", "yếu kém" hoặc SĐT để kiểm thử bộ lọc an toàn.</span>
              <span>{draftText.trim().length} ký tự</span>
            </div>
          </section>

          {/* Hộp 3 chốt kiểm duyệt */}
          <GuardrailPanel guardrail={guardrail} hasContent={hasContent} />
        </div>

        {/* Footer cố định (Human-in-the-loop) */}
        <footer className="border-t border-[#E6E2D6] bg-[#FFFFFF] px-4 py-2 sm:px-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-[#4B5563]">
              Giáo viên duyệt cuối · Lưu cục bộ trên trình duyệt.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#E6E2D6] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937] cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleLogReminder}
                disabled={!canLogReminder}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#185850] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                {primaryActionLabel}
              </button>
            </div>
          </div>
        </footer>
      </aside>
    </div>
  );
}
