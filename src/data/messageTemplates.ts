import type {
  MessageTemplate,
  MessageTone,
  ReminderScenario,
  StudentSlip,
} from '../types/tracker';

export interface ScenarioOption {
  value: ReminderScenario;
  label: string;
  shortDescription: string;
}

export interface ToneOption {
  value: MessageTone;
  label: string;
}

export interface TemplateVariables {
  studentName: string;
  examTitle: string;
  parentName?: string;
}

export const SCENARIO_OPTIONS: readonly ScenarioOption[] = [
  {
    value: 'REMIND_1',
    label: 'Nhắc nhẹ lần 1',
    shortDescription: 'Thông báo phiếu kết quả đã được tạo và mời phụ huynh xác nhận.',
  },
  {
    value: 'REMIND_2',
    label: 'Mô phỏng nhắc lần 2',
    shortDescription: 'Nhắc lại nhẹ nhàng với phụ huynh có phiếu đang chờ xác nhận.',
  },
  {
    value: 'THANK_YOU',
    label: 'Cảm ơn phụ huynh',
    shortDescription: 'Phản hồi lịch sự sau khi phụ huynh đã xác nhận phiếu kết quả.',
  },
] as const;

export const TONE_OPTIONS: readonly ToneOption[] = [
  { value: 'neutral', label: 'Lịch sự' },
  { value: 'concise', label: 'Ngắn gọn' },
  { value: 'warm', label: 'Thân thiện' },
] as const;

export const MESSAGE_TEMPLATES: readonly MessageTemplate[] = [
  {
    id: 'remind-1-neutral',
    targetStatus: 'REMIND_1',
    label: 'Nhắc nhẹ lần 1 · Lịch sự',
    tone: 'neutral',
    content:
      'Kính chào {{parentName}}, phiếu kết quả {{examTitle}} của em {{studentName}} đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời phụ huynh xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em. Trân trọng cảm ơn.',
  },
  {
    id: 'remind-1-concise',
    targetStatus: 'REMIND_1',
    label: 'Nhắc nhẹ lần 1 · Ngắn gọn',
    tone: 'concise',
    content:
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} đã được tạo xong. Nhờ phụ huynh xem phần nhận xét và bấm xác nhận khi thuận tiện để lớp cập nhật theo dõi. Cảm ơn gia đình.',
  },
  {
    id: 'remind-1-warm',
    targetStatus: 'REMIND_1',
    label: 'Nhắc nhẹ lần 1 · Thân thiện',
    tone: 'warm',
    content:
      'Cô/thầy mến chào {{parentName}}, phiếu nhận xét {{examTitle}} của em {{studentName}} hiện đã sẵn sàng. Gia đình mình dành ít phút xem nội dung trao đổi và bấm xác nhận để cô/thầy yên tâm phối hợp hỗ trợ em nhé.',
  },
  {
    id: 'remind-2-neutral',
    targetStatus: 'REMIND_2',
    label: 'Mô phỏng nhắc lần 2 · Lịch sự',
    tone: 'neutral',
    content:
      'Kính chào {{parentName}}, cô/thầy xin phép nhắc lại nhẹ nhàng về phiếu {{examTitle}} của em {{studentName}} hiện vẫn đang ở trạng thái chờ xác nhận. Mong gia đình hỗ trợ xem nhận xét và bấm xác nhận khi thuận tiện để lớp tổng hợp kế hoạch ôn tập tiếp theo. Xin cảm ơn.',
  },
  {
    id: 'remind-2-concise',
    targetStatus: 'REMIND_2',
    label: 'Mô phỏng nhắc lần 2 · Ngắn gọn',
    tone: 'concise',
    content:
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} hiện vẫn đang chờ xác nhận. Nhờ phụ huynh xem nhận xét và bấm xác nhận khi rảnh để cô/thầy hoàn tất tổng hợp lớp nhé.',
  },
  {
    id: 'remind-2-warm',
    targetStatus: 'REMIND_2',
    label: 'Mô phỏng nhắc lần 2 · Thân thiện',
    tone: 'warm',
    content:
      'Cô/thầy chào {{parentName}}, có thể gia đình mình mấy hôm nay bận rộn nên chưa kịp thao tác xác nhận phiếu {{examTitle}} của em {{studentName}}. Khi nào thuận tiện, phụ huynh xem qua nhận xét và bấm xác nhận giúp cô/thầy để cùng hỗ trợ em tốt hơn nhé.',
  },
  {
    id: 'thank-you-neutral',
    targetStatus: 'THANK_YOU',
    label: 'Cảm ơn phụ huynh · Lịch sự',
    tone: 'neutral',
    content:
      'Kính chào {{parentName}}, cô/thầy đã nhận được xác nhận và phản hồi của gia đình đối với phiếu {{examTitle}} của em {{studentName}}. Trân trọng cảm ơn sự đồng hành sát sao của phụ huynh trong quá trình học tập của em.',
  },
  {
    id: 'thank-you-concise',
    targetStatus: 'THANK_YOU',
    label: 'Cảm ơn phụ huynh · Ngắn gọn',
    tone: 'concise',
    content:
      'Cảm ơn {{parentName}} đã xác nhận phiếu {{examTitle}} của em {{studentName}}. Cô/thầy ghi nhận trao đổi của gia đình và sẽ tiếp tục đồng hành cùng em trên lớp.',
  },
  {
    id: 'thank-you-warm',
    targetStatus: 'THANK_YOU',
    label: 'Cảm ơn phụ huynh · Thân thiện',
    tone: 'warm',
    content:
      'Cô/thầy rất vui khi nhận được xác nhận và lời nhắn từ {{parentName}} cho phiếu {{examTitle}} của em {{studentName}}. Cảm ơn gia đình luôn quan tâm, phối hợp nhẹ nhàng cùng lớp để em tiến bộ mỗi ngày.',
  },
] as const;

