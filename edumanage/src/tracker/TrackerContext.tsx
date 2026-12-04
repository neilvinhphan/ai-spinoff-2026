import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_MOCK_IMPROVEMENT,
  DEFAULT_MOCK_SCORE_SUMMARY,
  DEFAULT_MOCK_STRENGTHS,
  generateDe08SeedState,
} from './seedTracker';
import type {
  FeedbackSlip,
  MessageTone,
  ReminderLogItem,
  ReminderScenario,
  TrackerState,
  TrackerToast,
  ViewRole,
} from './types';
import { formatNowStamp } from './utils/statusMeta';
import { renderTemplate } from './utils/localAiSuggestion';

const LEGACY_KEYS = ['pft_pro_store_v1', 'tlcb_feedback_tracker_v1'];
const STORAGE_KEY = 'tlcb_5174_de08_v2';
const SYNC_CHANNEL = 'tlcb_5174_de08_sync';

type SyncPayload = { type: 'SLIPS_SYNC'; slips: FeedbackSlip[] };

interface TrackerContextValue {
  state: TrackerState;
  role: ViewRole;
  activeClassId: string;
  activeBatchId: string;
  activeParentStudentId: string | null;
  activeParentSlipId: string | null;
  highlightedSlipId: string | null;
  toasts: TrackerToast[];
  setRole: (role: ViewRole) => void;
  selectClass: (classId: string, batchId?: string) => void;
  selectBatch: (batchId: string) => void;
  openParentForSlip: (slip: FeedbackSlip) => void;
  backToTeacher: (highlightSlipId?: string) => void;
  unlockParentByCodeAndPin: (
    studentCode: string,
    pin: string
  ) => { ok: true; studentName: string } | { ok: false; error: string };
  lockParentSession: () => void;
  createMockSlip: (slipId: string) => void;
  createBatchMockSlips: (slipIds: string[]) => void;
  confirmSlip: (slipId: string, parentMessage: string) => void;
  logReminder: (
    slipId: string,
    payload: { message: string; scenario: ReminderScenario; tone: MessageTone }
  ) => void;
  logBatchReminders: (
    slipIds: string[],
    payload: { messageTemplate: string; examTitle: string; tone: MessageTone }
  ) => void;
  resetDemoData: () => void;
  pushToast: (toast: Omit<TrackerToast, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

function isValidSlipArray(slips: unknown): slips is FeedbackSlip[] {
  if (!Array.isArray(slips) || slips.length === 0) return false;
  return slips.every(
    (s) =>
      typeof s === 'object' &&
      s !== null &&
      typeof (s as FeedbackSlip).id === 'string' &&
      ((s as FeedbackSlip).status === 'NOT_CREATED' ||
        (s as FeedbackSlip).status === 'CREATED_PENDING' ||
        (s as FeedbackSlip).status === 'CONFIRMED')
  );
}

function loadPersistedState(): TrackerState {
  const seed = generateDe08SeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ schemaVersion: 2, slips: seed.slips })
      );
      return seed;
    }
    const parsed = JSON.parse(raw) as { schemaVersion?: number; slips?: unknown };
    if (parsed?.schemaVersion === 2 && isValidSlipArray(parsed.slips)) {
      return { ...seed, slips: parsed.slips };
    }
  } catch {
    // Fallback cleanly to seed
  }
  return seed;
}

