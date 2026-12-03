import { useState } from 'react';
import { ClipboardCheck, RotateCcw, UserCheck, Users } from 'lucide-react';

interface HeaderBarProps {
  activeRole: 'teacher' | 'parent';
  onResetMockData: () => void;
}

export function HeaderBar({ activeRole, onResetMockData }: HeaderBarProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirmReset = () => {
    onResetMockData();
    setConfirmOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E2D6] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1F6E65] text-white shadow-xs sm:h-10 sm:w-10">
            <ClipboardCheck className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-[#1F2937] sm:text-lg">
              Trợ lý chấm bài
            </h1>
            <p className="text-[11px] text-[#4B5563] sm:text-xs">
              Theo dõi phản hồi phụ huynh · Chế độ mô phỏng cục bộ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:px-3 sm:py-1.5 sm:text-xs ${
              activeRole === 'teacher'
                ? 'border border-[#E6E2D6] bg-[#F7F5EE] text-[#1F6E65]'
                : 'border border-amber-200 bg-[#FFFBEB] text-[#B45309]'
            }`}
          >
            {activeRole === 'teacher' ? (
              <>
                <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Giáo viên</span>
              </>
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Mô phỏng Phụ huynh</span>
              </>
            )}
          </span>

          {confirmOpen ? (
            <div
              role="dialog"
              aria-label="Xác nhận khôi phục dữ liệu mẫu"
              className="flex items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] p-1"
            >
              <span className="hidden px-2 text-xs font-medium text-[#1F2937] sm:inline">
                Khôi phục dữ liệu mẫu?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[34px] rounded-lg bg-[#1F6E65] px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
              >
                Xác nhận reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[34px] rounded-lg border border-[#E6E2D6] bg-white px-2.5 py-1 text-xs font-medium text-[#4B5563] transition-colors hover:bg-gray-50 cursor-pointer"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#F7F5EE] sm:min-h-[40px] sm:px-3 sm:py-2 sm:text-sm cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#1F6E65] sm:h-4 sm:w-4" aria-hidden="true" />
              <span>Reset dữ liệu mẫu</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
