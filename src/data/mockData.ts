import type {
  ClassRoom,
  DirectChatTopic,
  GradingBatch,
  StudentSlip,
} from '../types/tracker';

export const MOCK_CLASS_5A1: ClassRoom = {
  id: '5A1',
  name: 'Lớp 5A1',
};

export const MOCK_CLASS_5A2: ClassRoom = {
  id: '5A2',
  name: 'Lớp 5A2',
};

export const MOCK_CLASSES: readonly ClassRoom[] = [
  MOCK_CLASS_5A1,
  MOCK_CLASS_5A2,
];

export const MOCK_BATCHES: readonly GradingBatch[] = [
  {
    id: 'batch-5a1-gk1-toan',
    classId: '5A1',
    title: 'Kiểm tra Giữa kỳ I – Môn Toán',
    subject: 'Toán',
    gradedAt: '02/12/2026',
  },
  {
    id: 'batch-5a1-15p-tuan10',
    classId: '5A1',
    title: 'Kiểm tra 15 phút – Tuần 10',
    subject: 'Toán',
    gradedAt: '25/11/2026',
  },
  {
    id: 'batch-5a2-gk1-toan',
    classId: '5A2',
    title: 'Kiểm tra Giữa kỳ I – Môn Toán',
    subject: 'Toán',
    gradedAt: '02/12/2026',
  },
];

/**
 * Dữ liệu mẫu 3 tầng (100% giả lập, không chứa PII thật):
 * - Lớp 5A1 · Đợt 1 (batch-5a1-gk1-toan): 3 HS chuẩn Checklist MVP (1 CREATED_PENDING, 1 CONFIRMED, 1 NOT_CREATED) -> KPI 50% (1/2)
 * - Lớp 5A1 · Đợt 2 (batch-5a1-15p-tuan10): 3 HS cùng lớp đều CONFIRMED -> KPI 100% (3/3)
 * - Lớp 5A2 · Đợt 1 (batch-5a2-gk1-toan): 36 HS giả lập (15 CONFIRMED, 16 CREATED_PENDING gồm 7 phiếu quá hạn >= 3 ngày, 5 NOT_CREATED) -> KPI 48% (15/31)
 */
