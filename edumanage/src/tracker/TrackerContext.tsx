import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { generateSeedTrackerState } from './seedTracker';
import type { TrackerState, TrackerToast, ViewRole } from './types';

const STORAGE_KEY = 'pft_pro_store_v1';

interface TrackerContextValue {
  state: TrackerState;
  toasts: TrackerToast[];
  pushToast: (toast: Omit<TrackerToast, 'id'>) => void;
  dismissToast: (id: string) => void;
  setRole: (role: ViewRole) => void;
  setActiveParentStudent: (studentId: string) => void;
  sendBatchReminder: (slipIds: string[], messageTemplate: string) => void;
  sendSlipsToParents: (slipIds: string[]) => void;
  markSlipResolved: (slipId: string) => void;
  sendTeacherMessage: (slipId: string, content: string) => void;
  parentMarkViewed: (slipId: string) => void;
  sendParentMessage: (slipId: string, content: string) => void;
  resetDemoData: () => void;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

function loadInitialState(): TrackerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TrackerState;
      if (parsed && parsed.schemaVersion === 1 && Array.isArray(parsed.slips) && parsed.slips.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  return generateSeedTrackerState();
}

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TrackerState>(loadInitialState);
  const [toasts, setToasts] = useState<TrackerToast[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<TrackerToast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const setRole = useCallback(
    (role: ViewRole) => {
      setState((prev) => ({ ...prev, role }));
      pushToast({
        type: 'info',
        title: role === 'TEACHER' ? 'Góc nhìn Giáo viên' : 'Góc nhìn Phụ huynh (xem thử 2 chiều)',
        description:
          role === 'TEACHER'
            ? 'Toàn bộ phiếu, bộ lọc và thao tác nhắc lại đã sẵn sàng.'
            : 'Mọi thao tác "Đã xem" hoặc gửi phản hồi sẽ đồng bộ ngay sang màn hình Giáo viên.',
      });
    },
    [pushToast]
  );

  const setActiveParentStudent = useCallback((studentId: string) => {
    setState((prev) => ({ ...prev, activeParentStudentId: studentId }));
  }, []);

  const sendBatchReminder = useCallback(
    (slipIds: string[], messageTemplate: string) => {
      if (slipIds.length === 0) return;
      const now = new Date().toISOString();
      const idSet = new Set(slipIds);

      setState((prev) => ({
        ...prev,
        slips: prev.slips.map((slip) => {
          if (!idSet.has(slip.id)) return slip;
          const stu = prev.students.find((s) => s.id === slip.studentId);
          const personalized = messageTemplate
            .replace(/\{hoc_sinh\}/g, stu?.fullName ?? 'em')
            .replace(/\{phu_huynh\}/g, stu ? `${stu.parentRelation} ${stu.parentName}` : 'Phụ huynh')
            .replace(/\{diem\}/g, slip.score.toFixed(1));

          return {
            ...slip,
            reminderCount: slip.reminderCount + 1,
            lastUpdatedAt: now,
            messages: [
              ...slip.messages,
              {
                id: `rem-${Date.now()}-${slip.id}`,
                sender: 'TEACHER',
                senderName: `${prev.teacherName} (Nhắc lần ${slip.reminderCount + 1})`,
                content: personalized,
                sentAt: now,
              },
            ],
          };
        }),
      }));

      pushToast({
        type: 'success',
        title: `Đã ghi nhận nhắc lần 2 cho ${slipIds.length} phụ huynh`,
        description: 'Trạng thái nhắc nhở đã lưu trong hệ thống nội bộ (localStorage).',
      });
    },
    [pushToast]
  );

  const sendSlipsToParents = useCallback(
    (slipIds: string[]) => {
      if (slipIds.length === 0) return;
      const now = new Date().toISOString();
      const idSet = new Set(slipIds);

      setState((prev) => ({
        ...prev,
        slips: prev.slips.map((slip) => {
          if (!idSet.has(slip.id) || slip.status !== 'NOT_SENT') return slip;
          const stu = prev.students.find((s) => s.id === slip.studentId);
          const round = prev.rounds.find((r) => r.id === slip.roundId);
          return {
            ...slip,
            status: 'UNVIEWED_OVERDUE',
            sentAt: now,
            lastUpdatedAt: now,
            messages: [
              ...slip.messages,
              {
                id: `send-${Date.now()}-${slip.id}`,
                sender: 'TEACHER',
                senderName: prev.teacherName,
                content: `Kính gửi ${stu?.parentRelation ?? ''} ${stu?.parentName ?? ''}, cô gửi phiếu chấm "${round?.title ?? ''}" của em ${stu?.fullName ?? ''} (${slip.score.toFixed(1)}/10). ${slip.improvementNote}`,
                sentAt: now,
              },
            ],
          };
        }),
      }));

      pushToast({
        type: 'success',
        title: `Đã phát hành ${slipIds.length} phiếu nhận xét nội bộ`,
        description: 'Phụ huynh có thể mở và phản hồi ngay ở góc nhìn Phụ huynh.',
      });
    },
    [pushToast]
  );

  const markSlipResolved = useCallback(
    (slipId: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        slips: prev.slips.map((slip) =>
          slip.id === slipId
            ? {
                ...slip,
                status: 'RESOLVED',
                lastUpdatedAt: now,
              }
            : slip
        ),
      }));
      pushToast({
        type: 'success',
        title: 'Đã đánh dấu hoàn tất xử lý',
      });
    },
    [pushToast]
  );

  const sendTeacherMessage = useCallback(
    (slipId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        slips: prev.slips.map((slip) =>
          slip.id === slipId
            ? {
                ...slip,
                status: slip.status === 'NEEDS_ACTION' ? 'RESOLVED' : slip.status,
                lastUpdatedAt: now,
                messages: [
                  ...slip.messages,
                  {
                    id: `tm-${Date.now()}`,
                    sender: 'TEACHER',
                    senderName: prev.teacherName,
                    content: trimmed,
                    sentAt: now,
                  },
                ],
              }
            : slip
        ),
      }));
      pushToast({
        type: 'success',
        title: 'Đã gửi phản hồi tới phụ huynh',
      });
    },
    [pushToast]
  );

  const parentMarkViewed = useCallback(
    (slipId: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        slips: prev.slips.map((slip) => {
          if (slip.id !== slipId) return slip;
          const nextStatus =
            slip.status === 'UNVIEWED_OVERDUE' || slip.status === 'NOT_SENT'
              ? 'VIEWED_NO_REPLY'
              : slip.status;
          return {
            ...slip,
            status: nextStatus,
            viewedAt: slip.viewedAt ?? now,
            lastUpdatedAt: now,
          };
        }),
      }));
      pushToast({
        type: 'success',
        title: 'Đã xác nhận "Đã xem" phiếu nhận xét',
        description: 'Trạng thái đã cập nhật ngay trên bảng theo dõi của Giáo viên.',
      });
    },
    [pushToast]
  );

  const sendParentMessage = useCallback(
    (slipId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        slips: prev.slips.map((slip) => {
          if (slip.id !== slipId) return slip;
          const stu = prev.students.find((s) => s.id === slip.studentId);
          const hasQuestion = /\?|nhờ|xin|hỏi|thêm/i.test(trimmed);
          return {
            ...slip,
            status: hasQuestion ? 'NEEDS_ACTION' : 'REPLIED',
            viewedAt: slip.viewedAt ?? now,
            lastUpdatedAt: now,
            messages: [
              ...slip.messages,
              {
                id: `pm-${Date.now()}`,
                sender: 'PARENT',
                senderName: stu ? `${stu.parentRelation} ${stu.parentName}` : 'Phụ huynh',
                content: trimmed,
                sentAt: now,
              },
            ],
          };
        }),
      }));
      pushToast({
        type: 'success',
        title: 'Đã gửi phản hồi cho giáo viên',
        description: 'Chuyển sang góc nhìn Giáo viên để xem cập nhật ngay lập tức.',
      });
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = generateSeedTrackerState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    pushToast({
      type: 'info',
      title: 'Đã khôi phục dữ liệu mẫu 32 học sinh',
      description: '3 đợt phiếu chấm bài với đầy đủ trạng thái đã được tạo lại.',
    });
  }, [pushToast]);

  const value = useMemo<TrackerContextValue>(
    () => ({
      state,
      toasts,
      pushToast,
      dismissToast,
      setRole,
      setActiveParentStudent,
      sendBatchReminder,
      sendSlipsToParents,
      markSlipResolved,
      sendTeacherMessage,
      parentMarkViewed,
      sendParentMessage,
      resetDemoData,
    }),
    [
      state,
      toasts,
      pushToast,
      dismissToast,
      setRole,
      setActiveParentStudent,
      sendBatchReminder,
      sendSlipsToParents,
      markSlipResolved,
      sendTeacherMessage,
      parentMarkViewed,
      sendParentMessage,
      resetDemoData,
    ]
  );

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker(): TrackerContextValue {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error('useTracker must be used within TrackerProvider');
  return ctx;
}
