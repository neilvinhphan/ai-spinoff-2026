import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { generateSeedState } from '../data/seedGenerator';
import type {
  AiGradingSuggestion,
  EduManageState,
  FeedbackThreadStatus,
  NotificationItem,
  Student,
  ToastItem,
  UserRole,
} from '../types/edumanage';
import { computeWeightedAverage, getAcademicRank } from '../utils/format';

const STORAGE_KEY = 'edumanage_store_v1';

interface EduManageContextValue {
  state: EduManageState;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  setRole: (role: UserRole) => void;
  setAcademicFilter: (academicYear: string, semester: 'HK1' | 'HK2') => void;
  addStudent: (input: {
    fullName: string;
    gender: 'Nam' | 'Nữ';
    dateOfBirth: string;
    classId: string;
    address: string;
    parentName: string;
    parentRelation: 'Bố' | 'Mẹ' | 'Người giám hộ';
    parentPhone: string;
  }) => void;
  updateStudent: (studentId: string, patch: Partial<Pick<Student, 'fullName' | 'gender' | 'dateOfBirth' | 'classId' | 'status' | 'address'>>) => void;
  deleteStudent: (studentId: string) => void;
  updateSubjectGrade: (input: {
    studentId: string;
    subjectId: string;
    field: 'oral' | 'quiz15' | 'midterm' | 'final';
    newValue: number;
    reason: string;
    editorName: string;
  }) => void;
  saveAiSuggestion: (submissionId: string, suggestion: AiGradingSuggestion) => void;
  publishGrade: (input: {
    submissionId: string;
    finalScore: number;
    teacherFeedback: string;
    gradedBy: string;
  }) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  createNotification: (item: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) => void;
  replyFeedbackThread: (threadId: string, content: string, senderRole: 'TEACHER' | 'PARENT', senderName: string) => void;
  updateFeedbackStatus: (threadId: string, status: FeedbackThreadStatus) => void;
  submitStudentAssignment: (input: {
    assignmentId: string;
    studentId: string;
    content: string;
    attachmentName?: string;
  }) => void;
  recordClassAttendance: (input: {
    date: string;
    records: Record<string, 'PRESENT' | 'LATE' | 'EXCUSED' | 'UNEXCUSED'>;
  }) => void;
  createParentFeedbackThread: (input: {
    studentId: string;
    parentId: string;
    teacherId: string;
    subject: string;
    content: string;
    senderName: string;
  }) => void;
  resetDemoData: () => void;
}

const EduManageContext = createContext<EduManageContextValue | null>(null);

function loadInitialState(): EduManageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as EduManageState;
      if (parsed && parsed.schemaVersion === 1 && Array.isArray(parsed.students) && parsed.students.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  return generateSeedState();
}

