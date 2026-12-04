import { useCallback, useMemo, useState } from 'react';
import {
  createSeedHomeroomStudents,
  HOMEROOM_CLASSES,
  ORGANIZATION_UNITS,
  SUBJECT_CLASSES_10A1,
} from './mockScalingData';
import type {
  ComputedClassSummary,
  ComputedSlipMetrics,
  ComputedUnitSummary,
  HomeroomStudent,
  MultiSubjectSlip,
} from './types';

export const SCALING_STORAGE_KEY = 'tlcb_scaling_demo_v1';

interface PersistedScalingState {
  schemaVersion: 1;
  students: HomeroomStudent[];
}

function formatNowShort(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm} · ${hh}:${min}`;
}

function loadScalingStudents(): HomeroomStudent[] {
  if (typeof window === 'undefined') return createSeedHomeroomStudents();
  try {
    const raw = window.localStorage.getItem(SCALING_STORAGE_KEY);
    if (!raw) return createSeedHomeroomStudents();
    const parsed = JSON.parse(raw) as Partial<PersistedScalingState>;
    if (
      parsed &&
      parsed.schemaVersion === 1 &&
      Array.isArray(parsed.students) &&
      parsed.students.length > 0
    ) {
      return parsed.students;
    }
  } catch {
    // Fallback safely to seed data
  }
  return createSeedHomeroomStudents();
}

function saveScalingStudents(students: HomeroomStudent[]): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedScalingState = { schemaVersion: 1, students };
    window.localStorage.setItem(SCALING_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore private mode quota error
  }
}

export function computeSlipMetrics(
  slips: readonly MultiSubjectSlip[],
): ComputedSlipMetrics {
  let confirmedSlips = 0;
  let pendingSlips = 0;
  let notCreatedSlips = 0;

  for (const slip of slips) {
    if (slip.status === 'CONFIRMED') confirmedSlips += 1;
    else if (slip.status === 'CREATED_PENDING') pendingSlips += 1;
    else notCreatedSlips += 1;
  }

  // Hard invariant: confirmation rate excludes NOT_CREATED; 0% when denominator is 0
  const createdSlips = confirmedSlips + pendingSlips;
  const confirmationRate =
    createdSlips === 0 ? 0 : Math.round((confirmedSlips / createdSlips) * 100);

  return {
    totalSlips: slips.length,
    createdSlips,
    confirmedSlips,
    pendingSlips,
    notCreatedSlips,
    confirmationRate,
  };
}

export function buildConsolidatedHomeroomMessage(student: HomeroomStudent): string {
  const cleanName = student.studentName.replace(/\s*\(Mẫu\)\s*$/i, '').trim();
  const pendingSlips = student.subjectSlips.filter((s) => s.status === 'CREATED_PENDING');

  if (pendingSlips.length === 0) {
    return `Chào quý phụ huynh em ${cleanName} (lớp 10A1), cảm ơn gia đình đã xem và xác nhận đầy đủ các phiếu kết quả đã xuất của em trong Đợt chấm Giữa kỳ 1. Cô Mai (GVCN) chúc em tiếp tục duy trì phong độ học tập tốt ạ!`;
  }

  const subjectMap = new Map(SUBJECT_CLASSES_10A1.map((sub) => [sub.id, sub]));
  const lines = pendingSlips.map((slip) => {
    const sub = subjectMap.get(slip.subjectClassId);
    const shortTeacher = sub ? sub.teacherName.replace(/\s*\(Mẫu\)\s*$/i, '') : '';
    return `• ${sub?.subjectName ?? 'Môn học'} (${slip.score.toFixed(1)}/${slip.maxScore} điểm · ${shortTeacher})`;
  });

  return [
    `Chào quý phụ huynh em ${cleanName} (lớp 10A1), cô Nguyễn Thị Mai (GVCN) xin gửi tổng hợp 1 lần để gia đình tiện theo dõi ${pendingSlips.length} phiếu kết quả Giữa kỳ 1 hiện chưa thấy gia đình bấm xác nhận:`,
    ...lines,
    `Khi thuận tiện, kính nhờ gia đình xem và bấm xác nhận các phiếu trên để cô chủ nhiệm cùng các thầy cô bộ môn kịp thời nắm tình hình phối hợp hỗ trợ em. Trân trọng cảm ơn gia đình!`,
  ].join('\n');
}

export function useScalingDemoStore(
  onNotify: (message: string, detail?: string) => void,
) {
  const [students, setStudents] = useState<HomeroomStudent[]>(() =>
    loadScalingStudents(),
  );

  const persist = useCallback(
    (updater: (prev: HomeroomStudent[]) => HomeroomStudent[]) => {
      setStudents((prev) => {
        const next = updater(prev);
        saveScalingStudents(next);
        return next;
      });
    },
    [],
  );

  /** Record a reminder for 1 single subject slip (keeps status CREATED_PENDING) */
  const recordSingleSubjectReminder = useCallback(
    (studentId: string, slipId: string) => {
      let label = '';
      persist((prev) =>
        prev.map((student) => {
          if (student.id !== studentId) return student;
          return {
            ...student,
            subjectSlips: student.subjectSlips.map((slip) => {
              if (slip.slipId !== slipId || slip.status !== 'CREATED_PENDING') {
                return slip;
              }
              const sub = SUBJECT_CLASSES_10A1.find((s) => s.id === slip.subjectClassId);
              label = `${student.studentName} · ${sub?.subjectName ?? ''}`;
              return {
                ...slip,
                status: 'CREATED_PENDING',
                reminderCount: slip.reminderCount + 1,
                lastReminderAt: formatNowShort(),
              };
            }),
          };
        }),
      );
      if (label) {
        onNotify(
          `Đã ghi nhận nhắc mô phỏng · ${label}`,
          'Giữ nguyên trạng thái "Đã tạo phiếu – chưa xác nhận", không gửi tin thật.',
        );
      }
    },
    [persist, onNotify],
  );

  /** Record a consolidated multi-subject reminder for ALL pending slips of 1 student */
  const recordConsolidatedReminder = useCallback(
    (studentId: string) => {
      let targetStudentName = '';
      let affectedCount = 0;

      persist((prev) =>
        prev.map((student) => {
          if (student.id !== studentId) return student;
          targetStudentName = student.studentName;
          return {
            ...student,
            subjectSlips: student.subjectSlips.map((slip) => {
              if (slip.status !== 'CREATED_PENDING') return slip;
              affectedCount += 1;
              return {
                ...slip,
                status: 'CREATED_PENDING',
                reminderCount: slip.reminderCount + 1,
                lastReminderAt: formatNowShort(),
              };
            }),
          };
        }),
      );

      if (affectedCount > 0) {
        onNotify(
          `Đã ghi nhận nhắc gộp ${affectedCount} môn · ${targetStudentName}`,
          'GVCN gom nhắc 1 lần thay vì từng GV bộ môn nhắn rời rạc. Trạng thái vẫn là "Đã tạo – chưa xác nhận".',
        );
      }
    },
    [persist, onNotify],
  );

  /** Compute live class summaries across the whole organization (class 10A1 derived live!) */
  const classSummaries: ComputedClassSummary[] = useMemo(() => {
    const unitMap = new Map(ORGANIZATION_UNITS.map((u) => [u.id, u]));
    const all10A1Slips = students.flatMap((s) => s.subjectSlips);
    const live10A1Metrics = computeSlipMetrics(all10A1Slips);

    return HOMEROOM_CLASSES.map((classInfo) => {
      const unit = unitMap.get(classInfo.unitId) ?? ORGANIZATION_UNITS[0];
      if (classInfo.hasDetailedRoster) {
        const needsAttention = live10A1Metrics.confirmationRate < 60;
        return {
          classInfo,
          unit,
          ...live10A1Metrics,
          needsAttention,
          attentionReason: needsAttention
            ? `Tỷ lệ xác nhận ${live10A1Metrics.confirmationRate}% · còn ${live10A1Metrics.pendingSlips} phiếu chưa xác nhận ở 4 môn`
            : undefined,
        };
      }

      const snap = classInfo.aggregateSnapshot ?? {
        createdSlips: 0,
        confirmedSlips: 0,
        pendingSlips: 0,
        notCreatedSlips: 0,
      };
      const totalSlips = snap.createdSlips + snap.notCreatedSlips;
      const confirmationRate =
        snap.createdSlips === 0
          ? 0
          : Math.round((snap.confirmedSlips / snap.createdSlips) * 100);
      const needsAttention = confirmationRate < 60 || Boolean(snap.attentionReason);

      return {
        classInfo,
        unit,
        totalSlips,
        createdSlips: snap.createdSlips,
        confirmedSlips: snap.confirmedSlips,
        pendingSlips: snap.pendingSlips,
        notCreatedSlips: snap.notCreatedSlips,
        confirmationRate,
        needsAttention,
        attentionReason: snap.attentionReason,
      };
    });
  }, [students]);

  const unitSummaries: ComputedUnitSummary[] = useMemo(() => {
    return ORGANIZATION_UNITS.map((unit) => {
      const unitClasses = classSummaries.filter((c) => c.unit.id === unit.id);
      const createdSlips = unitClasses.reduce((sum, c) => sum + c.createdSlips, 0);
      const confirmedSlips = unitClasses.reduce((sum, c) => sum + c.confirmedSlips, 0);
      const pendingSlips = unitClasses.reduce((sum, c) => sum + c.pendingSlips, 0);
      const notCreatedSlips = unitClasses.reduce((sum, c) => sum + c.notCreatedSlips, 0);
      const totalSlips = createdSlips + notCreatedSlips;
      const confirmationRate =
        createdSlips === 0 ? 0 : Math.round((confirmedSlips / createdSlips) * 100);

      return {
        unit,
        classCount: unitClasses.length,
        totalStudents: unitClasses.reduce((sum, c) => sum + c.classInfo.studentCount, 0),
        attentionClassCount: unitClasses.filter((c) => c.needsAttention).length,
        totalSlips,
        createdSlips,
        confirmedSlips,
        pendingSlips,
        notCreatedSlips,
        confirmationRate,
      };
    });
  }, [classSummaries]);

  const orgMetrics = useMemo(() => {
    const createdSlips = classSummaries.reduce((sum, c) => sum + c.createdSlips, 0);
    const confirmedSlips = classSummaries.reduce((sum, c) => sum + c.confirmedSlips, 0);
    const pendingSlips = classSummaries.reduce((sum, c) => sum + c.pendingSlips, 0);
    const notCreatedSlips = classSummaries.reduce((sum, c) => sum + c.notCreatedSlips, 0);
    const totalStudents = classSummaries.reduce(
      (sum, c) => sum + c.classInfo.studentCount,
      0,
    );
    const attentionClassCount = classSummaries.filter((c) => c.needsAttention).length;
    const confirmationRate =
      createdSlips === 0 ? 0 : Math.round((confirmedSlips / createdSlips) * 100);

    return {
      totalClasses: classSummaries.length,
      totalUnits: ORGANIZATION_UNITS.length,
      totalStudents,
      createdSlips,
      confirmedSlips,
      pendingSlips,
      notCreatedSlips,
      confirmationRate,
      attentionClassCount,
    };
  }, [classSummaries]);

  const resetScalingDemo = useCallback(() => {
    const fresh = createSeedHomeroomStudents();
    setStudents(fresh);
    saveScalingStudents(fresh);
    onNotify(
      'Đã khôi phục dữ liệu Demo Mở Rộng',
      'Toàn bộ trạng thái lớp chủ nhiệm 10A1 và số liệu nhà trường đã về mốc ban đầu.',
    );
  }, [onNotify]);

  return {
    students,
    classSummaries,
    unitSummaries,
    orgMetrics,
    recordSingleSubjectReminder,
    recordConsolidatedReminder,
    resetScalingDemo,
  };
}
