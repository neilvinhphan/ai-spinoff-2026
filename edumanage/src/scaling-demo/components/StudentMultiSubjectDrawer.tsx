import { useEffect, useMemo, useState } from 'react';
import { BellPlus, Check, Copy } from 'lucide-react';
import { ModalShell } from '../../module/components/ModalShell';
import { StatusBadge } from '../../module/components/StatusBadge';
import { SUBJECT_CLASSES_10A1 } from '../mockScalingData';
import type { HomeroomStudent, SubjectClassInfo } from '../types';
import {
  buildConsolidatedHomeroomMessage,
  computeSlipMetrics,
} from '../useScalingDemoStore';

interface StudentMultiSubjectDrawerProps {
  student: HomeroomStudent | null;
  onClose: () => void;
  onRecordSingleReminder: (studentId: string, slipId: string) => void;
  onRecordConsolidatedReminder: (studentId: string) => void;
  onNotify: (message: string, detail?: string) => void;
}

type ProfileTab = 'subjects' | 'consolidated';

export function StudentMultiSubjectDrawer({
  student,
  onClose,
  onRecordSingleReminder,
  onRecordConsolidatedReminder,
  onNotify,
}: StudentMultiSubjectDrawerProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>('subjects');
  const [consolidatedDraft, setConsolidatedDraft] = useState('');
  const [copied, setCopied] = useState(false);

  const subjectMap = useMemo(
    () => new Map<string, SubjectClassInfo>(SUBJECT_CLASSES_10A1.map((s) => [s.id, s])),
    [],
  );

  useEffect(() => {
    if (!student) return;
    setActiveTab('subjects');
    setConsolidatedDraft(buildConsolidatedHomeroomMessage(student));
    setCopied(false);
  }, [student?.id]);

  if (!student) return null;

  const metrics = computeSlipMetrics(student.subjectSlips);

  const handleCopy = async () => {
    if (!consolidatedDraft.trim()) return;
    try {
      await navigator.clipboard.writeText(consolidatedDraft);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = consolidatedDraft;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify('Đã sao chép lời nhắn nhắc gộp đa môn');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <ModalShell
      isOpen={Boolean(student)}
      onClose={onClose}
      title={student.studentName}
      subtitle={`Lớp chủ nhiệm 10A1, đã xác nhận ${metrics.confirmedSlips} trên ${metrics.createdSlips} phiếu (${metrics.confirmationRate}%)`}
      maxWidthClass="max-w-[660px]"
      footer={
        <>
          <span className="text-[13px] text-[#64748B]">
            Tổng hợp phiếu phản hồi từ {student.subjectSlips.length} giáo viên bộ môn
          </span>
          <button type="button" onClick={onClose} className="ed-btn-secondary">
            Đóng
          </button>
        </>
      }
    >
      <div className="mb-5 flex gap-6 border-b border-[#E5E7EB]">
        <button
          type="button"
          onClick={() => setActiveTab('subjects')}
          className={`relative cursor-pointer pb-2.5 text-[14px] transition-colors ${
            activeTab === 'subjects'
              ? 'font-semibold text-[#0F172A]'
              : 'font-medium text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          Phiếu từ 4 giáo viên bộ môn
          {activeTab === 'subjects' ? (
            <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#2563EB]" />
          ) : null}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('consolidated')}
          className={`relative cursor-pointer pb-2.5 text-[14px] transition-colors ${
            activeTab === 'consolidated'
              ? 'font-semibold text-[#0F172A]'
              : 'font-medium text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          Soạn nhắc gộp đa môn
          {metrics.pendingSlips > 0 ? (
            <span className="tabular-nums ml-1.5 text-[13px] font-semibold text-[#B45309]">
              ({metrics.pendingSlips})
            </span>
          ) : null}
          {activeTab === 'consolidated' ? (
            <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#2563EB]" />
          ) : null}
        </button>
      </div>

      {activeTab === 'subjects' ? (
        <div className="divide-y divide-[#E5E7EB]">
          {student.subjectSlips.map((slip) => {
            const subject = subjectMap.get(slip.subjectClassId);
            return (
              <div key={slip.slipId} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="font-display text-[15px] font-semibold text-[#0F172A]">
                      {subject?.subjectName ?? 'Môn học'}
                    </span>
                    <span className="ml-2 text-[13px] text-[#64748B]">
                      {subject?.teacherName}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="tabular-nums text-[15px] font-bold text-[#0F172A]">
                      {slip.score.toFixed(1)}
                      <span className="font-normal text-[#94A3B8]">/{slip.maxScore}</span>
                    </span>
                    <StatusBadge status={slip.status} compact />
                  </div>
                </div>

                <p className="mt-1.5 text-[13px] leading-relaxed text-[#334155]">
                  {slip.teacherNote}
                </p>

                {slip.status === 'CONFIRMED' && slip.parentMessage ? (
                  <p className="mt-2 border-l-2 border-[#16A34A] pl-3 text-[13px] text-[#0F172A]">
                    “{slip.parentMessage}”{' '}
                    {slip.confirmedAt ? (
                      <span className="tabular-nums text-[#64748B]">
                        ({slip.confirmedAt.replace(' · ', ', ')})
                      </span>
                    ) : null}
                  </p>
                ) : slip.status === 'CREATED_PENDING' ? (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                    <span className="tabular-nums text-[#64748B]">
                      Đã nhắc {slip.reminderCount} lần
                      {slip.lastReminderAt
                        ? ` (${slip.lastReminderAt.replace(' · ', ', ')})`
                        : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRecordSingleReminder(student.id, slip.slipId)}
                      className="ed-link-action font-medium text-[#2563EB]"
                    >
                      <BellPlus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Ghi nhận nhắc môn này</span>
                    </button>
                  </div>
                ) : (
                  <p className="mt-1.5 text-[13px] text-[#94A3B8]">
                    Giáo viên bộ môn chưa xuất phiếu (không tính vào tỷ lệ xác nhận).
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-[13px] leading-relaxed text-[#475569]">
            Giáo viên chủ nhiệm gom toàn bộ các môn chưa xác nhận vào{' '}
            <strong className="font-medium text-[#0F172A]">một lời nhắn duy nhất</strong>{' '}
            thay vì từng giáo viên bộ môn nhắn rời rạc.{' '}
            <strong className="font-medium text-[#0F172A]">
              Gợi ý tổng hợp cục bộ – Giáo viên cần kiểm tra và chỉnh sửa trước khi dùng.
            </strong>
          </p>

          <textarea
            aria-label="Nội dung tin nhắn nhắc gộp đa môn"
            rows={7}
            value={consolidatedDraft}
            onChange={(e) => setConsolidatedDraft(e.target.value)}
            className="ed-input p-3 text-[14px] leading-relaxed"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleCopy} className="ed-btn-secondary">
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#15803D]" strokeWidth={1.75} aria-hidden="true" />
                  <span>Đã sao chép</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Sao chép lời nhắn gộp</span>
                </>
              )}
            </button>

            {metrics.pendingSlips > 0 ? (
              <button
                type="button"
                onClick={() => onRecordConsolidatedReminder(student.id)}
                className="ed-btn-primary"
              >
                <BellPlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Ghi nhận nhắc gộp ({metrics.pendingSlips} môn)</span>
              </button>
            ) : null}
          </div>
        </div>
      )}
    </ModalShell>
  );
}
