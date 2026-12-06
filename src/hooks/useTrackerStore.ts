import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_MOCK_SCORE_SUMMARY,
  DEFAULT_MOCK_TEACHER_NOTE,
  getDirectChatTopicLabel,
  INITIAL_SLIPS,
  MOCK_BATCHES,
  MOCK_CLASSES,
} from '../data/mockData';
import {
  buildSystemReminderMessage,
  renderMessageTemplate,
} from '../data/messageTemplates';
import type {
  ClassKpiSummary,
  ClassRoom,
  DirectChatRequest,
  DirectChatRequestStatus,
  DirectChatTopic,
  FilterStatus,
  GradingBatch,
  KpiStats,
  MessageTone,
  OperationalImpact,
  ReminderLogItem,
  ReminderScenario,
  ReminderSenderType,
  SlipStatus,
  StudentSlip,
} from '../types/tracker';
import { normalizeVi } from '../utils/textUtils';

export const LEGACY_STORAGE_KEY = 'tlcb_feedback_tracker_v1';
export const STORAGE_KEY = 'tlcb_feedback_tracker_v2';
export const STORAGE_SCHEMA_VERSION = 2;
export const SYNC_CHANNEL_NAME = 'tlcb_feedback_sync_v2';
export const ZNS_UNIT_COST_VND = 250;

export const MANUAL_REVIEW_MINUTES_PER_BATCH_REF = 120;
export const MANUAL_REVIEW_REF_CLASS_SIZE = 36;
export const MANUAL_MINUTES_PER_STUDENT =
  MANUAL_REVIEW_MINUTES_PER_BATCH_REF / MANUAL_REVIEW_REF_CLASS_SIZE;
export const TRACKED_MINUTES_PER_STUDENT = 0.25;

const VALID_STATUSES: ReadonlySet<SlipStatus> = new Set([
  'NOT_CREATED',
  'CREATED_PENDING',
  'CONFIRMED',
]);
const VALID_TONES: ReadonlySet<MessageTone> = new Set([
  'neutral',
  'warm',
  'concise',
]);
const VALID_SCENARIOS: ReadonlySet<ReminderScenario> = new Set([
  'REMIND_1',
  'REMIND_2',
  'THANK_YOU',
]);
const VALID_SENDER_TYPES: ReadonlySet<ReminderSenderType> = new Set([
  'teacher',
  'system',
]);
const VALID_DIRECT_CHAT_TOPICS: ReadonlySet<DirectChatTopic> = new Set([
  'DETAIL_WORK',
  'HOME_TUTORING',
  'LEARNING_ATTITUDE',
  'OTHER',
]);
const VALID_DIRECT_CHAT_STATUSES: ReadonlySet<DirectChatRequestStatus> = new Set([
  'PENDING',
  'CONFIRMED',
  'DECLINED',
  'RESOLVED',
]);
const VALID_CLASS_IDS: ReadonlySet<string> = new Set(
  MOCK_CLASSES.map((cls) => cls.id),
);
const VALID_BATCH_CLASS_MAP = new Map<string, string>(
  MOCK_BATCHES.map((batch) => [batch.id, batch.classId]),
);

interface PersistedTrackerStateV2 {
  schemaVersion: 2;
  slips: StudentSlip[];
}

type SyncMessage =
  | { type: 'SLIPS_UPDATED'; slips: StudentSlip[] }
  | { type: 'SLIPS_RESET'; slips: StudentSlip[] };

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

export function isOverduePendingSlip(slip: StudentSlip): boolean {
  return slip.status === 'CREATED_PENDING' && (slip.daysSinceCreated ?? 0) >= 3;
}

export function getBatchesForClass(classId: string): GradingBatch[] {
  const matched = MOCK_BATCHES.filter((batch) => batch.classId === classId);
  return matched.length > 0 ? matched : [MOCK_BATCHES[0]];
}

