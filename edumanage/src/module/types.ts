export type SlipStatus = 'NOT_CREATED' | 'CREATED_PENDING' | 'CONFIRMED';

export type ClassId = '10A1' | '10A2';
export type ClassFilter = 'ALL' | ClassId;
export type StatusFilter = 'ALL' | SlipStatus;
export type ScoreBand = 'GOOD' | 'AVERAGE' | 'NEEDS_ATTENTION';
export type TemplateKind = 'PENDING' | 'CONFIRMED' | 'LOW_SCORE';

export interface ReminderLogItem {
  id: string;
  attempt: number;
  timestamp: string;
  snippet?: string;
}

export interface StudentSlip {
  id: string;
  studentCode: string;
  studentName: string;
  className: ClassId;
  score: number;
  maxScore: number;
  scoreBand: ScoreBand;
  teacherNote: string;
  status: SlipStatus;
  createdAt?: string;
  confirmedAt?: string;
  parentMessage?: string;
  reminderHistory: ReminderLogItem[];
}

export interface KpiMetrics {
  totalStudents: number;
  createdTotal: number;
  confirmedCount: number;
  pendingCount: number;
  notCreatedCount: number;
  confirmationRate: number;
  estimatedMinutesSaved: number;
  manualBenchmarkMinutes: number;
}

export interface ClassMetric {
  className: ClassId;
  totalStudents: number;
  createdTotal: number;
  confirmedCount: number;
  pendingCount: number;
  notCreatedCount: number;
  confirmationRate: number;
}

export interface GuardrailIssue {
  code: string;
  level: 'block' | 'warn';
  message: string;
}

export interface GuardrailResult {
  passed: boolean;
  issues: GuardrailIssue[];
}

export interface ToastItem {
  id: string;
  message: string;
  detail?: string;
}
