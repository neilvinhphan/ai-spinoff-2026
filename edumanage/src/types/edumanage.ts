export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';

export type NavPageId =
  | 'dashboard'
  | 'students'
  | 'academics'
  | 'grading'
  | 'notifications'
  | 'send-notification'
  | 'parents'
  | 'reports'
  | 'settings';

export type AcademicRank = 'Giỏi' | 'Khá' | 'Trung bình' | 'Cần cố gắng';
export type StudentStatus = 'ACTIVE' | 'WARNING' | 'LEAVE';

export interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
  department: string;
  leadTeacherId: string;
}

export interface Classroom {
  id: string;
  name: string; // 10A1..10A5
  gradeLevel: number;
  homeroomTeacherId: string;
  roomNumber: string;
  academicYear: string;
}

export interface Teacher {
  id: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  subjectIds: string[];
  homeroomClassId?: string;
  assignedClassIds: string[];
  experienceYears: number;
}

export interface ParentContact {
  id: string;
  fullName: string;
  relationship: 'Bố' | 'Mẹ' | 'Người giám hộ';
  phone: string;
  email: string;
  occupation: string;
  studentId: string;
}

export interface GradeAuditEntry {
  id: string;
  editedAt: string;
  editedBy: string;
  field: 'oral' | 'quiz15' | 'midterm' | 'final';
  oldValue: number;
  newValue: number;
  reason: string;
}

export interface SubjectGrade {
  subjectId: string;
  oral: number; // Hệ số 1
  quiz15: number; // Hệ số 1
  midterm: number; // Hệ số 2
  final: number; // Hệ số 3
  average: number;
  semester: 'HK1' | 'HK2';
  history: GradeAuditEntry[];
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  status: 'PRESENT' | 'LATE' | 'EXCUSED' | 'UNEXCUSED';
  note?: string;
}

export interface TeacherRemark {
  id: string;
  createdAt: string;
  teacherId: string;
  teacherName: string;
  subjectName: string;
  category: 'Học tập' | 'Kỷ luật' | 'Khen ngợi' | 'Cần hỗ trợ';
  content: string;
}

export interface Student {
  id: string;
  code: string; // HS1001..HS1100
  fullName: string;
  gender: 'Nam' | 'Nữ';
  dateOfBirth: string;
  classId: string;
  status: StudentStatus;
  email: string;
  address: string;
  parentId: string;
  gpa: number;
  academicRank: AcademicRank;
  attendanceRate: number; // 0-100
  grades: SubjectGrade[];
  attendance: AttendanceRecord[];
  remarks: TeacherRemark[];
}

export type AssignmentStatus = 'OPEN' | 'GRADING' | 'COMPLETED' | 'OVERDUE';

export interface RubricCriterion {
  id: string;
  label: string;
  maxPoints: number;
  description: string;
}

export interface Assignment {
  id: string;
  title: string;
  subjectId: string;
  classId: string;
  teacherId: string;
  dueDate: string;
  createdAt: string;
  status: AssignmentStatus;
  prompt: string;
  maxScore: number;
  rubric: RubricCriterion[];
}

export type SubmissionStatus = 'PENDING_GRADE' | 'AI_SUGGESTED' | 'GRADED' | 'NOT_SUBMITTED' | 'LATE';

export interface AiGradingSuggestion {
  suggestedScore: number;
  rubricBreakdown: {
    criterionId: string;
    label: string;
    score: number;
    maxPoints: number;
    note: string;
  }[];
  strengths: string[];
  improvements: string[];
  draftFeedback: string;
  generatedAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt?: string;
  status: SubmissionStatus;
  content: string;
  attachments: { name: string; sizeKb: number }[];
  aiSuggestion?: AiGradingSuggestion;
  finalScore?: number;
  teacherFeedback?: string;
  gradedBy?: string;
  gradedAt?: string;
  teacherVerified?: boolean;
}

export type NotificationPriority = 'NORMAL' | 'IMPORTANT' | 'URGENT';
export type NotificationSource = 'SCHOOL' | 'TEACHER';
export type NotificationTargetType =
  | 'ALL_SCHOOL'
  | 'CLASS'
  | 'STUDENT'
  | 'PARENTS_CLASS'
  | 'PARENT_STUDENT';

export interface NotificationItem {
  id: string;
  title: string;
  content: string;
  priority: NotificationPriority;
  source: NotificationSource;
  senderName: string;
  senderRole: UserRole;
  targetType: NotificationTargetType;
  targetLabel: string;
  targetClassId?: string;
  targetStudentId?: string;
  createdAt: string;
  scheduledAt?: string;
  isDraft?: boolean;
  isRead: boolean;
  stats: {
    totalRecipients: number;
    deliveredInternal: number;
    readCount: number;
    unreadCount: number;
  };
}

export interface FeedbackMessage {
  id: string;
  senderRole: 'TEACHER' | 'PARENT';
  senderName: string;
  content: string;
  sentAt: string;
}

export type FeedbackThreadStatus = 'OPEN' | 'RESOLVED';

export interface ParentFeedbackThread {
  id: string;
  studentId: string;
  parentId: string;
  teacherId: string;
  subject: string;
  status: FeedbackThreadStatus;
  updatedAt: string;
  messages: FeedbackMessage[];
}

export interface MonthlyMetric {
  month: string; // T9..T4
  avgGpa: number;
  attendanceRate: number;
  assignmentCompletionRate: number;
}

export interface EduManageState {
  schemaVersion: number;
  academicYear: string;
  semester: 'HK1' | 'HK2';
  currentRole: UserRole;
  activeTeacherId: string;
  activeStudentId: string;
  activeParentId: string;
  subjects: Subject[];
  classrooms: Classroom[];
  teachers: Teacher[];
  parents: ParentContact[];
  students: Student[];
  assignments: Assignment[];
  submissions: Submission[];
  notifications: NotificationItem[];
  feedbackThreads: ParentFeedbackThread[];
  monthlyMetrics: MonthlyMetric[];
}

export interface ToastItem {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}
