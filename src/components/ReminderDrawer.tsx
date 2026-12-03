import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Copy,
  MessageSquareText,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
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
  GuardrailCheck,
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

export interface LogReminderPayload {
  message: string;
  scenario: ReminderScenario;
  tone: MessageTone;
  guardrail: GuardrailCheck;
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

function getSourceBannerText(
  source: 'ai-api' | 'local-fallback',
  fallbackReason?: RefineFallbackReason,
): string {
  if (source === 'ai-api') {
    return 'Đã tinh chỉnh bằng AI — vui lòng kiểm tra lại trước khi ghi nhận.';
  }
  if (fallbackReason === 'timeout') {
    return 'Đang dùng bộ mẫu cục bộ (Offline-safe) · Tự động chuyển sau 4 giây.';
  }
  return 'Đang dùng bộ mẫu cục bộ (Offline-safe)';
}

interface GuardrailRowItem {
  key: keyof Pick<
    GuardrailCheck,
    'noSensitiveScoreExposed' | 'politeNeutralTone' | 'noRealContactInfo'
  >;
  label: string;
  passed: boolean;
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

  const [scenario, setScenario] = useState<ReminderScenario>('REMIND_1');
  const [tone, setTone] = useState<MessageTone>('neutral');
  const [draftText, setDraftText] = useState('');
  const [variantIndex, setVariantIndex] = useState(0);
  const [isRefining, setIsRefining] = useState(false);
  const [refineMeta, setRefineMeta] = useState<{
    source: 'ai-api' | 'local-fallback';
    fallbackReason?: RefineFallbackReason;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [localSuccessNotice, setLocalSuccessNotice] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const guardrail = useMemo(() => runGuardrailCheck(draftText), [draftText]);
  const passedAllGates = isGuardrailPassed(guardrail);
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
    setLocalSuccessNotice(null);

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
    setLocalSuccessNotice(null);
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
    setLocalSuccessNotice(null);
  };

