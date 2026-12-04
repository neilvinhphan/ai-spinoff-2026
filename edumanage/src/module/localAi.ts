import type { GuardrailIssue, GuardrailResult, StudentSlip, TemplateKind } from './types';

export interface MessageTemplateOption {
  kind: TemplateKind;
  label: string;
  description: string;
  build: (slip: StudentSlip) => string;
}

function cleanDisplayName(name: string): string {
  return name.replace(/\s*\(Mẫu\)\s*$/i, '').trim();
}

export const MESSAGE_TEMPLATES: readonly MessageTemplateOption[] = [
  {
    kind: 'PENDING',
    label: 'Chưa xác nhận',
    description: 'Nhắc lịch sự phụ huynh xem và xác nhận phiếu kết quả',
    build: (slip) => {
      const name = cleanDisplayName(slip.studentName);
      return `Chào quý phụ huynh em ${name} (lớp ${slip.className}), giáo viên xin thông tin phiếu kết quả Đợt chấm Giữa kỳ 1 môn Toán của em đã được chuẩn bị sẵn (${slip.score.toFixed(1)}/${slip.maxScore} điểm). Khi thuận tiện, kính nhờ gia đình xem phiếu và bấm xác nhận giúp cô/thầy nắm tình hình nhé. Xin cảm ơn gia đình!`;
    },
  },
  {
    kind: 'CONFIRMED',
    label: 'Đã xác nhận',
    description: 'Cảm ơn gia đình đã phản hồi và đồng hành',
    build: (slip) => {
      const name = cleanDisplayName(slip.studentName);
      return `Cảm ơn quý phụ huynh em ${name} (lớp ${slip.className}) đã xem và xác nhận phiếu kết quả Đợt chấm Giữa kỳ 1 (${slip.score.toFixed(1)}/${slip.maxScore} điểm). Giáo viên đã ghi nhận lời nhắn của gia đình và sẽ tiếp tục theo sát em trong các tiết học tới.`;
    },
  },
  {
    kind: 'LOW_SCORE',
    label: 'Cần lưu ý điểm',
    description: 'Trao đổi nhẹ nhàng, phối hợp hỗ trợ học tập',
    build: (slip) => {
      const name = cleanDisplayName(slip.studentName);
      return `Chào quý phụ huynh em ${name} (lớp ${slip.className}), trong Đợt chấm Giữa kỳ 1 môn Toán em đạt ${slip.score.toFixed(1)}/${slip.maxScore} điểm. Giáo viên có ghi chú cụ thể các phần em cần ôn thêm trên phiếu kết quả. Kính nhờ gia đình dành ít phút xem phiếu, bấm xác nhận và cùng phối hợp động viên em ôn tập nhẹ nhàng ở nhà nhé. Trân trọng cảm ơn gia đình!`;
    },
  },
];

export function defaultTemplateForSlip(slip: StudentSlip): TemplateKind {
  if (slip.status === 'CONFIRMED') return 'CONFIRMED';
  if (slip.scoreBand === 'NEEDS_ATTENTION') return 'LOW_SCORE';
  return 'PENDING';
}

/**
 * Deterministic local AI message composer (100% offline, zero external API keys).
 * Adapts tone and opening strictly to score band, reminder count, and teacher note.
 */