const BASE_SLIPS: StudentSlip[] = [
  // ==================== LỚP 5A1 · ĐỢT 1: KT GIỮA KỲ I – MÔN TOÁN (3 HS CHUẨN CHECKLIST) ====================
  {
    id: '5a1-01',
    classId: '5A1',
    batchId: 'batch-5a1-gk1-toan',
    studentCode: 'HS001',
    studentName: 'Nguyễn Minh An',
    parentName: 'Phụ huynh em Minh An',
    status: 'CREATED_PENDING',
    scoreSummary: '8.5/10 – Hoàn thành tốt phần phân số',
    teacherNote:
      'Con nắm chắc phần phân số và trình bày rõ ràng. Cần đọc kỹ hơn yêu cầu ở câu giải toán có lời văn để tránh sót đơn vị.',
    createdAt: '02/12 08:30',
    reminderCount: 0,
    reminderLogs: [],
    daysSinceCreated: 1,
  },
  {
    id: '5a1-02',
    classId: '5A1',
    batchId: 'batch-5a1-gk1-toan',
    studentCode: 'HS002',
    studentName: 'Trần Gia Bảo',
    parentName: 'Phụ huynh em Gia Bảo',
    status: 'CONFIRMED',
    scoreSummary: '9.0/10 – Vận dụng tốt các phép tính',
    teacherNote:
      'Con tính toán cẩn thận, tư duy tốt ở câu vận dụng. Cô khen tinh thần tự giác học tập của con.',
    createdAt: '02/12 08:30',
    confirmedAt: '02/12 09:15',
    parentMessage: 'Gia đình đã nắm kết quả, cảm ơn cô đã nhận xét chi tiết!',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a1-03',
    classId: '5A1',
    batchId: 'batch-5a1-gk1-toan',
    studentCode: 'HS003',
    studentName: 'Lê Thảo Chi',
    parentName: 'Phụ huynh em Thảo Chi',
    status: 'NOT_CREATED',
    reminderCount: 0,
    reminderLogs: [],
  },

  // ==================== LỚP 5A1 · ĐỢT 2: KT 15 PHÚT – TUẦN 10 (100% CONFIRMED) ====================
  {
    id: '5a1-t10-01',
    classId: '5A1',
    batchId: 'batch-5a1-15p-tuan10',
    studentCode: 'HS001',
    studentName: 'Nguyễn Minh An',
    parentName: 'Phụ huynh em Minh An',
    status: 'CONFIRMED',
    scoreSummary: '9.0/10 – Cộng trừ số thập phân chính xác',
    teacherNote:
      'Con làm bài nhanh và đặt tính thẳng hàng. Tiếp tục giữ nhịp luyện tập đều đặn.',
    createdAt: '25/11 08:30',
    confirmedAt: '25/11 19:40',
    parentMessage: 'Gia đình đã xác nhận phiếu tuần 10 của Minh An, cảm ơn cô ạ.',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a1-t10-02',
    classId: '5A1',
    batchId: 'batch-5a1-15p-tuan10',
    studentCode: 'HS002',
    studentName: 'Trần Gia Bảo',
    parentName: 'Phụ huynh em Gia Bảo',
    status: 'CONFIRMED',
    scoreSummary: '9.5/10 – Đổi đơn vị đo độ dài thành thạo',
    teacherNote:
      'Con hoàn thành sớm và kiểm tra lại bài rất cẩn thận.',
    createdAt: '25/11 08:30',
    confirmedAt: '25/11 20:10',
    parentMessage: 'Cảm ơn cô đã cập nhật nhận xét tuần 10 cho gia đình nắm thông tin.',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a1-t10-03',
    classId: '5A1',
    batchId: 'batch-5a1-15p-tuan10',
    studentCode: 'HS003',
    studentName: 'Lê Thảo Chi',
    parentName: 'Phụ huynh em Thảo Chi',
    status: 'CONFIRMED',
    scoreSummary: '8.5/10 – Tiến bộ rõ ở bài tìm thành phần chưa biết',
    teacherNote:
      'Con trình bày sạch sẽ hơn tuần trước, cần chú ý ghi rõ đơn vị ở bước đáp số.',
    createdAt: '25/11 08:35',
    confirmedAt: '26/11 18:15',
    parentMessage: 'Gia đình đã nắm kết quả tuần 10, cuối tuần sẽ cho con rà thêm phần đơn vị.',
    reminderCount: 1,
    lastRemindedAt: '26/11 17:00',
    reminderLogs: [
      {
        round: 1,
        timestamp: '26/11 17:00',
        tone: 'neutral',
        scenario: 'REMIND_1',
        senderType: 'system',
        preview: '[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả Kiểm tra...',
        message:
          '[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả Kiểm tra 15 phút – Tuần 10 của em Lê Thảo Chi hiện đang chờ phụ huynh xác nhận trên phiếu điện tử. (Nhắc tự động lần 1)',
      },
    ],
  },

  // ==================== LỚP 5A2 · ĐỢT 1: KT GIỮA KỲ I – MÔN TOÁN (12 HS GỐC TRONG TỔNG 36 HS) ====================
  {
    id: '5a2-01',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS101',
    studentName: 'Phạm Đức Khang',
    parentName: 'Phụ huynh em Đức Khang',
    status: 'CONFIRMED',
    scoreSummary: '9.5/10 – Hoàn thành xuất sắc cả phần tính toán và hình học',
    teacherNote: 'Con tập trung học tập, trình bày bài làm sạch đẹp và đúng quy trình.',
    createdAt: '02/12 08:30',
    confirmedAt: '02/12 10:05',
    parentMessage: 'Gia đình đã xác nhận phiếu kết quả của con, cảm ơn cô nhiều!',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-02',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS102',
    studentName: 'Vũ Khánh Linh',
    parentName: 'Phụ huynh em Khánh Linh',
    status: 'CONFIRMED',
    scoreSummary: '8.5/10 – Nắm chắc kiến thức trọng tâm',
    teacherNote: 'Con làm tốt phần đổi đơn vị, cần chú ý kiểm tra lại bước đáp số.',
    createdAt: '29/11 08:30',
    confirmedAt: '30/11 19:20',
    parentMessage: 'Cảm ơn cô đã nhắc! Nhờ cô gợi ý thêm 1–2 dạng bài đổi đơn vị diện tích để cuối tuần gia đình cho con luyện thêm được không ạ?',
    directChatRequest: {
      topic: 'HOME_TUTORING',
      timeSlot: 'Buổi tối (19:30–21:00)',
      question:
        'Nhờ cô gợi ý thêm 1–2 dạng bài đổi đơn vị diện tích để cuối tuần gia đình cho con luyện thêm được không ạ?',
      status: 'PENDING',
      requestedAt: '30/11 19:20',
    },
    reminderCount: 1,
    lastRemindedAt: '30/11 17:10',
    reminderLogs: [
      {
        round: 1,
        timestamp: '30/11 17:10',
        tone: 'neutral',
        scenario: 'REMIND_1',
        senderType: 'system',
        preview: '[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả Kiểm tra...',
        message:
          '[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em Vũ Khánh Linh hiện đang chờ phụ huynh xác nhận trên phiếu điện tử. (Nhắc tự động lần 1)',
      },
    ],
  },
  {
    id: '5a2-03',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS103',
    studentName: 'Đỗ Hoàng Nam',
    parentName: 'Phụ huynh em Hoàng Nam',
    status: 'CONFIRMED',
    scoreSummary: '8.0/10 – Đạt yêu cầu cơ bản',
    teacherNote: 'Con có tiến bộ ở các phép tính hỗn số, tiếp tục phát huy.',
    createdAt: '02/12 08:35',
    confirmedAt: '02/12 14:40',
    parentMessage: 'Gia đình đã nhận phiếu ạ. Cô cho hỏi ở phần hỗn số con thường nhầm bước quy đồng hay bước rút gọn để bố mẹ kèm đúng chỗ ạ?',
    directChatRequest: {
      topic: 'DETAIL_WORK',
      timeSlot: 'Cuối giờ chiều (16:30–17:30)',
      question:
        'Cô cho hỏi ở phần hỗn số con thường nhầm bước quy đồng hay bước rút gọn để bố mẹ kèm đúng chỗ ạ?',
      status: 'PENDING',
      requestedAt: '02/12 14:40',
    },
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-04',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS104',
    studentName: 'Bùi Ngọc Ánh',
    parentName: 'Phụ huynh em Ngọc Ánh',
    status: 'CONFIRMED',
    scoreSummary: '9.0/10 – Tư duy logic tốt ở câu nâng cao',
    teacherNote: 'Bài làm cẩn thận, chữ viết rõ ràng.',
    createdAt: '02/12 08:40',
    confirmedAt: '02/12 16:15',
    parentMessage: 'Cảm ơn thầy/cô đã quan tâm đồng hành cùng con.',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-05',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS105',
    studentName: 'Hoàng Tuấn Anh',
    parentName: 'Phụ huynh em Tuấn Anh',
    status: 'CONFIRMED',
    scoreSummary: '7.5/10 – Hiểu phương pháp giải',
    teacherNote: 'Con nắm được cách làm, cần luyện thêm tốc độ tính nhẩm.',
    createdAt: '02/12 08:45',
    confirmedAt: '02/12 20:05',
    parentMessage: 'Gia đình đã nắm nhận xét. Mỗi tối nên cho con luyện tính nhẩm khoảng bao nhiêu phút để không bị quá tải ạ cô?',
    directChatRequest: {
      topic: 'HOME_TUTORING',
      timeSlot: 'Buổi tối (19:30–21:00)',
      question:
        'Mỗi tối nên cho con luyện tính nhẩm khoảng bao nhiêu phút để không bị quá tải ạ cô?',
      status: 'PENDING',
      requestedAt: '02/12 20:05',
    },
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-06',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS106',
    studentName: 'Đặng Phương Anh',
    parentName: 'Phụ huynh em Phương Anh',
    status: 'CREATED_PENDING',
    scoreSummary: '7.5/10 – Cần ôn thêm bài toán tỷ số phần trăm',
    teacherNote: 'Con hoàn thành phần cơ bản, gia đình nhắc con đọc kỹ đề ở bài giải cuối.',
    createdAt: '28/11 08:30',
    reminderCount: 1,
    lastRemindedAt: '30/11 18:00',
    reminderLogs: [
      {
        round: 1,
        timestamp: '30/11 18:00',
        tone: 'neutral',
        scenario: 'REMIND_1',
        senderType: 'system',
        preview: '[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả Kiểm tra...',
        message:
          '[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em Đặng Phương Anh hiện đang chờ phụ huynh xác nhận trên phiếu điện tử. (Nhắc tự động lần 1)',
      },
    ],
    daysSinceCreated: 4,
  },
  {
    id: '5a2-07',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS107',
    studentName: 'Ngô Minh Châu',
    parentName: 'Phụ huynh em Minh Châu',
    status: 'CREATED_PENDING',
    scoreSummary: '8.0/10 – Hoàn thành tốt phần số thập phân',
    teacherNote: 'Con nắm chắc phép cộng trừ số thập phân, cần giữ tốc độ đều ở câu cuối.',
    createdAt: '24/11 08:30',
    reminderCount: 1,
    lastRemindedAt: '27/11 19:30',
    reminderLogs: [
      {
        round: 1,
        timestamp: '27/11 19:30',
        tone: 'neutral',
        scenario: 'REMIND_1',
        senderType: 'system',
        preview: '[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả Kiểm tra...',
        message:
          '[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em Ngô Minh Châu hiện đang chờ phụ huynh xác nhận trên phiếu điện tử. (Nhắc tự động lần 1)',
      },
    ],
    daysSinceCreated: 8,
  },
  {
    id: '5a2-08',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS108',
    studentName: 'Dương Quang Dũng',
    parentName: 'Phụ huynh em Quang Dũng',
    status: 'CREATED_PENDING',
    scoreSummary: '8.5/10 – Trình bày mạch lạc',
    teacherNote: 'Con có tiến bộ rõ rệt so với giữa tháng trước.',
    createdAt: '02/12 08:50',
    reminderCount: 0,
    reminderLogs: [],
    daysSinceCreated: 1,
  },
  {
    id: '5a2-09',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS109',
    studentName: 'Lý Thùy Dương',
    parentName: 'Phụ huynh em Thùy Dương',
    status: 'CREATED_PENDING',
    scoreSummary: '8.0/10 – Nắm tốt công thức diện tích',
    teacherNote: 'Con làm bài chắc chắn, cần cẩn thận hơn khi đổi đơn vị mét vuông.',
    createdAt: '02/12 08:55',
    reminderCount: 0,
    reminderLogs: [],
    daysSinceCreated: 1,
  },
  {
    id: '5a2-10',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS110',
    studentName: 'Trương Hải Đăng',
    parentName: 'Phụ huynh em Hải Đăng',
    status: 'CREATED_PENDING',
    scoreSummary: '7.0/10 – Hoàn thành các câu nhận biết',
    teacherNote: 'Gia đình đồng hành nhắc con luyện thêm dạng tìm X có hai bước tính.',
    createdAt: '01/12 09:00',
    reminderCount: 0,
    reminderLogs: [],
    daysSinceCreated: 2,
  },
  {
    id: '5a2-11',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS111',
    studentName: 'Võ Hương Giang',
    parentName: 'Phụ huynh em Hương Giang',
    status: 'NOT_CREATED',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-12',
    classId: '5A2',
    batchId: 'batch-5a2-gk1-toan',
    studentCode: 'HS112',
    studentName: 'Phan Gia Hân',
    parentName: 'Phụ huynh em Gia Hân',
    status: 'NOT_CREATED',
    reminderCount: 0,
    reminderLogs: [],
  },
];

