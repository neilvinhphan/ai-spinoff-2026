import type {
  GuardrailCheck,
  MessageTone,
  RefineMessageResult,
  ReminderScenario,
} from '../types';

export const GUARDRAIL_DEMO_VIOLATION_TEXT =
  'Phụ huynh lưu ý em đạt 4.5/10, kết quả yếu kém và gia đình bắt buộc phải ký ngay hôm nay, liên hệ 0900 000 000 hoặc https://example.com/phieu-mau.';

export const SCENARIO_OPTIONS: readonly { value: ReminderScenario; label: string }[] = [
  { value: 'REMIND_1', label: 'Nhắc nhẹ lần 1' },
  { value: 'REMIND_2', label: 'Mô phỏng nhắc lần 2' },
  { value: 'THANK_YOU', label: 'Cảm ơn (đã xác nhận)' },
];

export const TONE_OPTIONS: readonly { value: MessageTone; label: string }[] = [
  { value: 'neutral', label: 'Lịch sự' },
  { value: 'concise', label: 'Ngắn gọn' },
  { value: 'warm', label: 'Thân thiện' },
];

const TEMPLATES: Record<ReminderScenario, Record<MessageTone, string[]>> = {
  REMIND_1: {
    neutral: [
      'Kính chào {parentName}, phiếu kết quả {examTitle} của em {studentName} đã được tạo trên hệ thống. Khi thuận tiện, mời gia đình xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em.',
      'Kính gửi {parentName}, cô/thầy thông báo phiếu kết quả {examTitle} của em {studentName} hiện đã sẵn sàng. Rất mong gia đình dành ít phút xem trao đổi chuyên môn và bấm xác nhận khi thu xếp được thời gian.',
    ],
    concise: [
      'Chào {parentName}, phiếu kết quả {examTitle} của em {studentName} đã được tạo. Mời gia đình xem nhận xét và bấm xác nhận khi thuận tiện ạ.',
      '{parentName} ơi, phiếu nhận xét {examTitle} của em {studentName} đã sẵn sàng. Nhờ gia đình xem và bấm xác nhận giúp cô/thầy nhé.',
    ],
    warm: [
      'Cô/thầy mến chào {parentName}, phiếu nhận xét {examTitle} của em {studentName} vừa được tạo xong. Gia đình mình dành vài phút xem góp ý và bấm xác nhận để cô/thầy yên tâm đồng hành cùng con nhé!',
      'Chào {parentName}, cô/thầy vừa hoàn thiện phiếu nhận xét {examTitle} cho em {studentName}. Rất mong gia đình xem qua và để lại lời nhắn nếu cần phối hợp thêm cùng lớp ạ.',
    ],
  },
  REMIND_2: {
    neutral: [
      'Kính chào {parentName}, cô/thầy xin phép nhắc lại nhẹ nhàng về phiếu kết quả {examTitle} của em {studentName} hiện đang ở trạng thái chờ xác nhận. Khi thu xếp được thời gian, mời gia đình xem nhận xét và bấm xác nhận giúp lớp ạ.',
      'Kính gửi {parentName}, vì lo gia đình bận việc nên cô/thầy xin nhắc lại lần 2 về phiếu nhận xét {examTitle} của em {studentName}. Rất mong phụ huynh xem qua và bấm xác nhận để cô/thầy nắm tình hình phối hợp.',
    ],
    concise: [
      'Chào {parentName}, cô/thầy xin nhắc lại nhẹ về phiếu kết quả {examTitle} của em {studentName} đang chờ xác nhận. Mời gia đình xem và xác nhận khi tiện ạ.',
      '{parentName} ơi, phiếu {examTitle} của em {studentName} vẫn đang chờ xác nhận. Nhờ gia đình xem nhận xét và bấm xác nhận giúp cô/thầy nhé.',
    ],
    warm: [
      'Cô/thầy mến chào {parentName}, cuối tuần này gia đình mình dành chút thời gian xem lại phiếu nhận xét {examTitle} của em {studentName} và bấm xác nhận để hai bên cùng hỗ trợ con tốt hơn nhé ạ.',
      'Chào {parentName}, cô/thầy nhắc nhẹ gia đình xem phiếu {examTitle} của em {studentName} khi rảnh tay và để lại lời nhắn nếu cần cô/thầy hỗ trợ thêm cho con nhé!',
    ],
  },
  THANK_YOU: {
    neutral: [
      'Kính chào {parentName}, cô/thầy trân trọng cảm ơn gia đình đã xem và xác nhận phiếu kết quả {examTitle} của em {studentName}. Cô/thầy đã ghi nhận ý kiến trao đổi để tiếp tục đồng hành sát sao cùng em.',
      'Cảm ơn {parentName} đã phản hồi sớm trên phiếu {examTitle} của em {studentName}. Nhà trường và giáo viên rất trân trọng sự phối hợp của gia đình.',
    ],
    concise: [
      'Cảm ơn {parentName} đã xác nhận phiếu {examTitle} của em {studentName}. Cô/thầy đã ghi nhận trao đổi của gia đình ạ.',
      'Cô/thầy cảm ơn {parentName} đã xem và xác nhận phiếu {examTitle} của em {studentName} nhé!',
    ],
    warm: [
      'Cô/thầy rất vui khi nhận được xác nhận từ {parentName} trên phiếu {examTitle} của em {studentName}. Cảm ơn gia đình luôn đồng hành ấm áp cùng con và lớp học ạ!',
      'Cảm ơn {parentName} đã chia sẻ lời nhắn rất thiết thực cho em {studentName} ở đợt {examTitle}. Cô/thầy sẽ theo sát và động viên con thêm trên lớp nhé!',
    ],
  },
};

