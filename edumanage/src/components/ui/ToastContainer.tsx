import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useEduManage } from '../../store/EduManageContext';

const ICON_MAP = {
  success: { Icon: CheckCircle2, color: 'text-[#16A34A]', bar: 'bg-[#16A34A]' },
  info: { Icon: Info, color: 'text-[#2563EB]', bar: 'bg-[#2563EB]' },
  warning: { Icon: AlertTriangle, color: 'text-[#F59E0B]', bar: 'bg-[#F59E0B]' },
  error: { Icon: XCircle, color: 'text-[#EF4444]', bar: 'bg-[#EF4444]' },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useEduManage();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Thông báo trạng thái"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const { Icon, color, bar } = ICON_MAP[toast.type];
        return (
          <div
            key={toast.id}
            role="status"
            className="edu-card relative flex items-start gap-3 overflow-hidden p-3.5 pl-4 shadow-md"
          >
            <span className={`absolute inset-y-0 left-0 w-1 ${bar}`} aria-hidden="true" />
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${color}`} aria-hidden="true" />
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
              className="rounded-md p-1 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
