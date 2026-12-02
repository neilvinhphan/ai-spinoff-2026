import type { ClassRoom, StudentSlip } from '../types/tracker';

export const MOCK_CLASS_5A1: ClassRoom = {
  id: '5A1',
  name: 'Lớp 5A1 (Mẫu Checklist)',
  examTitle: 'Kiểm tra Giữa kỳ I – Môn Toán',
  examDate: '02/12/2026',
};

export const MOCK_CLASS_5A2: ClassRoom = {
  id: '5A2',
  name: 'Lớp 5A2 (Sĩ số thực tế)',
  examTitle: 'Kiểm tra Giữa kỳ I – Môn Toán',
  examDate: '02/12/2026',
};

export const MOCK_CLASSES: readonly ClassRoom[] = [
  MOCK_CLASS_5A1,
  MOCK_CLASS_5A2,
];

/**
 * Dữ liệu mẫu v2.0 (100% giả lập có hậu tố (Mẫu), không chứa PII thật — tổng cộng 60 học sinh):
 * - Lớp 5A1: đúng 3 học sinh chuẩn Checklist MVP (1 CREATED_PENDING, 1 CONFIRMED, 1 NOT_CREATED) -> KPI 50% (1/2)
 * - Lớp 5A2: 57 học sinh giả lập (22 CONFIRMED, 25 CREATED_PENDING gồm nhóm nhắc lần 2 quá hạn, 10 NOT_CREATED) -> KPI 47% (22/47), phục vụ test phân trang & độ trễ
 */
