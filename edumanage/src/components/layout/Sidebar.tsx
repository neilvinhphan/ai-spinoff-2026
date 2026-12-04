import {
  BarChart3,
  Bell,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  MessageSquareText,
  Send,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { getAllowedNavItems, NAV_GROUPS } from '../../config/navigation';
import { useEduManage } from '../../store/EduManageContext';
import type { NavPageId } from '../../types/edumanage';

const ICON_BY_PAGE: Record<NavPageId, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  students: Users,
  academics: BookOpen,
  grading: Sparkles,
  notifications: Bell,
  'send-notification': Send,
  parents: MessageSquareText,
  reports: BarChart3,
  settings: Settings,
};

interface SidebarProps {
  activePage: NavPageId;
  onSelectPage: (page: NavPageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ activePage, onSelectPage, mobileOpen, onCloseMobile }: SidebarProps) {
  const { state } = useEduManage();
  const allowedItems = getAllowedNavItems(state.currentRole);

  const badgeCounts = {
    unreadNotifications: state.notifications.filter((n) => !n.isRead && !n.isDraft).length,
    pendingGrading: state.submissions.filter(
      (s) => s.status === 'PENDING_GRADE' || s.status === 'AI_SUGGESTED'
    ).length,
    openFeedback: state.feedbackThreads.filter((f) => f.status === 'OPEN').length,
  };

  const renderNavContent = (compactTablet: boolean) => (
    <div className="flex h-full flex-col bg-[#FFFFFF]">
      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E2E8F0] px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-white">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className={compactTablet ? 'hidden lg:block' : 'block'}>
            <p className="truncate text-sm font-bold tracking-tight text-[#0F172A]">EduManage</p>
            <p className="truncate text-[11px] font-medium text-[#64748B]">
              Năm học {state.academicYear}
            </p>
          </div>
        </div>
        {!compactTablet && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Đóng thanh điều hướng"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Grouped navigation */}
      <nav
        aria-label="Điều hướng chính"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {NAV_GROUPS.map((group) => {
          const items = allowedItems.filter((item) => item.group === group);
          if (items.length === 0) return null;

          return (
            <div key={group}>
              <p
                className={`mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase ${
                  compactTablet ? 'hidden lg:block' : 'block'
                }`}
              >
                {group}
              </p>
              <ul className="space-y-1">
                {items.map((item) => {
                  const Icon = ICON_BY_PAGE[item.id];
                  const isActive = activePage === item.id;
                  const count = item.badgeKey ? badgeCounts[item.badgeKey] : 0;

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        title={item.label}
                        onClick={() => {
                          onSelectPage(item.id);
                          onCloseMobile();
                        }}
                        className={`group relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                          compactTablet ? 'justify-center lg:justify-start' : 'justify-start'
                        } ${
                          isActive
                            ? 'bg-[#EFF6FF] text-[#2563EB]'
                            : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                        }`}
                      >
                        {isActive && (
                          <span
                            className="absolute inset-y-1.5 left-0 w-0.5 rounded-r bg-[#2563EB]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 ${
                            isActive ? 'text-[#2563EB]' : 'text-[#64748B] group-hover:text-[#0F172A]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`truncate ${compactTablet ? 'hidden lg:inline' : 'inline'}`}
                        >
                          {item.label}
                        </span>
                        {count > 0 && (
                          <span
                            className={`ml-auto rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                              compactTablet ? 'hidden lg:inline-flex' : 'inline-flex'
                            } ${
                              isActive
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-[#F1F5F9] text-[#475569]'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Footer status */}
      <div className="shrink-0 border-t border-[#E2E8F0] p-3">
        <div
          className={`rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 ${
            compactTablet ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#0F172A]">Đồng bộ cục bộ</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#16A34A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
              Sẵn sàng
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
            {state.students.length} HS · {state.classrooms.length} lớp · {state.teachers.length} GV
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop (260px) & Tablet (72px icon rail) */}
      <aside className="hidden shrink-0 border-r border-[#E2E8F0] md:fixed md:inset-y-0 md:left-0 md:z-30 md:block md:w-[72px] lg:w-[260px]">
        {renderNavContent(true)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[272px] max-w-[82vw] border-r border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
            {renderNavContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
