import type { ClassRoom, SlipStatus, StudentSlip } from '../types/tracker';

export const MOCK_CLASS_5A1: ClassRoom = {
  id: '5A1',
  name: 'Lớp 5A1',
  examTitle: 'Kiểm tra Giữa kỳ I – Môn Toán',
  examDate: '02/12/2026',
};

const CORE_SLIPS: readonly StudentSlip[] = [
  {
    id: 'hs-01',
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
  },
  {
    id: 'hs-02',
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
  },
  {
    id: 'hs-03',
    classId: '5A1',
    studentCode: 'HS003',
    studentName: 'Lê Thảo Chi (Mẫu)',
    parentName: 'Phụ huynh em Thảo Chi (Mẫu)',
    status: 'NOT_CREATED',
    reminderCount: 0,
  },
];

interface MockStudentSeed {
  fullName: string;
  callName: string;
}

const EXTRA_STUDENT_SEEDS: readonly MockStudentSeed[] = [
  { fullName: 'Phạm Đức Khang', callName: 'Đức Khang' },
  { fullName: 'Vũ Khánh Linh', callName: 'Khánh Linh' },
  { fullName: 'Đỗ Hoàng Nam', callName: 'Hoàng Nam' },
  { fullName: 'Bùi Ngọc Ánh', callName: 'Ngọc Ánh' },
  { fullName: 'Hoàng Tuấn Anh', callName: 'Tuấn Anh' },
  { fullName: 'Đặng Phương Anh', callName: 'Phương Anh' },
  { fullName: 'Ngô Minh Châu', callName: 'Minh Châu' },
  { fullName: 'Dương Quang Dũng', callName: 'Quang Dũng' },
  { fullName: 'Lý Thùy Dương', callName: 'Thùy Dương' },
  { fullName: 'Trương Hải Đăng', callName: 'Hải Đăng' },
  { fullName: 'Võ Hương Giang', callName: 'Hương Giang' },
  { fullName: 'Phan Gia Hân', callName: 'Gia Hân' },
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

const STATUS_CYCLE: readonly SlipStatus[] = [
  'CREATED_PENDING',
  'CONFIRMED',
  'NOT_CREATED',
];

const MOCK_SCORE_SUMMARIES: readonly string[] = [
  '9.5/10 – Hoàn thành xuất sắc cả phần tính toán và hình học',
  '8.5/10 – Nắm chắc kiến thức trọng tâm, trình bày sạch đẹp',
  '8.0/10 – Đạt yêu cầu cơ bản, cần rèn thêm tốc độ tính nhẩm',
  '7.5/10 – Hiểu phương pháp giải, đôi chỗ còn nhầm dấu phép tính',
  '9.0/10 – Tư duy logic tốt ở bài toán nâng cao',
];

const MOCK_TEACHER_NOTES: readonly string[] = [
  'Con tập trung học tập, trình bày bài làm rõ ràng và đúng thứ tự các bước.',
  'Con nắm tốt quy tắc tính toán, cần đọc kỹ đề ở phần đổi đơn vị đo để tránh mất điểm.',
  'Con có tiến bộ rõ rệt so với đợt kiểm tra trước, tiếp tục duy trì thói quen kiểm tra lại bài.',
  'Con làm tốt các câu cơ bản; gia đình nhắc con ôn thêm dạng toán tìm thành phần chưa biết.',
  'Bài làm cẩn thận, chữ viết sạch sẽ, vận dụng linh hoạt công thức diện tích.',
];

const MOCK_CONFIRMED_MESSAGES: readonly (string | undefined)[] = [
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

function buildAdditionalSlips(): StudentSlip[] {
  return EXTRA_STUDENT_SEEDS.map((seed, offset) => {
    const index = offset + 3; // Bắt đầu từ hs-04 (index 3) để khớp chu kỳ 20/20/20
    const order = index + 1;
    const paddedTwo = String(order).padStart(2, '0');
    const paddedThree = String(order).padStart(3, '0');
    const status = STATUS_CYCLE[index % STATUS_CYCLE.length];

    const baseSlip: StudentSlip = {
      id: `hs-${paddedTwo}`,
      classId: '5A1',
      studentCode: `HS${paddedThree}`,
      studentName: `${seed.fullName} (Mẫu)`,
      parentName: `Phụ huynh em ${seed.callName} (Mẫu)`,
      status,
      reminderCount: 0,
    };

    if (status === 'NOT_CREATED') {
      return baseSlip;
    }

    const createdAt = formatDemoTime(8, 30 + (offset % 35));
    const scoreSummary = MOCK_SCORE_SUMMARIES[offset % MOCK_SCORE_SUMMARIES.length];
    const teacherNote = MOCK_TEACHER_NOTES[offset % MOCK_TEACHER_NOTES.length];

    if (status === 'CREATED_PENDING') {
      return {
        ...baseSlip,
        scoreSummary,
        teacherNote,
        createdAt,
      };
    }

    const confirmedAt = formatDemoTime(9, 15 + (offset % 90));
    const parentMessage = MOCK_CONFIRMED_MESSAGES[offset % MOCK_CONFIRMED_MESSAGES.length];

    return {
      ...baseSlip,
      scoreSummary,
      teacherNote,
      createdAt,
      confirmedAt,
      parentMessage,
    };
  });
}

export const INITIAL_SLIPS: StudentSlip[] = [
  ...CORE_SLIPS,
  ...buildAdditionalSlips(),
];

export const DEFAULT_MOCK_SCORE_SUMMARY = '8.0/10 – Đạt yêu cầu kiến thức trọng tâm (Mẫu)';
export const DEFAULT_MOCK_TEACHER_NOTE =
  'Con hoàn thành đầy đủ các câu cơ bản, cần luyện thêm tốc độ tính nhẩm.';

export const QUICK_PARENT_REPLIES: readonly string[] = [
  'Gia đình đã xem kết quả và sẽ nhắc con ôn thêm phần giải toán có lời văn.',
  'Cảm ơn cô đã nhận xét chi tiết, gia đình đã nắm được tình hình học tập của con.',
  'Gia đình đã xác nhận phiếu kết quả của con, chúc cô nhiều sức khỏe!',
];
