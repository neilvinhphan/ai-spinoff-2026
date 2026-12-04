import type {
  ClassRoom,
  ClassStudent,
  FeedbackSlip,
  GradingBatch,
  SlipStatus,
  TrackerState,
} from './types';

export const QUICK_PARENT_REPLIES: readonly string[] = [
  'Gia đình đã xem phiếu kết quả, cảm ơn cô đã nhận xét chi tiết!',
  'Nhờ cô gợi ý thêm 2 bài tập cơ bản để tối nay gia đình cùng con ôn lại ạ.',
  'Gia đình đã nắm thông tin học tập của con và sẽ nhắc con trình bày cẩn thận hơn.',
];

export const DEFAULT_MOCK_SCORE_SUMMARY = '8.0/10 – Hoàn thành yêu cầu kiến thức trọng tâm (Mẫu)';
export const DEFAULT_MOCK_STRENGTHS = 'Con hoàn thành đầy đủ các câu nhận biết và trình bày gọn gàng (Mẫu).';
export const DEFAULT_MOCK_IMPROVEMENT = 'Cần đọc kỹ đơn vị đo ở bài toán có lời văn để đạt kết quả cao hơn (Mẫu).';

const CLASS_5A2_NAMES: readonly string[] = [
  'Phạm Minh Khoa',
  'Vũ Bảo Trâm',
  'Đỗ Hoàng Nam',
  'Bùi Ngọc Ánh',
  'Hoàng Tuấn Anh',
  'Đặng Phương Anh',
  'Ngô Minh Châu',
  'Dương Quang Dũng',
  'Phan Thảo Vy',
  'Huỳnh Quốc Bảo',
  'Võ Hà My',
  'Hồ Anh Quân',
  'Nguyễn Khánh Chi',
  'Trần Hữu Phúc',
  'Lê Quỳnh Anh',
  'Phạm Minh Nhật',
  'Hoàng Ngọc Hân',
  'Vũ Hải Đăng',
  'Đặng Thùy Dương',
  'Bùi Khôi Nguyên',
  'Đỗ Yến Nhi',
  'Ngô Trọng Nghĩa',
  'Dương Bảo Trâm',
  'Phan Minh Quân',
  'Huỳnh Tường Vy',
  'Võ Gia Khiêm',
  'Hồ Ngọc Diệp',
  'Nguyễn Tiến Đạt',
  'Trần Bảo Châu',
  'Lê Gia Hân',
  'Phạm Đức Huy',
  'Hoàng Minh Thư',
];

