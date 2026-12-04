import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEduManage } from '../../store/EduManageContext';
import { downloadCsv } from '../../utils/format';

export function ReportsPage() {
  const { state, pushToast } = useEduManage();
  const [classFilter, setClassFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');

  const scopedStudents = useMemo(
    () =>
      state.students.filter((s) => classFilter === 'ALL' || s.classId === classFilter),
    [state.students, classFilter]
  );

  const classReportRows = useMemo(() => {
    return state.classrooms
      .filter((c) => classFilter === 'ALL' || c.id === classFilter)
      .map((cls) => {
        const members = state.students.filter((s) => s.classId === cls.id);
        const avgGpa =
          members.reduce((sum, st) => {
            if (subjectFilter === 'ALL') return sum + st.gpa;
            const sg = st.grades.find((g) => g.subjectId === subjectFilter);
            return sum + (sg?.average ?? st.gpa);
          }, 0) / Math.max(1, members.length);
        const attendance =
          members.reduce((sum, st) => sum + st.attendanceRate, 0) / Math.max(1, members.length);
        const classSubs = state.submissions.filter((sub) =>
          members.some((m) => m.id === sub.studentId)
        );
        const completedSubs = classSubs.filter((sub) => sub.status !== 'NOT_SUBMITTED').length;
        const completionRate =
          classSubs.length > 0 ? Math.round((completedSubs / classSubs.length) * 100) : 92;

        return {
          className: cls.name,
          students: members.length,
          avgGpa: Math.round(avgGpa * 100) / 100,
          attendance: Math.round(attendance * 10) / 10,
          completionRate,
          excellentCount: members.filter((m) => m.academicRank === 'Giỏi').length,
        };
      });
  }, [state.classrooms, state.students, state.submissions, classFilter, subjectFilter]);

  const notificationReadStats = useMemo(() => {
    const published = state.notifications.filter((n) => !n.isDraft);
    const total = published.reduce((s, n) => s + n.stats.totalRecipients, 0);
    const read = published.reduce((s, n) => s + n.stats.readCount, 0);
    return {
      totalNoti: published.length,
      readRate: total > 0 ? Math.round((read / total) * 100) : 0,
    };
  }, [state.notifications]);

  const handleExportCsv = () => {
    const headers = ['Lớp', 'Sĩ số', 'ĐTB', 'Học sinh Giỏi', 'Chuyên cần (%)', 'Hoàn thành bài tập (%)'];
    const rows = classReportRows.map((r) => [
      r.className,
      r.students,
      r.avgGpa.toFixed(2),
      r.excellentCount,
      r.attendance.toFixed(1),
      r.completionRate,
    ]);
    downloadCsv(`edumanage_bao_cao_${state.academicYear}_${state.semester}.csv`, headers, rows);
    pushToast({
      type: 'success',
      title: 'Đã xuất báo cáo tổng hợp CSV',
      description: 'Tệp báo cáo đã sẵn sàng để mở bằng Excel hoặc Google Sheets.',
    });
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Filter & Export Bar */}
      <div className="edu-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Lọc theo lớp"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
          >
            <option value="ALL">Tất cả 5 lớp (10A1–10A5)</option>
            {state.classrooms.map((c) => (
              <option key={c.id} value={c.id}>
                Lớp {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo môn"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A]"
          >
            <option value="ALL">Tất cả 8 môn học</option>
            {state.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={handleExportCsv} className="edu-btn-secondary">
            <Download className="h-4 w-4" />
            Xuất CSV
          </button>
          <button type="button" onClick={handlePrintPdf} className="edu-btn-primary">
            <Printer className="h-4 w-4" />
            In / Xuất PDF
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="edu-card p-5">
          <p className="text-xs font-medium text-[#64748B]">Tổng học sinh báo cáo</p>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
            {scopedStudents.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">{state.semester} · {state.academicYear}</p>
        </div>
        <div className="edu-card p-5">
          <p className="text-xs font-medium text-[#64748B]">Tỷ lệ học lực Giỏi</p>
          <p className="mt-2 text-2xl font-bold text-[#16A34A] tabular-nums">
            {Math.round(
              (scopedStudents.filter((s) => s.academicRank === 'Giỏi').length /
                Math.max(1, scopedStudents.length)) *
                100
            )}
            %
          </p>
          <p className="mt-1 text-xs text-[#16A34A]">+3.1% so với kỳ trước</p>
        </div>
        <div className="edu-card p-5">
          <p className="text-xs font-medium text-[#64748B]">Tỷ lệ hoàn thành bài tập</p>
          <p className="mt-2 text-2xl font-bold text-[#2563EB] tabular-nums">
            {Math.round(
              classReportRows.reduce((s, r) => s + r.completionRate, 0) /
                Math.max(1, classReportRows.length)
            )}
            %
          </p>
          <p className="mt-1 text-xs text-[#16A34A]">Ổn định trên 90%</p>
        </div>
        <div className="edu-card p-5">
          <p className="text-xs font-medium text-[#64748B]">Tỷ lệ đọc thông báo nội bộ</p>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
            {notificationReadStats.readRate}%
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Trên {notificationReadStats.totalNoti} thông báo đã phát hành
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="edu-card p-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Tổng hợp Chuyên cần & Hoàn thành bài tập theo lớp
          </h3>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classReportRows} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="className" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis domain={[70, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="attendance" name="Chuyên cần (%)" fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar
                  dataKey="completionRate"
                  name="Hoàn thành bài tập (%)"
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="edu-card p-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Xu hướng Chuyên cần & Hoàn thành bài tập theo tháng
          </h3>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={state.monthlyMetrics} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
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
                <Line
                  type="monotone"
                  dataKey="attendanceRate"
                  name="Chuyên cần (%)"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="assignmentCompletionRate"
                  name="Hoàn thành bài tập (%)"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Summary Table */}
      <div className="edu-card overflow-hidden">
        <div className="border-b border-[#E2E8F0] px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#0F172A]">Bảng tổng hợp chi tiết theo lớp</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                <th className="px-5 py-3">Lớp</th>
                <th className="px-4 py-3 text-right">Sĩ số</th>
                <th className="px-4 py-3 text-right">Điểm TB</th>
                <th className="px-4 py-3 text-right">Số HS Giỏi</th>
                <th className="px-4 py-3 text-right">Chuyên cần</th>
                <th className="px-5 py-3 text-right">Hoàn thành bài tập</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {classReportRows.map((row) => (
                <tr key={row.className} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3 font-semibold text-[#0F172A]">{row.className}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{row.students}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#2563EB] tabular-nums">
                    {row.avgGpa.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{row.excellentCount}</td>
                  <td className="px-4 py-3 text-right font-medium text-[#16A34A] tabular-nums">
                    {row.attendance.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3 text-right font-medium text-[#0F172A] tabular-nums">
                    {row.completionRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
