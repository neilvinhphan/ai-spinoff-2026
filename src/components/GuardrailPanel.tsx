import { AlertTriangle, CheckCircle2, Circle, ShieldCheck } from 'lucide-react';
import type { GuardrailCheck } from '../types/tracker';
import { isGuardrailPassed } from '../utils/aiGuardrail';

interface GuardrailRowItem {
  key: keyof Pick<
    GuardrailCheck,
    'noSensitiveScoreExposed' | 'politeNeutralTone' | 'noRealContactInfo'
  >;
  label: string;
  passed: boolean;
}

export interface GuardrailPanelProps {
  guardrail: GuardrailCheck;
  hasContent: boolean;
}

export function GuardrailPanel({ guardrail, hasContent }: GuardrailPanelProps) {
  const passedAllGates = isGuardrailPassed(guardrail);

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

  return (
    <section className="rounded-2xl border border-[#E6E2D6] bg-[#FFFFFF] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563]">
            Kiểm duyệt đầu ra (3 chốt an toàn)
          </h3>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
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

      <ul className="mt-1.5 space-y-1">
        {guardrailRows.map((row) => {
          if (!hasContent) {
            return (
              <li
                key={row.key}
                className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F3F4F6] px-2.5 py-1 text-[11px] text-[#4B5563]"
              >
                <Circle
                  className="h-3.5 w-3.5 shrink-0 text-[#4B5563]"
                  aria-hidden="true"
                />
                <span className="font-medium text-[#4B5563]">{row.label}</span>
              </li>
            );
          }

          return (
            <li
              key={row.key}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1 text-[11px] ${
                row.passed
                  ? 'border-[#A7F3D0] bg-[#ECFDF5]/60'
                  : 'border-[#FECACA] bg-[#FEF2F2]'
              }`}
            >
              {row.passed ? (
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#047857]"
                  aria-hidden="true"
                />
              ) : (
                <AlertTriangle
                  className="h-3.5 w-3.5 shrink-0 text-[#B91C1C]"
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
          className="mt-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-2.5 text-xs text-[#B91C1C]"
        >
          <p className="font-semibold">Cảnh báo chặn duyệt mù — chi tiết cần điều chỉnh:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {guardrail.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