interface ExtraStudentSeed {
  fullName: string;
  callName: string;
}

// 24 học sinh bổ sung cho lớp 5A2 (5a2-13..5a2-36) để tổng sĩ số lớp 5A2 đạt đúng 36 HS
const EXTRA_5A2_SEEDS: readonly ExtraStudentSeed[] = [
  { fullName: 'Đinh Trung Hiếu', callName: 'Trung Hiếu' },
  { fullName: 'Nguyễn Minh Hiếu', callName: 'Minh Hiếu' },
  { fullName: 'Trần Ngọc Hoa', callName: 'Ngọc Hoa' },
  { fullName: 'Lê Việt Hoàng', callName: 'Việt Hoàng' },
  { fullName: 'Phạm Gia Huy', callName: 'Gia Huy' },
  { fullName: 'Vũ Quỳnh Hương', callName: 'Quỳnh Hương' },
  { fullName: 'Đỗ Mạnh Hùng', callName: 'Mạnh Hùng' },
  { fullName: 'Bùi Bảo Khánh', callName: 'Bảo Khánh' },
  { fullName: 'Hoàng Minh Khôi', callName: 'Minh Khôi' },
  { fullName: 'Đặng Ngọc Khuê', callName: 'Ngọc Khuê' },
  { fullName: 'Ngô Tuấn Kiệt', callName: 'Tuấn Kiệt' },
  { fullName: 'Dương Bảo Lâm', callName: 'Bảo Lâm' },
  { fullName: 'Lý Mai Lan', callName: 'Mai Lan' },
  { fullName: 'Trương Phương Linh', callName: 'Phương Linh' },
  { fullName: 'Võ Nhật Long', callName: 'Nhật Long' },
  { fullName: 'Phan Thảo Ly', callName: 'Thảo Ly' },
  { fullName: 'Đinh Khánh Ly', callName: 'Khánh Ly' },
  { fullName: 'Nguyễn Đức Mạnh', callName: 'Đức Mạnh' },
  { fullName: 'Trần Nhật Minh', callName: 'Nhật Minh' },
  { fullName: 'Lê Trà My', callName: 'Trà My' },
  { fullName: 'Phạm Bảo Ngọc', callName: 'Bảo Ngọc' },
  { fullName: 'Vũ Thảo Ngân', callName: 'Thảo Ngân' },
  { fullName: 'Đỗ Khôi Nguyên', callName: 'Khôi Nguyên' },
  { fullName: 'Bùi Yến Nhi', callName: 'Yến Nhi' },
];