export function getBatchById(batchId: string): GradingBatch {
  return MOCK_BATCHES.find((batch) => batch.id === batchId) ?? MOCK_BATCHES[0];
}

export function resolveValidClassId(classId?: string | null): string {
  if (classId && MOCK_CLASSES.some((cls) => cls.id === classId)) {
    return classId;
  }
  return MOCK_CLASSES[0].id;
}

export function resolveValidBatchId(classId: string, batchId?: string | null): string {
  const validClassId = resolveValidClassId(classId);
  const classBatches = getBatchesForClass(validClassId);
  if (batchId && classBatches.some((batch) => batch.id === batchId)) {
    return batchId;
  }
  return classBatches[0].id;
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
    directChatRequest: slip.directChatRequest
      ? { ...slip.directChatRequest }
      : undefined,
    reminderLogs: slip.reminderLogs.map((log) => ({ ...log })),
  }));
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === 'string';
}

function isValidDirectChatRequest(item: unknown): item is DirectChatRequest {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  if (
    typeof candidate.topic !== 'string' ||
    !VALID_DIRECT_CHAT_TOPICS.has(candidate.topic as DirectChatTopic)
  ) {
    return false;
  }
  if (typeof candidate.timeSlot !== 'string' || candidate.timeSlot.trim().length === 0) {
    return false;
  }
  if (typeof candidate.question !== 'string' || candidate.question.trim().length === 0) {
    return false;
  }
  if (
    typeof candidate.status !== 'string' ||
    !VALID_DIRECT_CHAT_STATUSES.has(candidate.status as DirectChatRequestStatus)
  ) {
    return false;
  }
  if (typeof candidate.requestedAt !== 'string' || candidate.requestedAt.length === 0) {
    return false;
  }
  if (!isOptionalString(candidate.resolvedAt)) {
    return false;
  }
  if (!isOptionalString(candidate.declineReason)) {
    return false;
  }
  return true;
}

function isValidReminderLogItem(item: unknown): item is ReminderLogItem {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  if (
    typeof candidate.round !== 'number' ||
    !Number.isInteger(candidate.round) ||
    candidate.round < 0
  ) {
    return false;
  }
  if (typeof candidate.timestamp !== 'string' || candidate.timestamp.length === 0) {
    return false;
  }
  if (
    typeof candidate.tone !== 'string' ||
    !VALID_TONES.has(candidate.tone as MessageTone)
  ) {
    return false;
  }
  if (typeof candidate.preview !== 'string') return false;
  if (
    candidate.scenario !== undefined &&
    (typeof candidate.scenario !== 'string' ||
      !VALID_SCENARIOS.has(candidate.scenario as ReminderScenario))
  ) {
    return false;
  }
  if (
    candidate.senderType !== undefined &&
    (typeof candidate.senderType !== 'string' ||
      !VALID_SENDER_TYPES.has(candidate.senderType as ReminderSenderType))
  ) {
    return false;
  }
  if (!isOptionalString(candidate.message)) return false;
  return true;
}

