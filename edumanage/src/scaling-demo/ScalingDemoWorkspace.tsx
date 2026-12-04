import { useState } from 'react';
import type {
  AppRole,
  ComputedClassSummary,
  ComputedUnitSummary,
  HomeroomStudent,
} from './types';
import { HomeroomTeacherView } from './components/HomeroomTeacherView';
import { SchoolAdminDashboard } from './components/SchoolAdminDashboard';
import { StudentMultiSubjectDrawer } from './components/StudentMultiSubjectDrawer';

interface ScalingDemoWorkspaceProps {
  role: Extract<AppRole, 'HOMEROOM_TEACHER' | 'SCHOOL_ADMIN'>;
  students: readonly HomeroomStudent[];
  classSummaries: readonly ComputedClassSummary[];
  unitSummaries: readonly ComputedUnitSummary[];
  orgMetrics: {
    totalClasses: number;
    totalUnits: number;
    totalStudents: number;
    createdSlips: number;
    confirmedSlips: number;
    pendingSlips: number;
    notCreatedSlips: number;
    confirmationRate: number;
    attentionClassCount: number;
  };
  onRecordSingleReminder: (studentId: string, slipId: string) => void;
  onRecordConsolidatedReminder: (studentId: string) => void;
  onChangeRole: (role: AppRole) => void;
  onNotify: (message: string, detail?: string) => void;
}

export function ScalingDemoWorkspace({
  role,
  students,
  classSummaries,
  unitSummaries,
  orgMetrics,
  onRecordSingleReminder,
  onRecordConsolidatedReminder,
  onChangeRole,
  onNotify,
}: ScalingDemoWorkspaceProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const selectedStudent = selectedStudentId
    ? students.find((s) => s.id === selectedStudentId) ?? null
    : null;

  return (
    <div className="ed-enter">
      {role === 'HOMEROOM_TEACHER' ? (
        <HomeroomTeacherView
          students={students}
          onSelectStudent={setSelectedStudentId}
          onRecordSingleReminder={onRecordSingleReminder}
        />
      ) : (
        <SchoolAdminDashboard
          unitSummaries={unitSummaries}
          classSummaries={classSummaries}
          orgMetrics={orgMetrics}
          onOpenHomeroom10A1={() => {
            setSelectedStudentId(null);
            onChangeRole('HOMEROOM_TEACHER');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      <StudentMultiSubjectDrawer
        student={selectedStudent}
        onClose={() => setSelectedStudentId(null)}
        onRecordSingleReminder={onRecordSingleReminder}
        onRecordConsolidatedReminder={onRecordConsolidatedReminder}
        onNotify={onNotify}
      />
    </div>
  );
}