const EXTRA_SCORE_SUMMARIES: readonly string[] = [
  '9.5/10 – Hoàn thành xuất sắc phần phân số và hình học',
  '8.5/10 – Nắm chắc kiến thức trọng tâm, trình bày rõ ràng',
  '8.0/10 – Đạt yêu cầu cơ bản, cần rèn thêm tốc độ tính nhẩm',
  '7.5/10 – Hiểu phương pháp giải, chú ý kiểm tra lại đơn vị đo',
  '9.0/10 – Tư duy logic tốt ở bài toán có lời văn',
];

const EXTRA_TEACHER_NOTES: readonly string[] = [
  'Con tập trung học tập, trình bày bài làm sạch đẹp và đúng thứ tự các bước.',
  'Con nắm tốt quy tắc tính toán, cần đọc kỹ đề ở câu đổi đơn vị đo để tránh nhầm.',
  'Con có tiến bộ rõ rệt so với đợt kiểm tra trước, tiếp tục duy trì thói quen soát lại bài.',
  'Con làm tốt các câu cơ bản; gia đình nhắc con ôn thêm dạng toán tìm thành phần chưa biết.',
  'Bài làm cẩn thận, chữ viết rõ ràng, vận dụng linh hoạt công thức diện tích.',
];

const EXTRA_CONFIRMED_MESSAGES: readonly (string | undefined)[] = [
  'Gia đình đã xác nhận phiếu kết quả và sẽ nhắc con ôn thêm phần đọc kỹ đề bài.',
  'Cảm ơn cô đã nhận xét chi tiết, gia đình đã nắm được tình hình học tập của con.',
  'Phụ huynh đã xác nhận kết quả của con, cuối tuần gia đình sẽ cho con luyện thêm bài tập.',
  'Cảm ơn thầy/cô đã quan tâm đồng hành cùng con trong đợt kiểm tra vừa qua.',
  undefined,
];

