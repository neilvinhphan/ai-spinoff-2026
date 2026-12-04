import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  MessageSquareText,
  Sparkles,
  Users,
} from 'lucide-react';
import { NAV_ITEMS, ROLE_META } from '../../config/navigation';
import { useEduManage } from '../../store/EduManageContext';
import type { NavPageId } from '../../types/edumanage';

interface PhaseOneOverviewProps {
  activePage: NavPageId;
  onNavigate: (page: NavPageId) => void;
}

export function PhaseOneOverview({ activePage, onNavigate }: PhaseOneOverviewProps) {
  const { state, pushToast } = useEduManage();

  const avgGpa =
    Math.round(
      (state.students.reduce((sum, s) => sum + s.gpa, 0) / Math.max(1, state.students.length)) * 100
    ) / 100;
  const avgAttendance =
    Math.round(
      (state.students.reduce((sum, s) => sum + s.attendanceRate, 0) /
        Math.max(1, state.students.length)) *
        10
    ) / 10;
  const pendingGradingCount = state.submissions.filter(
    (s) => s.status === 'PENDING_GRADE' || s.status === 'AI_SUGGESTED'
  ).length;
  const openFeedbackCount = state.feedbackThreads.filter((f) => f.status === 'OPEN').length;
  const currentNav = NAV_ITEMS.find((item) => item.id === activePage);

  const kpis = [
    {
      label: 'Tổng số học sinh',
      value: String(state.students.length),
      trend: '+4.2% so với năm học trước',
      positive: true,
      icon: Users,
    },
    {
      label: 'Điểm trung bình khối',
      value: avgGpa.toFixed(2),
      trend: '+0.24 điểm so với tháng trước',
      positive: true,
      icon: GraduationCap,
    },
    {
      label: 'Tỷ lệ chuyên cần',
      value: `${avgAttendance.toFixed(1)}%`,
      trend: '+1.3% so với tháng trước',
      positive: true,
      icon: CheckCircle2,
    },
    {
      label: 'Bài nộp chờ chấm / PH chờ đáp',
      value: `${pendingGradingCount} / ${openFeedbackCount}`,
      trend: `${state.notifications.filter((n) => !n.isRead).length} thông báo chưa đọc`,
      positive: false,
      icon: Sparkles,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Phase 1 Status Header */}
      <div className="edu-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#2563EB]">
            Giai đoạn 1 · Nền tảng & Single Source of Truth
          </div>
          <h2 className="mt-2 text-lg font-semibold text-[#0F172A]">
            {currentNav?.label ?? 'Bảng điều khiển'} — Vai trò {ROLE_META[state.currentRole].label}
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Dữ liệu {state.students.length} học sinh, {state.teachers.length} giáo viên,{' '}
            {state.classrooms.length} lớp (10A1–10A5), {state.subjects.length} môn học và{' '}
            {state.notifications.length} thông báo đã được đồng bộ bền vững trong localStorage.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              pushToast({
                type: 'success',
                title: 'Kiểm tra hệ thống Toast thành công',
                description: `Đang hoạt động dưới vai trò ${ROLE_META[state.currentRole].label}.`,
              })
            }
            className="edu-btn-secondary"
          >
            Thử thông báo Toast
          </button>
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className="edu-btn-primary"
          >
            Xem lộ trình Giai đoạn 2
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Strict SaaS KPI Cards (White surface, 1px border, tabular-nums, trend indicator) */}
      <section aria-label="Chỉ số nền tảng">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="edu-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#64748B]">{kpi.label}</span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                  {kpi.value}
                </p>
                <p
                  className={`mt-1.5 text-xs font-medium tabular-nums ${
                    kpi.positive ? 'text-[#16A34A]' : 'text-[#64748B]'
                  }`}
                >
                  {kpi.trend}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Class Snapshot Table + Next Phase Roadmap */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="edu-card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A]">Tổng quan 5 lớp học (10A1–10A5)</h3>
              <p className="text-xs text-[#64748B]">
                Số liệu tính trực tiếp từ Seed Data Generator 100 học sinh
              </p>
            </div>
            <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] tabular-nums">
              {state.semester} · {state.academicYear}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                  <th className="px-5 py-3">Lớp</th>
                  <th className="px-5 py-3">Giáo viên chủ nhiệm</th>
                  <th className="px-5 py-3 text-right">Sĩ số</th>
                  <th className="px-5 py-3 text-right">ĐTB lớp</th>
                  <th className="px-5 py-3 text-right">Chuyên cần</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {state.classrooms.map((cls) => {
                  const teacher = state.teachers.find((t) => t.id === cls.homeroomTeacherId);
                  const members = state.students.filter((s) => s.classId === cls.id);
                  const clsGpa =
                    members.reduce((sum, s) => sum + s.gpa, 0) / Math.max(1, members.length);
                  const clsAtt =
                    members.reduce((sum, s) => sum + s.attendanceRate, 0) /
                    Math.max(1, members.length);
                  return (
                    <tr key={cls.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3 font-semibold text-[#0F172A]">
                        {cls.name}{' '}
                        <span className="ml-1 text-xs font-normal text-[#64748B]">
                          ({cls.roomNumber})
                        </span>
                      </td>
                      <td className="px-5 py-3 text-[#475569]">{teacher?.fullName ?? '—'}</td>
                      <td className="px-5 py-3 text-right font-medium text-[#0F172A] tabular-nums">
                        {members.length}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-[#2563EB] tabular-nums">
                        {clsGpa.toFixed(2)}
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-[#16A34A] tabular-nums">
                        {clsAtt.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Phases Summary */}
        <div className="edu-card p-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">Trạng thái 4 giai đoạn triển khai</h3>
          <ul className="mt-4 space-y-3 text-xs">
            <li className="flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
              <div>
                <p className="font-semibold text-[#0F172A]">Giai đoạn 1 — Hoàn tất</p>
                <p className="mt-0.5 text-[#475569]">
                  Design System, Seed Data 100 HS, Store localStorage, Sidebar/Topbar Role Switcher, Toast.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              <div>
                <p className="font-semibold text-[#0F172A]">Giai đoạn 2 — Kế tiếp</p>
                <p className="mt-0.5 text-[#64748B]">
                  Dashboard 4 vai trò (4 biểu đồ Recharts) & Quản lý Học sinh + Hồ sơ 8 tab.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
              <div>
                <p className="font-semibold text-[#0F172A]">Giai đoạn 3</p>
                <p className="mt-0.5 text-[#64748B]">
                  Quản lý Học tập (4 tab) & Trợ lý Chấm bài AI có luồng xác nhận của giáo viên.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
              <div className="mt-0.5 flex gap-1 text-[#64748B]">
                <Bell className="h-3.5 w-3.5" />
                <MessageSquareText className="h-3.5 w-3.5" />
              </div>
              <div>
                <p className="font-semibold text-[#0F172A]">Giai đoạn 4</p>
                <p className="mt-0.5 text-[#64748B]">
                  Trung tâm Thông báo, Gửi Thông báo, Phụ huynh & Phản hồi 2 chiều, Báo cáo & CSV/PDF.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
