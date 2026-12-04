import type { ClassId, ScoreBand, SlipStatus, StudentSlip } from './types';

export const BATCH_INFO = {
  appName: 'Trợ lý chấm bài',
  batchName: 'Đợt chấm Giữa kỳ 1',
  subjectName: 'Môn Toán, Khối 10',
  moduleName: 'Theo dõi phản hồi phụ huynh',
} as const;

export const CLASS_LIST: readonly ClassId[] = ['10A1', '10A2'];

export const STATUS_CONFIG: Record<
  SlipStatus,
  {
    label: string;
    shortLabel: string;
    textHex: string;
    bgHex: string;
    borderHex: string;
    dotHex: string;
  }
> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    shortLabel: 'Đã xác nhận',
    textHex: '#16A34A',
    bgHex: '#F0FDF4',
    borderHex: '#BBF7D0',
    dotHex: '#16A34A',
  },
  CREATED_PENDING: {
    label: 'Đã tạo phiếu – chưa xác nhận',
    shortLabel: 'Đã tạo – chưa xác nhận',
    textHex: '#D97706',
    bgHex: '#FFFBEB',
    borderHex: '#FDE68A',
    dotHex: '#D97706',
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    shortLabel: 'Chưa tạo phiếu',
    textHex: '#64748B',
    bgHex: '#F1F5F9',
    borderHex: '#E2E8F0',
    dotHex: '#64748B',
  },
};

export const SCORE_BAND_LABEL: Record<ScoreBand, { label: string; className: string }> = {
  GOOD: { label: 'Tốt', className: 'text-[#16A34A]' },
  AVERAGE: { label: 'Trung bình', className: 'text-[#475569]' },
  NEEDS_ATTENTION: { label: 'Cần lưu ý', className: 'text-[#D97706]' },
};