export const LOCAL_REFINEMENT_VARIANTS: Record<
  ReminderScenario,
  Record<MessageTone, readonly string[]>
> = {
  REMIND_1: {
    neutral: [
      'Kính chào {{parentName}}, phiếu kết quả {{examTitle}} của em {{studentName}} đã được tạo để gia đình tiện theo dõi. Kính nhờ phụ huynh xem phần nhận xét học tập và bấm xác nhận khi thuận tiện. Trân trọng cảm ơn.',
      'Kính gửi {{parentName}}, cô/thầy thông tin tới gia đình rằng phiếu {{examTitle}} của em {{studentName}} hiện đã sẵn sàng. Rất mong phụ huynh dành ít phút xem qua nhận xét và xác nhận để lớp kịp cập nhật tiến độ đồng hành cùng em.',
    ],
    concise: [
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} đã được tạo. Nhờ phụ huynh xem nhận xét và bấm xác nhận khi tiện giúp cô/thầy nhé.',
      'Chào {{parentName}}, mời gia đình xem nhận xét {{examTitle}} của em {{studentName}} và bấm xác nhận để lớp tổng hợp thông tin hỗ trợ em. Cảm ơn phụ huynh.',
    ],
    warm: [
      'Cô/thầy mến chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} đã được chuẩn bị xong phần nhận xét chi tiết. Gia đình mình xem qua và bấm xác nhận lúc rảnh để cô/thầy cùng phối hợp động viên em nhé.',
      'Chào {{parentName}}, cô/thầy vừa tạo xong phiếu {{examTitle}} cho em {{studentName}} kèm một số gợi ý học tập nhẹ nhàng. Nhờ phụ huynh xem và xác nhận để mình cùng đồng hành với em trong chặng tới nha.',
    ],
  },
  REMIND_2: {
    neutral: [
      'Kính chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} hiện vẫn đang chờ xác nhận trên bảng theo dõi. Khi có thời gian, kính nhờ phụ huynh xem qua phần nhận xét và bấm xác nhận để cô/thầy hoàn tất rà soát lớp. Xin cảm ơn.',
      'Kính gửi {{parentName}}, cô/thầy xin phép nhắc lại nhẹ nhàng về phiếu {{examTitle}} của em {{studentName}} đang ở trạng thái chờ xác nhận. Sự phản hồi của gia đình sẽ giúp lớp chủ động hơn trong việc sắp xếp nội dung ôn tập phù hợp cho em.',
    ],
    concise: [
      'Chào {{parentName}}, cô/thầy nhắc nhẹ phiếu {{examTitle}} của em {{studentName}} đang chờ xác nhận. Nhờ gia đình bấm xác nhận khi thu xếp được thời gian nhé.',
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} vẫn chưa có xác nhận từ gia đình. Rất mong phụ huynh xem nhận xét và xác nhận giúp lớp ạ.',
    ],
    warm: [
      'Cô/thầy chào {{parentName}}, chắc mấy ngày qua gia đình mình khá bận nên phiếu {{examTitle}} của em {{studentName}} vẫn đang chờ xác nhận. Lúc nào rảnh, phụ huynh ghé xem nhận xét và bấm xác nhận giúp cô/thầy nhé.',
      'Mến chào {{parentName}}, cô/thầy xin phép nhắn lại nhẹ nhàng để gia đình không bỏ sót phiếu {{examTitle}} của em {{studentName}}. Phụ huynh xem qua nhận xét và xác nhận khi thuận tiện để lớp cùng hỗ trợ em chu đáo hơn ạ.',
    ],
  },
  THANK_YOU: {
    neutral: [
      'Kính chào {{parentName}}, cô/thầy đã tiếp nhận đầy đủ xác nhận và lời nhắn của gia đình cho phiếu {{examTitle}} của em {{studentName}}. Xin chân thành cảm ơn sự phối hợp tích cực của phụ huynh.',
      'Kính gửi {{parentName}}, cảm ơn gia đình đã xem và xác nhận phiếu {{examTitle}} của em {{studentName}}. Những trao đổi từ phụ huynh là thông tin rất hữu ích để cô/thầy tiếp tục hỗ trợ em trên lớp.',
    ],
    concise: [
      'Cảm ơn {{parentName}} đã xác nhận phiếu {{examTitle}} của em {{studentName}}. Cô/thầy đã ghi nhận phản hồi của gia đình.',
      'Cô/thầy xin cảm ơn {{parentName}} đã xác nhận nhanh phiếu {{examTitle}} của em {{studentName}} để lớp hoàn tất tổng hợp.',
    ],
    warm: [
      'Cô/thầy cảm ơn {{parentName}} thật nhiều vì đã xác nhận và gửi lời nhắn động viên cho phiếu {{examTitle}} của em {{studentName}}. Chúc gia đình mình luôn nhiều sức khỏe và niềm vui đồng hành cùng em.',
      'Mến chào {{parentName}}, cô/thầy đã nhận được xác nhận phiếu {{examTitle}} của em {{studentName}} kèm chia sẻ từ gia đình. Rất trân trọng sự đồng hành ấm áp của phụ huynh dành cho em và lớp.',
    ],
  },
};

