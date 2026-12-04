import { useState } from 'react';
import { Bell, Menu, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { NAV_ITEMS, ROLE_META } from '../../config/navigation';
import { useEduManage } from '../../store/EduManageContext';
import type { NavPageId, UserRole } from '../../types/edumanage';
import { getInitials } from '../../utils/format';
import { ConfirmModal } from '../ui/ConfirmModal';

const ROLES: UserRole[] = ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'];

interface TopbarProps {
  activePage: NavPageId;
  onOpenMobileMenu: () => void;
  onNavigate: (page: NavPageId) => void;
  onOpenCommandPalette: () => void;
}

export function Topbar({
  activePage,
  onOpenMobileMenu,
  onNavigate,
  onOpenCommandPalette,
}: TopbarProps) {
  const { state, setRole, resetDemoData } = useEduManage();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.id === activePage);
  const unreadCount = state.notifications.filter((n) => !n.isRead && !n.isDraft).length;

  const activeTeacher = state.teachers.find((t) => t.id === state.activeTeacherId);
  const activeStudent = state.students.find((s) => s.id === state.activeStudentId);
  const activeParent = state.parents.find((p) => p.id === state.activeParentId);

  const persona = (() => {
    switch (state.currentRole) {
      case 'ADMIN':
        return { name: 'Ban Giám hiệu', subtitle: 'Quản trị toàn trường' };
      case 'TEACHER':
        return {
          name: activeTeacher?.fullName ?? 'Giáo viên',
          subtitle: 'GVCN 10A1 · Môn Toán',
        };
      case 'STUDENT':
        return {
          name: activeStudent?.fullName ?? 'Học sinh',
          subtitle: `${activeStudent?.code ?? 'HS1001'} · Lớp 10A1`,
        };
      case 'PARENT':
        return {
          name: activeParent ? `${activeParent.relationship} ${activeParent.fullName}` : 'Phụ huynh',
          subtitle: `PH em ${activeStudent?.fullName ?? 'Học sinh'}`,
        };
    }
  })();

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 px-4 backdrop-blur-sm sm:px-6">
        {/* Left: Mobile drawer trigger + Page Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Mở menu điều hướng"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#1E293B] hover:bg-[#F8FAFC] md:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight text-[#0F172A]">
              {currentNav?.label ?? 'EduManage'}
            </h1>
            <p className="hidden truncate text-xs text-[#64748B] sm:block">
              {ROLE_META[state.currentRole].description}
            </p>
          </div>
        </div>

        {/* Right: Quick Search + Role Switcher + Notifications + Reset + Persona */}
        <div className="flex items-center gap-2.5">
          {/* Quick Command Palette Trigger (Ctrl+K) */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden h-9 items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-[#64748B] transition-colors hover:border-[#CBD5E1] hover:bg-[#FFFFFF] hover:text-[#0F172A] md:inline-flex"
            title="Tìm kiếm nhanh (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Tìm nhanh...</span>
            <kbd className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-1.5 py-0.5 text-[10px] font-semibold text-[#64748B]">
              Ctrl K
            </kbd>
          </button>

          {/* Desktop segmented Role Switcher */}
          <div
            className="hidden items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 xl:flex"
            role="group"
            aria-label="Chuyển đổi vai trò nhanh"
          >
            {ROLES.map((role) => {
              const active = state.currentRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRole(role)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {ROLE_META[role].shortLabel}
                </button>
              );
            })}
          </div>

          {/* Compact Role Switcher for tablet/mobile/smaller laptops */}
          <div className="flex items-center gap-1.5 xl:hidden">
            <ShieldCheck className="hidden h-4 w-4 text-[#2563EB] sm:block" aria-hidden="true" />
            <label htmlFor="role-switcher-select" className="sr-only">
              Chuyển đổi vai trò
            </label>
            <select
              id="role-switcher-select"
              value={state.currentRole}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_META[role].label}
                </option>
              ))}
            </select>
          </div>

          {/* Notification bell */}
          <button
            type="button"
            onClick={() => onNavigate('notifications')}
            aria-label={`Thông báo (${unreadCount} chưa đọc)`}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-semibold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Reset Demo Data */}
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            title="Khôi phục dữ liệu mẫu ban đầu"
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] sm:inline-flex"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Reset mẫu</span>
          </button>

          {/* Active Persona Chip */}
          <div className="hidden items-center gap-2.5 border-l border-[#E2E8F0] pl-2.5 lg:flex">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#2563EB]">
              {getInitials(persona.name)}
            </div>
            <div className="max-w-[150px]">
              <p className="truncate text-xs font-semibold text-[#0F172A]">{persona.name}</p>
              <p className="truncate text-[11px] text-[#64748B]">{persona.subtitle}</p>
            </div>
          </div>
        </div>
      </header>

      <ConfirmModal
        open={confirmResetOpen}
        title="Khôi phục dữ liệu mẫu EduManage?"
        description="Toàn bộ thay đổi điểm số, học sinh mới thêm, thông báo và phản hồi sẽ được đặt lại về bộ dữ liệu mẫu 100 học sinh ban đầu."
        confirmLabel="Khôi phục dữ liệu"
        variant="danger"
        onConfirm={() => {
          resetDemoData();
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </>
  );
}