export function generateLocalAiSuggestion(slip: StudentSlip): string {
  const name = cleanDisplayName(slip.studentName);
  const scoreText = `${slip.score.toFixed(1)}/${slip.maxScore}`;
  const reminderCount = slip.reminderHistory.length;

  if (slip.status === 'CONFIRMED') {
    const scoreFollowUp =
      slip.scoreBand === 'GOOD'
        ? `Em đang duy trì phong độ rất tốt (${scoreText} điểm).`
        : slip.scoreBand === 'NEEDS_ATTENTION'
          ? `Giáo viên sẽ hỗ trợ thêm cho em ở phần kiến thức cần củng cố trong tuần tới.`
          : `Với sự đồng hành của gia đình, em hoàn toàn có thể cải thiện điểm số tốt hơn ở đợt tới.`;

    return `Chào quý phụ huynh em ${name} (lớp ${slip.className}), cảm ơn gia đình đã xem và xác nhận phiếu kết quả Đợt chấm Giữa kỳ 1. ${scoreFollowUp} Nếu gia đình cần trao đổi thêm về bài làm, xin cứ nhắn lại cho giáo viên bất cứ lúc nào ạ.`;
  }

  const opening =
    reminderCount === 0
      ? `Chào quý phụ huynh em ${name} (lớp ${slip.className}), giáo viên xin chia sẻ phiếu kết quả Đợt chấm Giữa kỳ 1 môn Toán của em (${scoreText} điểm).`
      : reminderCount === 1
        ? `Chào quý phụ huynh em ${name} (lớp ${slip.className}), giáo viên xin phép nhắn lại nhẹ nhàng về phiếu kết quả Đợt chấm Giữa kỳ 1 môn Toán của em (${scoreText} điểm) phòng khi gia đình bận chưa kịp mở xem.`
        : `Chào quý phụ huynh em ${name} (lớp ${slip.className}), giáo viên xin nhắn lại lần ${reminderCount + 1} một cách ngắn gọn về phiếu kết quả Giữa kỳ 1 môn Toán của em (${scoreText} điểm).`;

  const noteSnippet = slip.teacherNote.trim().replace(/\.$/, '');

  const middle =
    slip.scoreBand === 'GOOD'
      ? `Ghi nhận từ bài chấm: ${noteSnippet}.`
      : slip.scoreBand === 'NEEDS_ATTENTION'
        ? `Điểm cần gia đình lưu ý để cùng đồng hành với em: ${noteSnippet}.`
        : `Nhận xét ngắn từ bài chấm: ${noteSnippet}.`;

  const closing =
    slip.scoreBand === 'NEEDS_ATTENTION'
      ? `Khi thuận tiện, kính nhờ gia đình xem phiếu, bấm xác nhận và để lại lời nhắn để cô/thầy cùng phối hợp kèm thêm cho em nhé. Trân trọng cảm ơn!`
      : `Khi thuận tiện, kính nhờ gia đình xem phiếu và bấm xác nhận giúp giáo viên tiện theo dõi tiến độ lớp ạ. Xin cảm ơn gia đình!`;

  return `${opening} ${middle} ${closing}`;
}

const HARSH_TERMS = [
  'lười',
  'dốt',
  'quá kém',
  'yếu kém',
  'xấu hổ',
  'bó tay',
  'vô ý thức',
  'đứng cuối lớp',
  'thua bạn',
];

const FORBIDDEN_SEMANTICS = [
  { pattern: /tỷ lệ đã đọc/i, message: 'Tránh dùng cụm "tỷ lệ đã đọc" (sai ngữ nghĩa Đề 08).' },
  {
    pattern: /đã gửi thành công|phụ huynh đã đọc/i,
    message: 'Không khẳng định phụ huynh "đã đọc" hay hệ thống "đã gửi thành công".',
  },
];

export function evaluateMessageGuardrail(
  text: string,
  currentSlip: StudentSlip,
  allSlips: readonly StudentSlip[],
): GuardrailResult {
  const issues: GuardrailIssue[] = [];
  const trimmed = text.trim();

  if (trimmed.length < 20) {
    issues.push({
      code: 'TOO_SHORT',
      level: 'warn',
      message: 'Lời nhắn hơi ngắn (< 20 ký tự), nên bổ sung rõ ngữ cảnh đợt chấm.',
    });
  } else if (trimmed.length > 520) {
    issues.push({
      code: 'TOO_LONG',
      level: 'warn',
      message: 'Lời nhắn hơi dài (> 520 ký tự), nên rút gọn để phụ huynh đọc nhanh trên điện thoại.',
    });
  }

  const lower = trimmed.toLowerCase();
  const matchedHarsh = HARSH_TERMS.filter((term) => lower.includes(term));
  if (matchedHarsh.length > 0) {
    issues.push({
      code: 'HARSH_TONE',
      level: 'block',
      message: `Phát hiện từ ngữ dễ gây áp lực (${matchedHarsh.join(', ')}). Hãy chuyển sang ngôn từ hợp tác.`,
    });
  }

  for (const rule of FORBIDDEN_SEMANTICS) {
    if (rule.pattern.test(trimmed)) {
      issues.push({
        code: 'SEMANTIC_DRIFT',
        level: 'block',
        message: rule.message,
      });
    }
  }

  if (/(?:\+?84|0)(?:\d[\s.-]?){8,10}\b/.test(trimmed) || /\S+@\S+\.\S+/.test(trimmed)) {
    issues.push({
      code: 'PII_CONTACT',
      level: 'block',
      message: 'Phát hiện số điện thoại hoặc email trong lời nhắn mẫu — không đưa thông tin liên hệ thật.',
    });
  }

  const otherNames = allSlips
    .filter((s) => s.id !== currentSlip.id)
    .map((s) => cleanDisplayName(s.studentName))
    .filter((name) => name.length > 4 && lower.includes(name.toLowerCase()));

  if (otherNames.length > 0) {
    issues.push({
      code: 'CROSS_STUDENT_LEAK',
      level: 'block',
      message: `Lời nhắn có nhắc tới học sinh khác (${otherNames[0]}). Hãy đảm bảo chỉ nói về đúng 1 học sinh.`,
    });
  }

  return {
    passed: issues.every((i) => i.level !== 'block'),
    issues,
  };
}
