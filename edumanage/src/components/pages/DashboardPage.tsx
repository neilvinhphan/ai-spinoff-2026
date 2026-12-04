import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  GraduationCap,
  MessageSquareText,
  Send,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEduManage } from '../../store/EduManageContext';
import type { NavPageId } from '../../types/edumanage';
import { formatDateVi } from '../../utils/format';

interface DashboardPageProps {
  onNavigate: (page: NavPageId) => void;
  onSelectStudent: (studentId: string) => void;
}

const RANK_COLORS: Record<string, string> = {
  Giỏi: '#16A34A',
  Khá: '#2563EB',
  'Trung bình': '#F59E0B',
  'Cần cố gắng': '#EF4444',
};

const WEEKLY_SCHEDULE = [
  { day: 'Thứ 2', periods: ['Chào cờ', 'Toán học', 'Toán học', 'Ngữ văn', 'Tiếng Anh'] },
  { day: 'Thứ 3', periods: ['Vật lý', 'Hóa học', 'Tin học', 'Tin học', 'Lịch sử'] },
  { day: 'Thứ 4', periods: ['Ngữ văn', 'Ngữ văn', 'Toán học', 'Sinh học', 'Tiếng Anh'] },
  { day: 'Thứ 5', periods: ['Hóa học', 'Vật lý', 'Toán học', 'Lịch sử', 'Sinh học'] },
  { day: 'Thứ 6', periods: ['Tiếng Anh', 'Ngữ văn', 'Toán học', 'Thực hành', 'SH Lớp'] },
];