const BASE_SLIPS: StudentSlip[] = [
  // ==================== LỚP 5A1 (3 HS CHUẨN CHECKLIST) ====================
  {
    id: '5a1-01',
    classId: '5A1',
    studentCode: 'HS001',
    studentName: 'Nguyễn Minh An (Mẫu)',
    parentName: 'Phụ huynh em Minh An (Mẫu)',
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
    studentCode: 'HS002',
    studentName: 'Trần Gia Bảo (Mẫu)',
    parentName: 'Phụ huynh em Gia Bảo (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '9.0/10 – Vận dụng tốt các phép tính',
    teacherNote:
      'Con tính toán cẩn thận, tư duy tốt ở câu vận dụng. Cô khen tinh thần tự giác học tập của con.',
    createdAt: '02/12 08:30',
    confirmedAt: '02/12 09:15',
    parentMessage: 'Gia đình đã xem kết quả, cảm ơn cô đã nhận xét chi tiết!',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a1-03',
    classId: '5A1',
    studentCode: 'HS003',
    studentName: 'Lê Thảo Chi (Mẫu)',
    parentName: 'Phụ huynh em Thảo Chi (Mẫu)',
    status: 'NOT_CREATED',
    reminderCount: 0,
    reminderLogs: [],
  },

  // ==================== LỚP 5A2 (12 HS: 5 CONFIRMED, 5 CREATED_PENDING, 2 NOT_CREATED) ====================
  {
    id: '5a2-01',
    classId: '5A2',
    studentCode: 'HS101',
    studentName: 'Phạm Đức Khang (Mẫu)',
    parentName: 'Phụ huynh em Đức Khang (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '9.5/10 – Hoàn thành xuất sắc cả phần tính toán và hình học',
    teacherNote: 'Con tập trung học tập, trình bày bài làm sạch đẹp và đúng quy trình.',
    createdAt: '02/12 08:30',
    confirmedAt: '02/12 10:05',
    parentMessage: 'Gia đình đã xem phiếu kết quả của con, cảm ơn cô nhiều!',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-02',
    classId: '5A2',
    studentCode: 'HS102',
    studentName: 'Vũ Khánh Linh (Mẫu)',
    parentName: 'Phụ huynh em Khánh Linh (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '8.5/10 – Nắm chắc kiến thức trọng tâm',
    teacherNote: 'Con làm tốt phần đổi đơn vị, cần chú ý kiểm tra lại bước đáp số.',
    createdAt: '29/11 08:30',
    confirmedAt: '30/11 19:20',
    parentMessage: 'Cảm ơn cô đã nhắc, gia đình đã cùng con rà lại phần đáp số.',
    reminderCount: 1,
    lastRemindedAt: '30/11 17:10',
    reminderLogs: [
      {
        round: 1,
        timestamp: '30/11 17:10',
        tone: 'neutral',
        scenario: 'REMIND_1',
        preview: 'Kính chào Phụ huynh em Khánh Linh (Mẫu), phiếu kết quả...',
        message:
          'Kính chào Phụ huynh em Khánh Linh (Mẫu), phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em Vũ Khánh Linh (Mẫu) đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời phụ huynh xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em. Trân trọng cảm ơn.',
      },
    ],
  },
  {
    id: '5a2-03',
    classId: '5A2',
    studentCode: 'HS103',
    studentName: 'Đỗ Hoàng Nam (Mẫu)',
    parentName: 'Phụ huynh em Hoàng Nam (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '8.0/10 – Đạt yêu cầu cơ bản',
    teacherNote: 'Con có tiến bộ ở các phép tính hỗn số, tiếp tục phát huy.',
    createdAt: '02/12 08:35',
    confirmedAt: '02/12 14:40',
    parentMessage: 'Gia đình đã nắm thông tin học tập của con ạ.',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-04',
    classId: '5A2',
    studentCode: 'HS104',
    studentName: 'Bùi Ngọc Ánh (Mẫu)',
    parentName: 'Phụ huynh em Ngọc Ánh (Mẫu)',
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
    studentCode: 'HS105',
    studentName: 'Hoàng Tuấn Anh (Mẫu)',
    parentName: 'Phụ huynh em Tuấn Anh (Mẫu)',
    status: 'CONFIRMED',
    scoreSummary: '7.5/10 – Hiểu phương pháp giải',
    teacherNote: 'Con nắm được cách làm, cần luyện thêm tốc độ tính nhẩm.',
    createdAt: '02/12 08:45',
    confirmedAt: '02/12 20:05',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-06',
    classId: '5A2',
    studentCode: 'HS106',
    studentName: 'Đặng Phương Anh (Mẫu)',
    parentName: 'Phụ huynh em Phương Anh (Mẫu)',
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
        preview: 'Kính chào Phụ huynh em Phương Anh (Mẫu), phiếu kết quả...',
        message:
          'Kính chào Phụ huynh em Phương Anh (Mẫu), phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em Đặng Phương Anh (Mẫu) đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời phụ huynh xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em. Trân trọng cảm ơn.',
      },
    ],
    daysSinceCreated: 4,
  },
  {
    id: '5a2-07',
    classId: '5A2',
    studentCode: 'HS107',
    studentName: 'Ngô Minh Châu (Mẫu)',
    parentName: 'Phụ huynh em Minh Châu (Mẫu)',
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
        tone: 'warm',
        scenario: 'REMIND_1',
        preview: 'Cô/thầy mến chào Phụ huynh em Minh Châu (Mẫu), phiếu...',
        message:
          'Cô/thầy mến chào Phụ huynh em Minh Châu (Mẫu), phiếu nhận xét Kiểm tra Giữa kỳ I – Môn Toán của em Ngô Minh Châu (Mẫu) hiện đã sẵn sàng. Gia đình mình dành ít phút xem nội dung trao đổi và bấm xác nhận để cô/thầy yên tâm phối hợp hỗ trợ em nhé.',
      },
    ],
    daysSinceCreated: 8,
  },
  {
    id: '5a2-08',
    classId: '5A2',
    studentCode: 'HS108',
    studentName: 'Dương Quang Dũng (Mẫu)',
    parentName: 'Phụ huynh em Quang Dũng (Mẫu)',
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
    studentCode: 'HS109',
    studentName: 'Lý Thùy Dương (Mẫu)',
    parentName: 'Phụ huynh em Thùy Dương (Mẫu)',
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
    studentCode: 'HS110',
    studentName: 'Trương Hải Đăng (Mẫu)',
    parentName: 'Phụ huynh em Hải Đăng (Mẫu)',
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
    studentCode: 'HS111',
    studentName: 'Võ Hương Giang (Mẫu)',
    parentName: 'Phụ huynh em Hương Giang (Mẫu)',
    status: 'NOT_CREATED',
    reminderCount: 0,
    reminderLogs: [],
  },
  {
    id: '5a2-12',
    classId: '5A2',
    studentCode: 'HS112',
    studentName: 'Phan Gia Hân (Mẫu)',
    parentName: 'Phụ huynh em Gia Hân (Mẫu)',
    status: 'NOT_CREATED',
    reminderCount: 0,
    reminderLogs: [],
  },
];

interface ExtraStudentSeed {
  fullName: string;
  callName: string;
}

