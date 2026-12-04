import type { SlipStatus } from '../module/types';

export type AppRole = 'SUBJECT_TEACHER' | 'HOMEROOM_TEACHER' | 'SCHOOL_ADMIN';

export type UnitType = 'GRADE' | 'CENTER';

export interface OrganizationMeta {
  id: string;
  name: string;
  activeTerm: string;
  simulationDisclaimer: string;
}

export interface OrganizationUnit {
  id: string;
  name: string;
  shortLabel: string;
  unitType: UnitType;
  campusLabel: string;
  classIds: string[];
}

export interface ClassAggregateSnapshot {
  createdSlips: number;
  confirmedSlips: number;
  pendingSlips: number;
  notCreatedSlips: number;
  attentionReason?: string;
}

export interface HomeroomClassInfo {
  id: string;
  name: string;
  unitId: string;
  homeroomTeacherName: string;
  studentCount: number;
  subjectCount: number;
  hasDetailedRoster: boolean;
  /** Used for non-expanded classes; class 10A1 derives metrics live from homeroomStudents */
  aggregateSnapshot?: ClassAggregateSnapshot;
}

export interface SubjectClassInfo {
  id: string;
  homeroomClassId: string;
  subjectName: string;
  shortName: string;
  teacherName: string;
  batchTitle: string;
}

export interface MultiSubjectSlip {
  slipId: string;
  subjectClassId: string;
  score: number;
  maxScore: number;
  status: SlipStatus;
  createdAt?: string;
  confirmedAt?: string;
  teacherNote: string;
  parentMessage?: string;
  reminderCount: number;
  lastReminderAt?: string;
}

export interface HomeroomStudent {
  id: string;
  studentCode: string;
  studentName: string;
  homeroomClassId: string;
  subjectSlips: MultiSubjectSlip[];
}

export interface ComputedSlipMetrics {
  totalSlips: number;
  createdSlips: number;
  confirmedSlips: number;
  pendingSlips: number;
  notCreatedSlips: number;
  confirmationRate: number;
}

export interface ComputedClassSummary extends ComputedSlipMetrics {
  classInfo: HomeroomClassInfo;
  unit: OrganizationUnit;
  needsAttention: boolean;
  attentionReason?: string;
}

export interface ComputedUnitSummary extends ComputedSlipMetrics {
  unit: OrganizationUnit;
  classCount: number;
  totalStudents: number;
  attentionClassCount: number;
}
