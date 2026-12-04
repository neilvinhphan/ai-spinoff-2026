import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellPlus,
  Check,
  CheckCircle2,
  Copy,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  defaultTemplateForSlip,
  evaluateMessageGuardrail,
  generateLocalAiSuggestion,
  MESSAGE_TEMPLATES,
} from '../localAi';
import { BATCH_INFO } from '../seedData';
import type { StudentSlip, TemplateKind } from '../types';
import { ModalShell } from './ModalShell';
import { StatusBadge } from './StatusBadge';

interface SlipDrawerProps {
  slip: StudentSlip | null;
  allSlips: readonly StudentSlip[];
  onClose: () => void;
  onRecordReminder: (studentId: string, snippet?: string) => void;
  onOpenParentSimulation: (studentId: string) => void;
  onNotify: (message: string, detail?: string) => void;
}

type ModalTab = 'summary' | 'message';

export function SlipDrawer({
  slip,
  allSlips,
  onClose,
  onRecordReminder,
  onOpenParentSimulation,
  onNotify,
}: SlipDrawerProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('summary');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateKind>('PENDING');
  const [draftText, setDraftText] = useState('');
  const [isAiOrigin, setIsAiOrigin] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slip) return;
    const defaultKind = defaultTemplateForSlip(slip);
    const tpl =
      MESSAGE_TEMPLATES.find((item) => item.kind === defaultKind) ??
      MESSAGE_TEMPLATES[0];
    setActiveTab('summary');
    setSelectedTemplate(defaultKind);
    setDraftText(tpl.build(slip));
    setIsAiOrigin(false);
    setGeneratingAi(false);
    setCopied(false);
  }, [slip?.id]);

  const guardrail = useMemo(() => {
    if (!slip) return { passed: true, issues: [] };
    return evaluateMessageGuardrail(draftText, slip, allSlips);
  }, [draftText, slip, allSlips]);

  if (!slip) return null;

  const nextAttempt = slip.reminderHistory.length + 1;

  const handleApplyTemplate = (kind: TemplateKind) => {
    const tpl = MESSAGE_TEMPLATES.find((item) => item.kind === kind);
    if (!tpl) return;
    setSelectedTemplate(kind);
    setDraftText(tpl.build(slip));
    setIsAiOrigin(false);
    setCopied(false);
  };

  const handleGenerateLocalAi = () => {
    setGeneratingAi(true);
    setCopied(false);
    window.setTimeout(() => {
      setDraftText(generateLocalAiSuggestion(slip));
      setIsAiOrigin(true);
      setGeneratingAi(false);
      onNotify(
        'Đã tạo gợi ý lời nhắn bằng AI cục bộ',
        'Giáo viên cần kiểm tra và chỉnh sửa trước khi sử dụng.',
      );
    }, 200);
  };

  const handleCopyMessage = async () => {
    if (!guardrail.passed || !draftText.trim()) return;
    try {
      await navigator.clipboard.writeText(draftText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = draftText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify('Đã sao chép lời nhắn vào bộ nhớ tạm');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <ModalShell
      isOpen={Boolean(slip)}
      onClose={onClose}
      title={slip.studentName}
      subtitle={`Lớp ${slip.className}, ${BATCH_INFO.batchName}, điểm ${slip.score.toFixed(1)}/${slip.maxScore}`}
      headerRight={<StatusBadge status={slip.status} compact />}
      maxWidthClass="max-w-[600px]"
      footer={
        <>
          {slip.status !== 'NOT_CREATED' ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenParentSimulation(slip.id);
              }}
              className="ed-btn-secondary"
            >
              <Smartphone
                className="h-4 w-4 text-[#2563EB]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Xem như phụ huynh</span>
            </button>
          ) : (
            <span />
          )}
          <button type="button" onClick={onClose} className="ed-btn-secondary">
            Đóng
          </button>
        </>
      }
    >
      {/* Clean 2-tab switch */}
      <div className="mb-5 flex gap-6 border-b border-[#E5E7EB]">
        <button
          type="button"
          onClick={() => setActiveTab('summary')}
          className={`relative cursor-pointer pb-2.5 text-[14px] transition-colors ${
            activeTab === 'summary'
              ? 'font-semibold text-[#0F172A]'
              : 'font-medium text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          Phiếu kết quả và lịch sử nhắc
          {activeTab === 'summary' ? (
            <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#2563EB]" />
          ) : null}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('message')}
          className={`relative cursor-pointer pb-2.5 text-[14px] transition-colors ${
            activeTab === 'message'
              ? 'font-semibold text-[#0F172A]'
              : 'font-medium text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          Mẫu lời nhắn và AI cục bộ
          {activeTab === 'message' ? (
            <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#2563EB]" />
          ) : null}
        </button>
      </div>

      {activeTab === 'summary' ? (
        <div className="space-y-5">
          <div>
            <div className="text-[13px] font-medium text-[#64748B]">
              Nhận xét của giáo viên
            </div>
            <p className="mt-1 text-[14px] leading-relaxed text-[#0F172A]">
              {slip.teacherNote}
            </p>
          </div>

          {slip.status === 'CONFIRMED' ? (
            <div className="border-l-2 border-[#16A34A] pl-4">
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="font-semibold text-[#15803D]">
                  Phản hồi từ phụ huynh
                </span>
                {slip.confirmedAt ? (
                  <span className="tabular-nums text-[#64748B]">
                    {slip.confirmedAt.replace(' · ', ', ')}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-[14px] leading-relaxed text-[#0F172A]">
                “{slip.parentMessage}”
              </p>
            </div>
          ) : null}

          <div className="border-t border-[#E5E7EB] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[14px] font-semibold text-[#0F172A]">
                Lịch sử nhắc ({slip.reminderHistory.length})
              </span>
              {slip.status === 'CREATED_PENDING' ? (
                <button
                  type="button"
                  onClick={() => onRecordReminder(slip.id, draftText)}
                  className="ed-btn-primary !min-h-[34px]"
                >
                  <BellPlus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Ghi nhận nhắc lần {nextAttempt}</span>
                </button>
              ) : null}
            </div>

            {slip.status === 'CREATED_PENDING' ? (
              <p className="mt-1 text-[13px] text-[#64748B]">
                Chỉ thêm mốc thời gian vào lịch sử, giữ nguyên trạng thái “Đã tạo phiếu – chưa xác nhận”.
              </p>
            ) : null}

            {slip.reminderHistory.length === 0 ? (
              <p className="mt-3 text-[13px] text-[#94A3B8]">
                Chưa có mốc nhắc nào được ghi nhận.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#E5E7EB] border-t border-[#E5E7EB]">
                {slip.reminderHistory.map((item) => (
                  <li key={item.id} className="py-2.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-[#0F172A]">
                        Nhắc lần {item.attempt}
                      </span>
                      <span className="tabular-nums text-[#64748B]">
                        {item.timestamp.replace(' · ', ', ')}
                      </span>
                    </div>
                    {item.snippet ? (
                      <p className="mt-0.5 line-clamp-1 text-[13px] text-[#64748B]">
                        {item.snippet}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {MESSAGE_TEMPLATES.map((tpl) => {
                const active = !isAiOrigin && selectedTemplate === tpl.kind;
                return (
                  <button
                    key={tpl.kind}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl.kind)}
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-[13px] font-medium transition-colors ${
                      active
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleGenerateLocalAi}
              disabled={generatingAi}
              className="ed-btn-secondary !min-h-[32px] border-[#2563EB]/40 text-[#2563EB]"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {generatingAi ? 'Đang tạo gợi ý...' : 'Gợi ý bằng AI cục bộ'}
              </span>
            </button>
          </div>

          <p className="text-[13px] text-[#475569]">
            <strong className="font-medium text-[#0F172A]">
              Gợi ý từ AI cục bộ – Giáo viên cần kiểm tra và chỉnh sửa trước khi dùng.
            </strong>
          </p>

          <textarea
            aria-label="Nội dung lời nhắn cho phụ huynh"
            rows={5}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            className="ed-input p-3 text-[14px] leading-relaxed"
          />

          {guardrail.issues.length === 0 ? (
            <p className="flex items-center gap-1.5 text-[13px] text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Đạt kiểm duyệt cục bộ về ngôn từ và chuẩn ngữ nghĩa Đề 08.</span>
            </p>
          ) : (
            <div className="space-y-1 border-l-2 border-[#D97706] pl-3 text-[13px] text-[#B45309]">
              {guardrail.issues.map((issue) => (
                <p key={issue.code} className="flex items-start gap-1.5">
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{issue.message}</span>
                </p>
              ))}
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={handleCopyMessage}
              disabled={!guardrail.passed || !draftText.trim()}
              className="ed-btn-primary"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Đã sao chép lời nhắn</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Sao chép lời nhắn</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