function formatDemoTime(baseHour: number, offsetMinutes: number): string {
  const totalMinutes = baseHour * 60 + offsetMinutes;
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `02/12 ${hours}:${minutes}`;
}

function buildExtra5A2Slips(): StudentSlip[] {
  // Phân bổ 24 HS bổ sung:
  // - idx 0..10 (11 HS): CREATED_PENDING (idx 0..4 quá hạn >= 3 ngày & reminderCount: 1; idx 5..10 mới tạo)
  // - idx 11..20 (10 HS): CONFIRMED
  // - idx 21..23 (3 HS): NOT_CREATED
  // Tổng lớp 5A2 = 36 HS: 15 CONFIRMED, 16 CREATED_PENDING (gồm 7 quá hạn >= 3 ngày), 5 NOT_CREATED -> KPI 15/31 = 48%.
  return EXTRA_5A2_SEEDS.map((seed, idx) => {
    const num = idx + 13; // 5a2-13..5a2-36, HS113..HS136
    const studentName = seed.fullName;
    const parentName = `Phụ huynh em ${seed.callName}`;
    const base: StudentSlip = {
      id: `5a2-${String(num).padStart(2, '0')}`,
      classId: '5A2',
      batchId: 'batch-5a2-gk1-toan',
      studentCode: `HS${100 + num}`,
      studentName,
      parentName,
      status: 'NOT_CREATED',
      reminderCount: 0,
      reminderLogs: [],
    };

    if (idx >= 21) {
      return base;
    }

    const scoreSummary = EXTRA_SCORE_SUMMARIES[idx % EXTRA_SCORE_SUMMARIES.length];
    const teacherNote = EXTRA_TEACHER_NOTES[idx % EXTRA_TEACHER_NOTES.length];
    const createdAt = formatDemoTime(8, 30 + (idx % 40));

    if (idx < 11) {
      const isOverdue = idx < 5;
      const daysSinceCreated = isOverdue ? (idx % 2 === 0 ? 4 : 8) : 1 + (idx % 2);
      const reminderMessage = `[Thông báo hệ thống · Trợ lý chấm bài] Phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em ${studentName} hiện đang chờ phụ huynh xác nhận trên phiếu điện tử. (Nhắc tự động lần 1)`;

      return {
        ...base,
        status: 'CREATED_PENDING',
        scoreSummary,
        teacherNote,
        createdAt: isOverdue ? '28/11 08:30' : createdAt,
        daysSinceCreated,
        reminderCount: isOverdue ? 1 : 0,
        lastRemindedAt: isOverdue ? '30/11 18:15' : undefined,
        reminderLogs: isOverdue
          ? [
              {
                round: 1,
                timestamp: '30/11 18:15',
                tone: 'neutral',
                scenario: 'REMIND_1',
                senderType: 'system',
                preview: `${reminderMessage.slice(0, 60)}…`,
                message: reminderMessage,
              },
            ]
          : [],
      };
    }

    // idx 11..20 -> 10 CONFIRMED
    const confirmedAt = formatDemoTime(10, 10 + ((idx - 11) * 13) % 120);
    const parentMessage = EXTRA_CONFIRMED_MESSAGES[(idx - 11) % EXTRA_CONFIRMED_MESSAGES.length];
    return {
      ...base,
      status: 'CONFIRMED',
      scoreSummary,
      teacherNote,
      createdAt,
      confirmedAt,
      parentMessage,
    };
  });
}

