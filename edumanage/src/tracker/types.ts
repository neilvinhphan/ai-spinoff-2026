export type ViewRole = 'TEACHER' | 'PARENT';

export type TeacherNavId = 'tracker' | 'slips' | 'inbox' | 'students';

export type SlipFeedbackStatus =
  | 'RESOLVED'          // Đã xong (xanh #16A34A)
  | 'REPLIED'           // Đã phản hồi (xanh #16A34A)
  | 'VIEWED_NO_REPLY'   // Đã xem chưa trả lời (vàng #F59E0B)
  | 'UNVIEWED_OVERDUE'  // Chưa xem / Quá hạn >48h (đỏ #EF4444)
  | 'NEEDS_ACTION'      // Cần giáo viên xử lý gấp (đỏ #EF4444)
  | 'NOT_SENT';         // Chưa gửi (xám #64748B)

export type KpiFilterId =
  | 'ALL_SENT'
  | 'REPLIED'
  | 'VIEWED_NO_REPLY'
  | 'UNVIEWED_OVERDUE'
  | 'NEEDS_ACTION';

export interface ClassStudent {
  id: string;
  code: string; // HS01..HS32
  fullName: string;
  gender: 'Nam' | 'Nữ';
  parentName: string;
  parentRelation: 'Mẹ' | 'Bố';
  parentPhone: string;
}

export interface AssessmentRound {
  id: string;
  title: string;
  subject: string;
  createdAt: string;
  maxScore: number;
}

export interface TrackerMessage {
  id: string;
  sender: 'TEACHER' | 'PARENT' | 'SYSTEM';
  senderName: string;
  content: string;
  sentAt: string;
}

export interface FeedbackSlip {
  id: string;
  roundId: string;
  studentId: string;
  score: number;
  teacherSummary: string;
  strengths: string;
  improvementNote: string;
  status: SlipFeedbackStatus;
  sentAt?: string;
  viewedAt?: string;
  lastUpdatedAt: string;
  reminderCount: number;
  messages: TrackerMessage[];
}

export interface TrackerToast {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface TrackerState {
  schemaVersion: number;
  className: string;
  teacherName: string;
  role: ViewRole;
  activeParentStudentId: string;
  students: ClassStudent[];
  rounds: AssessmentRound[];
  slips: FeedbackSlip[];
}
