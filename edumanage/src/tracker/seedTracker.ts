import type {
  AssessmentRound,
  ClassStudent,
  FeedbackSlip,
  SlipFeedbackStatus,
  TrackerMessage,
  TrackerState,
} from './types';

const STUDENT_NAMES: Array<{ name: string; gender: 'Nam' | 'Nữ'; parent: string; rel: 'Mẹ' | 'Bố' }> = [
  { name: 'Nguyễn Minh Khang', gender: 'Nam', parent: 'Nguyễn Thị Lan Anh', rel: 'Mẹ' },
  { name: 'Trần Ngọc Khánh Linh', gender: 'Nữ', parent: 'Trần Quốc Hưng', rel: 'Bố' },
  { name: 'Lê Hoàng Gia Bảo', gender: 'Nam', parent: 'Lê Thị Thu Hà', rel: 'Mẹ' },
  { name: 'Phạm Phương Thảo', gender: 'Nữ', parent: 'Phạm Văn Dũng', rel: 'Bố' },
  { name: 'Hoàng Đức Anh', gender: 'Nam', parent: 'Hoàng Thị Mai', rel: 'Mẹ' },
  { name: 'Vũ Bảo Ngọc', gender: 'Nữ', parent: 'Vũ Minh Tuấn', rel: 'Bố' },
  { name: 'Đặng Quang Huy', gender: 'Nam', parent: 'Đặng Thị Hồng Nhung', rel: 'Mẹ' },
  { name: 'Bùi Thanh Trúc', gender: 'Nữ', parent: 'Bùi Xuân Thành', rel: 'Bố' },
  { name: 'Đỗ Gia Hưng', gender: 'Nam', parent: 'Đỗ Thị Kim Oanh', rel: 'Mẹ' },
  { name: 'Ngô Minh Châu', gender: 'Nữ', parent: 'Ngô Văn Hùng', rel: 'Bố' },
  { name: 'Dương Tuấn Kiệt', gender: 'Nam', parent: 'Dương Thị Thanh Tâm', rel: 'Mẹ' },
  { name: 'Phan Thảo Vy', gender: 'Nữ', parent: 'Phan Hữu Nghĩa', rel: 'Bố' },
  { name: 'Huỳnh Quốc Bảo', gender: 'Nam', parent: 'Huỳnh Thị Mỹ Duyên', rel: 'Mẹ' },
  { name: 'Võ Hà My', gender: 'Nữ', parent: 'Võ Đình Sơn', rel: 'Bố' },
  { name: 'Hồ Anh Quân', gender: 'Nam', parent: 'Hồ Thị Bích Ngọc', rel: 'Mẹ' },
  { name: 'Nguyễn Khánh Chi', gender: 'Nữ', parent: 'Nguyễn Thanh Hải', rel: 'Bố' },
  { name: 'Trần Hữu Phúc', gender: 'Nam', parent: 'Trần Thị Thu Trang', rel: 'Mẹ' },
  { name: 'Lê Quỳnh Anh', gender: 'Nữ', parent: 'Lê Minh Đức', rel: 'Bố' },
  { name: 'Phạm Minh Nhật', gender: 'Nam', parent: 'Phạm Thị Phương Linh', rel: 'Mẹ' },
  { name: 'Hoàng Ngọc Hân', gender: 'Nữ', parent: 'Hoàng Văn Long', rel: 'Bố' },
  { name: 'Vũ Hải Đăng', gender: 'Nam', parent: 'Vũ Thị Thanh Thủy', rel: 'Mẹ' },
  { name: 'Đặng Thùy Dương', gender: 'Nữ', parent: 'Đặng Quốc Cường', rel: 'Bố' },
  { name: 'Bùi Khôi Nguyên', gender: 'Nam', parent: 'Bùi Thị Ngọc Diệp', rel: 'Mẹ' },
  { name: 'Đỗ Yến Nhi', gender: 'Nữ', parent: 'Đỗ Hoàng Nam', rel: 'Bố' },
  { name: 'Ngô Trọng Nghĩa', gender: 'Nam', parent: 'Ngô Thị Phương Dung', rel: 'Mẹ' },
  { name: 'Dương Bảo Trâm', gender: 'Nữ', parent: 'Dương Văn Bình', rel: 'Bố' },
  { name: 'Phan Minh Quân', gender: 'Nam', parent: 'Phan Thị Hồng Hạnh', rel: 'Mẹ' },
  { name: 'Huỳnh Tường Vy', gender: 'Nữ', parent: 'Huỳnh Tấn Phát', rel: 'Bố' },
  { name: 'Võ Gia Khiêm', gender: 'Nam', parent: 'Võ Thị Tuyết Mai', rel: 'Mẹ' },
  { name: 'Hồ Ngọc Diệp', gender: 'Nữ', parent: 'Hồ Quang Vinh', rel: 'Bố' },
  { name: 'Nguyễn Tiến Đạt', gender: 'Nam', parent: 'Nguyễn Thị Thúy Hằng', rel: 'Mẹ' },
  { name: 'Trần Bảo Châu', gender: 'Nữ', parent: 'Trần Anh Tú', rel: 'Bố' },
];

