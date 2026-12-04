import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, Sparkles, X } from 'lucide-react';
import { useTracker } from '../TrackerContext';
import type { MessageTone, ReminderScenario } from '../types';
import {
  getDefaultTemplate,
  GUARDRAIL_DEMO_VIOLATION_TEXT,
  isGuardrailPassed,
  refineMessageWithFallback,
  renderTemplate,
  runGuardrailCheck,
  SCENARIO_OPTIONS,
  TONE_OPTIONS,
} from '../utils/localAiSuggestion';
import { STATUS_META } from '../utils/statusMeta';
import { GuardrailBox } from './GuardrailBox';

interface SlipDetailDrawerProps {
  slipId: string | null;
  onClose: () => void;
}

export function SlipDetailDrawer({ slipId, onClose }: SlipDetailDrawerProps) {
  const { state, logReminder, createMockSlip } = useTracker();

  const slip = useMemo(
    () => state.slips.find((s) => s.id === slipId) ?? null,
    [state.slips, slipId]
  );
  const student = useMemo(
    () => state.students.find((s) => s.id === slip?.studentId) ?? null,
    [state.students, slip]
  );
  const batch = useMemo(
    () => state.batches.find((b) => b.id === slip?.batchId) ?? null,
    [state.batches, slip]
  );

  const [scenario, setScenario] = useState<ReminderScenario>('REMIND_1');
  const [tone, setTone] = useState<MessageTone>('neutral');
  const [teacherNote, setTeacherNote] = useState('');
  const [draftText, setDraftText] = useState('');
  const [variantIndex, setVariantIndex] = useState(0);
  const [isRefining, setIsRefining] = useState(false);
  const [forceOfflineDemo, setForceOfflineDemo] = useState(false);
  const [traceLabel, setTraceLabel] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slip || !student || !batch) return;
    const defaultScenario: ReminderScenario =
      slip.status === 'CONFIRMED'
        ? 'THANK_YOU'
        : slip.reminderCount >= 1
        ? 'REMIND_2'
        : 'REMIND_1';
    setScenario(defaultScenario);
    setTone('neutral');
    setTeacherNote('');
    setVariantIndex(0);
    setTraceLabel(null);
    setCopied(false);
    setDraftText(
      renderTemplate(getDefaultTemplate(defaultScenario, 'neutral', 0), {
        studentName: student.fullName,
        parentName: student.parentName,
        examTitle: batch.title,
      })
    );
  }, [slip?.id, slip?.status, student?.id, batch?.id]);

  useEffect(() => {
    if (!slipId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slipId, onClose]);

  const guardrail = useMemo(() => runGuardrailCheck(draftText), [draftText]);
  const passedAll = isGuardrailPassed(guardrail);
  const hasContent = draftText.trim().length > 0;
  const canConfirm = hasContent && passedAll && slip?.status !== 'NOT_CREATED';

  if (!slip || !student || !batch) return null;

  const statusMeta = STATUS_META[slip.status];

  const isScenarioDisabled = (opt: ReminderScenario) => {
    if (slip.status === 'CONFIRMED') return opt !== 'THANK_YOU';
    return opt === 'THANK_YOU';
  };

  const applyTemplate = (nextScenario: ReminderScenario, nextTone: MessageTone) => {
    setDraftText(
      renderTemplate(getDefaultTemplate(nextScenario, nextTone, 0), {
        studentName: student.fullName,
        parentName: student.parentName,
        examTitle: batch.title,
      })
    );
    setTraceLabel(null);
  };

  const handleRefine = async () => {
    setIsRefining(true);
    const result = await refineMessageWithFallback({
      studentName: student.fullName,
      parentName: student.parentName,
      examTitle: batch.title,
      scenario,
      tone,
      currentDraft: draftText,
      teacherNote: teacherNote.trim() || undefined,
      parentMessage: slip.parentMessage,
      variantIndex,
      forceOffline: forceOfflineDemo,
    });
    setDraftText(result.text);
    setVariantIndex(result.variantIndex);
    setTraceLabel(
      result.source === 'ai-api'
        ? `Nguồn: Gemini Proxy (${result.model ?? 'gemini-2.5-flash'}) · ${result.latencyMs ?? 0}ms`
        : 'Nguồn: Bộ mẫu cục bộ (hoạt động ngoại tuyến, không lệ thuộc API)'
    );
    setIsRefining(false);
  };

  const handleCopy = async () => {
    if (!hasContent || !passedAll) return;
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-[#1C1917]/35" onClick={onClose} aria-hidden="true" />

      <aside className="ts-enter relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[#E5E1D8] bg-[#FFFFFF] shadow-2xl">
        {/* Clean Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E1D8] px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-semibold text-[#1C1917]">{student.fullName}</h2>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium">
                <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} />
                <span className={statusMeta.textClass}>{statusMeta.label}</span>
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#78716C] tabular-nums">
              {student.code} · PIN riêng {student.accessPin} · {student.parentName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng ngăn kéo"
            className="rounded p-1.5 text-[#78716C] hover:bg-[#F3F1EB] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Hairline-divided editorial sections (zero nested cards) */}
        <div className="flex-1 divide-y divide-[#E5E1D8] overflow-y-auto px-6">
          {slip.status === 'NOT_CREATED' ? (
            <div className="py-12 text-center">
              <p className="text-base font-medium text-[#1C1917]">
                Học sinh này chưa có phiếu kết quả.
              </p>
              <p className="mt-1.5 text-sm text-[#78716C]">
                Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc.
              </p>
              <button
                type="button"
                onClick={() => createMockSlip(slip.id)}
                className="ts-btn-primary mt-5"
              >
                Tạo phiếu kết quả
              </button>
            </div>
          ) : (
            <>
              {/* Section 1: Result & Parent Message */}
              <div className="space-y-2.5 py-5">
                <p className="text-[13px] font-medium text-[#78716C]">
                  {batch.title} ({batch.gradedAt})
                </p>
                <p className="text-base font-semibold text-[#1C1917]">{slip.scoreSummary}</p>
                {slip.teacherStrengths && (
                  <p className="text-sm leading-relaxed text-[#57534E]">
                    <span className="font-medium text-[#1C1917]">Điểm tốt:</span>{' '}
                    {slip.teacherStrengths}
                  </p>
                )}
                {slip.status === 'CONFIRMED' && slip.parentMessage && (
                  <blockquote className="mt-3 border-l-2 border-[#1F6E65] pl-3.5 text-sm italic text-[#1C1917]">
                    “{slip.parentMessage}”
                    <span className="mt-0.5 block text-[13px] not-italic text-[#78716C]">
                      Lời nhắn phụ huynh lúc {slip.confirmedAt}
                    </span>
                  </blockquote>
                )}
              </div>

              {/* Section 2: Message Composer & Guardrail */}
              <div className="space-y-4 py-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-[6px] border border-[#DCD7CC] bg-[#FAF9F6] p-0.5">
                    {SCENARIO_OPTIONS.map((opt) => {
                      const disabled = isScenarioDisabled(opt.value);
                      const active = scenario === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={disabled}
                          onClick={() => {
                            setScenario(opt.value);
                            applyTemplate(opt.value, tone);
                          }}
                          className={`rounded-[4px] px-2.5 py-1 text-[13px] font-medium transition-colors ${
                            disabled
                              ? 'cursor-not-allowed text-[#A8A29E]'
                              : active
                              ? 'bg-[#1C1917] text-white cursor-pointer'
                              : 'text-[#57534E] hover:text-[#1C1917] cursor-pointer'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {TONE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setTone(opt.value);
                          applyTemplate(scenario, opt.value);
                        }}
                        className={`rounded-[4px] px-2 py-1 text-[13px] font-medium cursor-pointer ${
                          tone === opt.value
                            ? 'bg-[#EFECE4] text-[#1C1917]'
                            : 'text-[#78716C] hover:text-[#1C1917]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="ai-note" className="mb-1.5 block text-[13px] font-medium text-[#57534E]">
                    Ý dặn thêm cho gợi ý (tùy chọn)
                  </label>
                  <input
                    id="ai-note"
                    type="text"
                    value={teacherNote}
                    onChange={(e) => setTeacherNote(e.target.value)}
                    placeholder="VD: Nhắc con cuối tuần ôn lại phần đổi đơn vị đo..."
                    className="ts-input"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={isRefining}
                    onClick={handleRefine}
                    className="ts-btn-secondary"
                  >
                    <Sparkles className="h-4 w-4 text-[#1F6E65]" />
                    {isRefining ? 'Đang gợi ý...' : 'Gợi ý & tinh chỉnh lời nhắn'}
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTemplate(scenario, tone)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {hasContent && !passedAll ? 'Làm sạch về mẫu an toàn' : 'Dùng lại mẫu gốc'}
                  </button>
                </div>

                {traceLabel && <p className="text-[13px] text-[#78716C]">{traceLabel}</p>}

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="drawer-draft" className="text-[13px] font-medium text-[#57534E]">
                      Nội dung giáo viên duyệt cuối
                    </label>
                    <button
                      type="button"
                      disabled={!hasContent || !passedAll}
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-[#57534E] hover:text-[#1C1917] disabled:opacity-40 cursor-pointer"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'Đã sao chép' : 'Sao chép'}
                    </button>
                  </div>
                  <textarea
                    id="drawer-draft"
                    rows={4}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    className="ts-input resize-none"
                  />
                </div>

                <GuardrailBox guardrail={guardrail} hasContent={hasContent} />

                {/* Discreet Demo Controls */}
                <details className="pt-1 text-[13px] text-[#78716C]">
                  <summary className="cursor-pointer font-medium hover:text-[#1C1917]">
                    Công cụ kiểm thử an toàn &amp; chế độ ngoại tuyến (Demo)
                  </summary>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDraftText(GUARDRAIL_DEMO_VIOLATION_TEXT);
                        setTraceLabel(null);
                      }}
                      className="ts-btn-secondary min-h-[34px] px-3 py-1 text-[13px] text-[#B91C1C]"
                    >
                      Chèn văn bản vi phạm (test 3 chốt)
                    </button>
                    <button
                      type="button"
                      aria-pressed={forceOfflineDemo}
                      onClick={() => setForceOfflineDemo((v) => !v)}
                      className={`ts-btn-secondary min-h-[34px] px-3 py-1 text-[13px] ${
                        forceOfflineDemo ? 'border-[#1C1917] bg-[#F3F1EB] font-semibold' : ''
                      }`}
                    >
                      {forceOfflineDemo ? 'Đang bật chế độ ngoại tuyến' : 'Thử fallback ngoại tuyến'}
                    </button>
                  </div>
                </details>
              </div>

              {/* Section 3: Reminder Log */}
              {slip.reminderLogs.length > 0 && (
                <div className="space-y-3 py-5">
                  <p className="text-[13px] font-medium text-[#57534E]">
                    Lịch sử nhắc ({slip.reminderLogs.length})
                  </p>
                  <div className="divide-y divide-[#E5E1D8]">
                    {slip.reminderLogs.map((log) => (
                      <div key={log.id} className="py-3 first:pt-0">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="font-medium text-[#1C1917]">
                            {log.scenario === 'THANK_YOU'
                              ? 'Cảm ơn (mẫu)'
                              : `Mô phỏng nhắc lần ${log.round}`}
                          </span>
                          <span className="text-[#78716C] tabular-nums">{log.timestamp}</span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[#57534E]">{log.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Flat Footer */}
        {slip.status !== 'NOT_CREATED' && (
          <div className="flex items-center justify-between gap-3 border-t border-[#E5E1D8] bg-[#FAF9F6] px-6 py-4">
            <span className="text-[13px] text-[#78716C]">Lưu cục bộ · Không gửi tin thật</span>
            <button
              type="button"
              disabled={!canConfirm}
              onClick={() => {
                logReminder(slip.id, { message: draftText, scenario, tone });
                onClose();
              }}
              className="ts-btn-primary"
            >
              {scenario === 'THANK_YOU'
                ? 'Ghi nhận lời cảm ơn'
                : `Ghi nhận nhắc lần ${slip.reminderCount + 1}`}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
