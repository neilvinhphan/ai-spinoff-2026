import { AlertTriangle, CheckCircle2, Circle, ShieldAlert, ShieldCheck } from 'lucide-react';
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
  onInsertViolationDemo?: () => void;
}

export function GuardrailPanel({
  guardrail,
  hasContent,
  onInsertViolationDemo,
}: GuardrailPanelProps) {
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
    <section className="rounded-2xl border border-[#E6E2D6]/75 bg-white p-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-[#1F6E65]" aria-hidden="true" />
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
            Kiểm tra nội dung
          </h3>
        </div>

        <div className="flex items-center gap-2.5">
          {onInsertViolationDemo ? (
            <button
              type="button"
              onClick={onInsertViolationDemo}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B91C1C] underline-offset-2 transition-colors hover:text-[#991B1B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/30 cursor-pointer"
            >
              <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Thử mẫu lỗi</span>
            </button>
          ) : null}

          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
              !hasContent
                ? 'bg-stone-100 text-slate-500'
                : passedAllGates
                  ? 'bg-[#ECFDF5] text-[#047857]'
                  : 'bg-[#FEF2F2] text-[#B91C1C]'
            }`}
          >
            {!hasContent
              ? 'Chưa có nội dung'
              : passedAllGates
                ? 'Đạt 3/3 tiêu chí'
                : 'Cần chỉnh sửa'}
          </span>
        </div>
      </div>

      <ul className="mt-1.5 space-y-1">
        {guardrailRows.map((row) => {
          if (!hasContent) {
            return (
              <li
                key={row.key}
                className="flex items-center gap-2 rounded-lg bg-stone-50 px-2.5 py-1 text-[11px] text-slate-500"
              >
                <Circle
                  className="h-3.5 w-3.5 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span className="font-medium">{row.label}</span>
              </li>
            );
          }

          return (
            <li
              key={row.key}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-1 text-[11px] ${
                row.passed
                  ? 'bg-[#ECFDF5]/70 text-[#047857]'
                  : 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]/80'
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
              <span className={row.passed ? 'font-medium' : 'font-semibold'}>
                {row.label}
              </span>
            </li>
          );
        })}
      </ul>

      {guardrail.warnings.length > 0 ? (
        <div
          aria-live="polite"
          className="mt-1.5 rounded-xl bg-[#FEF2F2] p-2 text-xs text-[#B91C1C] ring-1 ring-[#FECACA]/80"
        >
          <p className="font-semibold">Cần chỉnh sửa trước khi lưu hoặc sao chép:</p>
          <ul className="mt-0.5 list-disc space-y-0.5 pl-4">
            {guardrail.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
