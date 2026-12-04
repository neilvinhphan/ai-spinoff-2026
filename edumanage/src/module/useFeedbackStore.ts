import { useCallback, useEffect, useMemo, useState } from 'react';
import { CLASS_LIST, createSeedSlips } from './seedData';
import type {
  ClassFilter,
  ClassId,
  ClassMetric,
  KpiMetrics,
  StatusFilter,
  StudentSlip,
  ToastItem,
} from './types';

export const STORAGE_KEY = 'tlcb_module_de08_v1';
const BROADCAST_CHANNEL_NAME = 'tlcb_module_de08_sync';

interface PersistedState {
  schemaVersion: 1;
  slips: StudentSlip[];
}

function formatNowShort(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm} · ${hh}:${min}`;
}

function isValidSlipArray(value: unknown): value is StudentSlip[] {
  if (!Array.isArray(value) || value.length === 0) return false;
  return value.every(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof (item as StudentSlip).id === 'string' &&
      typeof (item as StudentSlip).studentName === 'string' &&
      ((item as StudentSlip).status === 'NOT_CREATED' ||
        (item as StudentSlip).status === 'CREATED_PENDING' ||
        (item as StudentSlip).status === 'CONFIRMED') &&
      Array.isArray((item as StudentSlip).reminderHistory),
  );
}

function loadSlipsFromStorage(): StudentSlip[] {
  if (typeof window === 'undefined') return createSeedSlips();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedSlips();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (parsed && parsed.schemaVersion === 1 && isValidSlipArray(parsed.slips)) {
      return parsed.slips;
    }
  } catch {
    // Fallback safely to seed data if storage is unavailable or corrupted
  }
  return createSeedSlips();
}

function saveSlipsToStorage(slips: StudentSlip[]): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedState = { schemaVersion: 1, slips };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors in private mode
  }
}

export function computeKpi(slips: readonly StudentSlip[], classFilter: ClassFilter): KpiMetrics {
  const totalStudents = slips.length;
  let confirmedCount = 0;
  let pendingCount = 0;
  let notCreatedCount = 0;
  let totalReminders = 0;

  for (const slip of slips) {
    if (slip.status === 'CONFIRMED') confirmedCount += 1;
    else if (slip.status === 'CREATED_PENDING') pendingCount += 1;
    else notCreatedCount += 1;
    totalReminders += slip.reminderHistory.length;
  }

  // Hard invariant: confirmation rate excludes NOT_CREATED; 0% if denominator is 0.
  const createdTotal = confirmedCount + pendingCount;
  const confirmationRate =
    createdTotal === 0 ? 0 : Math.round((confirmedCount / createdTotal) * 100);

  // Benchmark from De 08 spec: 2 hours (120 min) per grading batch across both classes (~60 min/class)
  const manualBenchmarkMinutes = classFilter === 'ALL' ? 120 : 60;
  const instantFilterSaving = Math.round(manualBenchmarkMinutes * 0.3);
  const confirmedFollowUpSaving =
    totalStudents === 0
      ? 0
      : Math.round((confirmedCount / totalStudents) * manualBenchmarkMinutes * 0.55);
  const templateAssistSaving = totalReminders * 3;

  const estimatedMinutesSaved = Math.min(
    Math.round(manualBenchmarkMinutes * 0.92),
    instantFilterSaving + confirmedFollowUpSaving + templateAssistSaving,
  );

  return {
    totalStudents,
    createdTotal,
    confirmedCount,
    pendingCount,
    notCreatedCount,
    confirmationRate,
    estimatedMinutesSaved,
    manualBenchmarkMinutes,
  };
}

export function computeClassMetrics(slips: readonly StudentSlip[]): ClassMetric[] {
  return CLASS_LIST.map((className: ClassId) => {
    const classSlips = slips.filter((s) => s.className === className);
    const kpi = computeKpi(classSlips, className);
    return {
      className,
      totalStudents: kpi.totalStudents,
      createdTotal: kpi.createdTotal,
      confirmedCount: kpi.confirmedCount,
      pendingCount: kpi.pendingCount,
      notCreatedCount: kpi.notCreatedCount,
      confirmationRate: kpi.confirmationRate,
    };
  });
}

function readInitialUrlState() {
  if (typeof window === 'undefined') {
    return {
      classFilter: 'ALL' as ClassFilter,
      statusFilter: 'ALL' as StatusFilter,
      parentStudentId: null as string | null,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawClass = params.get('class');
  const classFilter: ClassFilter =
    rawClass === '10A1' || rawClass === '10A2' ? rawClass : 'ALL';

  const rawStatus = params.get('status');
  const statusFilter: StatusFilter =
    rawStatus === 'NOT_CREATED' ||
    rawStatus === 'CREATED_PENDING' ||
    rawStatus === 'CONFIRMED'
      ? rawStatus
      : 'ALL';

  const view = params.get('view');
  const student = params.get('student');
  const parentStudentId = view === 'parent' && student ? student : null;

  return { classFilter, statusFilter, parentStudentId };
}

export function useFeedbackStore() {
  const initialUrl = useMemo(() => readInitialUrlState(), []);
  const [slips, setSlips] = useState<StudentSlip[]>(() => loadSlipsFromStorage());
  const [classFilter, setClassFilter] = useState<ClassFilter>(initialUrl.classFilter);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialUrl.statusFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [parentStudentId, setParentStudentId] = useState<string | null>(() => {
    if (!initialUrl.parentStudentId) return null;
    const loaded = loadSlipsFromStorage();
    const match = loaded.find(
      (s) => s.id === initialUrl.parentStudentId && s.status !== 'NOT_CREATED',
    );
    return match ? match.id : null;
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, detail?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const broadcastUpdate = useCallback((nextSlips: StudentSlip[]) => {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
    try {
      const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      channel.postMessage({ type: 'SYNC_SLIPS', slips: nextSlips });
      channel.close();
    } catch {
      // Ignore if BroadcastChannel is unsupported
    }
  }, []);

  const updateSlips = useCallback(
    (updater: (prev: StudentSlip[]) => StudentSlip[]) => {
      setSlips((prev) => {
        const next = updater(prev);
        saveSlipsToStorage(next);
        broadcastUpdate(next);
        return next;
      });
    },
    [broadcastUpdate],
  );

  // Live 2-tab synchronization via BroadcastChannel + storage event
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setSlips(loadSlipsFromStorage());
      }
    };
    window.addEventListener('storage', handleStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        channel.onmessage = (event: MessageEvent) => {
          if (event.data?.type === 'SYNC_SLIPS' && isValidSlipArray(event.data.slips)) {
            setSlips(event.data.slips);
          }
        };
      } catch {
        channel = null;
      }
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, []);

  // URL synchronization so F5 reloads the exact context (including isolated Parent view)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (classFilter !== 'ALL') params.set('class', classFilter);
    if (statusFilter !== 'ALL') params.set('status', statusFilter);
    if (parentStudentId) {
      params.set('view', 'parent');
      params.set('student', parentStudentId);
    }
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [classFilter, statusFilter, parentStudentId]);

  const classScopedSlips = useMemo(
    () =>
      classFilter === 'ALL' ? slips : slips.filter((slip) => slip.className === classFilter),
    [slips, classFilter],
  );

  const kpi = useMemo(
    () => computeKpi(classScopedSlips, classFilter),
    [classScopedSlips, classFilter],
  );

  const classMetrics = useMemo(() => computeClassMetrics(slips), [slips]);

  const filteredSlips = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return classScopedSlips.filter((slip) => {
      if (statusFilter !== 'ALL' && slip.status !== statusFilter) return false;
      if (!query) return true;
      return (
        slip.studentName.toLowerCase().includes(query) ||
        slip.studentCode.toLowerCase().includes(query) ||
        slip.className.toLowerCase().includes(query)
      );
    });
  }, [classScopedSlips, statusFilter, searchQuery]);

  const createQuickSlip = useCallback(
    (studentId: string) => {
      let targetName = '';
      updateSlips((prev) =>
        prev.map((slip) => {
          if (slip.id !== studentId || slip.status !== 'NOT_CREATED') return slip;
          targetName = slip.studentName;
          return {
            ...slip,
            status: 'CREATED_PENDING',
            createdAt: formatNowShort(),
          };
        }),
      );
      if (targetName) {
        pushToast(
          `Đã tạo phiếu cho ${targetName}`,
          'Trạng thái chuyển sang "Đã tạo phiếu – chưa xác nhận". Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc.',
        );
      }
    },
    [updateSlips, pushToast],
  );

  const recordReminder = useCallback(
    (studentId: string, customSnippet?: string) => {
      let attemptNumber = 1;
      let targetName = '';
      updateSlips((prev) =>
        prev.map((slip) => {
          if (slip.id !== studentId || slip.status !== 'CREATED_PENDING') return slip;
          targetName = slip.studentName;
          attemptNumber = slip.reminderHistory.length + 1;
          const nextEntry = {
            id: `rem-${Date.now()}`,
            attempt: attemptNumber,
            timestamp: formatNowShort(),
            snippet:
              customSnippet?.trim().slice(0, 140) ||
              `Ghi nhận nhắc lần ${attemptNumber} (mô phỏng, không gửi tin thật).`,
          };
          return {
            ...slip,
            // Hard invariant: status MUST remain CREATED_PENDING
            status: 'CREATED_PENDING',
            reminderHistory: [...slip.reminderHistory, nextEntry],
          };
        }),
      );
      if (targetName) {
        pushToast(
          `Đã ghi nhận nhắc lần ${attemptNumber} · ${targetName}`,
          'Đã thêm mốc thời gian vào Lịch sử nhắc. Trạng thái giữ nguyên "Đã tạo phiếu – chưa xác nhận".',
        );
      }
    },
    [updateSlips, pushToast],
  );

  const confirmParentSlip = useCallback(
    (studentId: string, parentMessage: string) => {
      const cleanedMessage = parentMessage.trim();
      let targetName = '';
      updateSlips((prev) =>
        prev.map((slip) => {
          if (slip.id !== studentId || slip.status === 'NOT_CREATED') return slip;
          targetName = slip.studentName;
          return {
            ...slip,
            status: 'CONFIRMED',
            confirmedAt: formatNowShort(),
            parentMessage:
              cleanedMessage || 'Phụ huynh đã xác nhận xem phiếu kết quả (không kèm lời nhắn).',
          };
        }),
      );
      if (targetName) {
        pushToast(
          `Đã ghi nhận xác nhận · ${targetName}`,
          'Dữ liệu đã lưu cục bộ vào localStorage và đồng bộ về bảng Giáo viên.',
        );
      }
    },
    [updateSlips, pushToast],
  );

  const resetMockData = useCallback(() => {
    const fresh = createSeedSlips();
    setSlips(fresh);
    saveSlipsToStorage(fresh);
    broadcastUpdate(fresh);
    setClassFilter('ALL');
    setStatusFilter('ALL');
    setSearchQuery('');
    setParentStudentId(null);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    pushToast(
      'Đã khôi phục 12 học sinh mẫu (10A1 & 10A2)',
      'Toàn bộ trạng thái, lịch sử nhắc và lời nhắn đã về mốc ban đầu.',
    );
  }, [broadcastUpdate, pushToast]);

  const activeParentSlip = useMemo(
    () => (parentStudentId ? slips.find((s) => s.id === parentStudentId) ?? null : null),
    [slips, parentStudentId],
  );

  return {
    slips,
    classScopedSlips,
    filteredSlips,
    classFilter,
    setClassFilter,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    kpi,
    classMetrics,
    parentStudentId,
    activeParentSlip,
    openParentSimulation: setParentStudentId,
    closeParentSimulation: () => setParentStudentId(null),
    createQuickSlip,
    recordReminder,
    confirmParentSlip,
    resetMockData,
    toasts,
    pushToast,
    dismissToast,
  };
}
