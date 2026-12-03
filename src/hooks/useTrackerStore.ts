import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
  DEFAULT_MOCK_SCORE_SUMMARY,
  DEFAULT_MOCK_TEACHER_NOTE,
  INITIAL_SLIPS,
  MOCK_CLASSES,
} from '../data/mockData';
import type {
  ClassKpiSummary,
  ClassRoom,
  FilterStatus,
  KpiStats,
  MessageTone,
  ReminderLogItem,
  ReminderScenario,
  SlipStatus,
  StudentSlip,
  ZnsEstimate,
} from '../types/tracker';

export const STORAGE_KEY = 'tlcb_feedback_tracker_v1';
export const ZNS_UNIT_COST_VND = 250;

const VALID_STATUSES: ReadonlySet<SlipStatus> = new Set([
  'NOT_CREATED',
  'CREATED_PENDING',
  'CONFIRMED',
]);

/**
 * Công thức KPI cố định:
 * Tỷ lệ xác nhận = Math.round((CONFIRMED / (CREATED_PENDING + CONFIRMED)) * 100).
 * Không tính NOT_CREATED vào mẫu số; mẫu số = 0 trả về 0.
 */
export function calcConfirmationRate(createdPending: number, confirmed: number): number {
  const denom = createdPending + confirmed;
  if (denom === 0) return 0;
  return Math.round((confirmed / denom) * 100);
}

export function computeKpiForSlips(slips: readonly StudentSlip[]): KpiStats {
  let notCreated = 0;
  let createdPending = 0;
  let confirmed = 0;

  for (const slip of slips) {
    if (slip.status === 'NOT_CREATED') notCreated += 1;
    else if (slip.status === 'CREATED_PENDING') createdPending += 1;
    else if (slip.status === 'CONFIRMED') confirmed += 1;
  }

  const createdTotal = createdPending + confirmed;
  return {
    total: slips.length,
    notCreated,
    createdPending,
    confirmed,
    createdTotal,
    confirmationRate: calcConfirmationRate(createdPending, confirmed),
  };
}