function isValidSlip(item: unknown): item is StudentSlip {
  if (typeof item !== 'object' || item === null) return false;
  const candidate = item as Record<string, unknown>;
  if (typeof candidate.id !== 'string' || candidate.id.length === 0) return false;
  if (
    typeof candidate.classId !== 'string' ||
    !VALID_CLASS_IDS.has(candidate.classId)
  ) {
    return false;
  }
  if (
    typeof candidate.batchId !== 'string' ||
    VALID_BATCH_CLASS_MAP.get(candidate.batchId) !== candidate.classId
  ) {
    return false;
  }
  if (
    typeof candidate.studentCode !== 'string' ||
    candidate.studentCode.length === 0 ||
    typeof candidate.studentName !== 'string' ||
    candidate.studentName.length === 0 ||
    typeof candidate.parentName !== 'string' ||
    candidate.parentName.length === 0
  ) {
    return false;
  }
  if (
    typeof candidate.status !== 'string' ||
    !VALID_STATUSES.has(candidate.status as SlipStatus)
  ) {
    return false;
  }
  if (
    typeof candidate.reminderCount !== 'number' ||
    !Number.isFinite(candidate.reminderCount) ||
    candidate.reminderCount < 0
  ) {
    return false;
  }
  if (
    !Array.isArray(candidate.reminderLogs) ||
    !candidate.reminderLogs.every(isValidReminderLogItem)
  ) {
    return false;
  }
  if (
    !isOptionalString(candidate.scoreSummary) ||
    !isOptionalString(candidate.teacherNote) ||
    !isOptionalString(candidate.createdAt) ||
    !isOptionalString(candidate.confirmedAt) ||
    !isOptionalString(candidate.parentMessage) ||
    !isOptionalString(candidate.lastRemindedAt)
  ) {
    return false;
  }
  if (
    candidate.directChatRequest !== undefined &&
    !isValidDirectChatRequest(candidate.directChatRequest)
  ) {
    return false;
  }
  if (
    candidate.daysSinceCreated !== undefined &&
    (typeof candidate.daysSinceCreated !== 'number' ||
      !Number.isFinite(candidate.daysSinceCreated) ||
      candidate.daysSinceCreated < 0)
  ) {
    return false;
  }
  return true;
}

function hasExpectedClassesAndBatches(slips: readonly StudentSlip[]): boolean {
  const seenIds = new Set<string>();
  const classIds = new Set<string>();
  const batchIds = new Set<string>();
  for (const slip of slips) {
    if (seenIds.has(slip.id)) return false;
    seenIds.add(slip.id);
    classIds.add(slip.classId);
    batchIds.add(slip.batchId);
  }
  return (
    MOCK_CLASSES.every((cls) => classIds.has(cls.id)) &&
    MOCK_BATCHES.every((batch) => batchIds.has(batch.id))
  );
}

function isValidSlipsCollection(value: unknown): value is StudentSlip[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(isValidSlip) &&
    hasExpectedClassesAndBatches(value)
  );
}

function parsePersistedSlips(raw: string): StudentSlip[] | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const candidate = parsed as Partial<PersistedTrackerStateV2>;
    if (candidate.schemaVersion !== STORAGE_SCHEMA_VERSION) return null;
    if (!isValidSlipsCollection(candidate.slips)) return null;
    return candidate.slips;
  } catch {
    return null;
  }
}

function saveSlipsToStorage(slips: StudentSlip[]): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedTrackerStateV2 = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      slips,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Bỏ qua lỗi quota hoặc chế độ private storage bị khóa
  }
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
    const parsed = parsePersistedSlips(raw);
    if (!parsed) {
      const fallback = cloneInitialSlips();
      saveSlipsToStorage(fallback);
      return fallback;
    }
    return parsed;
  } catch {
    return cloneInitialSlips();
  }
}

export interface LogReminderInput {
  message: string;
  scenario: ReminderScenario;
  tone: MessageTone;
  senderType?: ReminderSenderType;
}

export interface LogBatchThankYouInput {
  templateContent: string;
  tone: MessageTone;
}

export interface SubmitDirectChatRequestInput {
  topic: DirectChatTopic;
  timeSlot: string;
  question: string;
  parentMessage?: string;
}

function getInitialSelectionFromUrl(slips: readonly StudentSlip[]): {
  classId: string;
  batchId: string;
} {
  if (typeof window === 'undefined') {
    return {
      classId: MOCK_CLASSES[0].id,
      batchId: MOCK_BATCHES[0].id,
    };
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'parent') {
    const studentId = params.get('student');
    if (studentId) {
      const matchedSlip = slips.find(
        (slip) => slip.id === studentId && slip.status !== 'NOT_CREATED',
      );
      if (matchedSlip) {
        const classId = resolveValidClassId(matchedSlip.classId);
        return {
          classId,
          batchId: resolveValidBatchId(classId, matchedSlip.batchId),
        };
      }
    }
  }

  const classId = resolveValidClassId(params.get('class'));
  const batchParam = params.get('batch');
  const batchId = resolveValidBatchId(classId, batchParam);
  return { classId, batchId };
}