// 45 học sinh bổ sung cho lớp 5A2 (5a2-13..5a2-57) để tổng toàn bộ dữ liệu mẫu đạt đúng 60 học sinh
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
  { fullName: 'Hoàng Minh Nhật', callName: 'Minh Nhật' },
  { fullName: 'Đặng Tâm Như', callName: 'Tâm Như' },
  { fullName: 'Ngô Tấn Phát', callName: 'Tấn Phát' },
  { fullName: 'Dương Gia Phúc', callName: 'Gia Phúc' },
  { fullName: 'Lý Minh Quân', callName: 'Minh Quân' },
  { fullName: 'Trương Anh Quốc', callName: 'Anh Quốc' },
  { fullName: 'Võ Như Quỳnh', callName: 'Như Quỳnh' },
  { fullName: 'Phan Thanh Sơn', callName: 'Thanh Sơn' },
  { fullName: 'Đinh Minh Tâm', callName: 'Minh Tâm' },
  { fullName: 'Nguyễn Thanh Thảo', callName: 'Thanh Thảo' },
  { fullName: 'Trần Anh Thư', callName: 'Anh Thư' },
  { fullName: 'Lê Minh Thư', callName: 'Minh Thư' },
  { fullName: 'Phạm Thủy Tiên', callName: 'Thủy Tiên' },
  { fullName: 'Vũ Bảo Trâm', callName: 'Bảo Trâm' },
  { fullName: 'Đỗ Minh Trí', callName: 'Minh Trí' },
  { fullName: 'Bùi Quốc Trung', callName: 'Quốc Trung' },
  { fullName: 'Hoàng Thanh Tú', callName: 'Thanh Tú' },
  { fullName: 'Đặng Cẩm Vân', callName: 'Cẩm Vân' },
  { fullName: 'Ngô Khánh Vy', callName: 'Khánh Vy' },
  { fullName: 'Dương Thảo Vy', callName: 'Thảo Vy' },
  { fullName: 'Lý Hải Yến', callName: 'Hải Yến' },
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
  'Gia đình đã xem phiếu kết quả và sẽ nhắc con ôn thêm phần đọc kỹ đề bài.',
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
  // Phân bổ 45 HS thêm: 20 CREATED_PENDING (0..19), 17 CONFIRMED (20..36), 8 NOT_CREATED (37..44)
  // Tổng lớp 5A2 = 57 HS (25 CREATED_PENDING, 22 CONFIRMED, 10 NOT_CREATED); tổng 2 lớp = 60 HS.
  return EXTRA_5A2_SEEDS.map((seed, idx) => {
    const num = idx + 13; // 5a2-13..5a2-57, HS113..HS157
    const studentName = `${seed.fullName} (Mẫu)`;
    const parentName = `Phụ huynh em ${seed.callName} (Mẫu)`;
    const base: StudentSlip = {
      id: `5a2-${String(num).padStart(2, '0')}`,
      classId: '5A2',
      studentCode: `HS${100 + num}`,
      studentName,
      parentName,
      status: 'NOT_CREATED',
      reminderCount: 0,
      reminderLogs: [],
    };

    if (idx >= 37) {
      return base;
    }

    const scoreSummary = EXTRA_SCORE_SUMMARIES[idx % EXTRA_SCORE_SUMMARIES.length];
    const teacherNote = EXTRA_TEACHER_NOTES[idx % EXTRA_TEACHER_NOTES.length];
    const createdAt = formatDemoTime(8, 30 + (idx % 40));

    if (idx < 20) {
      const hasFirstReminder = idx % 3 === 0; // 7 phiếu đã nhắc lần 1
      const daysSinceCreated = hasFirstReminder ? (idx % 2 === 0 ? 4 : 8) : 1 + (idx % 2);
      const reminderMessage = `Kính chào ${parentName}, phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em ${studentName} đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời phụ huynh xem nhận xét chi tiết và bấm xác nhận giúp cô/thầy nắm thông tin đồng hành cùng em. Trân trọng cảm ơn.`;

      return {
        ...base,
        status: 'CREATED_PENDING',
        scoreSummary,
        teacherNote,
        createdAt: hasFirstReminder ? '28/11 08:30' : createdAt,
        daysSinceCreated,
        reminderCount: hasFirstReminder ? 1 : 0,
        lastRemindedAt: hasFirstReminder ? '30/11 18:15' : undefined,
        reminderLogs: hasFirstReminder
          ? [
              {
                round: 1,
                timestamp: '30/11 18:15',
                tone: 'neutral',
                scenario: 'REMIND_1',
                preview: `${reminderMessage.slice(0, 60)}…`,
                message: reminderMessage,
              },
            ]
          : [],
      };
    }

    // idx 20..36 -> 17 CONFIRMED
    const confirmedAt = formatDemoTime(10, 10 + ((idx - 20) * 11) % 120);
    const parentMessage = EXTRA_CONFIRMED_MESSAGES[(idx - 20) % EXTRA_CONFIRMED_MESSAGES.length];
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

export const DEFAULT_MOCK_SCORE_SUMMARY = '8.0/10 – Đạt yêu cầu kiến thức trọng tâm (Mẫu)';
export const DEFAULT_MOCK_TEACHER_NOTE =
  'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.';

export const QUICK_PARENT_REPLIES: readonly string[] = [
  'Gia đình đã xem kết quả và sẽ nhắc con ôn thêm phần giải toán có lời văn.',
  'Cảm ơn cô đã nhận xét chi tiết, gia đình đã nắm được tình hình học tập của con.',
  'Gia đình đã xác nhận phiếu kết quả của con, chúc cô nhiều sức khỏe!',
];