function formatTimestamp(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month} ${hours}:${minutes}`;
}

function cloneInitialSlips(): StudentSlip[] {
  return INITIAL_SLIPS.map((slip) => ({
    ...slip,
    reminderLogs: slip.reminderLogs.map((log) => ({ ...log })),
  }));
}

function isValidSlip(item: unknown): item is StudentSlip {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.classId === 'string' &&
    typeof candidate.studentCode === 'string' &&
    typeof candidate.studentName === 'string' &&
    typeof candidate.parentName === 'string' &&
    typeof candidate.status === 'string' &&
    VALID_STATUSES.has(candidate.status as SlipStatus) &&
    typeof candidate.reminderCount === 'number' &&
    Array.isArray(candidate.reminderLogs)
  );
}

function hasExpectedClasses(slips: readonly StudentSlip[]): boolean {
  const classIds = new Set(slips.map((s) => s.classId));
  return MOCK_CLASSES.every((cls) => classIds.has(cls.id));
}

function loadSlipsFromStorage(): StudentSlip[] {
  if (typeof window === 'undefined') return cloneInitialSlips();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = cloneInitialSlips();
      saveSlipsToStorage(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      !Array.isArray(parsed) ||
      parsed.length !== INITIAL_SLIPS.length ||
      !parsed.every(isValidSlip) ||
      !hasExpectedClasses(parsed)
    ) {
      const fallback = cloneInitialSlips();
      saveSlipsToStorage(fallback);
      return fallback;
    }
    return parsed;
  } catch {
    return cloneInitialSlips();
  }
}

function saveSlipsToStorage(slips: StudentSlip[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slips));
  } catch {
    // Bỏ qua lỗi quota hoặc chế độ private storage bị khóa
  }
}

export interface LogReminderInput {
  message: string;
  scenario: ReminderScenario;
  tone: MessageTone;
}

export function resolveValidClassId(classId?: string | null): string {
  if (classId && MOCK_CLASSES.some((cls) => cls.id === classId)) {
    return classId;
  }
  return MOCK_CLASSES[0].id;
}

function getInitialClassIdFromUrl(slips: readonly StudentSlip[]): string {
  if (typeof window === 'undefined') {
    return MOCK_CLASSES[0].id;
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'parent') {
    const studentId = params.get('student');
    if (studentId) {
      const matchedSlip = slips.find(
        (slip) => slip.id === studentId && slip.status !== 'NOT_CREATED',
      );
      if (matchedSlip) {
        return resolveValidClassId(matchedSlip.classId);
      }
    }
  }
  return resolveValidClassId(params.get('class'));
}

export function useTrackerStore() {
  const [slips, setSlips] = useState<StudentSlip[]>(() => loadSlipsFromStorage());
  const [activeClassId, setActiveClassId] = useState<string>(() =>
    getInitialClassIdFromUrl(slips),
  );
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectClass = useCallback((classId: string, initialFilter: FilterStatus = 'ALL') => {
    setActiveClassId(classId);
    setFilterStatus(initialFilter);
    setSearchQuery('');
  }, []);

  const createMockSlip = useCallback((studentId: string) => {
    const now = formatTimestamp();
    setSlips((prev) => {
      const next = prev.map((slip) => {
        if (slip.id !== studentId || slip.status !== 'NOT_CREATED') return slip;
        return {
          ...slip,
          status: 'CREATED_PENDING' as const,
          createdAt: slip.createdAt ?? now,
          daysSinceCreated: 0,
          scoreSummary: slip.scoreSummary ?? DEFAULT_MOCK_SCORE_SUMMARY,
          teacherNote: slip.teacherNote ?? DEFAULT_MOCK_TEACHER_NOTE,
        };
      });
      saveSlipsToStorage(next);
      return next;
    });
  }, []);

  const confirmSlip = useCallback((studentId: string, parentMessage: string) => {
    const trimmedMessage = parentMessage.trim();
    const now = formatTimestamp();
    setSlips((prev) => {
      const next = prev.map((slip) => {
        if (slip.id !== studentId) return slip;
        return {
          ...slip,
          status: 'CONFIRMED' as const,
          createdAt: slip.createdAt ?? now,
          confirmedAt: now,
          daysSinceCreated: undefined,
          parentMessage: trimmedMessage.length > 0 ? trimmedMessage : undefined,
        };
      });
      saveSlipsToStorage(next);
      return next;
    });
  }, []);

  const logReminder = useCallback((studentId: string, payload?: LogReminderInput) => {
    const now = formatTimestamp();
    const rawMsg = payload?.message.trim() ?? '';
    const preview = rawMsg.length > 60 ? `${rawMsg.slice(0, 60)}…` : rawMsg;

    setSlips((prev) => {
      const next = prev.map((slip) => {
        if (slip.id !== studentId) return slip;

        if (payload?.scenario === 'THANK_YOU' && slip.status === 'CONFIRMED') {
          const thankLog: ReminderLogItem = {
            round: 0,
            timestamp: now,
            tone: payload.tone,
            scenario: 'THANK_YOU',
            preview,
            message: rawMsg || undefined,
          };
          return {
            ...slip,
            lastRemindedAt: now,
            reminderLogs: [...slip.reminderLogs, thankLog],
          };
        }

        const nextRound = slip.reminderCount + 1;
        const reminderLog: ReminderLogItem = {
          round: nextRound,
          timestamp: now,
          tone: payload?.tone ?? 'neutral',
          scenario: payload?.scenario ?? (nextRound >= 2 ? 'REMIND_2' : 'REMIND_1'),
          preview,
          message: rawMsg || undefined,
        };

        return {
          ...slip,
          reminderCount: nextRound,
          lastRemindedAt: now,
          reminderLogs: [...slip.reminderLogs, reminderLog],
        };
      });
      saveSlipsToStorage(next);
      return next;
    });
  }, []);

  const resetMockData = useCallback(() => {
    const fresh = cloneInitialSlips();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Bỏ qua nếu không thể xóa storage
    }
    saveSlipsToStorage(fresh);
    setSlips(fresh);
    setActiveClassId(MOCK_CLASSES[0].id);
    setFilterStatus('ALL');
    setSearchQuery('');
  }, []);

  const activeClass: ClassRoom = useMemo(
    () => MOCK_CLASSES.find((cls) => cls.id === activeClassId) ?? MOCK_CLASSES[0],
    [activeClassId]
  );

  const classSummaries: ClassKpiSummary[] = useMemo(() => {
    return MOCK_CLASSES.map((classRoom) => {
      const classSlips = slips.filter((s) => s.classId === classRoom.id);
      return {
        classRoom,
        kpi: computeKpiForSlips(classSlips),
      };
    });
  }, [slips]);

  const activeClassSlips = useMemo(
    () => slips.filter((slip) => slip.classId === activeClass.id),
    [slips, activeClass.id]
  );

  const kpi: KpiStats = useMemo(
    () => computeKpiForSlips(activeClassSlips),
    [activeClassSlips]
  );

  const overallKpi: KpiStats = useMemo(
    () => computeKpiForSlips(slips),
    [slips]
  );

  const znsEstimate: ZnsEstimate = useMemo(
    () => ({
      count: kpi.createdPending,
      unitCostVnd: ZNS_UNIT_COST_VND,
      totalCostVnd: kpi.createdPending * ZNS_UNIT_COST_VND,
    }),
    [kpi.createdPending]
  );

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredSlips = useMemo(() => {
    const normalizedQuery = deferredSearchQuery.trim().toLowerCase();
    return activeClassSlips.filter((slip) => {
      if (filterStatus !== 'ALL' && slip.status !== filterStatus) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        slip.studentName.toLowerCase().includes(normalizedQuery) ||
        slip.studentCode.toLowerCase().includes(normalizedQuery) ||
        slip.parentName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activeClassSlips, filterStatus, deferredSearchQuery]);

  const getSlipById = useCallback(
    (id: string) => slips.find((slip) => slip.id === id),
    [slips]
  );

  return {
    slips,
    activeClassId,
    activeClass,
    selectClass,
    classSummaries,
    kpi,
    overallKpi,
    znsEstimate,
    filterStatus,
    setFilterStatus,
    searchQuery,
    setSearchQuery,
    filteredSlips,
    getSlipById,
    createMockSlip,
    confirmSlip,
    logReminder,
    resetMockData,
  };
}
