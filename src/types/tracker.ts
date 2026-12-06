/**
 * Trạng thái phiếu kết quả học sinh.
 * Khóa bất biến đúng 3 trạng thái — tuyệt đối không thêm SENT/DELIVERED/READ.
 */
export type SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED';

export type WorkspaceTab = 'class' | 'overview' | 'inbox';

export type FilterStatus = 'ALL' | SlipStatus | 'OVERDUE_72H';

export type ReminderScenario = 'REMIND_1' | 'REMIND_2' | 'THANK_YOU';
export type MessageTone = 'neutral' | 'warm' | 'concise';
export type ReminderSenderType = 'teacher' | 'system';

export type DirectChatTopic =
  | 'DETAIL_WORK'
  | 'HOME_TUTORING'
  | 'LEARNING_ATTITUDE'
  | 'OTHER';

export type DirectChatRequestStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'DECLINED'
  | 'RESOLVED';

export interface DirectChatRequest {
  topic: DirectChatTopic;
  timeSlot: string;
  question: string;
  status: DirectChatRequestStatus;
  requestedAt: string;
  resolvedAt?: string;
  declineReason?: string;
}

export interface ClassRoom {
  id: string;
  name: string;
}

export interface GradingBatch {
  id: string;
  classId: string;
  title: string;
  subject: string;
  gradedAt: string;
}

export interface ReminderLogItem {
  round: number;
  timestamp: string;
  tone: MessageTone;
  scenario?: ReminderScenario;
  senderType?: ReminderSenderType;
  preview: string;
  message?: string;
}

export interface StudentSlip {
  id: string;
  classId: string;
  batchId: string;
  studentCode: string;
  studentName: string;
  parentName: string;
  status: SlipStatus;
  scoreSummary?: string;
  teacherNote?: string;
  createdAt?: string;
  confirmedAt?: string;
  parentMessage?: string;
  directChatRequest?: DirectChatRequest;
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

export interface ClassKpiSummary {
  classRoom: ClassRoom;
  kpi: KpiStats;
  batchCount: number;
  batches: GradingBatch[];
  latestBatch: GradingBatch;
  pendingBatchId: string;
}

export interface OperationalImpact {
  pendingCount: number;
  overduePendingCount: number;
  znsUnitCostVnd: number;
  znsAllPendingCostVnd: number;
  znsOverdueOnlyCostVnd: number;
  znsSavingPercent: number;
  estimatedSavedMinutes: number;
  manualMinutesPerStudent: number;
  trackedMinutesPerStudent: number;
}

export interface MessageTemplate {
  id: string;
  targetStatus: ReminderScenario;
  tone: MessageTone;
  content: string;
}

export interface GuardrailCheck {
  noSensitiveScoreExposed: boolean;
  politeNeutralTone: boolean;
  noRealContactInfo: boolean;
  warnings: string[];
}

export type RefineFallbackReason =
  | 'no-api-key'
  | 'offline'
  | 'timeout'
  | 'network-error'
  | 'invalid-response';

export interface RefineMessageResult {
  text: string;
  guardrail: GuardrailCheck;
  source: 'ai-api' | 'local-fallback';
  provider: 'gemini' | 'local-template';
  model?: string;
  latencyMs?: number;
  usedFallback: boolean;
  fallbackReason?: RefineFallbackReason;
  variantIndex: number;
}
