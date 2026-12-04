import type { AssessmentRound, ClassStudent, FeedbackSlip } from '../types';

export type AiMessageTone = 'REMIND' | 'PRAISE' | 'FOLLOW_UP';

export interface AiDraftOption {
  tone: AiMessageTone;
  label: string;
  content: string;
}

export function generateLocalAiMessageOptions(
  student: ClassStudent,
  round: AssessmentRound,
  slip: FeedbackSlip
): AiDraftOption[] {
  const parentTitle = `${student.parentRelation} ${student.parentName}`;
  const scoreText = `${slip.score.toFixed(1)}/10`;

  const remindDraft =
    slip.reminderCount >= 1
      ? `Kính gửi ${parentTitle}, cô xin phép nhắc lại lần ${slip.reminderCount + 1} về phiếu kết quả "${round.title}" của em ${student.fullName} (điểm ${scoreText}). Mong gia đình bớt chút thời gian xem nhận xét và xác nhận lại giúp cô nhé ạ.`
      : `Kính gửi ${parentTitle}, cô gửi lại phiếu nhận xét "${round.title}" của em ${student.fullName} (${scoreText}). Gia đình xem qua và phản hồi lại nếu cần cô hỗ trợ thêm cho em nhé ạ.`;

  const praiseDraft =
    slip.score >= 8.0
      ? `Kính gửi ${parentTitle}, chúc mừng gia đình vì em ${student.fullName} đạt ${scoreText} ở bài "${round.title}". ${slip.strengths} Mong gia đình tiếp tục động viên để em giữ vững phong độ ạ.`
      : `Kính gửi ${parentTitle}, cô ghi nhận sự cố gắng của em ${student.fullName} ở bài "${round.title}" (${scoreText}). ${slip.strengths} Nếu gia đình cùng nhắc em ôn thêm phần "${slip.improvementNote.toLowerCase()}" thì điểm kỳ tới sẽ tăng rất nhanh ạ.`;

  const followUpDraft = `Kính gửi ${parentTitle}, cảm ơn gia đình đã trao đổi về bài "${round.title}" của em ${student.fullName} (${scoreText}). Về phần cần củng cố: ${slip.improvementNote} Nếu tiện, cuối tuần này cô có thể trao đổi nhanh 10 phút cùng gia đình để thống nhất cách hỗ trợ em tốt nhất ạ.`;

  return [
    { tone: 'REMIND', label: 'Nhắc nhẹ xem phiếu', content: remindDraft },
    { tone: 'PRAISE', label: 'Khen & động viên', content: praiseDraft },
    { tone: 'FOLLOW_UP', label: 'Trả lời & hẹn trao đổi', content: followUpDraft },
  ];
}
