import type { SlipFeedbackStatus } from '../types';

export const STATUS_META: Record<
  SlipFeedbackStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  RESOLVED: {
    label: 'Đã giải quyết',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#16A34A]',
    dotClass: 'bg-[#16A34A]',
  },
  REPLIED: {
    label: 'Đã phản hồi',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#16A34A]',
    dotClass: 'bg-[#16A34A]',
  },
  VIEWED_NO_REPLY: {
    label: 'Đã xem (chưa trả lời)',
    badgeClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
    dotClass: 'bg-[#F59E0B]',
  },
  UNVIEWED_OVERDUE: {
    label: 'Chưa xem (>48h)',
    badgeClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#EF4444]',
    dotClass: 'bg-[#EF4444]',
  },
  NEEDS_ACTION: {
    label: 'Cần GV xử lý',
    badgeClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#EF4444]',
    dotClass: 'bg-[#EF4444]',
  },
  NOT_SENT: {
    label: 'Chưa gửi',
    badgeClass: 'border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]',
    dotClass: 'bg-[#64748B]',
  },
};

export function formatShortTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
}