export function renderTemplate(
  template: string,
  ctx: { studentName: string; parentName: string; examTitle: string }
): string {
  return template
    .replace(/\{studentName\}/g, ctx.studentName)
    .replace(/\{parentName\}/g, ctx.parentName)
    .replace(/\{examTitle\}/g, ctx.examTitle);
}

export function getDefaultTemplate(
  scenario: ReminderScenario,
  tone: MessageTone,
  variantIndex = 0
): string {
  const variants = TEMPLATES[scenario][tone];
  return variants[variantIndex % variants.length];
}

export function normalizeVietnamese(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const SCORE_PATTERNS = [
  /(?<![/\d.,])(?:10(?:[.,]0)?|[0-9](?:[.,][0-9]{1,2})?)\s*\/\s*10(?![/\d])/g,
  /(?<![\d.,])(?:10(?:[.,]0)?|[0-9](?:[.,][0-9]{1,2})?)\s*(?:điểm|đ)(?=\s|$|[.,;:!?()])/gi,
];

const SENSITIVE_SCORE_WORDS = [
  'duoi trung binh',
  'diem kem',
  'diem yeu',
  'diem liet',
  'hoc luc yeu',
  'hoc luc kem',
  'rot mon',
];

const NEGATIVE_TONE_WORDS = [
  'yeu kem',
  'cham hieu',
  'hoc kem',
  'luoi bieng',
  'luoi hoc',
  'phai ky ngay',
  'ky ngay',
  'bat buoc phai',
  'bat buoc',
  'canh cao',
  'phe binh',
  'that vong',
  'khong quan tam',
];

const VN_PHONE_REGEX = /(?<!\d)(?:\+?84[\s.-]?|0)(?:[35789](?:[\s.-]?\d){8}|2\d(?:[\s.-]?\d){8})(?!\d)/g;
const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const URL_REGEX = /(?:https?:\/\/[^\s]+|www\.[^\s]+)/gi;

export function runGuardrailCheck(rawText: string): GuardrailCheck {
  const text = rawText.trim();
  if (!text) {
    return {
      noSensitiveScoreExposed: true,
      politeNeutralTone: true,
      noRealContactInfo: true,
      warnings: [],
    };
  }

  const normalized = normalizeVietnamese(text);
  const warnings: string[] = [];

  const scoreHit =
    SCORE_PATTERNS.some((rx) => {
      rx.lastIndex = 0;
      return rx.test(text);
    }) || SENSITIVE_SCORE_WORDS.some((w) => normalized.includes(w));

  if (scoreHit) {
    warnings.push(
      'Chốt 1 (Không lộ điểm số): Phát hiện điểm số cụ thể hoặc xếp loại nhạy cảm — nên mời phụ huynh xem trực tiếp trên phiếu.'
    );
  }

  const toneHit =
    NEGATIVE_TONE_WORDS.some((w) => normalized.includes(w)) ||
    /(?<!\p{L})(?:kém|yếu|lười|bắt buộc)(?!\p{L})/iu.test(text);

  if (toneHit) {
    warnings.push(
      'Chốt 2 (Giọng văn tích cực): Phát hiện ngôn từ tiêu cực hoặc thúc ép — cần giữ giọng điệu lịch sự, đồng hành.'
    );
  }

  VN_PHONE_REGEX.lastIndex = 0;
  EMAIL_REGEX.lastIndex = 0;
  URL_REGEX.lastIndex = 0;
  const piiHit = VN_PHONE_REGEX.test(text) || EMAIL_REGEX.test(text) || URL_REGEX.test(text);
  if (piiHit) {
    warnings.push(
      'Chốt 3 (Không lọt PII / liên kết ngoài): Phát hiện số điện thoại, email hoặc URL — cần xóa để đảm bảo an toàn mô phỏng.'
    );
  }

  return {
    noSensitiveScoreExposed: !scoreHit,
    politeNeutralTone: !toneHit,
    noRealContactInfo: !piiHit,
    warnings,
  };
}

export function isGuardrailPassed(check: GuardrailCheck): boolean {
  return (
    check.noSensitiveScoreExposed &&
    check.politeNeutralTone &&
    check.noRealContactInfo
  );
}

export async function refineMessageWithFallback(params: {
  studentName: string;
  parentName: string;
  examTitle: string;
  scenario: ReminderScenario;
  tone: MessageTone;
  currentDraft: string;
  teacherNote?: string;
  parentMessage?: string;
  variantIndex: number;
  forceOffline?: boolean;
}): Promise<RefineMessageResult> {
  const nextVariant = (params.variantIndex + 1) % 2;

  const buildFallback = (): RefineMessageResult => {
    const base = renderTemplate(getDefaultTemplate(params.scenario, params.tone, nextVariant), {
      studentName: params.studentName,
      parentName: params.parentName,
      examTitle: params.examTitle,
    });
    const cleanNote = params.teacherNote?.trim();
    let finalText = base;
    if (cleanNote && isGuardrailPassed(runGuardrailCheck(cleanNote))) {
      const prefix =
        params.scenario === 'THANK_YOU'
          ? 'Ghi chú thêm từ giáo viên:'
          : 'Lưu ý nhỏ cho gia đình:';
      finalText = `${base} ${prefix} ${cleanNote.replace(/[.!?]+$/, '')}.`;
    }
    return {
      text: finalText,
      guardrail: runGuardrailCheck(finalText),
      source: 'local-fallback',
      variantIndex: nextVariant,
    };
  };

  if (params.forceOffline || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return buildFallback();
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3500);
  const startedAt = Date.now();

  try {
    const response = await fetch('/api/refine-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        studentName: params.studentName,
        parentName: params.parentName,
        examTitle: params.examTitle,
        scenario: params.scenario,
        tone: params.tone,
        currentDraft: params.currentDraft,
        teacherNote: params.teacherNote,
        parentMessage: params.parentMessage,
      }),
    });

    if (!response.ok) return buildFallback();
    const data = (await response.json()) as {
      ok?: boolean;
      text?: string;
      model?: string;
      latencyMs?: number;
    };
    if (!data.ok || typeof data.text !== 'string' || !data.text.trim()) {
      return buildFallback();
    }

    const text = data.text.trim();
    return {
      text,
      guardrail: runGuardrailCheck(text),
      source: 'ai-api',
      model: data.model ?? 'gemini-2.5-flash',
      latencyMs: data.latencyMs ?? Math.max(1, Date.now() - startedAt),
      variantIndex: nextVariant,
    };
  } catch {
    return buildFallback();
  } finally {
    window.clearTimeout(timeout);
  }
}
