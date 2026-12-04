import { useEffect, useState } from 'react';
import { getAllowedNavItems } from '../../config/navigation';
import { useEduManage } from '../../store/EduManageContext';
import type { NavPageId } from '../../types/edumanage';
import { CommandPalette } from '../ui/CommandPalette';
import { ToastContainer } from '../ui/ToastContainer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface AppShellProps {
  activePage: NavPageId;
  onSelectPage: (page: NavPageId) => void;
  onSelectStudent: (studentId: string) => void;
  children: React.ReactNode;
}

export function AppShell({
  activePage,
  onSelectPage,
  onSelectStudent,
  children,
}: AppShellProps) {
  const { state } = useEduManage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // If role switches and current page is no longer permitted, redirect cleanly to dashboard
  useEffect(() => {
    const allowed = getAllowedNavItems(state.currentRole);
    if (!allowed.some((item) => item.id === activePage)) {
      onSelectPage('dashboard');
    }
  }, [state.currentRole, activePage, onSelectPage]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0F172A] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Chuyển tới nội dung chính
      </a>

      <Sidebar
        activePage={activePage}
        onSelectPage={onSelectPage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-h-screen flex-col md:pl-[72px] lg:pl-[260px]">
        <Topbar
          activePage={activePage}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onNavigate={onSelectPage}
          onOpenCommandPalette={() => setPaletteOpen(true)}
        />

        <main id="main-content" className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
          <div key={`${state.currentRole}-${activePage}`} className="edu-page-enter">
            {children}
          </div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={onSelectPage}
        onSelectStudent={onSelectStudent}
      />
      <ToastContainer />
    </div>
  );
}