export function generateDe08SeedState(): TrackerState {
  const classes: ClassRoom[] = [
    {
      id: '5A1',
      name: 'Lớp 5A1 (Mẫu Checklist)',
      description: '3 học sinh giả lập phủ đủ 3 trạng thái chuẩn MVP Đề 08',
    },
    {
      id: '5A2',
      name: 'Lớp 5A2 (Sĩ số thực tế)',
      description: '32 học sinh giả lập có nhóm quá hạn >72h & >7 ngày để kiểm thử lọc nhanh và nhắc hàng loạt',
    },
  ];

  const batches: GradingBatch[] = [
    {
      id: 'batch-5a1-gk1',
      classId: '5A1',
      title: 'Kiểm tra Giữa kỳ I – Môn Toán',
      subject: 'Toán',
      gradedAt: '02/12/2026',
    },
    {
      id: 'batch-5a1-15p',
      classId: '5A1',
      title: 'Kiểm tra 15 phút – Tuần 10',
      subject: 'Toán',
      gradedAt: '25/11/2026',
    },
    {
      id: 'batch-5a2-gk1',
      classId: '5A2',
      title: 'Kiểm tra Giữa kỳ I – Môn Toán',
      subject: 'Toán',
      gradedAt: '02/12/2026',
    },
  ];

  const students5A1: ClassStudent[] = [
    {
      id: 'stu-5a1-01',
      classId: '5A1',
      code: 'HS001',
      accessPin: '1001',
      fullName: 'Nguyễn Minh An (Mẫu)',
      parentName: 'Phụ huynh em Minh An (Mẫu)',
    },
    {
      id: 'stu-5a1-02',
      classId: '5A1',
      code: 'HS002',
      accessPin: '1002',
      fullName: 'Trần Gia Bảo (Mẫu)',
      parentName: 'Phụ huynh em Gia Bảo (Mẫu)',
    },
    {
      id: 'stu-5a1-03',
      classId: '5A1',
      code: 'HS003',
      accessPin: '1003',
      fullName: 'Lê Thảo Chi (Mẫu)',
      parentName: 'Phụ huynh em Thảo Chi (Mẫu)',
    },
  ];

  const students5A2: ClassStudent[] = CLASS_5A2_NAMES.map((baseName, idx) => {
    const shortName = baseName.split(' ').slice(-2).join(' ');
    return {
      id: `stu-5a2-${String(idx + 1).padStart(2, '0')}`,
      classId: '5A2',
      code: `HS${101 + idx}`,
      accessPin: `${2101 + idx}`,
      fullName: `${baseName} (Mẫu)`,
      parentName: `Phụ huynh em ${shortName} (Mẫu)`,
    };
  });

  const students = [...students5A1, ...students5A2];

  // Lớp 5A1 · Đợt 1: 3 HS phủ đúng 3 trạng thái -> KPI 50% (1/2 phiếu đã tạo)
  const slips5A1Batch1: FeedbackSlip[] = [
    {
      id: '5a1-01',
      classId: '5A1',
      batchId: 'batch-5a1-gk1',
      studentId: 'stu-5a1-01',
      status: 'CREATED_PENDING',
      scoreSummary: '8.5/10 – Hoàn thành tốt phần phân số (Mẫu)',
      teacherStrengths: 'Con nắm chắc quy tắc quy đồng, cộng trừ phân số và trình bày rõ ràng.',
      teacherImprovement: 'Cần đọc kỹ đơn vị ở câu giải toán có lời văn để tránh sót bước kết luận.',
      createdAt: '02/12 08:30',
      reminderCount: 0,
      reminderLogs: [],
      daysSinceCreated: 1,
    },
    {
      id: '5a1-02',
      classId: '5A1',
      batchId: 'batch-5a1-gk1',
      studentId: 'stu-5a1-02',
      status: 'CONFIRMED',
      scoreSummary: '9.0/10 – Vận dụng tốt các phép tính (Mẫu)',
      teacherStrengths: 'Con tính toán cẩn thận, tư duy logic tốt ở câu vận dụng nâng cao.',
      teacherImprovement: 'Duy trì nhịp tự luyện đều đặn mỗi tuần và thử sức thêm bài tập mở rộng.',
      createdAt: '02/12 08:30',
      confirmedAt: '02/12 09:15',
      parentMessage: 'Gia đình đã xem phiếu kết quả, cảm ơn cô đã nhận xét chi tiết!',
      reminderCount: 0,
      reminderLogs: [],
    },
    {
      id: '5a1-03',
      classId: '5A1',
      batchId: 'batch-5a1-gk1',
      studentId: 'stu-5a1-03',
      status: 'NOT_CREATED',
      reminderCount: 0,
      reminderLogs: [],
    },
  ];

  // Lớp 5A1 · Đợt 2: 3/3 đã xác nhận -> KPI 100%
  const slips5A1Batch2: FeedbackSlip[] = students5A1.map((stu, idx) => ({
    id: `5a1-t10-0${idx + 1}`,
    classId: '5A1',
    batchId: 'batch-5a1-15p',
    studentId: stu.id,
    status: 'CONFIRMED',
    scoreSummary: `${(8.5 + idx * 0.5).toFixed(1)}/10 – Nắm chắc kiến thức tuần 10 (Mẫu)`,
    teacherStrengths: 'Hoàn thành đúng thời gian quy định, đặt tính thẳng hàng.',
    teacherImprovement: 'Tiếp tục duy trì tinh thần học tập tích cực.',
    createdAt: '25/11 08:30',
    confirmedAt: `25/11 19:${String(15 + idx * 10).padStart(2, '0')}`,
    parentMessage: 'Gia đình đã xem phiếu tuần 10 của con, cảm ơn cô ạ.',
    reminderCount: 0,
    reminderLogs: [],
  }));

  // Lớp 5A2 · Đợt 1 (32 HS): 13 CONFIRMED, 14 CREATED_PENDING (gồm 7 quá hạn >72h, trong đó 4 quá hạn >7 ngày), 5 NOT_CREATED
  // KPI = 13 / (13 + 14) = 48% (khớp sát số liệu giả định 48% của Đề 08!)
  const slips5A2: FeedbackSlip[] = students5A2.map((stu, idx) => {
    let status: SlipStatus = 'CONFIRMED';
    let daysSinceCreated: number | undefined;
    let reminderCount = 0;

    if (idx < 13) {
      status = 'CONFIRMED';
    } else if (idx < 27) {
      status = 'CREATED_PENDING';
      if (idx < 17) {
        // 4 phiếu quá hạn > 7 ngày (đã nhắc lần 1)
        daysSinceCreated = 8;
        reminderCount = 1;
      } else if (idx < 20) {
        // 3 phiếu quá hạn > 72h (đã nhắc lần 1)
        daysSinceCreated = 4;
        reminderCount = 1;
      } else {
        // 7 phiếu mới tạo 1-2 ngày
        daysSinceCreated = (idx % 2) + 1;
        reminderCount = 0;
      }
    } else {
      status = 'NOT_CREATED';
    }

    const score = (6.5 + ((idx * 3) % 7) * 0.5).toFixed(1);
    const parentMessagesPool = [
      'Gia đình đã xem kết quả của con, cảm ơn cô đã theo sát ạ.',
      'Cô cho gia đình hỏi con cần ôn thêm dạng bài đổi đơn vị đo hay bài toán lời văn ạ?',
      'Cảm ơn cô đã nhận xét chi tiết, tối nay bố mẹ sẽ kèm con luyện lại phần này.',
    ];

    const reminderLogs =
      reminderCount === 1
        ? [
            {
              id: `log-5a2-${idx}-1`,
              round: 1,
              timestamp: daysSinceCreated === 8 ? '26/11 18:30' : '30/11 19:00',
              tone: 'neutral' as const,
              scenario: 'REMIND_1' as const,
              message: `Kính chào ${stu.parentName}, phiếu kết quả Kiểm tra Giữa kỳ I – Môn Toán của em ${stu.fullName} đã được tạo trên hệ thống. Khi thu xếp được thời gian, mời gia đình xem nhận xét và bấm xác nhận giúp cô nắm thông tin đồng hành cùng em.`,
            },
          ]
        : [];

    return {
      id: `5a2-${String(idx + 1).padStart(2, '0')}`,
      classId: '5A2',
      batchId: 'batch-5a2-gk1',
      studentId: stu.id,
      status,
      scoreSummary:
        status === 'NOT_CREATED'
          ? undefined
          : `${score}/10 – ${Number(score) >= 8 ? 'Vận dụng tốt kiến thức trọng tâm' : 'Đạt yêu cầu cơ bản, cần luyện thêm'} (Mẫu)`,
      teacherStrengths:
        status === 'NOT_CREATED'
          ? undefined
          : Number(score) >= 8
          ? 'Con làm bài chắc tay, trình bày khoa học và đúng yêu cầu đề.'
          : 'Con hoàn thành tốt các câu cơ bản, có thái độ cố gắng trong giờ học.',
      teacherImprovement:
        status === 'NOT_CREATED'
          ? undefined
          : 'Gia đình nhắc con rà soát lại bước tính ở câu cuối trước khi nộp bài.',
      createdAt:
        status === 'NOT_CREATED'
          ? undefined
          : daysSinceCreated === 8
          ? '24/11 08:30'
          : daysSinceCreated === 4
          ? '28/11 08:30'
          : '02/12 08:30',
      confirmedAt: status === 'CONFIRMED' ? `02/12 ${String(10 + (idx % 9)).padStart(2, '0')}:20` : undefined,
      parentMessage:
        status === 'CONFIRMED' ? parentMessagesPool[idx % parentMessagesPool.length] : undefined,
      reminderCount,
      lastRemindedAt: reminderCount > 0 ? reminderLogs[0].timestamp : undefined,
      reminderLogs,
      daysSinceCreated,
    };
  });

  return {
    schemaVersion: 2,
    teacherName: 'Cô Nguyễn Thị Minh Hương (Mẫu)',
    classes,
    batches,
    students,
    slips: [...slips5A1Batch1, ...slips5A1Batch2, ...slips5A2],
  };
}
