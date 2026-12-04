import { useState } from 'react';
import {
  CheckSquare,
  ClipboardCheck,
  FileCheck2,
  Menu,
  MessageSquareText,
  RotateCcw,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useTracker } from '../TrackerContext';
import type { TeacherNavId } from '../types';
import { TrackerToast } from './TrackerToast';

const TEACHER_NAV: Array<{
  id: TeacherNavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'tracker', label: 'Theo dõi Phản hồi', icon: CheckSquare },
  { id: 'slips', label: 'Phiếu chấm bài & Gửi đi', icon: FileCheck2 },
  { id: 'inbox', label: 'Hộp thư Phụ huynh', icon: MessageSquareText },
  { id: 'students', label: 'Học sinh trong lớp', icon: Users },
];

interface TrackerShellProps {
  activeNav: TeacherNavId;
  onSelectNav: (id: TeacherNavId) => void;
  children: React.ReactNode;
}

export function TrackerShell({ activeNav, onSelectNav, children }: TrackerShellProps) {
  const { state, setRole, setActiveParentStudent, resetDemoData } = useTracker();
  const [mobileOpen, setMobileOpen] = useState(false);

  const needsActionCount = state.slips.filter((s) => s.status === 'NEEDS_ACTION').length;
  const notSentCount = state.slips.filter((s) => s.status === 'NOT_SENT').length;

  const isTeacher = state.role === 'TEACHER';

  const renderSidebarContent = (compactTablet: boolean) => (
    <div className="flex h-full flex-col bg-[#FFFFFF]">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E2E8F0] px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-white">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div className={compactTablet ? 'hidden lg:block' : 'block'}>
            <p className="truncate text-sm font-bold tracking-tight text-[#0F172A]">
              Feedback Tracker
            </p>
            <p className="truncate text-[11px] font-medium text-[#64748B]">
              Trợ lý Chấm bài · Lớp {state.className}
            </p>
          </div>
        </div>
        {!compactTablet && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Đóng menu"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Ultra-lean 4-item Teacher Nav */}
      <nav aria-label="Điều hướng giáo viên" className="flex-1 space-y-1 p-3">
        <p
          className={`mb-2 px-2.5 text-xs font-semibold text-[#64748B] ${
            compactTablet ? 'hidden lg:block' : 'block'
          }`}
        >
          Luồng chấm bài & phản hồi
        </p>
        {TEACHER_NAV.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          const badge =
            item.id === 'inbox'
              ? needsActionCount
              : item.id === 'slips'
              ? notSentCount
              : 0;

          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              onClick={() => {
                onSelectNav(item.id);
                setMobileOpen(false);
              }}
              className={`group relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors ${
                compactTablet ? 'justify-center lg:justify-start' : 'justify-start'
              } ${
                active
                  ? 'bg-[#EFF6FF] text-[#2563EB]'
                  : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
              }`}
            >
              {active && (
                <span
                  className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-[#2563EB]"
                  aria-hidden="true"
                />
              )}
              <Icon
                className={`h-[18px] w-[18px] shrink-0 ${
                  active ? 'text-[#2563EB]' : 'text-[#64748B] group-hover:text-[#0F172A]'
                }`}
              />
              <span className={`truncate ${compactTablet ? 'hidden lg:inline' : 'inline'}`}>
                {item.label}
              </span>
              {badge > 0 && (
                <span
                  className={`ml-auto rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    compactTablet ? 'hidden lg:inline-flex' : 'inline-flex'
                  } ${
                    item.id === 'inbox'
                      ? 'bg-[#FEF2F2] text-[#EF4444]'
                      : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Local Storage Info Footer */}
      <div className="shrink-0 border-t border-[#E2E8F0] p-3">
        <div
          className={`rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 ${
            compactTablet ? 'hidden lg:block' : 'block'
          }`}
        >
          <p className="text-xs font-semibold text-[#0F172A]">{state.teacherName}</p>
          <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
            Lớp {state.className} · {state.students.length} HS · Lưu cục bộ
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Teacher Sidebar (hidden cleanly when viewing Parent 2-way Preview) */}
      {isTeacher && (
        <>
          <aside className="hidden border-r border-[#E2E8F0] md:fixed md:inset-y-0 md:left-0 md:z-30 md:block md:w-[72px] lg:w-[248px]">
            {renderSidebarContent(true)}
          </aside>

          {mobileOpen && (
            <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true">
              <div
                className="fixed inset-0 bg-[#0F172A]/40"
                onClick={() => setMobileOpen(false)}
              />
              <aside className="relative z-10 h-full w-[264px] border-r border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
                {renderSidebarContent(false)}
              </aside>
            </div>
          )}
        </>
      )}

      <div
        className={`flex min-h-screen flex-col ${
          isTeacher ? 'md:pl-[72px] lg:pl-[248px]' : ''
        }`}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {isTeacher ? (
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Mở menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] md:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <UserCheck className="h-4 w-4" />
              </div>
            )}

            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-[#0F172A]">
                {isTeacher
                  ? TEACHER_NAV.find((n) => n.id === activeNav)?.label ?? 'Theo dõi Phản hồi'
                  : 'Cổng Phụ huynh — Xem phiếu & Phản hồi'}
              </h1>
              <p className="hidden truncate text-xs text-[#64748B] sm:block">
                {isTeacher
                  ? `Lớp ${state.className} · Theo dõi sát trạng thái xem và phản hồi của 32 phụ huynh`
                  : 'Chế độ xem thử 2 chiều · Mọi tương tác sẽ đồng bộ ngay sang màn hình Giáo viên'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Parent Student Picker when in Parent Role */}
            {!isTeacher && (
              <select
                aria-label="Chọn phụ huynh xem thử"
                value={state.activeParentStudentId}
                onChange={(e) => setActiveParentStudent(e.target.value)}
                className="max-w-[200px] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A]"
              >
                {state.students.map((stu) => (
                  <option key={stu.id} value={stu.id}>
                    {stu.parentRelation} {stu.parentName} (PH {stu.fullName})
                  </option>
                ))}
              </select>
            )}

            {/* 2-Way Role Switcher (Giáo viên / Phụ huynh) */}
            <div
              className="flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5"
              role="group"
              aria-label="Chuyển đổi góc nhìn"
            >
              <button
                type="button"
                onClick={() => setRole('TEACHER')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isTeacher
                    ? 'bg-[#0F172A] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Giáo viên
              </button>
              <button
                type="button"
                onClick={() => setRole('PARENT')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  !isTeacher
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Phụ huynh
              </button>
            </div>

            <button
              type="button"
              onClick={resetDemoData}
              title="Khôi phục 32 học sinh & 3 đợt phiếu mẫu"
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] sm:inline-flex"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Reset mẫu</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6">
          <div key={`${state.role}-${activeNav}`} className="edu-page-enter">
            {children}
          </div>
        </main>
      </div>

      <TrackerToast />
    </div>
  );
}
