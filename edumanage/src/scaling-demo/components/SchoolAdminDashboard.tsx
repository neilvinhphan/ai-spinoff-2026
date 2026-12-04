import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  GitBranch,
  Info,
} from 'lucide-react';
import { ModalShell } from '../../module/components/ModalShell';
import { ORGANIZATION_META } from '../mockScalingData';
import type { ComputedClassSummary, ComputedUnitSummary } from '../types';

interface SchoolAdminDashboardProps {
  unitSummaries: readonly ComputedUnitSummary[];
  classSummaries: readonly ComputedClassSummary[];
  orgMetrics: {
    totalClasses: number;
    totalUnits: number;
    totalStudents: number;
    createdSlips: number;
    confirmedSlips: number;
    pendingSlips: number;
    notCreatedSlips: number;
    confirmationRate: number;
    attentionClassCount: number;
  };
  onOpenHomeroom10A1: () => void;
}

export function SchoolAdminDashboard({
  unitSummaries,
  classSummaries,
  orgMetrics,
  onOpenHomeroom10A1,
}: SchoolAdminDashboardProps) {
  const [selectedUnitId, setSelectedUnitId] = useState<string>('ALL');
  const [onlyAttention, setOnlyAttention] = useState(false);
  const [showFormulaTip, setShowFormulaTip] = useState(false);
  const [hierarchyOpen, setHierarchyOpen] = useState(false);
  const [selectedClassDetail, setSelectedClassDetail] =
    useState<ComputedClassSummary | null>(null);

  const visibleClasses = useMemo(() => {
    return classSummaries.filter((item) => {
      if (selectedUnitId !== 'ALL' && item.unit.id !== selectedUnitId) return false;
      if (onlyAttention && !item.needsAttention) return false;
      return true;
    });
  }, [classSummaries, selectedUnitId, onlyAttention]);

  return (
    <>
      <div className="space-y-6">
        {/* Clean Editorial Title Row */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-1 text-[13px] text-[#64748B]">
              <span>Bản mở rộng quy mô</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" aria-hidden="true" />
              <span>Trường học và Trung tâm</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" aria-hidden="true" />
              <span className="font-medium text-[#2563EB]">
                Khối, Cơ sở và Lớp học
              </span>
            </div>
            <h1 className="font-display mt-1.5 text-[26px] font-extrabold tracking-tight text-[#0F172A]">
              {ORGANIZATION_META.name}
            </h1>
          </div>

          <p className="text-[13px] text-[#64748B]">
            Đợt chấm Giữa kỳ 1, Năm học 2025 – 2026
          </p>
        </div>

        {/* 7 + 5 Executive Overview Band */}
        <section
          aria-label="Tổng quan toàn hệ thống trường và trung tâm"
          className="grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          {/* Left 7 columns: Overall System Rate + 3-Unit Comparison Bars */}
          <div className="ed-card relative flex flex-col justify-between p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Tỷ lệ xác nhận toàn trường và trung tâm
                </span>
                <button
                  type="button"
                  aria-label="Giải thích công thức tỷ lệ xác nhận toàn hệ thống"
                  onClick={() => setShowFormulaTip((prev) => !prev)}
                  onMouseEnter={() => setShowFormulaTip(true)}
                  onMouseLeave={() => setShowFormulaTip(false)}
                  className="rounded p-1 text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
                >
                  <Info className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <span className="font-display tabular-nums text-[38px] font-extrabold tracking-tight text-[#0F172A] leading-none">
                  {orgMetrics.confirmationRate}%
                </span>
                <span className="tabular-nums text-[14px] text-[#475569]">
                  {orgMetrics.confirmedSlips} trên {orgMetrics.createdSlips} phiếu đã tạo
                </span>
              </div>

              {showFormulaTip ? (
                <div
                  role="tooltip"
                  className="absolute top-12 right-5 z-30 w-[300px] rounded-lg border border-[#0F172A] bg-[#0F172A] p-3.5 text-[13px] leading-relaxed text-white shadow-lg"
                >
                  Tỷ lệ xác nhận bằng{' '}
                  <strong className="font-semibold">
                    tổng phiếu đã xác nhận chia tổng phiếu đã tạo
                  </strong>{' '}
                  (không cộng {orgMetrics.notCreatedSlips} phiếu chưa tạo). Đây{' '}
                  <strong className="font-semibold">không phải</strong> tỷ lệ đã gửi hay đã đọc.
                </div>
              ) : null}
            </div>

            {/* 3-Unit Bird's-Eye Comparison Bars */}
            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E5E7EB] pt-4 sm:grid-cols-3">
              {unitSummaries.map((u) => {
                const active = selectedUnitId === u.unit.id;
                return (
                  <button
                    key={u.unit.id}
                    type="button"
                    onClick={() =>
                      setSelectedUnitId(active ? 'ALL' : u.unit.id)
                    }
                    className="block w-full cursor-pointer text-left group"
                  >
                    <div className="flex items-baseline justify-between gap-2 text-[13px]">
                      <span
                        className={`font-medium ${
                          active
                            ? 'text-[#2563EB]'
                            : 'text-[#0F172A] group-hover:text-[#2563EB]'
                        }`}
                      >
                        {u.unit.shortLabel}
                      </span>
                      <span className="tabular-nums font-semibold text-[#0F172A]">
                        {u.confirmationRate}%
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                        style={{ width: `${u.confirmationRate}%` }}
                      />
                    </div>
                    <div className="tabular-nums mt-1.5 text-[13px] text-[#64748B]">
                      {u.classCount} lớp, {u.totalStudents} học sinh
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 columns: Attention Classes + Org Hierarchy Trigger */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <button
              type="button"
              data-active={onlyAttention}
              onClick={() => setOnlyAttention((prev) => !prev)}
              className="ed-interactive-tile flex cursor-pointer items-center justify-between gap-4 p-5 text-left"
            >
              <div>
                <span className="text-[13px] font-medium text-[#64748B]">
                  Lớp cần Ban Giám hiệu chú ý
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display tabular-nums text-[28px] font-extrabold tracking-tight text-[#B45309] leading-none">
                    {orgMetrics.attentionClassCount}
                  </span>
                  <span className="tabular-nums text-[14px] font-medium text-[#0F172A]">
                    trên {orgMetrics.totalClasses} lớp dưới 60%
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-[#2563EB]">
                  {onlyAttention
                    ? 'Đang lọc các lớp cần đôn đốc'
                    : 'Bấm lọc nhanh các lớp cần chú ý'}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[#0F172A]">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>

            <div className="ed-card flex flex-1 flex-col justify-between p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[13px] font-medium text-[#64748B]">
                    Quy mô đang vận hành
                  </span>
                  <div className="font-display tabular-nums mt-1 text-[22px] font-bold text-[#0F172A]">
                    {orgMetrics.totalClasses} lớp học, {orgMetrics.totalStudents} học sinh mẫu
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E5E7EB] pt-3">
                <span className="tabular-nums text-[13px] text-[#64748B]">
                  {orgMetrics.totalUnits} khối và cơ sở liên kết
                </span>
                <button
                  type="button"
                  onClick={() => setHierarchyOpen(true)}
                  className="ed-btn-secondary !min-h-[34px]"
                >
                  <GitBranch className="h-3.5 w-3.5 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
                  <span>Xem sơ đồ phân cấp</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Clean 7-Class Executive Table */}
        <section
          aria-label="Danh sách tổng hợp các lớp theo khối và cơ sở"
          className="ed-card overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedUnitId('ALL')}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                  selectedUnitId === 'ALL'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                }`}
              >
                Tất cả đơn vị ({classSummaries.length})
              </button>

              {unitSummaries.map((u) => {
                const active = selectedUnitId === u.unit.id;
                return (
                  <button
                    key={u.unit.id}
                    type="button"
                    onClick={() => setSelectedUnitId(u.unit.id)}
                    className={`cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                      active
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                    }`}
                  >
                    {u.unit.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={onlyAttention}
              onClick={() => setOnlyAttention((prev) => !prev)}
              className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                onlyAttention
                  ? 'border-[#B45309] bg-[#FFFBEB] text-[#B45309]'
                  : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]'
              }`}
            >
              Chỉ lớp cần chú ý ({orgMetrics.attentionClassCount})
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[13px] font-medium text-[#64748B]">
                  <th className="py-3 pr-3 pl-5 whitespace-nowrap">Lớp học</th>
                  <th className="px-3 py-3 whitespace-nowrap">Giáo viên phụ trách</th>
                  <th className="px-3 py-3 whitespace-nowrap">Phiếu đã tạo</th>
                  <th className="px-3 py-3 whitespace-nowrap">Tỷ lệ xác nhận</th>
                  <th className="py-3 pr-5 pl-3 text-right whitespace-nowrap">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {visibleClasses.map((item) => (
                  <tr
                    key={item.classInfo.id}
                    onClick={() => setSelectedClassDetail(item)}
                    className="cursor-pointer transition-colors hover:bg-[#F8FAFC]"
                  >
                    <td className="py-3.5 pr-3 pl-5 align-middle whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            item.needsAttention ? 'bg-[#D97706]' : 'bg-[#16A34A]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-[#0F172A]">
                          {item.classInfo.name}
                        </span>
                      </div>
                      <div className="tabular-nums mt-0.5 pl-4 text-[13px] text-[#64748B]">
                        {item.unit.shortLabel}, {item.classInfo.studentCount} học sinh
                      </div>
                    </td>

                    <td className="px-3 py-3.5 align-middle text-[13px] text-[#334155] whitespace-nowrap">
                      {item.classInfo.homeroomTeacherName}
                    </td>

                    <td className="tabular-nums px-3 py-3.5 align-middle text-[13px] text-[#334155] whitespace-nowrap">
                      <span className="font-medium text-[#0F172A]">
                        {item.confirmedSlips}/{item.createdSlips}
                      </span>{' '}
                      <span className="text-[#64748B]">
                        ({item.pendingSlips} chờ xác nhận)
                      </span>
                    </td>

                    <td className="px-3 py-3.5 align-middle whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="h-1.5 w-20 overflow-hidden rounded-full bg-[#F1F5F9]"
                          aria-hidden="true"
                        >
                          <div
                            className={`h-full rounded-full ${
                              item.needsAttention ? 'bg-[#D97706]' : 'bg-[#2563EB]'
                            }`}
                            style={{ width: `${item.confirmationRate}%` }}
                          />
                        </div>
                        <span
                          className={`tabular-nums text-[14px] font-semibold ${
                            item.needsAttention ? 'text-[#B45309]' : 'text-[#0F172A]'
                          }`}
                        >
                          {item.confirmationRate}%
                        </span>
                      </div>
                    </td>

                    <td
                      className="py-3.5 pr-5 pl-3 text-right align-middle whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.classInfo.hasDetailedRoster ? (
                        <button
                          type="button"
                          onClick={onOpenHomeroom10A1}
                          className="ed-link-action font-semibold text-[#2563EB]"
                        >
                          <span>Mở lớp chủ nhiệm</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedClassDetail(item)}
                          className="ed-link-action"
                        >
                          Chi tiết
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] bg-[#F8F9FB] px-5 py-2.5 text-[13px] text-[#64748B]">
            <span>
              Lưu ý: Đã tạo phiếu không đồng nghĩa với đã gửi, đã nhận hay đã đọc. Số liệu Lớp 10A1 đồng bộ trực tiếp từ góc nhìn Giáo viên chủ nhiệm.
            </span>
            <span className="tabular-nums">
              Hiển thị {visibleClasses.length} trên {classSummaries.length} lớp
            </span>
          </div>
        </section>
      </div>

      {/* Pop-up 1: Org Hierarchy Tree */}
      <ModalShell
        isOpen={hierarchyOpen}
        onClose={() => setHierarchyOpen(false)}
        title="Sơ đồ phân cấp quy mô Trường học và Trung tâm"
        subtitle="Minh họa tổ chức dữ liệu ba tầng: Hệ thống, Khối hoặc Cơ sở, và từng Lớp học."
        maxWidthClass="max-w-[760px]"
        footer={
          <>
            <span className="text-[13px] text-[#64748B]">
              Bấm vào Lớp 10A1 để chuyển sang góc nhìn Giáo viên chủ nhiệm.
            </span>
            <button
              type="button"
              onClick={() => setHierarchyOpen(false)}
              className="ed-btn-secondary"
            >
              Đóng
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-[#0F172A] bg-[#0F172A] px-4 py-3.5 text-white">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-[15px] font-bold">
                  {ORGANIZATION_META.name}
                </div>
                <div className="tabular-nums mt-0.5 text-[13px] text-[#CBD5E1]">
                  {orgMetrics.totalUnits} đơn vị, {orgMetrics.totalClasses} lớp học,{' '}
                  {orgMetrics.totalStudents} học sinh mẫu
                </div>
              </div>
              <span className="font-display tabular-nums text-[20px] font-extrabold">
                {orgMetrics.confirmationRate}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {unitSummaries.map((unitItem) => {
              const unitClasses = classSummaries.filter(
                (c) => c.unit.id === unitItem.unit.id,
              );
              return (
                <div
                  key={unitItem.unit.id}
                  className="rounded-lg border border-[#E5E7EB] p-4"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-[14px] font-bold text-[#0F172A]">
                      {unitItem.unit.shortLabel}
                    </h3>
                    <span className="font-display tabular-nums text-[15px] font-bold text-[#0F172A]">
                      {unitItem.confirmationRate}%
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13px] text-[#64748B]">
                    {unitItem.unit.campusLabel}
                  </p>

                  <div className="mt-3 space-y-1 border-t border-[#E5E7EB] pt-2.5">
                    {unitClasses.map((cls) => (
                      <button
                        key={cls.classInfo.id}
                        type="button"
                        onClick={() => {
                          setHierarchyOpen(false);
                          if (cls.classInfo.hasDetailedRoster) {
                            onOpenHomeroom10A1();
                          } else {
                            setSelectedClassDetail(cls);
                          }
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded px-2 py-1.5 text-[13px] hover:bg-[#F1F5F9]"
                      >
                        <span className="flex items-center gap-2 font-medium text-[#0F172A]">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              cls.needsAttention ? 'bg-[#D97706]' : 'bg-[#16A34A]'
                            }`}
                            aria-hidden="true"
                          />
                          {cls.classInfo.name}
                        </span>
                        <span className="tabular-nums font-semibold text-[#334155]">
                          {cls.confirmationRate}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ModalShell>

      {/* Pop-up 2: Individual Class Summary */}
      <ModalShell
        isOpen={Boolean(selectedClassDetail)}
        onClose={() => setSelectedClassDetail(null)}
        title={selectedClassDetail?.classInfo.name ?? ''}
        subtitle={
          selectedClassDetail
            ? `${selectedClassDetail.unit.shortLabel}, ${selectedClassDetail.classInfo.homeroomTeacherName}`
            : undefined
        }
        maxWidthClass="max-w-[500px]"
        footer={
          <>
            {selectedClassDetail?.classInfo.hasDetailedRoster ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedClassDetail(null);
                  onOpenHomeroom10A1();
                }}
                className="ed-btn-primary"
              >
                <span>Mở góc nhìn Giáo viên chủ nhiệm</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : (
              <span className="text-[13px] text-[#64748B]">
                Dữ liệu tổng hợp mẫu cho bản trình diễn quy mô
              </span>
            )}
            <button
              type="button"
              onClick={() => setSelectedClassDetail(null)}
              className="ed-btn-secondary"
            >
              Đóng
            </button>
          </>
        }
      >
        {selectedClassDetail ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 border-b border-[#E5E7EB] pb-4 text-center">
              <div>
                <div className="text-[13px] text-[#64748B]">Tỷ lệ xác nhận</div>
                <div className="font-display tabular-nums mt-1 text-[24px] font-extrabold text-[#0F172A]">
                  {selectedClassDetail.confirmationRate}%
                </div>
              </div>
              <div>
                <div className="text-[13px] text-[#64748B]">Chưa xác nhận</div>
                <div className="font-display tabular-nums mt-1 text-[24px] font-extrabold text-[#B45309]">
                  {selectedClassDetail.pendingSlips}
                </div>
              </div>
              <div>
                <div className="text-[13px] text-[#64748B]">Chưa tạo phiếu</div>
                <div className="font-display tabular-nums mt-1 text-[24px] font-extrabold text-[#64748B]">
                  {selectedClassDetail.notCreatedSlips}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-[13px] text-[#334155]">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Sĩ số và số lớp bộ môn</span>
                <span className="tabular-nums font-medium text-[#0F172A]">
                  {selectedClassDetail.classInfo.studentCount} học sinh,{' '}
                  {selectedClassDetail.classInfo.subjectCount} môn
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Tiến độ phiếu đã tạo</span>
                <span className="tabular-nums font-medium text-[#0F172A]">
                  {selectedClassDetail.confirmedSlips} đã xác nhận trên{' '}
                  {selectedClassDetail.createdSlips} phiếu
                </span>
              </div>
            </div>

            {selectedClassDetail.attentionReason ? (
              <div className="border-l-2 border-[#D97706] pl-4 text-[13px] text-[#334155]">
                <div className="font-semibold text-[#B45309]">Lý do cần chú ý</div>
                <p className="mt-0.5">{selectedClassDetail.attentionReason.replace(' · ', ', ')}</p>
              </div>
            ) : (
              <div className="border-l-2 border-[#16A34A] pl-4 text-[13px] text-[#15803D]">
                Tiến độ xác nhận của phụ huynh đang ở mức ổn định (từ 60% trở lên).
              </div>
            )}
          </div>
        ) : null}
      </ModalShell>
    </>
  );
}
