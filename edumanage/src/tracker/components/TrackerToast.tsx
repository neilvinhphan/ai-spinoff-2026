import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useTracker } from '../TrackerContext';

export function TrackerToast() {
  const { toasts, dismissToast } = useTracker();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success' ? CheckCircle2 : toast.type === 'warning' ? AlertTriangle : Info;
        const bar =
          toast.type === 'success'
            ? 'bg-[#16A34A]'
            : toast.type === 'warning'
            ? 'bg-[#F59E0B]'
            : 'bg-[#2563EB]';
        const iconColor =
          toast.type === 'success'
            ? 'text-[#16A34A]'
            : toast.type === 'warning'
            ? 'text-[#F59E0B]'
            : 'text-[#2563EB]';

        return (
          <div
            key={toast.id}
            role="status"
            className="edu-card edu-modal-enter relative flex items-start gap-3 overflow-hidden p-3.5 pl-4 shadow-lg"
          >
            <span className={`absolute inset-y-0 left-0 w-1 ${bar}`} aria-hidden="true" />
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#0F172A]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Đóng thông báo"
              className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
