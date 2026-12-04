import { CheckCircle2, X } from 'lucide-react';
import type { ToastItem } from '../types';

interface ToastStackProps {
  toasts: readonly ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-[390px]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="ed-enter pointer-events-auto flex items-start justify-between gap-3 rounded-lg border border-[#0F172A] bg-[#0F172A] px-4 py-3 text-white shadow-lg"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold leading-snug text-white">
                {toast.message}
              </p>
              {toast.detail ? (
                <p className="mt-0.5 text-[13px] leading-snug text-[#CBD5E1]">
                  {toast.detail}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Đóng thông báo"
            className="shrink-0 rounded p-1 text-[#94A3B8] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