export function useTrackerStore() {
  const [slips, setSlips] = useState<StudentSlip[]>(() => loadSlipsFromStorage());
  const [initialSelection] = useState(() => getInitialSelectionFromUrl(slips));
  const [activeClassId, setActiveClassId] = useState<string>(initialSelection.classId);
  const [activeBatchId, setActiveBatchId] = useState<string>(initialSelection.batchId);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const channelRef = useRef<BroadcastChannel | null>(null);

  const persistAndBroadcast = useCallback(
    (next: StudentSlip[], type: SyncMessage['type'] = 'SLIPS_UPDATED') => {
      saveSlipsToStorage(next);
      if (channelRef.current) {
        try {
          channelRef.current.postMessage({ type, slips: next } satisfies SyncMessage);
        } catch {
          // Bỏ qua nếu BroadcastChannel đã đóng
        }
      }
    },
    [],
  );

  // Đồng bộ hai chiều thời gian thực giữa các tab cùng trình duyệt (0% Cloud DB)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === null) {
        setSlips(cloneInitialSlips());
        return;
      }
      const parsed = parsePersistedSlips(event.newValue);
      if (parsed) {
        setSlips(parsed);
      }
    };

    window.addEventListener('storage', handleStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        channelRef.current = channel;
        channel.onmessage = (event: MessageEvent<unknown>) => {
          const data = event.data as Partial<SyncMessage> | null;
          if (
            data &&
            (data.type === 'SLIPS_UPDATED' || data.type === 'SLIPS_RESET') &&
            isValidSlipsCollection(data.slips)
          ) {
            setSlips(data.slips);
          }
        };
      } catch {
        channelRef.current = null;
      }
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      if (channel) {
        channel.close();
      }
      if (channelRef.current === channel) {
        channelRef.current = null;
      }
    };
  }, []);

  const selectClass = useCallback(
    (classId: string, initialFilter: FilterStatus = 'ALL', targetBatchId?: string) => {
      const nextClassId = resolveValidClassId(classId);
      const nextBatchId = resolveValidBatchId(nextClassId, targetBatchId);
      setActiveClassId(nextClassId);
      setActiveBatchId(nextBatchId);
      setFilterStatus(initialFilter);
      setSearchQuery('');
    },
    [],
  );

  const selectBatch = useCallback(
    (batchId: string, initialFilter: FilterStatus = 'ALL') => {
      const matched = getBatchById(batchId);
      setActiveClassId(matched.classId);
      setActiveBatchId(matched.id);
      setFilterStatus(initialFilter);
      setSearchQuery('');
    },
    [],
  );

  const createMockSlip = useCallback(
    (studentId: string) => {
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
        persistAndBroadcast(next, 'SLIPS_UPDATED');
        return next;
      });
    },
    [persistAndBroadcast],
  );

  const createBatchMockSlips = useCallback(
    (batchId: string) => {
      const now = formatTimestamp();
      setSlips((prev) => {
        let changed = false;
        const next = prev.map((slip) => {
          if (slip.batchId !== batchId || slip.status !== 'NOT_CREATED') return slip;
          changed = true;
          return {
            ...slip,
            status: 'CREATED_PENDING' as const,
            createdAt: slip.createdAt ?? now,
            daysSinceCreated: 0,
            scoreSummary: slip.scoreSummary ?? DEFAULT_MOCK_SCORE_SUMMARY,
            teacherNote: slip.teacherNote ?? DEFAULT_MOCK_TEACHER_NOTE,
          };
        });
        if (changed) {
          persistAndBroadcast(next, 'SLIPS_UPDATED');
        }
        return changed ? next : prev;
      });
    },
    [persistAndBroadcast],
  );

  const confirmSlip = useCallback(
    (studentId: string, parentMessage: string) => {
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
        persistAndBroadcast(next, 'SLIPS_UPDATED');
        return next;
      });
    },
    [persistAndBroadcast],
  );

  const submitDirectChatRequest = useCallback(
    (studentId: string, input: SubmitDirectChatRequestInput) => {
      const trimmedQuestion = input.question.trim();
      if (!trimmedQuestion) return;
      const trimmedParentMessage = input.parentMessage?.trim() ?? '';
      const now = formatTimestamp();

      setSlips((prev) => {
        let changed = false;
        const next = prev.map((slip) => {
          if (slip.id !== studentId) return slip;
          changed = true;
          const preservedParentMessage =
            slip.parentMessage?.trim() ||
            (trimmedParentMessage.length > 0 ? trimmedParentMessage : undefined);
          return {
            ...slip,
            status: 'CONFIRMED' as const,
            createdAt: slip.createdAt ?? now,
            confirmedAt: slip.confirmedAt ?? now,
            daysSinceCreated: undefined,
            parentMessage: preservedParentMessage,
            directChatRequest: {
              topic: input.topic,
              timeSlot: input.timeSlot,
              question: trimmedQuestion,
              status: 'PENDING' as const,
              requestedAt: now,
            },
          };
        });
        if (changed) {
          persistAndBroadcast(next, 'SLIPS_UPDATED');
        }
        return changed ? next : prev;
      });
    },
    [persistAndBroadcast],
  );

  const confirmDirectChatRequest = useCallback(
    (studentId: string) => {
      const now = formatTimestamp();
      setSlips((prev) => {
        let changed = false;
        const next = prev.map((slip) => {
          if (slip.id !== studentId || !slip.directChatRequest) return slip;
          changed = true;
          const topicLabel = getDirectChatTopicLabel(slip.directChatRequest.topic);
          const confirmedMessage = `Cô/thầy đã xác nhận lịch hẹn trao đổi trực tiếp vào khung giờ ${slip.directChatRequest.timeSlot} về chủ đề "${topicLabel}".`;
          const logItem: ReminderLogItem = {
            round: 0,
            timestamp: now,
            tone: 'neutral',
            scenario: 'THANK_YOU',
            senderType: 'teacher',
            preview:
              confirmedMessage.length > 60
                ? `${confirmedMessage.slice(0, 60)}…`
                : confirmedMessage,
            message: confirmedMessage,
          };
          return {
            ...slip,
            lastRemindedAt: now,
            directChatRequest: {
              ...slip.directChatRequest,
              status: 'CONFIRMED' as const,
              resolvedAt: now,
              declineReason: undefined,
            },
            reminderLogs: [...slip.reminderLogs, logItem],
          };
        });
        if (changed) {
          persistAndBroadcast(next, 'SLIPS_UPDATED');
        }
        return changed ? next : prev;
      });
    },
    [persistAndBroadcast],
  );

  const declineDirectChatRequest = useCallback(
    (studentId: string, reason: string) => {
      const trimmedReason = reason.trim();
      if (!trimmedReason) return;
      const now = formatTimestamp();
      setSlips((prev) => {
        let changed = false;
        const next = prev.map((slip) => {
          if (slip.id !== studentId || !slip.directChatRequest) return slip;
          changed = true;
          const declinedMessage = `Cô/thầy chưa thể sắp xếp lịch trao đổi trực tiếp (${slip.directChatRequest.timeSlot}). Lý do: ${trimmedReason}`;
          const logItem: ReminderLogItem = {
            round: 0,
            timestamp: now,
            tone: 'neutral',
            scenario: 'THANK_YOU',
            senderType: 'teacher',
            preview:
              declinedMessage.length > 60
                ? `${declinedMessage.slice(0, 60)}…`
                : declinedMessage,
            message: declinedMessage,
          };
          return {
            ...slip,
            lastRemindedAt: now,
            directChatRequest: {
              ...slip.directChatRequest,
              status: 'DECLINED' as const,
              resolvedAt: now,
              declineReason: trimmedReason,
            },
            reminderLogs: [...slip.reminderLogs, logItem],
          };
        });
        if (changed) {
          persistAndBroadcast(next, 'SLIPS_UPDATED');
        }
        return changed ? next : prev;
      });
    },
    [persistAndBroadcast],
  );

  const logReminder = useCallback(
    (studentId: string, payload?: LogReminderInput) => {
      const now = formatTimestamp();
      const rawMsg = payload?.message.trim() ?? '';
      const preview = rawMsg.length > 60 ? `${rawMsg.slice(0, 60)}…` : rawMsg;
      const senderType: ReminderSenderType = payload?.senderType ?? 'teacher';

      setSlips((prev) => {
        const next = prev.map((slip) => {
          if (slip.id !== studentId) return slip;

          if (payload?.scenario === 'THANK_YOU' && slip.status === 'CONFIRMED') {
            const thankLog: ReminderLogItem = {
              round: 0,
              timestamp: now,
              tone: payload.tone,
              scenario: 'THANK_YOU',
              senderType,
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
            senderType,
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
        persistAndBroadcast(next, 'SLIPS_UPDATED');
        return next;
      });
    },
    [persistAndBroadcast],
  );

  const logBatchReminder = useCallback(
    (slipIds: string[], payload: LogReminderInput) => {
      if (slipIds.length === 0) return;
      const idSet = new Set(slipIds);
      const now = formatTimestamp();
      const rawMsg = payload.message.trim();
      const preview = rawMsg.length > 60 ? `${rawMsg.slice(0, 60)}…` : rawMsg;
      const senderType: ReminderSenderType = payload.senderType ?? 'teacher';

      setSlips((prev) => {
        let changed = false;
        const next = prev.map((slip) => {
          if (!idSet.has(slip.id) || slip.status !== 'CREATED_PENDING') return slip;
          changed = true;
          const nextRound = slip.reminderCount + 1;
          const reminderLog: ReminderLogItem = {
            round: nextRound,
            timestamp: now,
            tone: payload.tone,
            scenario:
              payload.scenario === 'THANK_YOU'
                ? nextRound >= 2
                  ? 'REMIND_2'
                  : 'REMIND_1'
                : payload.scenario,
            senderType,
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
        if (changed) {
          persistAndBroadcast(next, 'SLIPS_UPDATED');
        }
        return changed ? next : prev;
      });
    },
    [persistAndBroadcast],
  );

  const logBatchThankYou = useCallback(
    (slipIds: string[], payload: LogBatchThankYouInput) => {
      if (slipIds.length === 0) return;
      const idSet = new Set(slipIds);
      const now = formatTimestamp();

      setSlips((prev) => {
        let changed = false;
        const next = prev.map((slip) => {
          if (
            !idSet.has(slip.id) ||
            slip.status !== 'CONFIRMED' ||
            Boolean(slip.directChatRequest) ||
            slip.reminderLogs.some((log) => log.scenario === 'THANK_YOU')
          ) {
            return slip;
          }
          changed = true;
          const batchTitle = getBatchById(slip.batchId).title;
          const renderedMessage = renderMessageTemplate(payload.templateContent, {
            studentName: slip.studentName,
            examTitle: batchTitle,
            parentName: slip.parentName,
          });
          const preview =
            renderedMessage.length > 60
              ? `${renderedMessage.slice(0, 60)}…`
              : renderedMessage;
          const thankLog: ReminderLogItem = {
            round: 0,
            timestamp: now,
            tone: payload.tone,
            scenario: 'THANK_YOU',
            senderType: 'teacher',
            preview,
            message: renderedMessage || undefined,
          };
          return {
            ...slip,
            lastRemindedAt: now,
            reminderLogs: [...slip.reminderLogs, thankLog],
          };
        });
        if (changed) {
          persistAndBroadcast(next, 'SLIPS_UPDATED');
        }
        return changed ? next : prev;
      });
    },
    [persistAndBroadcast],
  );

  const triggerSystemReminder = useCallback(
    (slipId: string) => {
      const now = formatTimestamp();
      setSlips((prev) => {
        let changed = false;
        const next = prev.map((slip) => {
          if (slip.id !== slipId || slip.status !== 'CREATED_PENDING') return slip;
          changed = true;
          const nextRound = slip.reminderCount + 1;
          const batchTitle = getBatchById(slip.batchId).title;
          const message = buildSystemReminderMessage(
            slip.studentName,
            batchTitle,
            nextRound,
          );
          const preview = message.length > 60 ? `${message.slice(0, 60)}…` : message;
          const reminderLog: ReminderLogItem = {
            round: nextRound,
            timestamp: now,
            tone: 'neutral',
            scenario: nextRound === 1 ? 'REMIND_1' : 'REMIND_2',
            senderType: 'system',
            preview,
            message,
          };
          return {
            ...slip,
            reminderCount: nextRound,
            lastRemindedAt: now,
            reminderLogs: [...slip.reminderLogs, reminderLog],
          };
        });
        if (changed) {
          persistAndBroadcast(next, 'SLIPS_UPDATED');
        }
        return changed ? next : prev;
      });
    },
    [persistAndBroadcast],
  );

  const triggerBatchSystemReminder = useCallback(
    (slipIds: string[]) => {
      if (slipIds.length === 0) return;
      const idSet = new Set(slipIds);
      const now = formatTimestamp();

      setSlips((prev) => {
        let changed = false;
        const next = prev.map((slip) => {
          if (!idSet.has(slip.id) || slip.status !== 'CREATED_PENDING') return slip;
          changed = true;
          const nextRound = slip.reminderCount + 1;
          const batchTitle = getBatchById(slip.batchId).title;
          const message = buildSystemReminderMessage(
            slip.studentName,
            batchTitle,
            nextRound,
          );
          const preview = message.length > 60 ? `${message.slice(0, 60)}…` : message;
          const reminderLog: ReminderLogItem = {
            round: nextRound,
            timestamp: now,
            tone: 'neutral',
            scenario: nextRound === 1 ? 'REMIND_1' : 'REMIND_2',
            senderType: 'system',
            preview,
            message,
          };
          return {
            ...slip,
            reminderCount: nextRound,
            lastRemindedAt: now,
            reminderLogs: [...slip.reminderLogs, reminderLog],
          };
        });
        if (changed) {
          persistAndBroadcast(next, 'SLIPS_UPDATED');
        }
        return changed ? next : prev;
      });
    },
    [persistAndBroadcast],
  );

  const resetMockData = useCallback(() => {
    const fresh = cloneInitialSlips();
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Bỏ qua nếu không thể xóa storage
    }
    persistAndBroadcast(fresh, 'SLIPS_RESET');
    setSlips(fresh);
    setActiveClassId(MOCK_CLASSES[0].id);
    setActiveBatchId(MOCK_BATCHES[0].id);
    setFilterStatus('ALL');
    setSearchQuery('');
  }, [persistAndBroadcast]);

  const activeClass: ClassRoom = useMemo(
    () => MOCK_CLASSES.find((cls) => cls.id === activeClassId) ?? MOCK_CLASSES[0],
    [activeClassId],
  );

  const classBatches: GradingBatch[] = useMemo(
    () => getBatchesForClass(activeClass.id),
    [activeClass.id],
  );

  const activeBatch: GradingBatch = useMemo(() => {
    const found = classBatches.find((batch) => batch.id === activeBatchId);
    return found ?? classBatches[0];
  }, [classBatches, activeBatchId]);

  const classSummaries: ClassKpiSummary[] = useMemo(() => {
    return MOCK_CLASSES.map((classRoom) => {
      const batches = getBatchesForClass(classRoom.id);
      const classSlips = slips.filter((s) => s.classId === classRoom.id);
      const pendingBatch = batches.find((batch) =>
        classSlips.some(
          (slip) => slip.batchId === batch.id && slip.status === 'CREATED_PENDING',
        ),
      );
      return {
        classRoom,
        kpi: computeKpiForSlips(classSlips),
        batchCount: batches.length,
        batches,
        latestBatch: batches[0],
        pendingBatchId: pendingBatch?.id ?? batches[0].id,
      };
    });
  }, [slips]);

  const activeBatchSlips = useMemo(
    () => slips.filter((slip) => slip.batchId === activeBatch.id),
    [slips, activeBatch.id],
  );

  const kpi: KpiStats = useMemo(
    () => computeKpiForSlips(activeBatchSlips),
    [activeBatchSlips],
  );

  const overallKpi: KpiStats = useMemo(
    () => computeKpiForSlips(slips),
    [slips],
  );

  const operationalImpact: OperationalImpact = useMemo(() => {
    const pendingCount = kpi.createdPending;
    const overduePendingCount = activeBatchSlips.filter(isOverduePendingSlip).length;
    const znsAllPendingCostVnd = pendingCount * ZNS_UNIT_COST_VND;
    const znsOverdueOnlyCostVnd = overduePendingCount * ZNS_UNIT_COST_VND;
    const znsSavingPercent =
      pendingCount === 0
        ? 0
        : Math.round(((pendingCount - overduePendingCount) / pendingCount) * 100);
    const estimatedSavedMinutes = Math.max(
      0,
      Math.round(
        activeBatchSlips.length *
          (MANUAL_MINUTES_PER_STUDENT - TRACKED_MINUTES_PER_STUDENT),
      ),
    );

    return {
      pendingCount,
      overduePendingCount,
      znsUnitCostVnd: ZNS_UNIT_COST_VND,
      znsAllPendingCostVnd,
      znsOverdueOnlyCostVnd,
      znsSavingPercent,
      estimatedSavedMinutes,
      manualMinutesPerStudent: MANUAL_MINUTES_PER_STUDENT,
      trackedMinutesPerStudent: TRACKED_MINUTES_PER_STUDENT,
    };
  }, [activeBatchSlips, kpi.createdPending]);

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredSlips = useMemo(() => {
    const normalizedQuery = normalizeVi(deferredSearchQuery);
    return activeBatchSlips.filter((slip) => {
      if (filterStatus === 'OVERDUE_72H') {
        if (!isOverduePendingSlip(slip)) return false;
      } else if (filterStatus !== 'ALL' && slip.status !== filterStatus) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        normalizeVi(slip.studentName).includes(normalizedQuery) ||
        normalizeVi(slip.studentCode).includes(normalizedQuery) ||
        normalizeVi(slip.parentName).includes(normalizedQuery)
      );
    });
  }, [activeBatchSlips, filterStatus, deferredSearchQuery]);

  const getSlipById = useCallback(
    (id: string) => slips.find((slip) => slip.id === id),
    [slips],
  );

  return {
    slips,
    activeClassId,
    activeClass,
    activeBatchId: activeBatch.id,
    activeBatch,
    classBatches,
    selectClass,
    selectBatch,
    classSummaries,
    kpi,
    overallKpi,
    operationalImpact,
    filterStatus,
    setFilterStatus,
    searchQuery,
    setSearchQuery,
    filteredSlips,
    getSlipById,
    createMockSlip,
    createBatchMockSlips,
    confirmSlip,
    submitDirectChatRequest,
    confirmDirectChatRequest,
    declineDirectChatRequest,
    logReminder,
    logBatchReminder,
    logBatchThankYou,
    triggerSystemReminder,
    triggerBatchSystemReminder,
    resetMockData,
  };
}