export function DashboardPage({ onNavigate, onSelectStudent }: DashboardPageProps) {
  const { state, setAcademicFilter } = useEduManage();
  const [selectedClassId, setSelectedClassId] = useState<string>('ALL');

  const activeTeacher = state.teachers.find((t) => t.id === state.activeTeacherId) ?? state.teachers[0];
  const activeStudent = state.students.find((s) => s.id === state.activeStudentId) ?? state.students[0];
  const activeParent = state.parents.find((p) => p.id === state.activeParentId) ?? state.parents[0];

  // Scope students by role & class filter
  const scopedStudents = useMemo(() => {
    let base = state.students;
    if (state.currentRole === 'TEACHER') {
      base = base.filter((s) => activeTeacher.assignedClassIds.includes(s.classId));
    } else if (state.currentRole === 'STUDENT' || state.currentRole === 'PARENT') {
      base = base.filter((s) => s.classId === activeStudent.classId);
    }
    if (selectedClassId !== 'ALL') {
      base = base.filter((s) => s.classId === selectedClassId);
    }
    return base;
  }, [state.students, state.currentRole, activeTeacher, activeStudent, selectedClassId]);

  // Adjust numbers slightly when switching HK1 vs HK2 or Academic Year so filters visibly respond
  const semesterOffset = state.semester === 'HK1' ? -0.18 : 0;
  const yearOffset = state.academicYear === '2024-2025' ? -0.12 : 0;
  const metricDelta = semesterOffset + yearOffset;

  const avgGpa = useMemo(() => {
    if (scopedStudents.length === 0) return 0;
    const raw = scopedStudents.reduce((sum, s) => sum + s.gpa, 0) / scopedStudents.length;
    return Math.max(0, Math.round((raw + metricDelta) * 100) / 100);
  }, [scopedStudents, metricDelta]);

  const avgAttendance = useMemo(() => {
    if (scopedStudents.length === 0) return 0;
    const raw =
      scopedStudents.reduce((sum, s) => sum + s.attendanceRate, 0) / scopedStudents.length;
    return Math.min(100, Math.max(0, Math.round((raw + (state.semester === 'HK1' ? -0.8 : 0)) * 10) / 10));
  }, [scopedStudents, state.semester]);

  const pendingGrading = useMemo(
    () =>
      state.submissions.filter((sub) => {
        if (sub.status !== 'PENDING_GRADE' && sub.status !== 'AI_SUGGESTED') return false;
        if (state.currentRole === 'TEACHER') {
          const asg = state.assignments.find((a) => a.id === sub.assignmentId);
          return asg ? activeTeacher.assignedClassIds.includes(asg.classId) : false;
        }
        return true;
      }),
    [state.submissions, state.assignments, state.currentRole, activeTeacher]
  );

  const openFeedback = useMemo(
    () => state.feedbackThreads.filter((th) => th.status === 'OPEN'),
    [state.feedbackThreads]
  );

  // Chart 1: Monthly GPA progression
  const monthlyProgressData = useMemo(
    () =>
      state.monthlyMetrics.map((m) => ({
        ...m,
        avgGpa: Math.round((m.avgGpa + metricDelta) * 100) / 100,
        attendanceRate: Math.round((m.attendanceRate + (state.semester === 'HK1' ? -0.7 : 0)) * 10) / 10,
      })),
    [state.monthlyMetrics, metricDelta, state.semester]
  );

  // Chart 2: Class comparison
  const classComparisonData = useMemo(
    () =>
      state.classrooms
        .filter((c) => selectedClassId === 'ALL' || c.id === selectedClassId)
        .map((cls) => {
          const members = state.students.filter((s) => s.classId === cls.id);
          const gpa =
            members.reduce((sum, s) => sum + s.gpa, 0) / Math.max(1, members.length) + metricDelta;
          const att =
            members.reduce((sum, s) => sum + s.attendanceRate, 0) / Math.max(1, members.length);
          return {
            name: cls.name,
            gpa: Math.round(gpa * 100) / 100,
            attendance: Math.round(att * 10) / 10,
            students: members.length,
          };
        }),
    [state.classrooms, state.students, selectedClassId, metricDelta]
  );

  // Chart 3: Academic rank distribution
  const rankDistributionData = useMemo(() => {
    const counts: Record<string, number> = {
      Giỏi: 0,
      Khá: 0,
      'Trung bình': 0,
      'Cần cố gắng': 0,
    };
    scopedStudents.forEach((s) => {
      counts[s.academicRank] = (counts[s.academicRank] ?? 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [scopedStudents]);

  // Student / Parent subject comparison chart
  const studentSubjectChartData = useMemo(() => {
    const classmates = state.students.filter((s) => s.classId === activeStudent.classId);
    return state.subjects.map((sub) => {
      const stuGrade = activeStudent.grades.find((g) => g.subjectId === sub.id)?.average ?? 0;
      const classAvg =
        classmates.reduce(
          (sum, st) => sum + (st.grades.find((g) => g.subjectId === sub.id)?.average ?? 0),
          0
        ) / Math.max(1, classmates.length);
      return {
        subject: sub.name.replace(' học', ''),
        studentScore: Math.round((stuGrade + metricDelta) * 10) / 10,
        classAvg: Math.round((classAvg + metricDelta) * 10) / 10,
      };
    });
  }, [state.subjects, state.students, activeStudent, metricDelta]);

  const warningStudents = useMemo(
    () => scopedStudents.filter((s) => s.status === 'WARNING').slice(0, 6),
    [scopedStudents]
  );

  const studentAssignments = useMemo(
    () => state.assignments.filter((a) => a.classId === activeStudent.classId),
    [state.assignments, activeStudent.classId]
  );

  const visibleClassOptions = useMemo(() => {
    if (state.currentRole === 'TEACHER') {
      return state.classrooms.filter((c) => activeTeacher.assignedClassIds.includes(c.id));
    }
    return state.classrooms;
  }, [state.classrooms, state.currentRole, activeTeacher]);

  return (
    <div className="space-y-6">
      {/* Top Filter Bar & Role Context */}
      <div className="edu-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label htmlFor="dash-year" className="text-xs font-medium text-[#64748B]">
              Năm học
            </label>
            <select
              id="dash-year"
              value={state.academicYear}
              onChange={(e) => setAcademicFilter(e.target.value, state.semester)}
              className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="2025-2026">2025-2026</option>
              <option value="2024-2025">2024-2025</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="dash-semester" className="text-xs font-medium text-[#64748B]">
              Học kỳ
            </label>
            <select
              id="dash-semester"
              value={state.semester}
              onChange={(e) => setAcademicFilter(state.academicYear, e.target.value as 'HK1' | 'HK2')}
              className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="HK2">Học kỳ II</option>
              <option value="HK1">Học kỳ I</option>
            </select>
          </div>

          {(state.currentRole === 'ADMIN' || state.currentRole === 'TEACHER') && (
            <div className="flex items-center gap-2">
              <label htmlFor="dash-class" className="text-xs font-medium text-[#64748B]">
                Lớp
              </label>
              <select
                id="dash-class"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="ALL">
                  {state.currentRole === 'ADMIN' ? 'Tất cả 5 lớp' : 'Các lớp phụ trách'}
                </option>
                {visibleClassOptions.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    Lớp {cls.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(state.currentRole === 'ADMIN' || state.currentRole === 'TEACHER') && (
            <button
              type="button"
              onClick={() => onNavigate('send-notification')}
              className="edu-btn-primary"
            >
              <Send className="h-4 w-4" />
              Tạo thông báo nhanh
            </button>
          )}
          {state.currentRole === 'PARENT' && (
            <button
              type="button"
              onClick={() => onNavigate('parents')}
              className="edu-btn-primary"
            >
              <MessageSquareText className="h-4 w-4" />
              Gửi phản hồi giáo viên
            </button>
          )}
          {state.currentRole === 'STUDENT' && (
            <button
              type="button"
              onClick={() => onNavigate('academics')}
              className="edu-btn-primary"
            >
              <BookOpen className="h-4 w-4" />
              Xem bài tập cần nộp
            </button>
          )}
        </div>
      </div>

      {/* Role-specific KPI Row */}
      {state.currentRole === 'ADMIN' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Tổng học sinh theo bộ lọc"
            value={String(scopedStudents.length)}
            trend="+4.2% so với năm học trước"
            trendPositive
            icon={Users}
          />
          <KpiCard
            label="Điểm trung bình toàn khối"
            value={avgGpa.toFixed(2)}
            trend="+0.24 điểm so với tháng trước"
            trendPositive
            icon={GraduationCap}
          />
          <KpiCard
            label="Tỷ lệ chuyên cần"
            value={`${avgAttendance.toFixed(1)}%`}
            trend="+1.3% so với tháng trước"
            trendPositive
            icon={CheckCircle2}
          />
          <KpiCard
            label="Học sinh cần theo dõi"
            value={String(scopedStudents.filter((s) => s.status === 'WARNING').length)}
            trend={`${openFeedback.length} phản hồi PH đang mở`}
            trendPositive={false}
            icon={AlertCircle}
          />
        </div>
      )}

      {state.currentRole === 'TEACHER' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Học sinh đang phụ trách"
            value={String(scopedStudents.length)}
            trend={`GVCN 10A1 · Dạy ${activeTeacher.assignedClassIds.length} lớp`}
            trendPositive
            icon={Users}
          />
          <KpiCard
            label="Bài nộp chờ chấm AI"
            value={String(pendingGrading.length)}
            trend="Có gợi ý rubric từng câu"
            trendPositive={false}
            icon={Sparkles}
          />
          <KpiCard
            label="ĐTB các lớp phụ trách"
            value={avgGpa.toFixed(2)}
            trend="+0.19 điểm so với giữa kỳ"
            trendPositive
            icon={TrendingUp}
          />
          <KpiCard
            label="Phản hồi PH cần xử lý"
            value={String(openFeedback.length)}
            trend="Ưu tiên trả lời trong 24h"
            trendPositive={false}
            icon={MessageSquareText}
          />
        </div>
      )}

      {state.currentRole === 'STUDENT' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Điểm trung bình của bạn"
            value={(activeStudent.gpa + metricDelta).toFixed(2)}
            trend={`Xếp loại: ${activeStudent.academicRank}`}
            trendPositive
            icon={GraduationCap}
          />
          <KpiCard
            label="Tỷ lệ chuyên cần"
            value={`${activeStudent.attendanceRate}%`}
            trend="Không có buổi vắng không phép"
            trendPositive
            icon={CheckCircle2}
          />
          <KpiCard
            label="Bài tập của lớp 10A1"
            value={String(studentAssignments.length)}
            trend="Kiểm tra hạn nộp trong tuần"
            trendPositive={false}
            icon={Clock}
          />
          <KpiCard
            label="Thông báo chưa đọc"
            value={String(state.notifications.filter((n) => !n.isRead && !n.isDraft).length)}
            trend="Cập nhật từ Nhà trường & GV"
            trendPositive={false}
            icon={CalendarDays}
          />
        </div>
      )}

      {state.currentRole === 'PARENT' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label={`Điểm TB em ${activeStudent.fullName}`}
            value={(activeStudent.gpa + metricDelta).toFixed(2)}
            trend={`ĐTB lớp 10A1: ${avgGpa.toFixed(2)}`}
            trendPositive
            icon={GraduationCap}
          />
          <KpiCard
            label="Học lực hiện tại"
            value={activeStudent.academicRank}
            trend={`Phụ huynh: ${activeParent.relationship} ${activeParent.fullName}`}
            trendPositive
            icon={TrendingUp}
          />
          <KpiCard
            label="Chuyên cần học kỳ"
            value={`${activeStudent.attendanceRate}%`}
            trend="Cập nhật mới nhất hôm nay"
            trendPositive
            icon={CheckCircle2}
          />
          <KpiCard
            label="Trao đổi với GVCN"
            value={String(
              state.feedbackThreads.filter((th) => th.studentId === activeStudent.id).length
            )}
            trend="Phản hồi 2 chiều trực tiếp"
            trendPositive
            icon={MessageSquareText}
          />
        </div>
      )}

      {/* 4 Recharts Analytics Charts */}
      {state.currentRole === 'ADMIN' || state.currentRole === 'TEACHER' ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Chart 1: LineChart Monthly GPA Progression */}
          <div className="edu-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Tiến độ điểm trung bình theo tháng
                </h2>
                <p className="text-xs text-[#64748B]">
                  Theo dõi xu hướng học lực qua 8 tháng ({state.academicYear})
                </p>
              </div>
              <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-xs font-medium text-[#2563EB] tabular-nums">
                Thang 10
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyProgressData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis domain={[6.5, 8.5]} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="avgGpa"
                    name="Điểm TB khối"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#2563EB' }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: BarChart Class Comparison */}
          <div className="edu-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  So sánh điểm trung bình các lớp (10A1–10A5)
                </h2>
                <p className="text-xs text-[#64748B]">
                  Đối chiếu năng lực học tập giữa các tập thể lớp
                </p>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classComparisonData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="gpa" name="ĐTB lớp" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: PieChart Academic Rank Distribution */}
          <div className="edu-card p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-[#0F172A]">Phân loại học lực học sinh</h2>
              <p className="text-xs text-[#64748B]">
                Tỷ trọng Giỏi / Khá / Trung bình / Cần cố gắng ({scopedStudents.length} HS)
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rankDistributionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={2}
                  >
                    {rankDistributionData.map((entry) => (
                      <Cell key={entry.name} fill={RANK_COLORS[entry.name] ?? '#64748B'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: AreaChart Monthly Attendance */}
          <div className="edu-card p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-[#0F172A]">Tỷ lệ chuyên cần theo tháng</h2>
              <p className="text-xs text-[#64748B]">
                Tỷ lệ chuyên cần (%) và hoàn thành bài tập (%) qua từng tháng
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyProgressData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis domain={[75, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="attendanceRate"
                    name="Chuyên cần (%)"
                    stroke="#16A34A"
                    fill="#16A34A"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="assignmentCompletionRate"
                    name="Hoàn thành bài tập (%)"
                    stroke="#0F172A"
                    fill="#0F172A"
                    fillOpacity={0.06}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        /* STUDENT & PARENT Personal Recharts Analytics */
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="edu-card p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Điểm 8 môn học so với trung bình lớp 10A1
              </h2>
              <p className="text-xs text-[#64748B]">
                Học sinh: {activeStudent.fullName} ({activeStudent.code})
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentSubjectChartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="studentScore" name="Điểm của em" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="classAvg" name="TB lớp 10A1" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="edu-card p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-[#0F172A]">Xu hướng tiến độ học tập</h2>
              <p className="text-xs text-[#64748B]">
                Chuyên cần (%) và điểm trung bình theo tháng ({state.academicYear})
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyProgressData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis domain={[6.5, 10]} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="avgGpa"
                    name="Điểm TB tiến độ"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Actionable Bottom Section tailored to each Role */}
      {(state.currentRole === 'ADMIN' || state.currentRole === 'TEACHER') && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Action list 1: Pending AI grading or Warning Students */}
          <div className="edu-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  {state.currentRole === 'TEACHER'
                    ? 'Bài nộp cần chấm gần nhất'
                    : 'Học sinh cần theo dõi học tập / chuyên cần'}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {state.currentRole === 'TEACHER'
                    ? 'Mở Trợ lý Chấm bài AI để nhận gợi ý rubric và xác nhận điểm'
                    : 'Bấm vào học sinh để mở hồ sơ chi tiết 8 tab'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigate(state.currentRole === 'TEACHER' ? 'grading' : 'students')
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
              >
                Xem tất cả
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {state.currentRole === 'TEACHER'
                ? pendingGrading.slice(0, 5).map((sub) => {
                    const stu = state.students.find((s) => s.id === sub.studentId);
                    const asg = state.assignments.find((a) => a.id === sub.assignmentId);
                    return (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-[#F8FAFC]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#0F172A]">
                            {stu?.fullName ?? 'Học sinh'} ·{' '}
                            <span className="text-xs font-normal text-[#64748B]">{stu?.code}</span>
                          </p>
                          <p className="truncate text-xs text-[#64748B]">{asg?.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate('grading')}
                          className="edu-btn-secondary shrink-0 px-2.5 py-1 text-xs"
                        >
                          Chấm bài
                        </button>
                      </div>
                    );
                  })
                : warningStudents.map((stu) => {
                    const cls = state.classrooms.find((c) => c.id === stu.classId);
                    return (
                      <div
                        key={stu.id}
                        className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-[#F8FAFC]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#0F172A]">
                            {stu.fullName}{' '}
                            <span className="text-xs font-normal text-[#64748B]">
                              ({stu.code} · {cls?.name})
                            </span>
                          </p>
                          <p className="text-xs text-[#64748B] tabular-nums">
                            ĐTB: <strong className="text-[#EF4444]">{stu.gpa.toFixed(1)}</strong> ·
                            Chuyên cần: {stu.attendanceRate}%
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectStudent(stu.id);
                            onNavigate('students');
                          }}
                          className="edu-btn-secondary shrink-0 px-2.5 py-1 text-xs"
                        >
                          Mở hồ sơ
                        </button>
                      </div>
                    );
                  })}
            </div>
          </div>

          {/* Action list 2: Open Parent Feedback */}
          <div className="edu-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Phản hồi phụ huynh đang chờ xử lý
                </h3>
                <p className="text-xs text-[#64748B]">
                  {openFeedback.length} luồng trao đổi cần giáo viên phản hồi
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('parents')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
              >
                Mở hộp thư
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {openFeedback.slice(0, 5).map((th) => {
                const parent = state.parents.find((p) => p.id === th.parentId);
                const stu = state.students.find((s) => s.id === th.studentId);
                return (
                  <div
                    key={th.id}
                    className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-[#F8FAFC]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#0F172A]">{th.subject}</p>
                      <p className="truncate text-xs text-[#64748B]">
                        {parent?.relationship} {parent?.fullName} (PH em {stu?.fullName})
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-medium text-[#B45309]">
                      Cần xử lý
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {state.currentRole === 'STUDENT' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Timetable */}
          <div className="edu-card overflow-hidden">
            <div className="border-b border-[#E2E8F0] px-5 py-4">
              <h3 className="text-sm font-semibold text-[#0F172A]">Thời khóa biểu tuần — Lớp 10A1</h3>
              <p className="text-xs text-[#64748B]">Áp dụng Học kỳ {state.semester}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                    <th className="px-4 py-2.5 font-semibold">Thứ</th>
                    <th className="px-3 py-2.5 font-semibold">Tiết 1</th>
                    <th className="px-3 py-2.5 font-semibold">Tiết 2</th>
                    <th className="px-3 py-2.5 font-semibold">Tiết 3</th>
                    <th className="px-3 py-2.5 font-semibold">Tiết 4</th>
                    <th className="px-3 py-2.5 font-semibold">Tiết 5</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {WEEKLY_SCHEDULE.map((row) => (
                    <tr key={row.day} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-2.5 font-semibold text-[#0F172A]">{row.day}</td>
                      {row.periods.map((p, idx) => (
                        <td key={idx} className="px-3 py-2.5 text-[#475569]">
                          {p}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Student Remarks & Upcoming Assignments */}
          <div className="edu-card p-5">
            <h3 className="text-sm font-semibold text-[#0F172A]">Nhận xét mới nhất từ giáo viên</h3>
            <div className="mt-3 space-y-3">
              {activeStudent.remarks.map((rem) => (
                <div key={rem.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">
                      {rem.teacherName} · {rem.subjectName}
                    </span>
                    <span className="text-[#64748B]">{formatDateVi(rem.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#475569]">{rem.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {state.currentRole === 'PARENT' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="edu-card p-5">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Nhận xét giáo viên về em {activeStudent.fullName}
            </h3>
            <div className="mt-3 space-y-3">
              {activeStudent.remarks.map((rem) => (
                <div key={rem.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">{rem.teacherName}</span>
                    <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-medium text-[#2563EB]">
                      {rem.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#475569]">{rem.content}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="edu-card p-5">
            <h3 className="text-sm font-semibold text-[#0F172A]">Chuyên cần gần đây</h3>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {activeStudent.attendance.slice(-6).map((att) => (
                <div
                  key={att.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs"
                >
                  <p className="font-medium text-[#0F172A] tabular-nums">{formatDateVi(att.date)}</p>
                  <p
                    className={`mt-0.5 font-medium ${
                      att.status === 'PRESENT'
                        ? 'text-[#16A34A]'
                        : att.status === 'LATE'
                        ? 'text-[#F59E0B]'
                        : 'text-[#EF4444]'
                    }`}
                  >
                    {att.status === 'PRESENT'
                      ? 'Có mặt'
                      : att.status === 'LATE'
                      ? 'Đi muộn'
                      : att.status === 'EXCUSED'
                      ? 'Vắng có phép'
                      : 'Vắng không phép'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  trend,
  trendPositive,
  icon: Icon,
}: {
  label: string;
  value: string;
  trend: string;
  trendPositive: boolean;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="edu-card p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#64748B]">{label}</span>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">{value}</p>
      <p
        className={`mt-1.5 text-xs font-medium tabular-nums ${
          trendPositive ? 'text-[#16A34A]' : 'text-[#64748B]'
        }`}
      >
        {trend}
      </p>
    </div>
  );
}
