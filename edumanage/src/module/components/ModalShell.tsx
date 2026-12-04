import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
  children: ReactNode;
}

export function ModalShell({
  isOpen,
  onClose,
  title,
  subtitle,
  headerRight,
  footer,
  maxWidthClass = 'max-w-[620px]',
  children,
}: ModalShellProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      {/* Calm backdrop */}
      <div
        className="fixed inset-0 bg-[#111827]/40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Crisp centered Pop-up sheet */}
      <div
        className={`ed-modal-enter relative z-10 flex max-h-[88vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-[10px] border border-[#E5E7EB] bg-[#FFFFFF] shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold tracking-tight text-[#111827]">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-[13px] text-[#6B7280]">{subtitle}</p>
            ) : null}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerRight}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ"
              className="rounded-md p-1.5 text-[#6B7280] hover:bg-[#F4F4F5] hover:text-[#111827] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

        {footer ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] bg-[#FAFAFA] px-5 py-3.5 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
