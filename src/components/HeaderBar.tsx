import { useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Columns2,
  Menu,
  RotateCcw,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';

export interface HeaderBarProps {
  activeRole: 'teacher' | 'parent';
  isSplitViewOpen: boolean;
  onToggleSplitView: () => void;
  onOpenMobileMenu: () => void;
  mobileMenuOpen: boolean;
  onResetMockData: () => void;
}

export function HeaderBar({
  activeRole,
  isSplitViewOpen,
  onToggleSplitView,
  onOpenMobileMenu,
  mobileMenuOpen,
  onResetMockData,
}: HeaderBarProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!confirmOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmOpen]);

  const handleConfirmReset = () => {
    onResetMockData();
    setConfirmOpen(false);
  };

  return (
    <>
      {/* Thanh Header chính 56px */}
      <header className="sticky top-0 z-40 h-14 border-b border-stone-200/80 bg-white/95 backdrop-blur-md">
        <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-5">
          {/* Nút menu mobile + Logo thương hiệu */}
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Mở danh sách lớp và điều hướng"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-stone-100 hover:text-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F6E65] text-white shadow-xs">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="truncate text-sm font-bold tracking-tight text-[#1E293B] sm:text-[15px]">
                Trợ lý chấm bài
              </span>
            </div>
          </div>

          {/* Công cụ bên phải: Chia đôi 2 vai + Ví + Vai trò */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              data-testid="toggle-split-view"
              aria-pressed={isSplitViewOpen}
              aria-label="Chia đôi 2 vai"
              onClick={onToggleSplitView}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 sm:px-3 cursor-pointer ${
                isSplitViewOpen
                  ? 'bg-[#1F6E65] text-white shadow-xs hover:bg-[#185850]'
                  : 'bg-white text-slate-700 ring-1 ring-stone-200/90 hover:bg-[#FAF9F6] hover:text-[#1E293B]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Chia đôi 2 vai</span>
            </button>

            <span
              title="Số dư ví"
              className="hidden items-center gap-1.5 rounded-full bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-600 ring-1 ring-stone-200/80 md:inline-flex"
            >
              <Wallet className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
              <span>17.928đ</span>
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                activeRole === 'teacher'
                  ? 'bg-[#E6F4F1] text-[#1F6E65]'
                  : 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-amber-200/80'
              }`}
            >
              {activeRole === 'teacher' ? (
                <>
                  <Users className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Giáo viên</span>
                </>
              ) : (
                <>
                  <UserCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Phụ huynh</span>
                </>
              )}
            </span>
          </div>
        </div>
      </header>

      {/* Dải thông báo giả lập + đặt lại mẫu gọn ở góc dưới phải (desktop) */}
      <div
        data-testid="demo-corner-badge"
        className="hidden lg:flex fixed bottom-3 right-3 z-40 items-center justify-between gap-2.5 rounded-full border border-[#EFE7D6] bg-[#FBF8F1]/95 px-3 py-1 text-[11px] font-medium text-[#8A5A12] shadow-sm backdrop-blur-sm"
      >
        <span className="truncate">Dữ liệu giả lập · Không gửi tin thật</span>
        <span className="h-3 w-px shrink-0 bg-[#E6D9BE]" aria-hidden="true" />
        {confirmOpen ? (
          <div
            role="dialog"
            aria-label="Xác nhận đặt lại dữ liệu mẫu"
            className="flex shrink-0 items-center gap-1"
          >
            <button
              type="button"
              onClick={handleConfirmReset}
              className="rounded-full bg-[#1F6E65] px-2 py-0.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#185850] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              Xác nhận
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="rounded-full px-2 py-0.5 text-[11px] font-medium text-[#8A5A12] transition-colors hover:bg-[#EFE7D6]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              Hủy
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            aria-label="Đặt lại dữ liệu mẫu"
            className="inline-flex shrink-0 items-center gap-1 font-semibold underline decoration-[#8A5A12]/50 underline-offset-2 transition-colors hover:text-[#6B440C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Đặt lại mẫu</span>
          </button>
        )}
      </div>
    </>
  );
}
