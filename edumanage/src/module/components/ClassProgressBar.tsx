import type { ClassFilter, ClassMetric } from '../types';

interface ClassProgressBarProps {
  classMetrics: readonly ClassMetric[];
  totalStudents: number;
  selectedClass: ClassFilter;
  onSelectClass: (classFilter: ClassFilter) => void;
}

export function ClassProgressBar({
  classMetrics,
  totalStudents,
  selectedClass,
  onSelectClass,
}: ClassProgressBarProps) {
  return (
    <section
      aria-label="Thống kê tỷ lệ xác nhận theo lớp"
      className="ed-card flex flex-col justify-between gap-4 p-4 lg:flex-row lg:items-center lg:px-5 lg:py-4"
    >
      {/* Left: Class selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[13px] font-semibold text-[#0F172A]">
          Phạm vi lớp:
        </span>
        <div
          role="tablist"
          aria-label="Chọn lớp theo dõi"
          className="inline-flex flex-wrap items-center gap-1 rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedClass === 'ALL'}
            onClick={() => onSelectClass('ALL')}
            className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
              selectedClass === 'ALL'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#334155] hover:bg-white hover:text-[#0F172A]'
            }`}
          >
            Tất cả lớp <span className="tabular-nums opacity-85">({totalStudents})</span>
          </button>

          {classMetrics.map((item) => {
            const active = selectedClass === item.className;
            return (
              <button
                key={item.className}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectClass(item.className)}
                className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#334155] hover:bg-white hover:text-[#0F172A]'
                }`}
              >
                Lớp {item.className}{' '}
                <span className="tabular-nums opacity-85">({item.totalStudents})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Side-by-side compact confirmation rate comparison bars */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[440px]">
        {classMetrics.map((item) => {
          const isSelected = selectedClass === item.className;
          return (
            <button
              key={item.className}
              type="button"
              onClick={() =>
                onSelectClass(isSelected ? 'ALL' : item.className)
              }
              className={`cursor-pointer rounded-[6px] border px-3 py-2 text-left transition-colors ${
                isSelected
                  ? 'border-[#2563EB] bg-[#EFF6FF]/40'
                  : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="font-semibold text-[#0F172A]">
                  Lớp {item.className}
                </span>
                <span className="tabular-nums font-semibold text-[#0F172A]">
                  {item.confirmationRate}%{' '}
                  <span className="font-normal text-[#64748B]">
                    ({item.confirmedCount}/{item.createdTotal} đã tạo)
                  </span>
                </span>
              </div>

              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${item.confirmationRate}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
