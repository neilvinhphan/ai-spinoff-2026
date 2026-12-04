import { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CheckCheck,
  ClipboardList,
  Edit3,
  History,
  LineChart as LineChartIcon,
  Table2,
  Upload,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEduManage } from '../../store/EduManageContext';
import { formatDateTimeVi, formatDateVi } from '../../utils/format';

type AcademicsTab = 'subjects' | 'assignments' | 'gradebook' | 'progress' | 'attendance';

export function AcademicsPage() {
  const { state, updateSubjectGrade, submitStudentAssignment, recordClassAttendance, pushToast } =
    useEduManage();
  const [activeTab, setActiveTab] = useState<AcademicsTab>('subjects');
  const [selectedClassId, setSelectedClassId] = useState<string>(state.classrooms[0]?.id ?? 'cls-10a1');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(state.subjects[0]?.id ?? 'sub-math');
  const [assignmentStatusFilter, setAssignmentStatusFilter] = useState<string>('ALL');

  // Student submission modal state
  const [submittingAssignmentId, setSubmittingAssignmentId] = useState<string | null>(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFileName, setSubmissionFileName] = useState('');

  // Quick 1-click attendance state
  const [attendanceDate, setAttendanceDate] = useState('2026-04-12');
  const [attendanceDraft, setAttendanceDraft] = useState<
    Record<string, 'PRESENT' | 'LATE' | 'EXCUSED' | 'UNEXCUSED'>
  >({});

  const [editModal, setEditModal] = useState<{
    studentId: string;
    studentName: string;
    field: 'oral' | 'quiz15' | 'midterm' | 'final';
    currentValue: number;
  } | null>(null);
  const [newScoreValue, setNewScoreValue] = useState('');
  const [editReason, setEditReason] = useState('');

  const canEditGrades = state.currentRole === 'ADMIN' || state.currentRole === 'TEACHER';
  const activeStudent = state.students.find((s) => s.id === state.activeStudentId);
  const activeTeacher = state.teachers.find((t) => t.id === state.activeTeacherId);

  const classStudents = useMemo(() => {
    if (state.currentRole === 'STUDENT' || state.currentRole === 'PARENT') {
      return activeStudent ? [activeStudent] : [];
    }
    return state.students.filter((s) => s.classId === selectedClassId);
  }, [state.students, state.currentRole, activeStudent, selectedClassId]);

  const filteredAssignments = useMemo(() => {
    return state.assignments.filter((asg) => {
      if (
        (state.currentRole === 'STUDENT' || state.currentRole === 'PARENT') &&
        activeStudent &&
        asg.classId !== activeStudent.classId
      ) {
        return false;
      }
      if (assignmentStatusFilter !== 'ALL' && asg.status !== assignmentStatusFilter) return false;
      return true;
    });
  }, [state.assignments, state.currentRole, activeStudent, assignmentStatusFilter]);

  const subjectStats = useMemo(() => {
    return state.subjects.map((sub) => {
      const scores = state.students.map(
        (s) => s.grades.find((g) => g.subjectId === sub.id)?.average ?? 0
      );
      const avg = scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length);
      const highRate = (scores.filter((x) => x >= 8).length / Math.max(1, scores.length)) * 100;
      return {
        ...sub,
        avg: Math.round(avg * 100) / 100,
        highRate: Math.round(highRate),
        leadTeacher: state.teachers.find((t) => t.id === sub.leadTeacherId)?.fullName ?? '—',
      };
    });
  }, [state.subjects, state.students, state.teachers]);

  const recentAuditEntries = useMemo(() => {
    const entries: {
      id: string;
      studentName: string;
      studentCode: string;
      subjectName: string;
      field: string;
      oldValue: number;
      newValue: number;
      editedBy: string;
      editedAt: string;
      reason: string;
    }[] = [];
    classStudents.forEach((stu) => {
      const g = stu.grades.find((gr) => gr.subjectId === selectedSubjectId);
      const subName = state.subjects.find((s) => s.id === selectedSubjectId)?.name ?? '';
      g?.history.forEach((h) => {
        entries.push({
          ...h,
          studentName: stu.fullName,
          studentCode: stu.code,
          subjectName: subName,
        });
      });
    });
    return entries.sort((a, b) => b.editedAt.localeCompare(a.editedAt));
  }, [classStudents, selectedSubjectId, state.subjects]);

  const handleSaveGradeEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModal) return;
    const parsed = Number(newScoreValue);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 10) {
      pushToast({ type: 'error', title: 'Điểm số phải nằm trong khoảng 0 đến 10' });
      return;
    }
    updateSubjectGrade({
      studentId: editModal.studentId,
      subjectId: selectedSubjectId,
      field: editModal.field,
      newValue: Math.round(parsed * 10) / 10,
      reason: editReason,
      editorName:
        state.currentRole === 'ADMIN'
          ? 'Ban Giám hiệu'
          : activeTeacher?.fullName ?? 'Giáo viên bộ môn',
    });
    setEditModal(null);
    setEditReason('');
  };

  return (
    <div className="space-y-5">
      {/* Tabs (including Azota-style Quick Attendance for Teacher/Admin) */}
      <div className="edu-card flex flex-wrap items-center gap-1.5 p-2">
        {[
          { id: 'subjects' as const, label: 'Môn học (8)', icon: BookOpen, show: true },
          { id: 'assignments' as const, label: 'Bài tập & Hạn nộp', icon: ClipboardList, show: true },
          { id: 'gradebook' as const, label: 'Bảng điểm & Lịch sử sửa', icon: Table2, show: true },
          { id: 'attendance' as const, label: 'Điểm danh nhanh 1 chạm', icon: CalendarCheck, show: canEditGrades },
          { id: 'progress' as const, label: 'Tiến độ học tập', icon: LineChartIcon, show: true },
        ]
          .filter((t) => t.show)
          .map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Subjects */}
      {activeTab === 'subjects' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {subjectStats.map((sub) => (
            <div key={sub.id} className="edu-card-interactive p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-semibold text-[#475569]">
                  {sub.code}
                </span>
                <span className="text-xs font-medium text-[#64748B] tabular-nums">
                  {sub.credits} tiết/tuần
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#0F172A]">{sub.name}</h3>
              <p className="mt-0.5 text-xs text-[#64748B]">{sub.department}</p>
              <p className="mt-2 text-xs text-[#475569]">Phụ trách: {sub.leadTeacher}</p>

              <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-xs">
                <div>
                  <span className="text-[#64748B]">ĐTB toàn khối</span>
                  <p className="text-base font-bold text-[#2563EB] tabular-nums">
                    {sub.avg.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[#64748B]">Đạt ≥ 8.0</span>
                  <p className="text-base font-bold text-[#16A34A] tabular-nums">{sub.highRate}%</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Assignments & Deadlines */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'Tất cả' },
                { id: 'OPEN', label: 'Đang mở' },
                { id: 'GRADING', label: 'Đang chấm' },
                { id: 'COMPLETED', label: 'Hoàn tất' },
                { id: 'OVERDUE', label: 'Quá hạn' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setAssignmentStatusFilter(st.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    assignmentStatusFilter === st.id
                      ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                      : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#64748B] tabular-nums">
              {filteredAssignments.length} bài tập
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredAssignments.map((asg) => {
              const sub = state.subjects.find((s) => s.id === asg.subjectId);
              const cls = state.classrooms.find((c) => c.id === asg.classId);
              const tea = state.teachers.find((t) => t.id === asg.teacherId);
              const subs = state.submissions.filter((x) => x.assignmentId === asg.id);
              const gradedCount = subs.filter((x) => x.status === 'GRADED').length;

              return (
                <div key={asg.id} className="edu-card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[#2563EB]">{sub?.name}</span>
                        <span className="text-[#CBD5E1]">•</span>
                        <span className="font-medium text-[#0F172A]">Lớp {cls?.name}</span>
                        <span className="text-[#CBD5E1]">•</span>
                        <span className="text-[#64748B]">{tea?.fullName}</span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-semibold text-[#0F172A]">{asg.title}</h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        asg.status === 'COMPLETED'
                          ? 'bg-[#F0FDF4] text-[#16A34A]'
                          : asg.status === 'OVERDUE'
                          ? 'bg-[#FEF2F2] text-[#EF4444]'
                          : asg.status === 'GRADING'
                          ? 'bg-[#FFFBEB] text-[#B45309]'
                          : 'bg-[#EFF6FF] text-[#2563EB]'
                      }`}
                    >
                      {asg.status === 'COMPLETED'
                        ? 'Hoàn tất'
                        : asg.status === 'OVERDUE'
                        ? 'Quá hạn'
                        : asg.status === 'GRADING'
                        ? 'Đang chấm'
                        : 'Đang mở'}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                    {asg.prompt}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 text-xs">
                    <span className="text-[#64748B] tabular-nums">
                      Hạn nộp: <strong className="text-[#0F172A]">{formatDateVi(asg.dueDate)}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#475569] tabular-nums">
                        Đã chấm {gradedCount}/{subs.length} bài nộp
                      </span>
                      {state.currentRole === 'STUDENT' && (
                        <button
                          type="button"
                          onClick={() => {
                            setSubmittingAssignmentId(asg.id);
                            setSubmissionText('');
                            setSubmissionFileName(`${activeStudent?.code ?? 'HS'}_${asg.id}.pdf`);
                          }}
                          className="edu-btn-primary px-2.5 py-1 text-xs"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Làm & Nộp bài
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Gradebook with Audit Trail */}
      {activeTab === 'gradebook' && (
        <div className="space-y-5">
          <div className="edu-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex flex-wrap items-center gap-3">
              {canEditGrades && (
                <div className="flex items-center gap-2">
                  <label htmlFor="gb-class" className="text-xs font-medium text-[#64748B]">
                    Lớp
                  </label>
                  <select
                    id="gb-class"
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
                  >
                    {state.classrooms.map((c) => (
                      <option key={c.id} value={c.id}>
                        Lớp {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center gap-2">
                <label htmlFor="gb-subject" className="text-xs font-medium text-[#64748B]">
                  Môn học
                </label>
                <select
                  id="gb-subject"
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
                >
                  {state.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="text-xs text-[#64748B]">
              {canEditGrades
                ? 'Bấm vào điểm số bất kỳ để chỉnh sửa (ghi tự động vào Lịch sử chỉnh sửa)'
                : 'Chế độ xem bảng điểm cá nhân'}
            </p>
          </div>

          <div className="edu-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                    <th className="px-4 py-3">Mã HS</th>
                    <th className="px-4 py-3">Học sinh</th>
                    <th className="px-4 py-3 text-right">Miệng (1)</th>
                    <th className="px-4 py-3 text-right">15p (1)</th>
                    <th className="px-4 py-3 text-right">Giữa kỳ (2)</th>
                    <th className="px-4 py-3 text-right">Cuối kỳ (3)</th>
                    <th className="px-4 py-3 text-right">ĐTB môn</th>
                    <th className="px-4 py-3 text-right">ĐTB chung</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {classStudents.map((stu) => {
                    const grade = stu.grades.find((g) => g.subjectId === selectedSubjectId);
                    if (!grade) return null;
                    const fields: { key: 'oral' | 'quiz15' | 'midterm' | 'final'; val: number }[] = [
                      { key: 'oral', val: grade.oral },
                      { key: 'quiz15', val: grade.quiz15 },
                      { key: 'midterm', val: grade.midterm },
                      { key: 'final', val: grade.final },
                    ];
                    return (
                      <tr key={stu.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-4 py-2.5 text-xs font-medium text-[#64748B] tabular-nums">
                          {stu.code}
                        </td>
                        <td className="px-4 py-2.5 font-medium text-[#0F172A]">{stu.fullName}</td>
                        {fields.map((f) => (
                          <td key={f.key} className="px-4 py-2.5 text-right tabular-nums">
                            {canEditGrades ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditModal({
                                    studentId: stu.id,
                                    studentName: stu.fullName,
                                    field: f.key,
                                    currentValue: f.val,
                                  });
                                  setNewScoreValue(String(f.val));
                                  setEditReason('');
                                }}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-medium text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                                title="Bấm để sửa điểm"
                              >
                                {f.val.toFixed(1)}
                                <Edit3 className="h-3 w-3 opacity-45" />
                              </button>
                            ) : (
                              <span>{f.val.toFixed(1)}</span>
                            )}
                          </td>
                        ))}
                        <td className="px-4 py-2.5 text-right font-bold text-[#2563EB] tabular-nums">
                          {grade.average.toFixed(1)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-[#0F172A] tabular-nums">
                          {stu.gpa.toFixed(1)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Audit log */}
          <div className="edu-card p-5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#2563EB]" />
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Lịch sử chỉnh sửa điểm môn đang chọn ({recentAuditEntries.length})
              </h3>
            </div>
            {recentAuditEntries.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748B]">
                Chưa có chỉnh sửa nào. Khi giáo viên sửa điểm ở bảng trên, bản ghi sẽ hiển thị ngay tại đây.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {recentAuditEntries.slice(0, 8).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-col justify-between gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="font-semibold text-[#0F172A]">
                        {entry.studentName} ({entry.studentCode})
                      </span>{' '}
                      · cột <code className="rounded bg-white px-1 py-0.5">{entry.field}</code>:{' '}
                      <span className="line-through text-[#64748B] tabular-nums">
                        {entry.oldValue}
                      </span>{' '}
                      →{' '}
                      <strong className="text-[#2563EB] tabular-nums">{entry.newValue}</strong>
                      <p className="mt-0.5 text-[#64748B]">
                        {entry.editedBy} — {entry.reason}
                      </p>
                    </div>
                    <span className="shrink-0 text-[#64748B] tabular-nums">
                      {formatDateTimeVi(entry.editedAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4b: Azota-style 1-Click Class Attendance */}
      {activeTab === 'attendance' && canEditGrades && (
        <div className="space-y-4">
          <div className="edu-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedClassId}
                onChange={(e) => {
                  setSelectedClassId(e.target.value);
                  setAttendanceDraft({});
                }}
                className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
              >
                {state.classrooms.map((c) => (
                  <option key={c.id} value={c.id}>
                    Lớp {c.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const allPresent: Record<string, 'PRESENT'> = {};
                  classStudents.forEach((s) => {
                    allPresent[s.id] = 'PRESENT';
                  });
                  setAttendanceDraft(allPresent);
                }}
                className="edu-btn-secondary text-xs"
              >
                <CheckCheck className="h-4 w-4 text-[#16A34A]" />
                Cả lớp có mặt
              </button>
              <button
                type="button"
                onClick={() => {
                  const payload: Record<string, 'PRESENT' | 'LATE' | 'EXCUSED' | 'UNEXCUSED'> = {};
                  classStudents.forEach((s) => {
                    payload[s.id] = attendanceDraft[s.id] ?? 'PRESENT';
                  });
                  recordClassAttendance({ date: attendanceDate, records: payload });
                }}
                className="edu-btn-primary text-xs"
              >
                Lưu điểm danh ({classStudents.length} HS)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {classStudents.map((stu) => {
              const currentStatus = attendanceDraft[stu.id] ?? 'PRESENT';
              return (
                <div
                  key={stu.id}
                  className="edu-card flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0F172A]">{stu.fullName}</p>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {stu.code} · Chuyên cần: {stu.attendanceRate}%
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {(
                      [
                        { id: 'PRESENT', label: 'Có mặt', active: 'bg-[#16A34A] text-white border-[#16A34A]' },
                        { id: 'LATE', label: 'Muộn', active: 'bg-[#F59E0B] text-white border-[#F59E0B]' },
                        { id: 'EXCUSED', label: 'Phép', active: 'bg-[#2563EB] text-white border-[#2563EB]' },
                        { id: 'UNEXCUSED', label: 'K.phép', active: 'bg-[#EF4444] text-white border-[#EF4444]' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setAttendanceDraft((prev) => ({ ...prev, [stu.id]: opt.id }))
                        }
                        className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                          currentStatus === opt.id
                            ? opt.active
                            : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Progress Chart */}
      {activeTab === 'progress' && (
        <div className="edu-card p-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            So sánh điểm trung bình & tỷ lệ đạt Giỏi theo 8 môn học
          </h3>
          <p className="text-xs text-[#64748B]">Dữ liệu tổng hợp trực tiếp từ 100 học sinh</p>
          <div className="mt-4 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStats} margin={{ top: 10, right: 20, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis yAxisId="left" domain={[0, 10]} tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: '#64748B' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar yAxisId="left" dataKey="avg" name="ĐTB môn" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar
                  yAxisId="right"
                  dataKey="highRate"
                  name="Tỷ lệ ≥ 8.0 (%)"
                  fill="#16A34A"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Student Assignment Submission Modal */}
      {submittingAssignmentId && activeStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="edu-card edu-modal-enter w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-base font-semibold text-[#0F172A]">Nộp bài tập trực tuyến</h3>
              <button
                type="button"
                onClick={() => setSubmittingAssignmentId(null)}
                className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!submissionText.trim()) return;
                submitStudentAssignment({
                  assignmentId: submittingAssignmentId,
                  studentId: activeStudent.id,
                  content: submissionText,
                  attachmentName: submissionFileName,
                });
                setSubmittingAssignmentId(null);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Nội dung bài làm của bạn *
                </label>
                <textarea
                  required
                  rows={5}
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  placeholder="Trình bày lời giải từng bước rõ ràng (mỗi bước xuống dòng để giáo viên chấm ✓/✕)..."
                  className="edu-input resize-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Tên tệp đính kèm (mô phỏng)
                </label>
                <input
                  type="text"
                  value={submissionFileName}
                  onChange={(e) => setSubmissionFileName(e.target.value)}
                  className="edu-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmittingAssignmentId(null)}
                  className="edu-btn-secondary"
                >
                  Hủy
                </button>
                <button type="submit" className="edu-btn-primary">
                  <Upload className="h-4 w-4" />
                  Gửi bài cho giáo viên
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grade Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4" role="dialog" aria-modal="true">
          <div className="edu-card w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-base font-semibold text-[#0F172A]">Chỉnh sửa điểm số</h3>
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveGradeEdit} className="mt-4 space-y-4">
              <p className="text-xs text-[#64748B]">
                Học sinh: <strong className="text-[#0F172A]">{editModal.studentName}</strong> · Cột{' '}
                <strong>{editModal.field}</strong> (hiện tại: {editModal.currentValue})
              </p>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Điểm mới (0 - 10) *
                </label>
                <input
                  required
                  type="number"
                  step="0.5"
                  min="0"
                  max="10"
                  value={newScoreValue}
                  onChange={(e) => setNewScoreValue(e.target.value)}
                  className="edu-input tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Lý do chỉnh sửa (lưu Audit Trail) *
                </label>
                <input
                  required
                  type="text"
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="VD: Cập nhật sau phúc khảo bài kiểm tra"
                  className="edu-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditModal(null)} className="edu-btn-secondary">
                  Hủy
                </button>
                <button type="submit" className="edu-btn-primary">
                  Lưu điểm mới
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