export function createSeedSlips(): StudentSlip[] {
  return [
    // ================= LỚP 10A1 (6 học sinh mẫu) =================
    {
      id: 'HS-10A1-01',
      studentCode: '10A1-01',
      studentName: 'Nguyễn Minh Khang (Mẫu)',
      className: '10A1',
      score: 9.2,
      maxScore: 10,
      scoreBand: 'GOOD',
      teacherNote:
        'Nắm chắc kiến thức hàm số bậc hai, trình bày mạch lạc và giải tốt câu vận dụng cao.',
      status: 'CONFIRMED',
      createdAt: '14/10 · 08:30',
      confirmedAt: '14/10 · 19:15',
      parentMessage:
        'Gia đình đã xem phiếu kết quả của cháu, cảm ơn thầy/cô đã nhận xét rất cụ thể ạ.',
      reminderHistory: [],
    },
    {
      id: 'HS-10A1-02',
      studentCode: '10A1-02',
      studentName: 'Trần Thảo Vy (Mẫu)',
      className: '10A1',
      score: 8.5,
      maxScore: 10,
      scoreBand: 'GOOD',
      teacherNote:
        'Làm bài cẩn thận, đạt điểm tối đa phần trắc nghiệm; cần chú ý thêm bước kết luận bài hình.',
      status: 'CONFIRMED',
      createdAt: '14/10 · 08:30',
      confirmedAt: '15/10 · 07:40',
      parentMessage:
        'Cảm ơn thầy/cô, tối qua gia đình đã cùng con xem lại câu hình học rồi ạ.',
      reminderHistory: [],
    },
    {
      id: 'HS-10A1-03',
      studentCode: '10A1-03',
      studentName: 'Lê Hoàng Nam (Mẫu)',
      className: '10A1',
      score: 5.4,
      maxScore: 10,
      scoreBand: 'NEEDS_ATTENTION',
      teacherNote:
        'Còn nhầm dấu khi giải bất phương trình và bỏ trống câu tự luận cuối. Cần luyện thêm bài tập cơ bản ở nhà.',
      status: 'CREATED_PENDING',
      createdAt: '14/10 · 08:32',
      reminderHistory: [
        {
          id: 'rem-10a1-03-1',
          attempt: 1,
          timestamp: '16/10 · 17:45',
          snippet: 'Nhắc lần 1 (mô phỏng): Mời gia đình xem phiếu kết quả Giữa kỳ 1 môn Toán.',
        },
      ],
    },
    {
      id: 'HS-10A1-04',
      studentCode: '10A1-04',
      studentName: 'Phạm Gia Hân (Mẫu)',
      className: '10A1',
      score: 7.3,
      maxScore: 10,
      scoreBand: 'AVERAGE',
      teacherNote:
        'Hoàn thành đúng các dạng bài cơ bản, tốc độ làm bài ổn nhưng cần kiểm tra lại phép tính trước khi nộp.',
      status: 'CREATED_PENDING',
      createdAt: '14/10 · 08:32',
      reminderHistory: [],
    },
    {
      id: 'HS-10A1-05',
      studentCode: '10A1-05',
      studentName: 'Vũ Đức Anh (Mẫu)',
      className: '10A1',
      score: 6.8,
      maxScore: 10,
      scoreBand: 'AVERAGE',
      teacherNote:
        'Hiểu phương pháp làm bài nhưng còn sót điều kiện xác định ở bài phương trình chứa căn.',
      status: 'CREATED_PENDING',
      createdAt: '14/10 · 08:34',
      reminderHistory: [
        {
          id: 'rem-10a1-05-1',
          attempt: 1,
          timestamp: '16/10 · 18:05',
          snippet: 'Nhắc lần 1 (mô phỏng): Nhờ phụ huynh xem và xác nhận phiếu điểm Giữa kỳ 1.',
        },
      ],
    },
    {
      id: 'HS-10A1-06',
      studentCode: '10A1-06',
      studentName: 'Đặng Ngọc Linh (Mẫu)',
      className: '10A1',
      score: 8.0,
      maxScore: 10,
      scoreBand: 'GOOD',
      teacherNote:
        'Chấm xong bài thi viết, trình bày sạch đẹp và có tiến bộ rõ ở phần vectơ.',
      status: 'NOT_CREATED',
      reminderHistory: [],
    },

    // ================= LỚP 10A2 (6 học sinh mẫu) =================
    {
      id: 'HS-10A2-01',
      studentCode: '10A2-01',
      studentName: 'Bùi Khánh Chi (Mẫu)',
      className: '10A2',
      score: 9.5,
      maxScore: 10,
      scoreBand: 'GOOD',
      teacherNote:
        'Bài làm xuất sắc, lập luận chặt chẽ và hoàn thành trọn vẹn cả câu phân loại điểm 10.',
      status: 'CONFIRMED',
      createdAt: '14/10 · 09:05',
      confirmedAt: '14/10 · 20:10',
      parentMessage:
        'Gia đình đã xem kết quả của cháu. Cảm ơn thầy/cô đã quan tâm và động viên con!',
      reminderHistory: [],
    },
    {
      id: 'HS-10A2-02',
      studentCode: '10A2-02',
      studentName: 'Đỗ Quang Huy (Mẫu)',
      className: '10A2',
      score: 7.8,
      maxScore: 10,
      scoreBand: 'AVERAGE',
      teacherNote:
        'Nắm vững kiến thức đại số, phần hình học tọa độ cần vẽ hình rõ hơn để tránh nhầm dữ kiện.',
      status: 'CONFIRMED',
      createdAt: '14/10 · 09:05',
      confirmedAt: '15/10 · 12:20',
      parentMessage:
        'Gia đình đã nắm thông tin điểm giữa kỳ, sẽ nhắc con rèn thêm phần hình học ạ.',
      reminderHistory: [],
    },
    {
      id: 'HS-10A2-03',
      studentCode: '10A2-03',
      studentName: 'Hoàng Bảo Trâm (Mẫu)',
      className: '10A2',
      score: 8.8,
      maxScore: 10,
      scoreBand: 'GOOD',
      teacherNote:
        'Tiến bộ tốt so với bài kiểm tra 15 phút, phân bố thời gian làm bài hợp lý.',
      status: 'CONFIRMED',
      createdAt: '14/10 · 09:06',
      confirmedAt: '15/10 · 21:05',
      parentMessage: 'Gia đình xác nhận đã xem kết quả đợt chấm Giữa kỳ 1 của con ạ.',
      reminderHistory: [
        {
          id: 'rem-10a2-03-1',
          attempt: 1,
          timestamp: '15/10 · 17:30',
          snippet: 'Nhắc lần 1 (mô phỏng): Mời gia đình xác nhận phiếu kết quả Giữa kỳ 1.',
        },
      ],
    },
    {
      id: 'HS-10A2-04',
      studentCode: '10A2-04',
      studentName: 'Ngô Tấn Phát (Mẫu)',
      className: '10A2',
      score: 4.8,
      maxScore: 10,
      scoreBand: 'NEEDS_ATTENTION',
      teacherNote:
        'Còn hổng kiến thức phần biến đổi biểu thức cơ bản. Rất mong gia đình phối hợp nhắc con ôn lại đề cương.',
      status: 'CREATED_PENDING',
      createdAt: '14/10 · 09:08',
      reminderHistory: [
        {
          id: 'rem-10a2-04-1',
          attempt: 1,
          timestamp: '16/10 · 19:00',
          snippet:
            'Nhắc lần 1 (mô phỏng): Kính nhờ gia đình xem phiếu điểm Toán để cùng phối hợp hỗ trợ con.',
        },
      ],
    },
    {
      id: 'HS-10A2-05',
      studentCode: '10A2-05',
      studentName: 'Dương Hải Yến (Mẫu)',
      className: '10A2',
      score: 7.0,
      maxScore: 10,
      scoreBand: 'AVERAGE',
      teacherNote:
        'Đạt mức khá đều các câu cơ bản, có thể nâng lên mức 8+ nếu ôn kỹ thêm phần đồ thị hàm số.',
      status: 'CREATED_PENDING',
      createdAt: '14/10 · 09:08',
      reminderHistory: [],
    },
    {
      id: 'HS-10A2-06',
      studentCode: '10A2-06',
      studentName: 'Trịnh Minh Quân (Mẫu)',
      className: '10A2',
      score: 6.2,
      maxScore: 10,
      scoreBand: 'NEEDS_ATTENTION',
      teacherNote:
        'Đã hoàn tất chấm bài thi viết; cần nhắc con trình bày đủ các bước trung gian ở câu tự luận.',
      status: 'NOT_CREATED',
      reminderHistory: [],
    },
  ];
}
