import type {
  MessageTemplate,
  MessageTone,
  ReminderScenario,
} from '../types/tracker';

export interface ScenarioOption {
  value: ReminderScenario;
  label: string;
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
    label: 'Nhắc lần 1',
  },
  {
    value: 'REMIND_2',
    label: 'Nhắc lần 2',
  },
  {
    value: 'THANK_YOU',
    label: 'Phản hồi xác nhận',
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
    tone: 'neutral',
    content:
      'Kính chào {{parentName}}, phiếu kết quả {{examTitle}} của em {{studentName}} đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời phụ huynh xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em. Trân trọng cảm ơn.',
  },
  {
    id: 'remind-1-concise',
    targetStatus: 'REMIND_1',
    tone: 'concise',
    content:
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} đã được tạo xong. Nhờ phụ huynh xem phần nhận xét và bấm xác nhận khi thuận tiện để lớp cập nhật theo dõi. Cảm ơn gia đình.',
  },
  {
    id: 'remind-1-warm',
    targetStatus: 'REMIND_1',
    tone: 'warm',
    content:
      'Cô/thầy mến chào {{parentName}}, phiếu nhận xét {{examTitle}} của em {{studentName}} hiện đã sẵn sàng. Gia đình mình dành ít phút xem nội dung trao đổi và bấm xác nhận để cô/thầy yên tâm phối hợp hỗ trợ em nhé.',
  },
  {
    id: 'remind-2-neutral',
    targetStatus: 'REMIND_2',
    tone: 'neutral',
    content:
      'Kính chào {{parentName}}, cô/thầy xin phép nhắc lại nhẹ nhàng về phiếu {{examTitle}} của em {{studentName}} hiện vẫn đang ở trạng thái chờ xác nhận. Mong gia đình hỗ trợ xem nhận xét và bấm xác nhận khi thuận tiện để lớp tổng hợp kế hoạch ôn tập tiếp theo. Xin cảm ơn.',
  },
  {
    id: 'remind-2-concise',
    targetStatus: 'REMIND_2',
    tone: 'concise',
    content:
      'Chào {{parentName}}, phiếu {{examTitle}} của em {{studentName}} hiện vẫn đang chờ xác nhận. Nhờ phụ huynh xem nhận xét và bấm xác nhận khi rảnh để cô/thầy hoàn tất tổng hợp lớp nhé.',
  },
  {
    id: 'remind-2-warm',
    targetStatus: 'REMIND_2',
    tone: 'warm',
    content:
      'Cô/thầy chào {{parentName}}, có thể gia đình mình mấy hôm nay bận rộn nên chưa kịp thao tác xác nhận phiếu {{examTitle}} của em {{studentName}}. Khi nào thuận tiện, phụ huynh xem qua nhận xét và bấm xác nhận giúp cô/thầy để cùng hỗ trợ em tốt hơn nhé.',
  },
  {
    id: 'thank-you-neutral',
    targetStatus: 'THANK_YOU',
    tone: 'neutral',
    content:
      'Kính chào {{parentName}}, cô/thầy đã nhận được xác nhận và phản hồi của gia đình đối với phiếu {{examTitle}} của em {{studentName}}. Trân trọng cảm ơn sự đồng hành sát sao của phụ huynh trong quá trình học tập của em.',
  },
  {
    id: 'thank-you-concise',
    targetStatus: 'THANK_YOU',
    tone: 'concise',
    content:
      'Cảm ơn {{parentName}} đã xác nhận phiếu {{examTitle}} của em {{studentName}}. Cô/thầy ghi nhận trao đổi của gia đình và sẽ tiếp tục đồng hành cùng em trên lớp.',
  },
  {
    id: 'thank-you-warm',
    targetStatus: 'THANK_YOU',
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
      'Kính gửi {{parentName}}, cảm ơn gia đình đã xác nhận phiếu {{examTitle}} của em {{studentName}}. Những trao đổi từ phụ huynh là thông tin rất hữu ích để cô/thầy tiếp tục hỗ trợ em trên lớp.',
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
  const safeStudentName = variables.studentName.trim() || 'học sinh';
  const safeExamTitle = variables.examTitle.trim() || 'Đợt kiểm tra';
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

type BatchScenario = Exclude<ReminderScenario, 'THANK_YOU'>;

export const BATCH_MESSAGE_TEMPLATES: Record<
  BatchScenario,
  Record<MessageTone, string>
> = {
  REMIND_1: {
    neutral:
      'Kính chào Quý phụ huynh, phiếu kết quả {{examTitle}} của các em hiện đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời gia đình xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng các em. Trân trọng cảm ơn.',
    concise:
      'Chào Quý phụ huynh, phiếu {{examTitle}} đã được tạo xong. Nhờ gia đình xem nhận xét và bấm xác nhận khi thuận tiện để lớp cập nhật theo dõi. Cảm ơn Quý phụ huynh.',
    warm:
      'Cô/thầy mến chào Quý phụ huynh, phiếu nhận xét {{examTitle}} của các em hiện đã sẵn sàng. Gia đình mình dành ít phút xem nội dung trao đổi và bấm xác nhận để cô/thầy yên tâm phối hợp hỗ trợ các em nhé.',
  },
  REMIND_2: {
    neutral:
      'Kính chào Quý phụ huynh, cô/thầy xin phép nhắc lại nhẹ nhàng về phiếu {{examTitle}} hiện vẫn đang ở trạng thái chờ xác nhận. Mong gia đình hỗ trợ xem nhận xét và bấm xác nhận khi thuận tiện để lớp hoàn tất tổng hợp kế hoạch ôn tập tiếp theo. Xin cảm ơn.',
    concise:
      'Chào Quý phụ huynh, phiếu {{examTitle}} của các em vẫn đang chờ xác nhận. Nhờ gia đình xem nhận xét và bấm xác nhận khi rảnh để cô/thầy hoàn tất tổng hợp lớp nhé.',
    warm:
      'Cô/thầy chào Quý phụ huynh, có thể mấy hôm nay gia đình mình bận rộn nên chưa kịp thao tác xác nhận phiếu {{examTitle}}. Khi nào thuận tiện, phụ huynh xem qua nhận xét và bấm xác nhận giúp cô/thầy để cùng hỗ trợ các em tốt hơn nhé.',
  },
};

export const LOCAL_BATCH_REFINEMENT_VARIANTS: Record<
  BatchScenario,
  Record<MessageTone, readonly string[]>
> = {
  REMIND_1: {
    neutral: [
      'Kính chào Quý phụ huynh, phiếu kết quả {{examTitle}} đã được tạo để gia đình tiện theo dõi tiến độ học tập của các em. Kính nhờ phụ huynh xem phần nhận xét và bấm xác nhận khi thuận tiện. Trân trọng cảm ơn.',
      'Kính gửi Quý phụ huynh, cô/thầy thông tin tới các gia đình rằng phiếu {{examTitle}} hiện đã sẵn sàng. Rất mong phụ huynh dành ít phút xem qua nhận xét và xác nhận để lớp kịp cập nhật đồng hành cùng các em.',
    ],
    concise: [
      'Chào Quý phụ huynh, phiếu {{examTitle}} đã được tạo. Nhờ gia đình xem nhận xét và bấm xác nhận khi tiện giúp cô/thầy nhé.',
      'Chào Quý phụ huynh, mời gia đình xem nhận xét {{examTitle}} và bấm xác nhận để lớp tổng hợp thông tin hỗ trợ các em. Cảm ơn Quý phụ huynh.',
    ],
    warm: [
      'Cô/thầy mến chào Quý phụ huynh, phiếu {{examTitle}} của các em đã được chuẩn bị xong phần nhận xét chi tiết. Gia đình mình xem qua và bấm xác nhận lúc rảnh để cô/thầy cùng phối hợp động viên các em nhé.',
      'Chào Quý phụ huynh, cô/thầy vừa tạo xong phiếu {{examTitle}} kèm một số gợi ý học tập nhẹ nhàng. Nhờ các gia đình xem và xác nhận để mình cùng đồng hành với các em trong chặng tới nha.',
    ],
  },
  REMIND_2: {
    neutral: [
      'Kính chào Quý phụ huynh, phiếu {{examTitle}} của các em hiện vẫn đang chờ xác nhận trên bảng theo dõi. Khi có thời gian, kính nhờ gia đình xem qua phần nhận xét và bấm xác nhận để cô/thầy hoàn tất rà soát lớp. Xin cảm ơn.',
      'Kính gửi Quý phụ huynh, cô/thầy xin phép nhắc lại nhẹ nhàng về phiếu {{examTitle}} đang ở trạng thái chờ xác nhận. Sự phản hồi của gia đình sẽ giúp lớp chủ động hơn trong việc sắp xếp nội dung ôn tập phù hợp cho các em.',
    ],
    concise: [
      'Chào Quý phụ huynh, cô/thầy nhắc nhẹ phiếu {{examTitle}} vẫn đang chờ xác nhận. Nhờ các gia đình bấm xác nhận khi thu xếp được thời gian nhé.',
      'Chào Quý phụ huynh, phiếu {{examTitle}} hiện vẫn chưa có xác nhận từ gia đình. Rất mong phụ huynh xem nhận xét và xác nhận giúp lớp ạ.',
    ],
    warm: [
      'Cô/thầy chào Quý phụ huynh, chắc mấy ngày qua các gia đình khá bận nên phiếu {{examTitle}} vẫn đang chờ xác nhận. Lúc nào rảnh, phụ huynh ghé xem nhận xét và bấm xác nhận giúp cô/thầy nhé.',
      'Mến chào Quý phụ huynh, cô/thầy xin phép nhắn lại nhẹ nhàng để gia đình không bỏ sót phiếu {{examTitle}}. Phụ huynh xem qua nhận xét và xác nhận khi thuận tiện để lớp cùng hỗ trợ các em chu đáo hơn ạ.',
    ],
  },
};

export function renderBatchMessageTemplate(
  scenario: ReminderScenario,
  tone: MessageTone,
  examTitle: string,
): string {
  const safeScenario: BatchScenario = scenario === 'REMIND_2' ? 'REMIND_2' : 'REMIND_1';
  const safeExamTitle = examTitle.trim() || 'Đợt kiểm tra';
  return BATCH_MESSAGE_TEMPLATES[safeScenario][tone]
    .replaceAll('{{examTitle}}', safeExamTitle)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function buildLocalBatchRefinedMessage(params: {
  scenario: ReminderScenario;
  tone: MessageTone;
  examTitle: string;
  variantIndex?: number;
}): {
  text: string;
  nextVariantIndex: number;
} {
  const safeScenario: BatchScenario = params.scenario === 'REMIND_2' ? 'REMIND_2' : 'REMIND_1';
  const safeExamTitle = params.examTitle.trim() || 'Đợt kiểm tra';
  const variants = LOCAL_BATCH_REFINEMENT_VARIANTS[safeScenario][params.tone];
  const currentIndex = Math.max(0, params.variantIndex ?? 0);
  const chosenTemplate = variants[currentIndex % variants.length];
  const text = chosenTemplate
    .replaceAll('{{examTitle}}', safeExamTitle)
    .replace(/\s{2,}/g, ' ')
    .trim();

  return {
    text,
    nextVariantIndex: (currentIndex + 1) % variants.length,
  };
}

export function buildSystemReminderMessage(
  studentName: string,
  examTitle: string,
  nextRound: number,
): string {
  const safeStudentName = studentName.trim() || 'học sinh';
  const safeExamTitle = examTitle.trim() || 'Đợt kiểm tra';
  const safeRound = Math.max(1, Math.floor(nextRound));
  return `[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả ${safeExamTitle} của em ${safeStudentName} hiện đang chờ phụ huynh xác nhận trên phiếu điện tử. (Nhắc tự động lần ${safeRound})`;
}

export interface BatchThankYouPreset {
  id: string;
  label: string;
  tone: MessageTone;
  content: string;
}

export const BATCH_THANK_YOU_PRESETS: readonly BatchThankYouPreset[] = [
  {
    id: 'thank-confirm',
    label: 'Cảm ơn xác nhận',
    tone: 'neutral',
    content:
      'Cảm ơn {{parentName}} đã xác nhận phiếu {{examTitle}} của em {{studentName}}. Cô/thầy rất trân trọng sự đồng hành của gia đình.',
  },
  {
    id: 'note-support',
    label: 'Ghi nhận & phối hợp',
    tone: 'warm',
    content:
      'Cô/thầy đã ghi nhận trao đổi của {{parentName}} và sẽ lưu ý đồng hành thêm cùng em {{studentName}} trên lớp ạ.',
  },
  {
    id: 'concise',
    label: 'Ngắn gọn',
    tone: 'concise',
    content:
      'Đã tiếp nhận phản hồi từ {{parentName}} cho phiếu của em {{studentName}}. Cảm ơn gia đình luôn quan tâm và phối hợp cùng lớp ạ.',
  },
] as const;
