import { useEffect, useId, useMemo, useState } from 'react';
import { BellRing, ClipboardCheck, ShieldAlert, X } from 'lucide-react';
import {
  getTemplateByScenarioAndTone,
  renderMessageTemplate,
  TONE_OPTIONS,
} from '../data/messageTemplates';
import type { GradingBatch, MessageTone, StudentSlip } from '../types/tracker';
import { isGuardrailPassed, runGuardrailCheck } from '../utils/aiGuardrail';
import { GuardrailPanel } from './GuardrailPanel';

interface BatchReminderModalProps {
  isOpen: boolean;
  slips: StudentSlip[];
  batch: GradingBatch;
  onClose: () => void;
  onConfirm: (payload: {
    studentIds: string[];
    messageTemplate: string;
    tone: MessageTone;
  }) => void;
}

export function BatchReminderModal({
  isOpen,
  slips,
  batch,
  onClose,
  onConfirm,
}: BatchReminderModalProps) {
  const titleId = useId();
  const [tone, setTone] = useState<MessageTone>('neutral');
  const [templateText, setTemplateText] = useState('');

  const hasSecondRound = slips.some((slip) => slip.reminderCount >= 1);
  const scenario = hasSecondRound ? 'REMIND_2' : 'REMIND_1';

  useEffect(() => {
    if (!isOpen) return;
    const defaultTone: MessageTone = 'neutral';
    setTone(defaultTone);
    const tpl = getTemplateByScenarioAndTone(scenario, defaultTone);
    setTemplateText(tpl.content);
  }, [isOpen, scenario]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const sampleSlip = slips[0];
  const samplePreview = useMemo(() => {
    if (!sampleSlip) return templateText;
    return renderMessageTemplate(templateText, {
      studentName: sampleSlip.studentName,
      parentName: sampleSlip.parentName,
      examTitle: batch.title,
    });
  }, [templateText, sampleSlip, batch.title]);

  const guardrail = useMemo(() => runGuardrailCheck(samplePreview), [samplePreview]);
  const passedAllGates = isGuardrailPassed(guardrail);
  const hasContent = templateText.trim().length > 0;
  const canSubmit = hasContent && passedAllGates && slips.length > 0;

  if (!isOpen || slips.length === 0) return null;

  const handleToneChange = (nextTone: MessageTone) => {
    setTone(nextTone);
    const tpl = getTemplateByScenarioAndTone(scenario, nextTone);
    setTemplateText(tpl.content);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2937]/45 p-4 backdrop-blur-[1px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="animate-tlcb-modal flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#E6E2D6] bg-[#F7F5EE] text-[#1F2937] shadow-2xl">
        {/* Header */}
        <header className="flex items-start justify-between gap-3 border-b border-[#E6E2D6] bg-white px-5 py-3.5">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F6E65]/10 text-[#1F6E65]">
              <BellRing className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 id={titleId} className="text-sm font-bold text-[#1F2937] sm:text-base">
                Mô phỏng nhắc hàng loạt ({slips.length} phiếu chờ xác nhận)
              </h2>
              <p className="mt-0.5 text-[11px] text-[#4B5563]">
                Chế độ mô phỏng cục bộ · Không gửi Zalo/SMS/Email thật. Đã tạo phiếu không đồng
                nghĩa với đã gửi hay đã đọc.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại nhắc hàng loạt"
            className="rounded-lg border border-[#E6E2D6] bg-white p-1.5 text-[#4B5563] hover:bg-[#F7F5EE] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable body */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-3.5">
          {/* Danh sách người nhận */}
          <section className="rounded-xl border border-[#E6E2D6] bg-white p-3">
            <p className="text-xs font-semibold text-[#1F2937]">
              Danh sách phiếu được ghi nhận nhắc ({slips.length}):
            </p>
            <div className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
              {slips.map((slip) => (
                <span
                  key={slip.id}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6E2D6] bg-[#F7F5EE] px-2 py-0.5 text-[11px] font-medium text-[#1F2937] tabular-nums"
                >
                  <span>{slip.studentName}</span>
                  <span className="text-[#4B5563]">(lần {slip.reminderCount + 1})</span>
                </span>
              ))}
            </div>
          </section>

          {/* Giọng văn & Mẫu tin */}
          <section className="space-y-2.5 rounded-xl border border-[#E6E2D6] bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1F2937]">
                Mẫu lời nhắn áp dụng chung (kiểm duyệt 3 chốt)
              </span>
              <div className="flex items-center gap-1.5">
                {TONE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleToneChange(option.value)}
                    className={`rounded-lg border px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                      tone === option.value
                        ? 'border-[#1F6E65] bg-[#1F6E65]/10 text-[#1F6E65]'
                        : 'border-[#E6E2D6] bg-white text-[#4B5563] hover:text-[#1F2937]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={4}
              value={templateText}
              onChange={(event) => setTemplateText(event.target.value)}
              className="w-full rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/50 p-2.5 text-xs leading-relaxed text-[#1F2937] focus:border-[#1F6E65] focus:bg-white focus:outline-none"
            />

            {sampleSlip ? (
              <div className="rounded-xl border border-[#E6E2D6] bg-[#F7F5EE]/70 p-2.5 text-xs">
                <p className="font-semibold text-[#1F6E65]">
                  Xem trước cho {sampleSlip.studentName}:
                </p>
                <p className="mt-1 leading-relaxed text-[#1F2937]">{samplePreview}</p>
              </div>
            ) : null}
          </section>

          {/* Guardrail 3 chốt an toàn */}
          <GuardrailPanel guardrail={guardrail} hasContent={hasContent} />

          {!passedAllGates ? (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Cần sửa nội dung đạt đủ 3 chốt an toàn trước khi xác nhận ghi nhận.</span>
            </p>
          ) : null}
        </div>

        {/* Footer */}
        <footer className="flex flex-col-reverse gap-2 border-t border-[#E6E2D6] bg-white px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[11px] text-[#4B5563]">
            Giáo viên duyệt cuối · Lưu cục bộ vào Nhật ký từng phiếu.
          </span>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-xl border border-[#E6E2D6] bg-white px-4 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#F7F5EE] cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={!canSubmit}
              data-testid="confirm-batch-reminder-btn"
              onClick={() => {
                onConfirm({
                  studentIds: slips.map((s) => s.id),
                  messageTemplate: templateText,
                  tone,
                });
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#185850] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              <span>Ghi nhận mô phỏng nhắc ({slips.length} phiếu)</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
