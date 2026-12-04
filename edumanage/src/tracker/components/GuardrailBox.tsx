import type { GuardrailCheck } from '../types';
import { isGuardrailPassed } from '../utils/localAiSuggestion';

interface GuardrailBoxProps {
  guardrail: GuardrailCheck;
  hasContent: boolean;
}

export function GuardrailBox({ guardrail, hasContent }: GuardrailBoxProps) {
  const passedAll = hasContent && isGuardrailPassed(guardrail);

  const gates = [
    { label: 'Không lộ điểm nhạy cảm', ok: guardrail.noSensitiveScoreExposed },
    { label: 'Giọng văn lịch sự', ok: guardrail.politeNeutralTone },
    { label: 'Không lọt SĐT / Email / URL', ok: guardrail.noRealContactInfo },
  ];

  return (
    <div
      className={`border-l-2 py-1 pl-3.5 text-[13px] ${
        !hasContent
          ? 'border-[#CFC9BC] text-[#78716C]'
          : passedAll
          ? 'border-[#15803D] text-[#1C1917]'
          : 'border-[#B91C1C] text-[#B91C1C]'
      }`}
    >
      <p className="font-medium">
        {!hasContent
          ? 'Kiểm duyệt đầu ra (3 chốt an toàn)'
          : passedAll
          ? 'Đạt đủ 3/3 chốt kiểm duyệt an toàn'
          : `Phát hiện ${guardrail.warnings.length} vi phạm — đã khóa sao chép & ghi nhận`}
      </p>

      <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
        {gates.map((g) => (
          <span key={g.label} className="inline-flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                !hasContent ? 'bg-[#A8A29E]' : g.ok ? 'bg-[#15803D]' : 'bg-[#B91C1C]'
              }`}
            />
            <span className={!hasContent ? 'text-[#78716C]' : g.ok ? 'text-[#57534E]' : 'font-medium text-[#B91C1C]'}>
              {g.label}
            </span>
          </span>
        ))}
      </div>

      {guardrail.warnings.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-[#991B1B]">
          {guardrail.warnings.map((w, idx) => (
            <li key={idx}>{w}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
