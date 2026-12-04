export type ViewRole = 'TEACHER' | 'PARENT';

export type TeacherNavId = 'tracker' | 'slips' | 'inbox' | 'students';

/**
 * Khóa bất biến Đề 08: ĐÚNG 3 trạng thái.
 * Tuyệt đối KHÔNG thêm SENT / DELIVERED / READ / VIEWED.
 */
export type SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED';

export type FilterStatus =
  | 'ALL'
  | SlipStatus
  | 'OVERDUE_72H'
  | 'OVERDUE_7D';

export type ReminderScenario = 'REMIND_1' | 'REMIND_2' | 'THANK_YOU';
export type MessageTone = 'neutral' | 'warm' | 'concise';

export interface ClassRoom {
  id: string;
  name: string;
  description: string;
}

export interface GradingBatch {
  id: string;
  classId: string;
  title: string;
  subject: string;
  gradedAt: string;
}

export interface ClassStudent {
  id: string;
  classId: string;
  code: string;
  accessPin: string; // Mã PIN 4 số mô phỏng quyền riêng tư (chỉ gia đình em đó biết)
  fullName: string; // Luôn gắn hậu tố (Mẫu)
  parentName: string; // Luôn gắn hậu tố (Mẫu), không có SĐT/email thật
}

export interface ReminderLogItem {
  id: string;
  round: number; // 0 cho THANK_YOU, >= 1 cho mô phỏng nhắc
  timestamp: string;
  tone: MessageTone;
  scenario: ReminderScenario;
  message: string;
}

export interface FeedbackSlip {
  id: string;
  classId: string;
  batchId: string;
  studentId: string;
  status: SlipStatus;
  scoreSummary?: string;
  teacherStrengths?: string;
  teacherImprovement?: string;
  createdAt?: string;
  confirmedAt?: string;
  parentMessage?: string;
  reminderCount: number;
  lastRemindedAt?: string;
  reminderLogs: ReminderLogItem[];
  daysSinceCreated?: number;
}

export interface KpiStats {
  total: number;
  notCreated: number;
  createdPending: number;
  confirmed: number;
  createdTotal: number;
  confirmationRate: number;
}

export interface OperationalImpact {
  pendingCount: number;
  overdue72hCount: number;
  overdue7dCount: number;
  znsUnitCostVnd: number;
  znsAllPendingCostVnd: number;
  znsOverdue72hCostVnd: number;
  znsOverdue7dCostVnd: number;
  znsSavingPercent: number;
  estimatedSavedMinutes: number;
}

export interface GuardrailCheck {
  noSensitiveScoreExposed: boolean;
  politeNeutralTone: boolean;
  noRealContactInfo: boolean;
  warnings: string[];
}

export interface RefineMessageResult {
  text: string;
  guardrail: GuardrailCheck;
  source: 'ai-api' | 'local-fallback';
  model?: string;
  latencyMs?: number;
  variantIndex: number;
}

export interface TrackerToast {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface TrackerState {
  schemaVersion: 2;
  teacherName: string;
  classes: ClassRoom[];
  batches: GradingBatch[];
  students: ClassStudent[];
  slips: FeedbackSlip[];
}