export function renderMessageTemplate(
  templateContent: string,
  variables: TemplateVariables,
): string {
  const safeStudentName = variables.studentName.trim() || 'học sinh (Mẫu)';
  const safeExamTitle = variables.examTitle.trim() || 'Đợt kiểm tra (Mẫu)';
  const safeParentName =
    variables.parentName?.trim() || `Phụ huynh em ${safeStudentName}`;

  return templateContent
    .replaceAll('{{studentName}}', safeStudentName)
    .replaceAll('{{examTitle}}', safeExamTitle)
    .replaceAll('{{parentName}}', safeParentName)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getTemplateByScenarioAndTone(
  scenario: ReminderScenario,
  tone: MessageTone,
): MessageTemplate {
  const found = MESSAGE_TEMPLATES.find(
    (item) => item.targetStatus === scenario && item.tone === tone,
  );
  return found ?? MESSAGE_TEMPLATES[0];
}

export function getDefaultScenarioForSlip(
  slip: Pick<StudentSlip, 'status' | 'reminderCount'>,
): ReminderScenario {
  if (slip.status === 'CONFIRMED') {
    return 'THANK_YOU';
  }
  if (slip.reminderCount >= 1) {
    return 'REMIND_2';
  }
  return 'REMIND_1';
}

export interface BuildLocalRefinedMessageParams extends TemplateVariables {
  scenario: ReminderScenario;
  tone: MessageTone;
  variantIndex?: number;
}

export function buildLocalRefinedMessage(params: BuildLocalRefinedMessageParams): {
  text: string;
  nextVariantIndex: number;
} {
  const variants = LOCAL_REFINEMENT_VARIANTS[params.scenario][params.tone];
  const currentIndex = Math.max(0, params.variantIndex ?? 0);
  const chosenTemplate = variants[currentIndex % variants.length];
  const text = renderMessageTemplate(chosenTemplate, {
    studentName: params.studentName,
    examTitle: params.examTitle,
    parentName: params.parentName,
  });

  return {
    text,
    nextVariantIndex: (currentIndex + 1) % variants.length,
  };
}
