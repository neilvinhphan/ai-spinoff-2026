import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FilePlus2,
  FileQuestion,
  MessageSquareText,
} from 'lucide-react';
import type { SlipStatus, StudentSlip } from '../types/tracker';

interface StudentTableProps {
  slips: StudentSlip[];
  highlightedStudentId: string | null;
  onOpenParentView: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onViewMessage: (slip: StudentSlip) => void;
  onResetFilters: () => void;
}

const STATUS_BADGE_MAP: Record<
  SlipStatus,
  {
    label: string;
    className: string;
    Icon: typeof CheckCircle2;
  }
> = {
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]',
    Icon: CheckCircle2,
  },
  CREATED_PENDING: {
    label: 'Chờ xác nhận',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
    Icon: Clock,
  },
  NOT_CREATED: {
    label: 'Chưa tạo phiếu',
    className: 'border-[#E5E7EB] bg-[#F3F4F6] text-[#4B5563]',
    Icon: FileQuestion,
  },
};

function StatusBadge({ status }: { status: SlipStatus }) {
  const config = STATUS_BADGE_MAP[status];
  const Icon = config.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${config.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}

function MessagePreview({ slip }: { slip: StudentSlip }) {
  if (slip.status === 'CONFIRMED') {
    return (
      <div className="space-y-1">
        <p className="line-clamp-2 text-sm text-[#1F2937]">
          {slip.parentMessage
            ? `“${slip.parentMessage}”`
            : 'Phụ huynh đã xác nhận (không kèm lời nhắn).'}
        </p>
        {slip.confirmedAt ? (
          <p className="text-xs text-[#047857]">Xác nhận lúc {slip.confirmedAt}</p>
        ) : null}
      </div>
    );
  }

  if (slip.status === 'CREATED_PENDING') {
    return (
      <div className="space-y-1">
        <p className="text-sm text-[#4B5563]">Chưa có phản hồi từ phụ huynh</p>
        {slip.createdAt ? (
          <p className="text-xs text-[#B45309]">Đã tạo phiếu lúc {slip.createdAt}</p>
        ) : null}
      </div>
    );
  }

  return <p className="text-sm text-[#4B5563]">Chưa phát sinh phiếu kết quả</p>;
}

function SlipActions({
  slip,
  onOpenParentView,
  onCreateMockSlip,
  onViewMessage,
  fullWidth = false,
}: {
  slip: StudentSlip;
  onOpenParentView: (studentId: string) => void;
  onCreateMockSlip: (studentId: string) => void;
  onViewMessage: (slip: StudentSlip) => void;
  fullWidth?: boolean;
}) {
  const widthClass = fullWidth ? 'w-full justify-center' : '';

  if (slip.status === 'CREATED_PENDING') {
    return (
      <button
        type="button"
        onClick={() => onOpenParentView(slip.id)}
        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer ${widthClass}`}
      >
        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Mở màn hình Phụ huynh</span>
      </button>
    );
  }

  if (slip.status === 'NOT_CREATED') {
    return (
      <button
        type="button"
        onClick={() => onCreateMockSlip(slip.id)}
        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1F6E65] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F6E65] transition-colors hover:bg-[#1F6E65]/5 cursor-pointer ${widthClass}`}
      >
        <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Tạo phiếu mẫu</span>
      </button>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${fullWidth ? 'w-full' : ''}`}>
      <button
        type="button"
        onClick={() => onViewMessage(slip)}
        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs font-semibold text-[#1F2937] transition-colors hover:border-[#1F6E65]/40 hover:bg-[#EFECE2] cursor-pointer ${
          fullWidth ? 'flex-1 justify-center' : ''
        }`}
      >
        <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
        <span>Xem lời nhắn</span>
      </button>
      <button
        type="button"
        onClick={() => onOpenParentView(slip.id)}
        className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#E6E2D6] bg-white px-3 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:bg-gray-50 cursor-pointer"
      >
        <span>Xem phiếu</span>
      </button>
    </div>
  );
}

export function StudentTable({
  slips,
  highlightedStudentId,
  onOpenParentView,
  onCreateMockSlip,
  onViewMessage,
  onResetFilters,
}: StudentTableProps) {
  if (slips.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E6E2D6] bg-white px-6 py-10 text-center">
        <p className="text-sm font-medium text-[#1F2937]">
          Không có học sinh nào khớp với bộ lọc hiện tại.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-3 inline-flex min-h-[40px] items-center rounded-xl bg-[#1F6E65] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
        >
          Xem tất cả học sinh
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Dạng bảng sạch cho tablet / desktop */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white shadow-xs md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E6E2D6] bg-[#F7F5EE]/70 text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
              <th className="px-5 py-3.5">Học sinh</th>
              <th className="px-4 py-3.5">Trạng thái</th>
              <th className="px-4 py-3.5">Lời nhắn phụ huynh</th>
              <th className="px-5 py-3.5 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2D6]">
            {slips.map((slip) => {
              const isHighlighted = slip.id === highlightedStudentId;
              return (
                <tr
                  key={slip.id}
                  data-testid={`student-row-${slip.id}`}
                  className={`transition-colors ${
                    isHighlighted ? 'animate-tlcb-highlight' : 'hover:bg-[#F7F5EE]/40'
                  }`}
                >
                  <td className="px-5 py-4 align-top">
                    <div className="font-semibold text-[#1F2937]">{slip.studentName}</div>
                    <div className="mt-0.5 text-xs text-[#4B5563]">
                      Mã: {slip.studentCode} · {slip.parentName}
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <StatusBadge status={slip.status} />
                  </td>
                  <td className="max-w-md px-4 py-4 align-top">
                    <MessagePreview slip={slip} />
                  </td>
                  <td className="px-5 py-4 text-right align-top">
                    <div className="inline-flex justify-end">
                      <SlipActions
                        slip={slip}
                        onOpenParentView={onOpenParentView}
                        onCreateMockSlip={onCreateMockSlip}
                        onViewMessage={onViewMessage}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Dạng thẻ dọc mobile-first */}
      <div className="space-y-3 md:hidden">
        {slips.map((slip) => {
          const isHighlighted = slip.id === highlightedStudentId;
          return (
            <article
              key={slip.id}
              data-testid={`student-card-${slip.id}`}
              className={`rounded-2xl border border-[#E6E2D6] bg-white p-4 shadow-xs ${
                isHighlighted ? 'animate-tlcb-highlight' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[#1F2937]">{slip.studentName}</h3>
                  <p className="mt-0.5 text-xs text-[#4B5563]">
                    Mã: {slip.studentCode} · {slip.parentName}
                  </p>
                </div>
                <StatusBadge status={slip.status} />
              </div>

              <div className="mt-3 rounded-xl border border-[#E6E2D6]/70 bg-[#F7F5EE]/50 p-3">
                <MessagePreview slip={slip} />
              </div>

              <div className="mt-3">
                <SlipActions
                  slip={slip}
                  onOpenParentView={onOpenParentView}
                  onCreateMockSlip={onCreateMockSlip}
                  onViewMessage={onViewMessage}
                  fullWidth
                />
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
