import { useCallback, useMemo, useState } from 'react';
import {
  DEFAULT_MOCK_SCORE_SUMMARY,
  DEFAULT_MOCK_TEACHER_NOTE,
  INITIAL_SLIPS,
} from '../data/mockData';
import type { FilterStatus, KpiStats, SlipStatus, StudentSlip } from '../types/tracker';

export const STORAGE_KEY = 'tlcb_feedback_tracker_v1';

const VALID_STATUSES: ReadonlySet<SlipStatus> = new Set([
  'NOT_CREATED',
  'CREATED_PENDING',
  'CONFIRMED',
]);

/**
 * Công thức KPI cố định:
 * Tỷ lệ xác nhận = CONFIRMED / (CREATED_PENDING + CONFIRMED) * 100.
 * Không tính NOT_CREATED vào mẫu số; mẫu số = 0 trả về 0.
 */
export function calcConfirmationRate(createdPending: number, confirmed: number): number {
  const denom = createdPending + confirmed;
  if (denom === 0) return 0;
  return Math.round((confirmed / denom) * 100);
}

function formatTimestamp(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month} ${hours}:${minutes}`;
}

function cloneInitialSlips(): StudentSlip[] {
  return INITIAL_SLIPS.map((slip) => ({ ...slip }));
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
    typeof candidate.reminderCount === 'number'
  );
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
      !parsed.every(isValidSlip)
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

export function useTrackerStore() {
  const [slips, setSlips] = useState<StudentSlip[]>(() => loadSlipsFromStorage());
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const createMockSlip = useCallback((studentId: string) => {
    setSlips((prev) => {
      const next = prev.map((slip) => {
        if (slip.id !== studentId || slip.status !== 'NOT_CREATED') return slip;
        return {
          ...slip,
          status: 'CREATED_PENDING' as const,
          createdAt: slip.createdAt ?? formatTimestamp(),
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
    setSlips((prev) => {
      const next = prev.map((slip) => {
        if (slip.id !== studentId) return slip;
        return {
          ...slip,
          status: 'CONFIRMED' as const,
          createdAt: slip.createdAt ?? formatTimestamp(),
          confirmedAt: formatTimestamp(),
          parentMessage: trimmedMessage.length > 0 ? trimmedMessage : undefined,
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
    setFilterStatus('ALL');
    setSearchQuery('');
  }, []);

  const kpi: KpiStats = useMemo(() => {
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
  }, [slips]);

  const filteredSlips = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return slips.filter((slip) => {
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
  }, [slips, filterStatus, searchQuery]);

  const getSlipById = useCallback(
    (id: string) => slips.find((slip) => slip.id === id),
    [slips]
  );

  return {
    slips,
    kpi,
    filterStatus,
    setFilterStatus,
    searchQuery,
    setSearchQuery,
    filteredSlips,
    getSlipById,
    createMockSlip,
    confirmSlip,
    resetMockData,
  };
}
