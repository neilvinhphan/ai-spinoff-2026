import { X } from 'lucide-react';
import { useTracker } from '../TrackerContext';

export function TrackerToast() {
  const { toasts, dismissToast } = useTracker();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="ts-enter flex items-start justify-between gap-3 rounded-lg border border-[#1C1917] bg-[#1C1917] px-4 py-3 text-[#FAF9F6] shadow-lg"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium leading-snug">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-[13px] leading-snug text-[#D6D3D1]">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Đóng thông báo"
            className="mt-0.5 rounded p-1 text-[#A8A29E] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