function getInitialUrlContext(state: TrackerState) {
  const fallback = {
    role: 'TEACHER' as ViewRole,
    classId: state.classes[0].id,
    batchId: state.batches[0].id,
    parentStudentId: null as string | null,
    parentSlipId: null as string | null,
  };
  if (typeof window === 'undefined') return fallback;

  const params = new URLSearchParams(window.location.search);
  const roleParam = params.get('role') === 'parent' ? 'PARENT' : 'TEACHER';
  const slipParam = params.get('slip');
  const matchedSlip = slipParam ? state.slips.find((s) => s.id === slipParam) : undefined;

  const classId =
    matchedSlip?.classId ??
    (state.classes.some((c) => c.id === params.get('class'))
      ? (params.get('class') as string)
      : fallback.classId);

  const classBatches = state.batches.filter((b) => b.classId === classId);
  const batchId =
    matchedSlip?.batchId ??
    (classBatches.some((b) => b.id === params.get('batch'))
      ? (params.get('batch') as string)
      : classBatches[0]?.id ?? fallback.batchId);

  const studentParam = matchedSlip?.studentId ?? params.get('student');
  const parentStudentId =
    studentParam && state.students.some((s) => s.id === studentParam) ? studentParam : null;

  return {
    role: roleParam as ViewRole,
    classId,
    batchId,
    parentStudentId,
    parentSlipId: matchedSlip?.id ?? null,
  };
}

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TrackerState>(loadPersistedState);
  const initialCtx = useMemo(() => getInitialUrlContext(state), []);

  const [role, setRoleState] = useState<ViewRole>(initialCtx.role);
  const [activeClassId, setActiveClassId] = useState<string>(initialCtx.classId);
  const [activeBatchId, setActiveBatchId] = useState<string>(initialCtx.batchId);
  const [activeParentStudentId, setActiveParentStudentId] = useState<string | null>(
    initialCtx.parentStudentId
  );
  const [activeParentSlipId, setActiveParentSlipId] = useState<string | null>(
    initialCtx.parentSlipId
  );
  const [highlightedSlipId, setHighlightedSlipId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<TrackerToast[]>([]);

  const channelRef = useRef<BroadcastChannel | null>(null);

  const persistAndBroadcast = useCallback((nextSlips: FeedbackSlip[]) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ schemaVersion: 2, slips: nextSlips })
      );
    } catch {
      // Ignore quota errors
    }
    if (channelRef.current) {
      try {
        channelRef.current.postMessage({ type: 'SLIPS_SYNC', slips: nextSlips } satisfies SyncPayload);
      } catch {
        // Ignore closed channel
      }
    }
  }, []);

  // Two-way live tab sync via BroadcastChannel + storage event (0% Cloud DB)
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      if (!event.newValue) {
        setState(generateDe08SeedState());
        return;
      }
      try {
        const parsed = JSON.parse(event.newValue) as { schemaVersion?: number; slips?: unknown };
        if (parsed?.schemaVersion === 2 && isValidSlipArray(parsed.slips)) {
          const validSlips = parsed.slips;
          setState((prev) => ({ ...prev, slips: validSlips }));
        }
      } catch {
        // Ignore malformed
      }
    };

    window.addEventListener('storage', onStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(SYNC_CHANNEL);
        channelRef.current = channel;
        channel.onmessage = (event: MessageEvent<unknown>) => {
          const data = event.data as Partial<SyncPayload> | null;
          if (data?.type === 'SLIPS_SYNC' && isValidSlipArray(data.slips)) {
            const validSlips = data.slips;
            setState((prev) => ({ ...prev, slips: validSlips }));
          }
        };
      } catch {
        channelRef.current = null;
      }
    }

    return () => {
      window.removeEventListener('storage', onStorage);
      if (channel) channel.close();
      if (channelRef.current === channel) channelRef.current = null;
    };
  }, []);

  // Sync URL query so F5 preserves exact role, class, batch, and parent student
  useEffect(() => {
    const isDefault =
      role === 'TEACHER' &&
      activeClassId === state.classes[0].id &&
      activeBatchId === state.batches[0].id;

    let nextUrl = window.location.pathname;
    if (!isDefault) {
      const params = new URLSearchParams();
      params.set('class', activeClassId);
      params.set('batch', activeBatchId);
      if (role === 'PARENT') {
        params.set('role', 'parent');
        if (activeParentStudentId) params.set('student', activeParentStudentId);
        if (activeParentSlipId) params.set('slip', activeParentSlipId);
      }
      nextUrl = `${window.location.pathname}?${params.toString()}`;
    }

    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [role, activeClassId, activeBatchId, activeParentStudentId, activeParentSlipId, state.classes, state.batches]);

  // Auto-clear row highlight after 2s
  useEffect(() => {
    if (!highlightedSlipId) return;
    const timer = window.setTimeout(() => setHighlightedSlipId(null), 2000);
    return () => window.clearTimeout(timer);
  }, [highlightedSlipId]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<TrackerToast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const setRole = useCallback(
    (nextRole: ViewRole) => {
      setRoleState(nextRole);
      if (nextRole === 'PARENT') {
        // Khi tự chuyển sang góc nhìn Phụ huynh từ Topbar, khóa về Cổng tra cứu riêng tư
        setActiveParentStudentId(null);
        setActiveParentSlipId(null);
      }
      pushToast({
        type: 'info',
        title:
          nextRole === 'TEACHER'
            ? 'Góc nhìn Giáo viên'
            : 'Cổng Phụ huynh (chế độ riêng tư)',
        description:
          nextRole === 'TEACHER'
            ? 'Theo dõi trạng thái xác nhận của cả lớp.'
            : 'Mỗi gia đình chỉ xem được phiếu của đúng con mình bằng mã tra cứu riêng.',
      });
    },
    [pushToast]
  );

  const selectClass = useCallback(
    (classId: string, targetBatchId?: string) => {
      const classBatches = state.batches.filter((b) => b.classId === classId);
      const nextBatch =
        classBatches.find((b) => b.id === targetBatchId)?.id ??
        classBatches[0]?.id ??
        state.batches[0].id;
      setActiveClassId(classId);
      setActiveBatchId(nextBatch);
    },
    [state.batches]
  );

  const selectBatch = useCallback(
    (batchId: string) => {
      const matched = state.batches.find((b) => b.id === batchId);
      if (!matched) return;
      setActiveClassId(matched.classId);
      setActiveBatchId(matched.id);
    },
    [state.batches]
  );

  const openParentForSlip = useCallback((slip: FeedbackSlip) => {
    setActiveClassId(slip.classId);
    setActiveBatchId(slip.batchId);
    setActiveParentStudentId(slip.studentId);
    setActiveParentSlipId(slip.id);
    setRoleState('PARENT');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const backToTeacher = useCallback((highlightId?: string) => {
    setRoleState('TEACHER');
    if (highlightId) setHighlightedSlipId(highlightId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const unlockParentByCodeAndPin = useCallback(
    (studentCode: string, pin: string) => {
      const normalizedCode = studentCode.trim().toUpperCase();
      const normalizedPin = pin.trim();
      const matched = state.students.find(
        (s) => s.code.toUpperCase() === normalizedCode && s.accessPin === normalizedPin
      );
      if (!matched) {
        return {
          ok: false as const,
          error: 'Mã học sinh hoặc mã PIN 4 số chưa đúng. Vui lòng kiểm tra lại phiếu từ cô giáo.',
        };
      }
      setActiveParentStudentId(matched.id);
      setActiveParentSlipId(null);
      pushToast({
        type: 'success',
        title: `Đã mở phiếu riêng của ${matched.fullName}`,
        description: 'Phiên xem này được khóa riêng tư — chỉ hiển thị phiếu của con bạn.',
      });
      return { ok: true as const, studentName: matched.fullName };
    },
    [state.students, pushToast]
  );

  const lockParentSession = useCallback(() => {
    setActiveParentStudentId(null);
    setActiveParentSlipId(null);
  }, []);

  const createMockSlip = useCallback(
    (slipId: string) => {
      const now = formatNowStamp();
      setState((prev) => {
        const nextSlips = prev.slips.map((slip) => {
          if (slip.id !== slipId || slip.status !== 'NOT_CREATED') return slip;
          return {
            ...slip,
            status: 'CREATED_PENDING' as const,
            createdAt: now,
            daysSinceCreated: 0,
            scoreSummary: slip.scoreSummary ?? DEFAULT_MOCK_SCORE_SUMMARY,
            teacherStrengths: slip.teacherStrengths ?? DEFAULT_MOCK_STRENGTHS,
            teacherImprovement: slip.teacherImprovement ?? DEFAULT_MOCK_IMPROVEMENT,
          };
        });
        persistAndBroadcast(nextSlips);
        return { ...prev, slips: nextSlips };
      });
      pushToast({
        type: 'success',
        title: 'Đã tạo phiếu (mô phỏng)',
        description: 'Trạng thái chuyển sang Chờ xác nhận và đã cập nhật mẫu số KPI.',
      });
    },
    [persistAndBroadcast, pushToast]
  );

  const createBatchMockSlips = useCallback(
    (slipIds: string[]) => {
      if (slipIds.length === 0) return;
      const targetSet = new Set(slipIds);
      const now = formatNowStamp();
      setState((prev) => {
        const nextSlips = prev.slips.map((slip) => {
          if (!targetSet.has(slip.id) || slip.status !== 'NOT_CREATED') return slip;
          return {
            ...slip,
            status: 'CREATED_PENDING' as const,
            createdAt: now,
            daysSinceCreated: 0,
            scoreSummary: slip.scoreSummary ?? DEFAULT_MOCK_SCORE_SUMMARY,
            teacherStrengths: slip.teacherStrengths ?? DEFAULT_MOCK_STRENGTHS,
            teacherImprovement: slip.teacherImprovement ?? DEFAULT_MOCK_IMPROVEMENT,
          };
        });
        persistAndBroadcast(nextSlips);
        return { ...prev, slips: nextSlips };
      });
      pushToast({
        type: 'success',
        title: `Đã tạo ${slipIds.length} phiếu (mô phỏng)`,
        description: 'Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc.',
      });
    },
    [persistAndBroadcast, pushToast]
  );

  const confirmSlip = useCallback(
    (slipId: string, parentMessage: string) => {
      const trimmed = parentMessage.trim();
      const now = formatNowStamp();
      setState((prev) => {
        const nextSlips = prev.slips.map((slip) => {
          if (slip.id !== slipId) return slip;
          return {
            ...slip,
            status: 'CONFIRMED' as const,
            createdAt: slip.createdAt ?? now,
            confirmedAt: now,
            daysSinceCreated: undefined,
            parentMessage: trimmed.length > 0 ? trimmed : undefined,
          };
        });
        persistAndBroadcast(nextSlips);
        return { ...prev, slips: nextSlips };
      });
      pushToast({
        type: 'success',
        title: 'Đã ghi nhận xác nhận phiếu kết quả',
        description: 'Bảng Giáo viên và tỷ lệ KPI đã được đồng bộ tức thì.',
      });
    },
    [persistAndBroadcast, pushToast]
  );

  const logReminder = useCallback(
    (
      slipId: string,
      payload: { message: string; scenario: ReminderScenario; tone: MessageTone }
    ) => {
      const now = formatNowStamp();
      const trimmed = payload.message.trim();
      setState((prev) => {
        const nextSlips = prev.slips.map((slip) => {
          if (slip.id !== slipId) return slip;
          if (payload.scenario === 'THANK_YOU' && slip.status === 'CONFIRMED') {
            const thankLog: ReminderLogItem = {
              id: `log-${Date.now()}-${slip.id}`,
              round: 0,
              timestamp: now,
              tone: payload.tone,
              scenario: 'THANK_YOU',
              message: trimmed,
            };
            return {
              ...slip,
              lastRemindedAt: now,
              reminderLogs: [...slip.reminderLogs, thankLog],
            };
          }

          const nextRound = slip.reminderCount + 1;
          const remLog: ReminderLogItem = {
            id: `log-${Date.now()}-${slip.id}`,
            round: nextRound,
            timestamp: now,
            tone: payload.tone,
            scenario: nextRound >= 2 ? 'REMIND_2' : 'REMIND_1',
            message: trimmed,
          };
          return {
            ...slip,
            reminderCount: nextRound,
            lastRemindedAt: now,
            reminderLogs: [...slip.reminderLogs, remLog],
          };
        });
        persistAndBroadcast(nextSlips);
        return { ...prev, slips: nextSlips };
      });
      pushToast({
        type: 'success',
        title:
          payload.scenario === 'THANK_YOU'
            ? 'Đã ghi nhận mô phỏng lời cảm ơn'
            : 'Đã ghi nhận mô phỏng nhắc phụ huynh (không gửi tin thật)',
      });
    },
    [persistAndBroadcast, pushToast]
  );

  const logBatchReminders = useCallback(
    (
      slipIds: string[],
      payload: { messageTemplate: string; examTitle: string; tone: MessageTone }
    ) => {
      if (slipIds.length === 0) return;
      const targetSet = new Set(slipIds);
      const now = formatNowStamp();

      setState((prev) => {
        const nextSlips = prev.slips.map((slip) => {
          if (!targetSet.has(slip.id) || slip.status !== 'CREATED_PENDING') return slip;
          const stu = prev.students.find((s) => s.id === slip.studentId);
          const rendered = renderTemplate(payload.messageTemplate, {
            studentName: stu?.fullName ?? 'Học sinh (Mẫu)',
            parentName: stu?.parentName ?? 'Phụ huynh (Mẫu)',
            examTitle: payload.examTitle,
          });
          const nextRound = slip.reminderCount + 1;
          const nextScenario: ReminderScenario = nextRound >= 2 ? 'REMIND_2' : 'REMIND_1';
          const batchLog: ReminderLogItem = {
            id: `batch-${Date.now()}-${slip.id}`,
            round: nextRound,
            timestamp: now,
            tone: payload.tone,
            scenario: nextScenario,
            message: rendered,
          };
          return {
            ...slip,
            reminderCount: nextRound,
            lastRemindedAt: now,
            reminderLogs: [...slip.reminderLogs, batchLog],
          };
        });
        persistAndBroadcast(nextSlips);
        return { ...prev, slips: nextSlips };
      });

      pushToast({
        type: 'success',
        title: `Đã ghi nhận mô phỏng nhắc hàng loạt (${slipIds.length} phiếu)`,
        description: 'Lưu cục bộ trên trình duyệt · Không gửi Zalo/SMS/Email thật.',
      });
    },
    [persistAndBroadcast, pushToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = generateDe08SeedState();
    try {
      LEGACY_KEYS.forEach((k) => window.localStorage.removeItem(k));
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    persistAndBroadcast(fresh.slips);
    setState(fresh);
    setRoleState('TEACHER');
    setActiveClassId(fresh.classes[0].id);
    setActiveBatchId(fresh.batches[0].id);
    setActiveParentStudentId(null);
    setActiveParentSlipId(null);
    setHighlightedSlipId(null);
    if (window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    pushToast({
      type: 'info',
      title: 'Đã khôi phục dữ liệu mẫu chuẩn Đề 08',
      description: 'Lớp 5A1 (3 HS đủ 3 trạng thái) và Lớp 5A2 (32 HS) đã sẵn sàng.',
    });
  }, [persistAndBroadcast, pushToast]);

  const value = useMemo<TrackerContextValue>(
    () => ({
      state,
      role,
      activeClassId,
      activeBatchId,
      activeParentStudentId,
      activeParentSlipId,
      highlightedSlipId,
      toasts,
      setRole,
      selectClass,
      selectBatch,
      openParentForSlip,
      backToTeacher,
      unlockParentByCodeAndPin,
      lockParentSession,
      createMockSlip,
      createBatchMockSlips,
      confirmSlip,
      logReminder,
      logBatchReminders,
      resetDemoData,
      pushToast,
      dismissToast,
    }),
    [
      state,
      role,
      activeClassId,
      activeBatchId,
      activeParentStudentId,
      activeParentSlipId,
      highlightedSlipId,
      toasts,
      setRole,
      selectClass,
      selectBatch,
      openParentForSlip,
      backToTeacher,
      unlockParentByCodeAndPin,
      lockParentSession,
      createMockSlip,
      createBatchMockSlips,
      confirmSlip,
      logReminder,
      logBatchReminders,
      resetDemoData,
      pushToast,
      dismissToast,
    ]
  );

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker(): TrackerContextValue {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error('useTracker must be used within TrackerProvider');
  return ctx;
}