  const handleAiRefine = async () => {
    if (isRefining) {
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsRefining(true);
    setLocalSuccessNotice(null);

    const result = await refineReminderMessage({
      studentName: slip.studentName,
      examTitle,
      parentName: slip.parentName,
      scenario,
      tone,
      currentDraft: draftText,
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
      guardrail,
    });

    const feedbackText =
      scenario === 'THANK_YOU' && slip.status === 'CONFIRMED'
        ? 'Đã ghi nhận mô phỏng lời cảm ơn (không gửi tin thật)'
        : `Đã ghi nhận mô phỏng nhắc lần ${nextReminderCount} (không gửi tin thật)`;

    if (onNotify) {
      onNotify(feedbackText);
      onClose();
      return;
    }

    setLocalSuccessNotice(feedbackText);
  };

  const guardrailRows: readonly GuardrailRowItem[] = [
    {
      key: 'noSensitiveScoreExposed',
      label: 'Không tự động lộ điểm số nhạy cảm',
      passed: guardrail.noSensitiveScoreExposed,
    },
    {
      key: 'politeNeutralTone',
      label: 'Giọng văn trung lập, không gây áp lực',
      passed: guardrail.politeNeutralTone,
    },
    {
      key: 'noRealContactInfo',
      label: 'Không chứa SĐT, email hoặc đường dẫn thật',
      passed: guardrail.noRealContactInfo,
    },
  ];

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
        <header className="border-b border-[#E6E2D6] bg-[#FFFFFF] px-4 py-3.5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1F6E65]/10 text-[#1F6E65]">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id={titleId} className="text-base font-semibold text-[#1F2937] sm:text-lg">
                  Soạn lời nhắn &amp; Kiểm duyệt AI
                </h2>
                <p className="mt-0.5 text-xs text-[#4B5563]">
                  Chế độ mô phỏng · Không tự động gửi tin nhắn thật. Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng khung soạn lời nhắn"
              className="rounded-xl border border-[#E6E2D6] bg-[#FFFFFF] p-2 text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Nội dung cuộn */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          {/* Thẻ thông tin học sinh */}
          <section className="rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#1F2937]">
                    {slip.studentName}
                  </span>
                  <span className="rounded-md bg-[#F7F5EE] px-2 py-0.5 text-xs font-medium text-[#4B5563]">
                    {slip.studentCode}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#4B5563]">
                  {slip.parentName} · {batch.title} ({batch.gradedAt})
                </p>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${statusBadge.className}`}
              >
                {statusBadge.label}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#E6E2D6]/70 pt-2.5 text-xs text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                Đã mô phỏng nhắc: <strong className="text-[#1F2937]">{slip.reminderCount}</strong> lần
              </span>
              {slip.lastRemindedAt ? (
                <span>Gần nhất: {slip.lastRemindedAt}</span>
              ) : null}
            </div>
          </section>

          {/* Kịch bản & Giọng văn */}
          <section className="space-y-3 rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
                1. Chọn kịch bản lời nhắn
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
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
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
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
            </div>

            <div className="border-t border-[#E6E2D6]/70 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
                  2. Giọng văn &amp; Tinh chỉnh nhanh
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {TONE_OPTIONS.map((option) => {
                    const active = tone === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleSelectTone(option.value)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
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

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={handleAiRefine}
                    disabled={isRefining}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E65] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#185850] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {isRefining ? 'Đang tinh chỉnh lời nhắn...' : 'AI tinh chỉnh lời nhắn'}
                  </button>

                  <button
                    type="button"
                    onClick={handleInsertViolationDemo}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-red-100/70 sm:w-auto cursor-pointer"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Thử chèn lỗi để test Guardrail
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetToTemplate}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937] sm:w-auto cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Khôi phục mẫu gốc
                </button>
              </div>

              {refineMeta ? (
                <p
                  aria-live="polite"
                  className="mt-2.5 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-1.5 text-xs text-[#4B5563]"
                >
                  {getSourceBannerText(refineMeta.source, refineMeta.fallbackReason)}
                </p>
              ) : null}
            </div>
          </section>

          {/* Ô soạn thảo Human-in-the-loop */}
          <section className="rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={textareaId}
                className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]"
              >
                3. Nội dung lời nhắn (Giáo viên duyệt &amp; sửa trực tiếp)
              </label>
              <button
                type="button"
                onClick={handleCopyText}
                disabled={!canCopyText}
                title={copyDisabledTitle}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E6E2D6] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                    Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Sao chép
                  </>
                )}
              </button>
            </div>

            <textarea
              id={textareaId}
              rows={5}
              value={draftText}
              onChange={(event) => {
                setDraftText(event.target.value);
                setLocalSuccessNotice(null);
              }}
              placeholder="Nhập hoặc chọn mẫu lời nhắn nhắc phụ huynh..."
              className="mt-2.5 w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/40 p-3 text-sm leading-relaxed text-[#1F2937] outline-none transition-colors focus:border-[#1F6E65] focus:bg-[#FFFFFF]"
            />

            <div className="mt-1.5 flex items-center justify-between text-xs text-[#4B5563]">
              <span>Thử nhập "4/10", "yếu kém" hoặc SĐT để kiểm thử bộ lọc an toàn.</span>
              <span>{draftText.trim().length} ký tự</span>
            </div>
          </section>

          {/* Hộp 3 chốt kiểm duyệt */}
          <section className="rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
                  Kiểm duyệt đầu ra (3 chốt an toàn)
                </h3>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  !hasContent
                    ? 'bg-[#F3F4F6] text-[#4B5563]'
                    : passedAllGates
                      ? 'bg-[#ECFDF5] text-[#047857]'
                      : 'bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                {!hasContent
                  ? 'Chưa có nội dung'
                  : passedAllGates
                    ? 'Đạt 3/3 tiêu chí'
                    : 'Cần chỉnh sửa trước khi ghi nhận'}
              </span>
            </div>

            <ul className="mt-3 space-y-2">
              {guardrailRows.map((row) => {
                if (!hasContent) {
                  return (
                    <li
                      key={row.key}
                      className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] px-3 py-2 text-xs text-[#4B5563]"
                    >
                      <Circle
                        className="h-4 w-4 shrink-0 text-[#4B5563]"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[#4B5563]">{row.label}</span>
                    </li>
                  );
                }

                return (
                  <li
                    key={row.key}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs ${
                      row.passed
                        ? 'border-[#A7F3D0] bg-[#ECFDF5]/60'
                        : 'border-[#FECACA] bg-[#FEF2F2]'
                    }`}
                  >
                    {row.passed ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#047857]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="h-4 w-4 shrink-0 text-[#B91C1C]"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={
                        row.passed
                          ? 'font-medium text-[#047857]'
                          : 'font-semibold text-[#B91C1C]'
                      }
                    >
                      {row.label}
                    </span>
                  </li>
                );
              })}
            </ul>

            {guardrail.warnings.length > 0 ? (
              <div
                aria-live="polite"
                className="mt-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]"
              >
                <p className="font-semibold">Cảnh báo chặn duyệt mù — chi tiết cần điều chỉnh:</p>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  {guardrail.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          {localSuccessNotice ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#047857]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{localSuccessNotice}</span>
            </div>
          ) : null}
        </div>

        {/* Footer cố định (Human-in-the-loop) */}
        <footer className="border-t border-[#E6E2D6] bg-[#FFFFFF] px-4 py-3.5 sm:px-6">
          <p className="mb-2.5 text-xs text-[#4B5563]">
            Giáo viên là người duyệt cuối · Thao tác chỉ lưu lịch sử mô phỏng cục bộ trên trình duyệt.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E6E2D6] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F7F5EE] hover:text-[#1F2937]"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={handleLogReminder}
              disabled={!canLogReminder}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F6E65] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#185850] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              {primaryActionLabel}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}
