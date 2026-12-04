import { useState } from 'react';
import { ArrowUpRight, Info } from 'lucide-react';
import type { ClassFilter, ClassMetric, KpiMetrics, StatusFilter } from '../types';

interface KpiStripProps {
  kpi: KpiMetrics;
  classMetrics: readonly ClassMetric[];
  selectedClass: ClassFilter;
  onSelectClass: (classFilter: ClassFilter) => void;
  activeFilter: StatusFilter;
  onSelectFilter: (status: StatusFilter) => void;
  onOpenClassCompare: () => void;
}

function formatDurationVietnamese(minutes: number): string {
  if (minutes < 60) return `${minutes} phút`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} giờ` : `${h} giờ ${m} phút`;
}

export function KpiStrip({
  kpi,
  classMetrics,
  selectedClass,
  onSelectClass,
  activeFilter,
  onSelectFilter,
  onOpenClassCompare,
}: KpiStripProps) {
  const [showRateTip, setShowRateTip] = useState(false);

  const toggleFilter = (target: StatusFilter) => {
    onSelectFilter(activeFilter === target ? 'ALL' : target);
  };

  const total = Math.max(kpi.totalStudents, 1);
  const confirmedPct = (kpi.confirmedCount / total) * 100;
  const pendingPct = (kpi.pendingCount / total) * 100;
  const notCreatedPct = (kpi.notCreatedCount / total) * 100;

  return (
    <section
      aria-label="Tổng quan tình trạng phản hồi phụ huynh"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      {/* Left 7 columns: Bird's-eye Confirmation Distribution Card */}
      <div className="ed-card relative flex flex-col justify-between p-5 sm:p-6 lg:col-span-7">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-[#64748B]">
              Tỷ lệ xác nhận trên tổng số phiếu đã tạo
            </span>
            <button
              type="button"
              aria-label="Giải thích công thức tỷ lệ xác nhận"
              onClick={() => setShowRateTip((prev) => !prev)}
              onMouseEnter={() => setShowRateTip(true)}
              onMouseLeave={() => setShowRateTip(false)}
              className="rounded p-1 text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
            >
              <Info className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <span className="font-display tabular-nums text-[38px] font-extrabold tracking-tight text-[#0F172A] leading-none">
              {kpi.confirmationRate}%
            </span>
            <span className="tabular-nums text-[14px] text-[#475569]">
              {kpi.confirmedCount} trên {kpi.createdTotal} phiếu đã tạo
            </span>
          </div>

          {showRateTip ? (
            <div
              role="tooltip"
              className="absolute top-12 right-5 z-30 w-[300px] rounded-lg border border-[#0F172A] bg-[#0F172A] p-3.5 text-[13px] leading-relaxed text-white shadow-lg"
            >
              Công thức: <strong className="font-semibold">Số phiếu đã xác nhận chia số phiếu đã tạo</strong>{' '}
              (không cộng nhóm chưa tạo phiếu). Đây{' '}
              <strong className="font-semibold">không phải</strong> tỷ lệ đã gửi hay đã đọc.
            </div>
          ) : null}

          {/* Visual 3-segment distribution bar */}
          <div
            className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
            role="img"
            aria-label={`Phân bổ ${kpi.confirmedCount} đã xác nhận, ${kpi.pendingCount} chưa xác nhận, ${kpi.notCreatedCount} chưa tạo phiếu`}
          >
            {confirmedPct > 0 ? (
              <div
                className="h-full bg-[#16A34A] transition-all duration-300"
                style={{ width: `${confirmedPct}%` }}
              />
            ) : null}
            {pendingPct > 0 ? (
              <div
                className="h-full bg-[#D97706] transition-all duration-300"
                style={{ width: `${pendingPct}%` }}
              />
            ) : null}
            {notCreatedPct > 0 ? (
              <div
                className="h-full bg-[#CBD5E1] transition-all duration-300"
                style={{ width: `${notCreatedPct}%` }}
              />
            ) : null}
          </div>
        </div>

        {/* Clickable 3-status breakdown legend */}
        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#E5E7EB] pt-4">
          <button
            type="button"
            onClick={() => toggleFilter('CONFIRMED')}
            className={`cursor-pointer rounded-md p-2 text-left transition-colors ${
              activeFilter === 'CONFIRMED'
                ? 'bg-[#F0FDF4]'
                : 'hover:bg-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[13px] text-[#64748B]">
              <span className="h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
              <span>Đã xác nhận</span>
            </div>
            <div className="font-display tabular-nums mt-1 text-[20px] font-bold text-[#0F172A]">
              {kpi.confirmedCount}
            </div>
          </button>

          <button
            type="button"
            onClick={() => toggleFilter('CREATED_PENDING')}
            className={`cursor-pointer rounded-md p-2 text-left transition-colors ${
              activeFilter === 'CREATED_PENDING'
                ? 'bg-[#FFFBEB]'
                : 'hover:bg-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[13px] text-[#64748B]">
              <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
              <span>Chưa xác nhận</span>
            </div>
            <div className="font-display tabular-nums mt-1 text-[20px] font-bold text-[#B45309]">
              {kpi.pendingCount}
            </div>
          </button>

          <button
            type="button"
            onClick={() => toggleFilter('NOT_CREATED')}
            className={`cursor-pointer rounded-md p-2 text-left transition-colors ${
              activeFilter === 'NOT_CREATED'
                ? 'bg-[#F1F5F9]'
                : 'hover:bg-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[13px] text-[#64748B]">
              <span className="h-2 w-2 rounded-full bg-[#94A3B8]" aria-hidden="true" />
              <span>Chưa tạo phiếu</span>
            </div>
            <div className="font-display tabular-nums mt-1 text-[20px] font-bold text-[#0F172A]">
              {kpi.notCreatedCount}
            </div>
          </button>
        </div>
      </div>

      {/* Right 5 columns: Priority Action + Class Overview */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        {/* Priority 1-click filter (< 15s) */}
        <button
          type="button"
          data-active={activeFilter === 'CREATED_PENDING'}
          onClick={() => toggleFilter('CREATED_PENDING')}
          className="ed-interactive-tile flex cursor-pointer items-center justify-between gap-4 p-5 text-left"
        >
          <div>
            <span className="text-[13px] font-medium text-[#64748B]">
              Cần theo dõi ngay
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display tabular-nums text-[28px] font-extrabold tracking-tight text-[#B45309] leading-none">
                {kpi.pendingCount}
              </span>
              <span className="text-[14px] font-medium text-[#0F172A]">
                phiếu chưa xác nhận
              </span>
            </div>
            <p className="mt-1.5 text-[13px] text-[#2563EB]">
              {activeFilter === 'CREATED_PENDING'
                ? 'Đang lọc danh sách chưa phản hồi'
                : 'Bấm lọc nhanh danh sách cần nhắc'}
            </p>
          </div>

          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[#0F172A]">
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </button>

        {/* Class comparison mini overview + time saved */}
        <div className="ed-card flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-[#64748B]">
                Tỷ lệ xác nhận theo lớp
              </span>
              <button
                type="button"
                onClick={onOpenClassCompare}
                className="ed-link-action text-[#2563EB]"
              >
                So sánh chi tiết
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {classMetrics.map((cls) => {
                const active = selectedClass === cls.className;
                return (
                  <button
                    key={cls.className}
                    type="button"
                    onClick={() =>
                      onSelectClass(active ? 'ALL' : cls.className)
                    }
                    className="block w-full cursor-pointer text-left group"
                  >
                    <div className="flex items-center justify-between text-[13px]">
                      <span
                        className={`font-medium ${
                          active ? 'text-[#2563EB]' : 'text-[#0F172A] group-hover:text-[#2563EB]'
                        }`}
                      >
                        Lớp {cls.className}
                      </span>
                      <span className="tabular-nums font-semibold text-[#0F172A]">
                        {cls.confirmationRate}%
                      </span>
                    </div>
                    <div
                      className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                        style={{ width: `${cls.confirmationRate}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="tabular-nums mt-4 border-t border-[#E5E7EB] pt-3 text-[13px] text-[#64748B]">
            Tiết kiệm ước tính{' '}
            <strong className="font-semibold text-[#0F172A]">
              {formatDurationVietnamese(kpi.estimatedMinutesSaved)}
            </strong>{' '}
            so với mốc {formatDurationVietnamese(kpi.manualBenchmarkMinutes)} thủ công.
          </p>
        </div>
      </div>
    </section>
  );
}