export const INITIAL_SLIPS: StudentSlip[] = [
  ...BASE_SLIPS,
  ...buildExtra5A2Slips(),
];

export const DEFAULT_MOCK_SCORE_SUMMARY = '8.0/10 – Đạt yêu cầu kiến thức trọng tâm';
export const DEFAULT_MOCK_TEACHER_NOTE =
  'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.';

export const QUICK_PARENT_REPLIES: readonly string[] = [
  'Gia đình đã nắm kết quả và sẽ nhắc con ôn thêm phần giải toán có lời văn.',
  'Cảm ơn cô đã nhận xét chi tiết, gia đình đã nắm được tình hình học tập của con.',
  'Gia đình đã xác nhận phiếu kết quả của con, chúc cô nhiều sức khỏe!',
];

export const DIRECT_CHAT_TOPICS: readonly { id: DirectChatTopic; label: string }[] = [
  { id: 'DETAIL_WORK', label: 'Hỏi chi tiết bài làm' },
  { id: 'HOME_TUTORING', label: 'Cách kèm con tại nhà' },
  { id: 'LEARNING_ATTITUDE', label: 'Tâm lý / thái độ học' },
  { id: 'OTHER', label: 'Khác' },
] as const;

export const DIRECT_CHAT_TIME_SLOTS: readonly string[] = [
  'Cuối giờ chiều (16:30–17:30)',
  'Buổi tối (19:30–21:00)',
  'Sáng thứ 7 (08:30–10:00)',
];

export const QUICK_DIRECT_CHAT_QUESTIONS: readonly string[] = [
  'Nhờ cô chỉ rõ giúp gia đình bước con hay nhầm để kèm con ôn lại ạ.',
  'Gia đình xin lịch trao đổi ngắn với cô về cách hỗ trợ con luyện tập tại nhà.',
];

export function getDirectChatTopicLabel(topic: DirectChatTopic): string {
  return DIRECT_CHAT_TOPICS.find((item) => item.id === topic)?.label ?? 'Khác';
}