export function EduManageProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<EduManageState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const setRole = useCallback(
    (role: UserRole) => {
      setState((prev) => ({ ...prev, currentRole: role }));
      const roleLabels: Record<UserRole, string> = {
        ADMIN: 'Quản trị viên (Admin)',
        TEACHER: 'Giáo viên',
        STUDENT: 'Học sinh',
        PARENT: 'Phụ huynh',
      };
      pushToast({
        type: 'info',
        title: `Đã chuyển vai trò: ${roleLabels[role]}`,
        description: 'Giao diện và quyền truy cập đã được đồng bộ tức thì.',
      });
    },
    [pushToast]
  );

  const setAcademicFilter = useCallback((academicYear: string, semester: 'HK1' | 'HK2') => {
    setState((prev) => ({ ...prev, academicYear, semester }));
  }, []);

  const addStudent = useCallback<EduManageContextValue['addStudent']>(
    (input) => {
      setState((prev) => {
        const nextNum = prev.students.length + 1;
        const studentId = `stu-${Date.now()}`;
        const parentId = `par-${Date.now()}`;
        const code = `HS${1000 + nextNum}`;

        const grades = prev.subjects.map((sub) => ({
          subjectId: sub.id,
          oral: 7.5,
          quiz15: 7.5,
          midterm: 7.5,
          final: 7.5,
          average: 7.5,
          semester: prev.semester,
          history: [],
        }));

        const newStudent: Student = {
          id: studentId,
          code,
          fullName: input.fullName.trim(),
          gender: input.gender,
          dateOfBirth: input.dateOfBirth,
          classId: input.classId,
          status: 'ACTIVE',
          email: `hs.${1000 + nextNum}@student.edumanage.example`,
          address: input.address.trim() || 'Quận Cầu Giấy, Hà Nội',
          parentId,
          gpa: 7.5,
          academicRank: getAcademicRank(7.5),
          attendanceRate: 100,
          grades,
          attendance: [{ id: `att-${studentId}-1`, date: '2026-04-12', status: 'PRESENT' }],
          remarks: [],
        };

        const newParent = {
          id: parentId,
          fullName: input.parentName.trim() || 'Phụ huynh học sinh',
          relationship: input.parentRelation,
          phone: input.parentPhone.trim() || '0900-200-999',
          email: `ph.${1000 + nextNum}@edumanage.example`,
          occupation: 'Nhân viên văn phòng',
          studentId,
        };

        return {
          ...prev,
          students: [newStudent, ...prev.students],
          parents: [newParent, ...prev.parents],
        };
      });
      pushToast({
        type: 'success',
        title: 'Đã thêm học sinh mới',
        description: `${input.fullName} đã được lưu và đồng bộ lên bảng thống kê.`,
      });
    },
    [pushToast]
  );

  const updateStudent = useCallback<EduManageContextValue['updateStudent']>(
    (studentId, patch) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === studentId ? { ...s, ...patch } : s)),
      }));
      pushToast({
        type: 'success',
        title: 'Đã cập nhật hồ sơ học sinh',
        description: 'Thay đổi đã được lưu vào bộ nhớ cục bộ.',
      });
    },
    [pushToast]
  );

  const deleteStudent = useCallback(
    (studentId: string) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.filter((s) => s.id !== studentId),
        parents: prev.parents.filter((p) => p.studentId !== studentId),
        submissions: prev.submissions.filter((sub) => sub.studentId !== studentId),
        feedbackThreads: prev.feedbackThreads.filter((th) => th.studentId !== studentId),
      }));
      pushToast({
        type: 'warning',
        title: 'Đã xóa hồ sơ học sinh',
        description: 'Các thống kê lớp và toàn trường đã được tính lại.',
      });
    },
    [pushToast]
  );

  const updateSubjectGrade = useCallback<EduManageContextValue['updateSubjectGrade']>(
    ({ studentId, subjectId, field, newValue, reason, editorName }) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((stu) => {
          if (stu.id !== studentId) return stu;
          const updatedGrades = stu.grades.map((g) => {
            if (g.subjectId !== subjectId) return g;
            const oldValue = g[field];
            const next = { ...g, [field]: newValue };
            const average = computeWeightedAverage(next.oral, next.quiz15, next.midterm, next.final);
            return {
              ...next,
              average,
              history: [
                {
                  id: `aud-${Date.now()}`,
                  editedAt: new Date().toISOString(),
                  editedBy: editorName,
                  field,
                  oldValue,
                  newValue,
                  reason: reason.trim() || 'Cập nhật điểm định kỳ',
                },
                ...g.history,
              ],
            };
          });
          const gpa =
            Math.round(
              (updatedGrades.reduce((sum, g) => sum + g.average, 0) / updatedGrades.length) * 10
            ) / 10;
          return {
            ...stu,
            grades: updatedGrades,
            gpa,
            academicRank: getAcademicRank(gpa),
          };
        }),
      }));
      pushToast({
        type: 'success',
        title: 'Đã cập nhật điểm số',
        description: 'Điểm trung bình, xếp loại học lực và lịch sử chỉnh sửa đã được ghi nhận.',
      });
    },
    [pushToast]
  );

  const saveAiSuggestion = useCallback((submissionId: string, suggestion: AiGradingSuggestion) => {
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((sub) =>
        sub.id === submissionId
          ? {
              ...sub,
              status: sub.status === 'GRADED' ? 'GRADED' : 'AI_SUGGESTED',
              aiSuggestion: suggestion,
            }
          : sub
      ),
    }));
  }, []);

  const publishGrade = useCallback<EduManageContextValue['publishGrade']>(
    ({ submissionId, finalScore, teacherFeedback, gradedBy }) => {
      setState((prev) => ({
        ...prev,
        submissions: prev.submissions.map((sub) =>
          sub.id === submissionId
            ? {
                ...sub,
                status: 'GRADED',
                finalScore,
                teacherFeedback,
                gradedBy,
                gradedAt: new Date().toISOString(),
                teacherVerified: true,
              }
            : sub
        ),
      }));
      pushToast({
        type: 'success',
        title: 'Đã xác nhận và công bố điểm',
        description: `Điểm số ${finalScore.toFixed(1)} đã được giáo viên kiểm duyệt và đồng bộ tới học sinh.`,
      });
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
    pushToast({
      type: 'info',
      title: 'Đã đánh dấu đọc tất cả thông báo',
    });
  }, [pushToast]);

  const createNotification = useCallback<EduManageContextValue['createNotification']>(
    (item) => {
      const created: NotificationItem = {
        ...item,
        id: `noti-${Date.now()}`,
        createdAt: new Date().toISOString(),
        isRead: false,
      };
      setState((prev) => ({
        ...prev,
        notifications: [created, ...prev.notifications],
      }));
      pushToast({
        type: 'success',
        title: item.isDraft ? 'Đã lưu nháp thông báo' : 'Đã phát hành thông báo nội bộ',
        description: item.isDraft
          ? 'Bạn có thể chỉnh sửa và gửi lại sau.'
          : `Đã ghi nhận gửi tới ${item.targetLabel} trong hệ thống nội bộ.`,
      });
    },
    [pushToast]
  );

  const replyFeedbackThread = useCallback<EduManageContextValue['replyFeedbackThread']>(
    (threadId, content, senderRole, senderName) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        feedbackThreads: prev.feedbackThreads.map((th) =>
          th.id === threadId
            ? {
                ...th,
                updatedAt: now,
                messages: [
                  ...th.messages,
                  {
                    id: `msg-${Date.now()}`,
                    senderRole,
                    senderName,
                    content: content.trim(),
                    sentAt: now,
                  },
                ],
              }
            : th
        ),
      }));
      pushToast({
        type: 'success',
        title: 'Đã gửi phản hồi',
        description: 'Tin nhắn đã được cập nhật trong hộp thư 2 chiều.',
      });
    },
    [pushToast]
  );

  const updateFeedbackStatus = useCallback(
    (threadId: string, status: FeedbackThreadStatus) => {
      setState((prev) => ({
        ...prev,
        feedbackThreads: prev.feedbackThreads.map((th) =>
          th.id === threadId ? { ...th, status, updatedAt: new Date().toISOString() } : th
        ),
      }));
      pushToast({
        type: 'info',
        title: status === 'RESOLVED' ? 'Đã đánh dấu hoàn tất trao đổi' : 'Đã mở lại luồng cần xử lý',
      });
    },
    [pushToast]
  );

  const submitStudentAssignment = useCallback<EduManageContextValue['submitStudentAssignment']>(
    ({ assignmentId, studentId, content, attachmentName }) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const existing = prev.submissions.find(
          (s) => s.assignmentId === assignmentId && s.studentId === studentId
        );
        const attachments = attachmentName?.trim()
          ? [{ name: attachmentName.trim(), sizeKb: 312 }]
          : [{ name: `bailam_${assignmentId}.pdf`, sizeKb: 256 }];

        if (existing) {
          return {
            ...prev,
            submissions: prev.submissions.map((s) =>
              s.id === existing.id
                ? {
                    ...s,
                    content: content.trim(),
                    submittedAt: now,
                    status: 'PENDING_GRADE',
                    attachments,
                  }
                : s
            ),
          };
        }

        return {
          ...prev,
          submissions: [
            {
              id: `subm-${Date.now()}`,
              assignmentId,
              studentId,
              submittedAt: now,
              status: 'PENDING_GRADE',
              content: content.trim(),
              attachments,
            },
            ...prev.submissions,
          ],
        };
      });
      pushToast({
        type: 'success',
        title: 'Đã nộp bài tập thành công',
        description: 'Bài làm của bạn đã xuất hiện ngay trong hàng đợi Trợ lý Chấm bài AI của giáo viên.',
      });
    },
    [pushToast]
  );

  const recordClassAttendance = useCallback<EduManageContextValue['recordClassAttendance']>(
    ({ date, records }) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((stu) => {
          const status = records[stu.id];
          if (!status) return stu;
          const filtered = stu.attendance.filter((a) => a.date !== date);
          const nextAttendance = [
            ...filtered,
            {
              id: `att-${stu.id}-${date}`,
              date,
              status,
              note:
                status === 'LATE'
                  ? 'Đi muộn (Điểm danh nhanh)'
                  : status === 'EXCUSED'
                  ? 'Nghỉ có phép'
                  : status === 'UNEXCUSED'
                  ? 'Vắng không phép'
                  : undefined,
            },
          ];
          const presentOrLate = nextAttendance.filter(
            (a) => a.status === 'PRESENT' || a.status === 'LATE'
          ).length;
          const attendanceRate = Math.round((presentOrLate / nextAttendance.length) * 100);
          return {
            ...stu,
            attendance: nextAttendance,
            attendanceRate,
          };
        }),
      }));
      pushToast({
        type: 'success',
        title: 'Đã lưu điểm danh lớp học',
        description: `Tỷ lệ chuyên cần ngày ${date} đã được cập nhật đồng bộ lên Dashboard.`,
      });
    },
    [pushToast]
  );

  const createParentFeedbackThread = useCallback<
    EduManageContextValue['createParentFeedbackThread']
  >(
    ({ studentId, parentId, teacherId, subject, content, senderName }) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        feedbackThreads: [
          {
            id: `fb-${Date.now()}`,
            studentId,
            parentId,
            teacherId,
            subject: subject.trim(),
            status: 'OPEN',
            updatedAt: now,
            messages: [
              {
                id: `msg-${Date.now()}`,
                senderRole: 'PARENT',
                senderName,
                content: content.trim(),
                sentAt: now,
              },
            ],
          },
          ...prev.feedbackThreads,
        ],
      }));
      pushToast({
        type: 'success',
        title: 'Đã gửi phản hồi mới tới GVCN',
        description: 'Chuyển sang vai trò Giáo viên để xem phản hồi này xuất hiện ngay lập tức.',
      });
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = generateSeedState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
    pushToast({
      type: 'info',
      title: 'Đã khôi phục dữ liệu mẫu',
      description: '100 học sinh, 10 giáo viên, 5 lớp và 20 thông báo đã được tạo mới.',
    });
  }, [pushToast]);

  const value = useMemo<EduManageContextValue>(
    () => ({
      state,
      toasts,
      pushToast,
      dismissToast,
      setRole,
      setAcademicFilter,
      addStudent,
      updateStudent,
      deleteStudent,
      updateSubjectGrade,
      saveAiSuggestion,
      publishGrade,
      markNotificationRead,
      markAllNotificationsRead,
      createNotification,
      replyFeedbackThread,
      updateFeedbackStatus,
      submitStudentAssignment,
      recordClassAttendance,
      createParentFeedbackThread,
      resetDemoData,
    }),
    [
      state,
      toasts,
      pushToast,
      dismissToast,
      setRole,
      setAcademicFilter,
      addStudent,
      updateStudent,
      deleteStudent,
      updateSubjectGrade,
      saveAiSuggestion,
      publishGrade,
      markNotificationRead,
      markAllNotificationsRead,
      createNotification,
      replyFeedbackThread,
      updateFeedbackStatus,
      submitStudentAssignment,
      recordClassAttendance,
      createParentFeedbackThread,
      resetDemoData,
    ]
  );

  return <EduManageContext.Provider value={value}>{children}</EduManageContext.Provider>;
}

export function useEduManage(): EduManageContextValue {
  const ctx = useContext(EduManageContext);
  if (!ctx) {
    throw new Error('useEduManage must be used within EduManageProvider');
  }
  return ctx;
}