export function generateSeedTrackerState(): TrackerState {
  const teacherName = 'Cô Nguyễn Thị Minh Hương';

  const students: ClassStudent[] = STUDENT_NAMES.map((item, idx) => ({
    id: `stu-${String(idx + 1).padStart(2, '0')}`,
    code: `HS${String(idx + 1).padStart(2, '0')}`,
    fullName: item.name,
    gender: item.gender,
    parentName: item.parent,
    parentRelation: item.rel,
    parentPhone: `0900-300-${String(101 + idx)}`,
  }));

  const rounds: AssessmentRound[] = [
    {
      id: 'round-3',
      title: 'Kiểm tra Giữa kỳ II — Bất phương trình bậc hai',
      subject: 'Toán học',
      createdAt: '2026-04-10T08:00:00+07:00',
      maxScore: 10,
    },
    {
      id: 'round-2',
      title: 'Bài tập Tự luận Tuần 29 — Hệ thức lượng tam giác',
      subject: 'Toán học',
      createdAt: '2026-04-02T08:00:00+07:00',
      maxScore: 10,
    },
    {
      id: 'round-1',
      title: 'Kiểm tra 15 phút — Hàm số & Đồ thị Parabol',
      subject: 'Toán học',
      createdAt: '2026-03-22T08:00:00+07:00',
      maxScore: 10,
    },
  ];

  const slips: FeedbackSlip[] = [];

  // Deterministic realistic status distribution across 3 rounds
  const statusPatternR3: SlipFeedbackStatus[] = [
    'NEEDS_ACTION',
    'UNVIEWED_OVERDUE',
    'VIEWED_NO_REPLY',
    'REPLIED',
    'RESOLVED',
    'UNVIEWED_OVERDUE',
    'NEEDS_ACTION',
    'VIEWED_NO_REPLY',
    'NOT_SENT',
    'RESOLVED',
    'REPLIED',
    'UNVIEWED_OVERDUE',
    'VIEWED_NO_REPLY',
    'RESOLVED',
    'NEEDS_ACTION',
    'NOT_SENT',
    'REPLIED',
    'VIEWED_NO_REPLY',
    'UNVIEWED_OVERDUE',
    'RESOLVED',
    'REPLIED',
    'VIEWED_NO_REPLY',
    'NEEDS_ACTION',
    'UNVIEWED_OVERDUE',
    'RESOLVED',
    'NOT_SENT',
    'REPLIED',
    'VIEWED_NO_REPLY',
    'RESOLVED',
    'UNVIEWED_OVERDUE',
    'NOT_SENT',
    'REPLIED',
  ];

  const statusPatternR2: SlipFeedbackStatus[] = students.map((_, i) => {
    if (i % 8 === 0) return 'NEEDS_ACTION';
    if (i % 7 === 0) return 'VIEWED_NO_REPLY';
    if (i % 9 === 0) return 'UNVIEWED_OVERDUE';
    return i % 2 === 0 ? 'RESOLVED' : 'REPLIED';
  });

  const statusPatternR1: SlipFeedbackStatus[] = students.map((_, i) => {
    if (i % 10 === 0) return 'VIEWED_NO_REPLY';
    return i % 3 === 0 ? 'REPLIED' : 'RESOLVED';
  });

  const roundConfigs: Array<{ round: AssessmentRound; statuses: SlipFeedbackStatus[]; dayOffset: number }> = [
    { round: rounds[0], statuses: statusPatternR3, dayOffset: 0 },
    { round: rounds[1], statuses: statusPatternR2, dayOffset: 8 },
    { round: rounds[2], statuses: statusPatternR1, dayOffset: 19 },
  ];

  roundConfigs.forEach(({ round, statuses, dayOffset }, rIdx) => {
    students.forEach((stu, sIdx) => {
      const status = statuses[sIdx];
      const rawScore = 5.5 + ((sIdx * 7 + rIdx * 3) % 10) * 0.45;
      const score = Math.min(10, Math.round(rawScore * 2) / 2);

      const strengths =
        score >= 8.5
          ? 'Nắm chắc công thức, lập bảng xét dấu chính xác và trình bày sạch đẹp.'
          : score >= 7.0
          ? 'Hiểu đúng phương pháp giải cơ bản, hoàn thành đầy đủ các câu nhận biết.'
          : 'Có cố gắng trình bày các bước biến đổi ban đầu.';

      const improvementNote =
        score >= 8.5
          ? 'Duy trì phong độ và thử sức thêm các câu vận dụng cao cuối đề.'
          : score >= 7.0
          ? 'Cần kiểm tra kỹ điều kiện tham số m trước khi kết luận để không mất điểm.'
          : 'Cần ôn lại quy tắc xét dấu tam thức bậc hai và làm lại 3 bài tập nền tảng ở nhà.';

      const teacherSummary = `Em ${stu.fullName} đạt ${score.toFixed(1)}/10. ${strengths} ${improvementNote}`;

      const sentDate = new Date(Date.UTC(2026, 3, 10 - dayOffset, 2 + (sIdx % 4), 15));
      const updatedDate = new Date(sentDate.getTime() + (status === 'UNVIEWED_OVERDUE' ? 0 : 14 * 3600 * 1000));
      const viewedDate =
        status === 'NOT_SENT' || status === 'UNVIEWED_OVERDUE'
          ? undefined
          : new Date(sentDate.getTime() + 6 * 3600 * 1000).toISOString();

      const messages: TrackerMessage[] = [];
      if (status !== 'NOT_SENT') {
        messages.push({
          id: `m-${round.id}-${stu.id}-0`,
          sender: 'TEACHER',
          senderName: teacherName,
          content: `Kính gửi ${stu.parentRelation} ${stu.parentName}, cô gửi phiếu kết quả "${round.title}" của em ${stu.fullName} (${score.toFixed(1)}/10). ${improvementNote}`,
          sentAt: sentDate.toISOString(),
        });
      }

      if (status === 'NEEDS_ACTION') {
        messages.push({
          id: `m-${round.id}-${stu.id}-1`,
          sender: 'PARENT',
          senderName: `${stu.parentRelation} ${stu.parentName}`,
          content: `Chào cô, gia đình đã xem điểm của cháu ${stu.fullName}. Nhờ cô gửi thêm giúp 2-3 bài tập tương tự phần cháu bị mất điểm để tối nay bố mẹ kèm cháu ôn lại ạ.`,
          sentAt: updatedDate.toISOString(),
        });
      } else if (status === 'REPLIED' || status === 'RESOLVED') {
        messages.push({
          id: `m-${round.id}-${stu.id}-1`,
          sender: 'PARENT',
          senderName: `${stu.parentRelation} ${stu.parentName}`,
          content: `Cảm ơn cô đã nhận xét chi tiết. Gia đình đã nắm được tình hình học tập của cháu ${stu.fullName} và sẽ nhắc cháu ôn kỹ phần cô dặn ạ.`,
          sentAt: updatedDate.toISOString(),
        });
        if (status === 'RESOLVED') {
          messages.push({
            id: `m-${round.id}-${stu.id}-2`,
            sender: 'TEACHER',
            senderName: teacherName,
            content: `Cảm ơn phụ huynh đã đồng hành cùng lớp. Có gì cần trao đổi thêm phụ huynh cứ nhắn trực tiếp tại đây ạ.`,
            sentAt: new Date(updatedDate.getTime() + 2 * 3600 * 1000).toISOString(),
          });
        }
      }

      slips.push({
        id: `slip-${round.id}-${stu.id}`,
        roundId: round.id,
        studentId: stu.id,
        score,
        teacherSummary,
        strengths,
        improvementNote,
        status,
        sentAt: status === 'NOT_SENT' ? undefined : sentDate.toISOString(),
        viewedAt: viewedDate,
        lastUpdatedAt: updatedDate.toISOString(),
        reminderCount: status === 'UNVIEWED_OVERDUE' ? 1 : status === 'VIEWED_NO_REPLY' ? 1 : 0,
        messages,
      });
    });
  });

  return {
    schemaVersion: 1,
    className: '10A1',
    teacherName,
    role: 'TEACHER',
    activeParentStudentId: students[0].id,
    students,
    rounds,
    slips,
  };
}
