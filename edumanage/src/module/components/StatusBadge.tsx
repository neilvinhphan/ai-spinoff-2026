import { STATUS_CONFIG } from '../seedData';
import type { SlipStatus } from '../types';

interface StatusBadgeProps {
  status: SlipStatus;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const meta = STATUS_CONFIG[status];

  return (
    <span
      className="inline-flex items-center gap-2 text-[13px] font-medium leading-none whitespace-nowrap"
      style={{ color: meta.textHex }}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: meta.dotHex }}
        aria-hidden="true"
      />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}
