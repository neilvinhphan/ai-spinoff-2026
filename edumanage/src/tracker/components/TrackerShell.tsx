import { useState } from 'react';
import {
  CheckSquare,
  FilePlus2,
  Menu,
  MessageSquareText,
  RotateCcw,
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
  { id: 'tracker', label: 'Theo dõi xác nhận', icon: CheckSquare },
  { id: 'slips', label: 'Tạo phiếu kết quả', icon: FilePlus2 },
  { id: 'inbox', label: 'Phản hồi phụ huynh', icon: MessageSquareText },
  { id: 'students', label: 'Tổng quan các lớp', icon: Users },
];

interface TrackerShellProps {
  activeNav: TeacherNavId;
  onSelectNav: (id: TeacherNavId) => void;
  children: React.ReactNode;
}

export function TrackerShell({ activeNav, onSelectNav, children }: TrackerShellProps) {
  const { state, role, activeClassId, setRole, resetDemoData } = useTracker();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const isTeacher = role === 'TEACHER';

  const pendingInClassCount = state.slips.filter(
    (s) => s.classId === activeClassId && s.status === 'CREATED_PENDING'
  ).length;
  const notCreatedInClassCount = state.slips.filter(
    (s) => s.classId === activeClassId && s.status === 'NOT_CREATED'
  ).length;
  const confirmedWithMsgCount = state.slips.filter(
    (s) => s.status === 'CONFIRMED' && Boolean(s.parentMessage)
  ).length;

  const renderSidebar = (compactTablet: boolean) => (
    <div className="flex h-full flex-col bg-[#FAF9F6]">
      {/* Typographic Editorial Brand Mark (no bubbly icon box) */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E5E1D8] px-5">
        <div className="flex items-center gap-3 overflow-hidden">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-[#1C1917] text-xs font-bold tracking-tighter text-[#1C1917]"
          >
            TC
          </span>
          <div className={compactTablet ? 'hidden lg:block' : 'block'}>
            <p className="truncate text-[15px] font-semibold tracking-tight text-[#1C1917]">
              Trợ lý chấm bài
            </p>
          </div>
        </div>
        {!compactTablet && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Đóng điều hướng"
            className="rounded p-1.5 text-[#57534E] hover:bg-[#F3F1EB] md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Quiet 4-Item Navigation */}
      <nav aria-label="Điều hướng chính" className="flex-1 px-3 py-5">
        <p
          className={`mb-2.5 px-2.5 text-[13px] font-medium text-[#78716C] ${
            compactTablet ? 'hidden lg:block' : 'block'
          }`}
        >
          Phản hồi phụ huynh
        </p>
        <ul className="space-y-0.5">
          {TEACHER_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            const count =
              item.id === 'tracker'
                ? pendingInClassCount
                : item.id === 'slips'
                ? notCreatedInClassCount
                : item.id === 'inbox'
                ? confirmedWithMsgCount
                : 0;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  title={item.label}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    onSelectNav(item.id);
                    setMobileOpen(false);
                  }}
                  className={`relative flex w-full items-center gap-3 rounded-[6px] px-2.5 py-2.5 text-sm transition-colors cursor-pointer ${
                    compactTablet ? 'justify-center lg:justify-start' : 'justify-start'
                  } ${
                    active
                      ? 'bg-[#EFECE4] font-semibold text-[#1C1917]'
                      : 'font-medium text-[#57534E] hover:bg-[#F3F1EB] hover:text-[#1C1917]'
                  }`}
                >
                  {active && (
                    <span
                      className="absolute inset-y-2 left-0 w-[2px] bg-[#1F6E65]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#1F6E65]' : 'text-[#78716C]'
                    }`}
                  />
                  <span className={`truncate ${compactTablet ? 'hidden lg:inline' : 'inline'}`}>
                    {item.label}
                  </span>
                  {count > 0 && (
                    <span
                      className={`ml-auto text-[13px] tabular-nums ${
                        compactTablet ? 'hidden lg:inline' : 'inline'
                      } ${active ? 'font-semibold text-[#1C1917]' : 'text-[#78716C]'}`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Quiet Teacher Identity Footer */}
      <div className="shrink-0 border-t border-[#E5E1D8] px-5 py-4">
        <div className={compactTablet ? 'hidden lg:block' : 'block'}>
          <p className="truncate text-[13px] font-medium text-[#1C1917]">{state.teacherName}</p>
          <p className="mt-0.5 text-[13px] text-[#78716C]">Lưu cục bộ trên trình duyệt</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[6px] focus:bg-[#1C1917] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Chuyển tới nội dung chính
      </a>

      {isTeacher && (
        <>
          <aside className="hidden border-r border-[#E5E1D8] md:fixed md:inset-y-0 md:left-0 md:z-30 md:block md:w-[68px] lg:w-[244px]">
            {renderSidebar(true)}
          </aside>

          {mobileOpen && (
            <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true">
              <div
                className="fixed inset-0 bg-[#1C1917]/35"
                onClick={() => setMobileOpen(false)}
              />
              <aside className="relative z-10 h-full w-[260px] border-r border-[#E5E1D8] bg-[#FAF9F6]">
                {renderSidebar(false)}
              </aside>
            </div>
          )}
        </>
      )}

      <div
        className={`flex min-h-screen flex-col ${
          isTeacher ? 'md:pl-[68px] lg:pl-[244px]' : ''
        }`}
      >
        {/* Flat, opaque topbar with 1px bottom hairline (no blur, no shadow) */}
        <header className="sticky top-0 z-20 border-b border-[#E5E1D8] bg-[#FAF9F6]">
          <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              {isTeacher ? (
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Mở menu điều hướng"
                  className="ts-btn-secondary h-9 w-9 p-0 md:hidden"
                >
                  <Menu className="h-4 w-4" />
                </button>
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-[#1C1917] text-xs font-bold text-[#1C1917]"
                >
                  TC
                </span>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#1C1917]">
                  {isTeacher
                    ? TEACHER_NAV.find((n) => n.id === activeNav)?.label ?? 'Theo dõi xác nhận'
                    : 'Phiếu kết quả dành riêng cho phụ huynh'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Crisp 2-Way Role Switcher */}
              <div
                className="inline-flex rounded-[6px] border border-[#DCD7CC] bg-[#FFFFFF] p-0.5"
                role="group"
                aria-label="Chuyển góc nhìn mô phỏng"
              >
                <button
                  type="button"
                  onClick={() => setRole('TEACHER')}
                  className={`rounded-[4px] px-3 py-1 text-[13px] font-medium transition-colors cursor-pointer ${
                    isTeacher
                      ? 'bg-[#1C1917] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Giáo viên
                </button>
                <button
                  type="button"
                  onClick={() => setRole('PARENT')}
                  className={`rounded-[4px] px-3 py-1 text-[13px] font-medium transition-colors cursor-pointer ${
                    !isTeacher
                      ? 'bg-[#1C1917] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Phụ huynh
                </button>
              </div>

              {/* Inline 2-step Reset */}
              {isTeacher &&
                (confirmResetOpen ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setConfirmResetOpen(false);
                      }}
                      className="rounded-[6px] bg-[#B91C1C] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#991B1B] cursor-pointer"
                    >
                      Xác nhận đặt lại
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetOpen(false)}
                      className="ts-btn-secondary min-h-0 px-2.5 py-1.5 text-[13px]"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(true)}
                    className="hidden items-center gap-1.5 text-[13px] font-medium text-[#57534E] hover:text-[#1C1917] sm:inline-flex cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Đặt lại mẫu</span>
                  </button>
                ))}
            </div>
          </div>

          {/* Single crisp editorial notice line (Đề 08 Hard Invariant) */}
          <div className="border-t border-[#E5E1D8] bg-[#F3F1EB] px-5 py-1.5 sm:px-8">
            <p className="mx-auto max-w-[1280px] text-[13px] text-[#57534E]">
              Chế độ mô phỏng dữ liệu giả lập (không gửi tin thật).{' '}
              <span className="font-medium text-[#1C1917]">
                Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc.
              </span>
            </p>
          </div>
        </header>

        <main
          id="workspace-main"
          className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-8 sm:px-8"
        >
          <div key={`${role}-${activeNav}`} className="ts-enter">
            {children}
          </div>
        </main>
      </div>

      <TrackerToast />
    </div>
  );
}
