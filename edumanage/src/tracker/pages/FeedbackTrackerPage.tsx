import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  SquareArrowOutUpRight,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GuardrailBox } from '../components/GuardrailBox';
import { useTracker } from '../TrackerContext';
import type { FilterStatus, MessageTone } from '../types';
import {
  getDefaultTemplate,
  isGuardrailPassed,
  renderTemplate,
  runGuardrailCheck,
  TONE_OPTIONS,
} from '../utils/localAiSuggestion';
import {
  buildParallelParentUrl,
  computeKpi,
  computeOperationalImpact,
  isOverdue72h,
  isOverdue7d,
  STATUS_META,
} from '../utils/statusMeta';

interface FeedbackTrackerPageProps {
  onOpenSlipDrawer: (slipId: string) => void;
}

const VND_FORMATTER = new Intl.NumberFormat('vi-VN');
const PAGE_SIZE = 20;

export function FeedbackTrackerPage({ onOpenSlipDrawer }: FeedbackTrackerPageProps) {
  const {
    state,
    activeClassId,
    activeBatchId,
    highlightedSlipId,
    selectClass,
    selectBatch,
    openParentForSlip,
    createMockSlip,
    logBatchReminders,
  } = useTracker();

  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
  const [search, setSearch] = useState('');
  const [selectedPendingIds, setSelectedPendingIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchTone, setBatchTone] = useState<MessageTone>('neutral');
  const [batchTemplate, setBatchTemplate] = useState('');

  const classBatches = useMemo(
    () => state.batches.filter((b) => b.classId === activeClassId),
    [state.batches, activeClassId]
  );
  const activeBatch =
    classBatches.find((b) => b.id === activeBatchId) ?? classBatches[0] ?? state.batches[0];

  const batchSlips = useMemo(
    () => state.slips.filter((s) => s.batchId === activeBatch.id),
    [state.slips, activeBatch.id]
  );

  const kpi = useMemo(() => computeKpi(batchSlips), [batchSlips]);
  const impact = useMemo(() => computeOperationalImpact(batchSlips), [batchSlips]);

  useEffect(() => {
    setPage(1);
    setSelectedPendingIds([]);
  }, [activeClassId, activeBatchId, filterStatus]);

  const filteredSlips = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batchSlips.filter((slip) => {
      if (filterStatus === 'OVERDUE_72H') {
        if (!isOverdue72h(slip)) return false;
      } else if (filterStatus === 'OVERDUE_7D') {
        if (!isOverdue7d(slip)) return false;
      } else if (filterStatus !== 'ALL' && slip.status !== filterStatus) {
        return false;
      }

      if (q) {
        const stu = state.students.find((s) => s.id === slip.studentId);
        return (
          stu?.fullName.toLowerCase().includes(q) ||
          stu?.code.toLowerCase().includes(q) ||
          stu?.parentName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [batchSlips, filterStatus, search, state.students]);

  const totalPages = Math.max(1, Math.ceil(filteredSlips.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleSlips = filteredSlips.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const chartData = useMemo(() => {
    return state.batches.map((b) => {
      const items = state.slips.filter((s) => s.batchId === b.id);
      const bKpi = computeKpi(items);
      return {
        name:
          b.id === 'batch-5a1-gk1'
            ? '5A1 · GK1'
            : b.id === 'batch-5a1-15p'
            ? '5A1 · 15p'
            : '5A2 · GK1',
        confirmed: bKpi.confirmed,
        pending: bKpi.createdPending,
      };
    });
  }, [state.batches, state.slips]);

  const allPendingInView = filteredSlips.filter((s) => s.status === 'CREATED_PENDING');
  const overdueInView = allPendingInView.filter(isOverdue72h);
  const showBatchTools = allPendingInView.length >= 2 || selectedPendingIds.length > 0;
  const selectedSet = new Set(selectedPendingIds);
  const selectedSlips = batchSlips.filter(
    (s) => s.status === 'CREATED_PENDING' && selectedSet.has(s.id)
  );

  const openBatchModal = () => {
    const hasRound2 = selectedSlips.some((s) => s.reminderCount >= 1);
    const defaultScenario = hasRound2 ? 'REMIND_2' : 'REMIND_1';
    setBatchTone('neutral');
    setBatchTemplate(getDefaultTemplate(defaultScenario, 'neutral', 0));
    setBatchModalOpen(true);
  };

  const sampleSlip = selectedSlips[0];
  const sampleStu = state.students.find((s) => s.id === sampleSlip?.studentId);
  const samplePreview = sampleStu
    ? renderTemplate(batchTemplate, {
        studentName: sampleStu.fullName,
        parentName: sampleStu.parentName,
        examTitle: activeBatch.title,
      })
    : batchTemplate;
  const batchGuardrail = useMemo(() => runGuardrailCheck(samplePreview), [samplePreview]);
  const batchGuardrailPassed = batchTemplate.trim().length > 0 && isGuardrailPassed(batchGuardrail);

  const metrics: Array<{
    id: FilterStatus;
    label: string;
    value: string;
    detail: string;
    valueClass?: string;
  }> = [
    {
      id: 'ALL',
      label: 'Tỷ lệ xác nhận',
      value: `${kpi.confirmationRate}%`,
      detail: `${kpi.confirmed}/${kpi.createdTotal} phiếu đã tạo`,
      valueClass: 'text-[#1F6E65]',
    },
    {
      id: 'CREATED_PENDING',
      label: 'Chờ xác nhận',
      value: String(kpi.createdPending),
      detail: 'Cần theo dõi nhắc',
      valueClass: kpi.createdPending > 0 ? 'text-[#B45309]' : 'text-[#1C1917]',
    },
    {
      id: 'OVERDUE_72H',
      label: 'Quá hạn > 72h',
      value: String(impact.overdue72hCount),
      detail: impact.overdue7dCount > 0 ? `${impact.overdue7dCount} phiếu > 7 ngày` : 'Ưu tiên nhắc',
      valueClass: impact.overdue72hCount > 0 ? 'text-[#B91C1C]' : 'text-[#1C1917]',
    },
    {
      id: 'CONFIRMED',
      label: 'Đã xác nhận',
      value: String(kpi.confirmed),
      detail: 'Phụ huynh đã phản hồi',
      valueClass: 'text-[#15803D]',
    },
    {
      id: 'NOT_CREATED',
      label: 'Chưa tạo phiếu',
      value: String(kpi.notCreated),
      detail: 'Ngoài mẫu số KPI',
      valueClass: 'text-[#78716C]',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Borderless Editorial Page Header directly on #FAF9F6 canvas */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[13px] text-[#78716C]">
            Đề bài <span className="mx-1.5 text-[#CFC9BC]">/</span> Chấm bài{' '}
            <span className="mx-1.5 text-[#CFC9BC]">/</span> Kết quả{' '}
            <span className="mx-1.5 text-[#CFC9BC]">/</span>{' '}
            <span className="font-medium text-[#1C1917]">Phản hồi phụ huynh</span>
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#1C1917] sm:text-[28px]">
            {activeBatch.title}
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Môn {activeBatch.subject} · Ngày chấm {activeBatch.gradedAt} · Bấm vào bất kỳ con số
            nào bên dưới để lọc ngay danh sách.
          </p>
        </div>

        {/* Clean inline selectors — no enclosing card */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="sm:w-64">
            <label htmlFor="class-select" className="sr-only">
              Chọn lớp
            </label>
            <select
              id="class-select"
              value={activeClassId}
              onChange={(e) => selectClass(e.target.value)}
              className="ts-input font-medium"
            >
              {state.classes.map((cls) => {
                const clsKpi = computeKpi(state.slips.filter((s) => s.classId === cls.id));
                return (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} ({clsKpi.confirmationRate}%)
                  </option>
                );
              })}
            </select>
          </div>
          <div className="sm:w-60">
            <label htmlFor="batch-select" className="sr-only">
              Chọn đợt chấm
            </label>
            <select
              id="batch-select"
              value={activeBatch.id}
              onChange={(e) => selectBatch(e.target.value)}
              className="ts-input font-medium"
            >
              {classBatches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Unified Architectural Metrics Ledger + Embedded Minimalist Recharts (ZERO nested cards) */}
      <section aria-label="Tổng quan xác nhận" className="ts-sheet overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 8 cols: 5 hairline-divided clickable metrics */}
          <div className="grid grid-cols-2 divide-y divide-[#E5E1D8] sm:grid-cols-5 sm:divide-x sm:divide-y-0 lg:col-span-8">
            {metrics.map((m) => {
              const active = filterStatus === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setFilterStatus((prev) =>
                      prev === m.id && m.id !== 'ALL' ? 'ALL' : m.id
                    )
                  }
                  className={`relative flex flex-col justify-between p-5 text-left transition-colors cursor-pointer ${
                    active ? 'bg-[#FAF9F6]' : 'bg-[#FFFFFF] hover:bg-[#FAF9F6]/60'
                  }`}
                >
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1F6E65]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="text-[13px] font-medium text-[#57534E]">{m.label}</span>
                  <span
                    className={`mt-3 text-[30px] font-semibold leading-none tracking-tight tabular-nums ${
                      m.valueClass ?? 'text-[#1C1917]'
                    }`}
                  >
                    {m.value}
                  </span>
                  <span className="mt-2.5 text-[13px] text-[#78716C] tabular-nums">
                    {m.detail}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right 4 cols: Editorial Recharts BarChart */}
          <div className="border-t border-[#E5E1D8] bg-[#FFFFFF] p-5 lg:col-span-4 lg:border-l lg:border-t-0">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-[13px] font-medium text-[#1C1917]">Đối chiếu các đợt chấm</span>
              <span className="text-[13px] text-[#78716C]">Xác nhận / Chờ</span>
            </div>
            <div className="h-[118px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 6, right: 4, left: -26, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#ECE8DF" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#78716C' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#78716C' }}
                  />
                  <Tooltip
                    cursor={{ fill: '#FAF9F6' }}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E1D8',
                      borderRadius: '6px',
                      fontSize: '13px',
                      boxShadow: 'none',
                    }}
                  />
                  <Bar
                    dataKey="confirmed"
                    name="Đã xác nhận"
                    fill="#1F6E65"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={26}
                  />
                  <Bar
                    dataKey="pending"
                    name="Chờ xác nhận"
                    fill="#D6D1C6"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={26}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Clean editorial fact footer line: KPI note + Time Saved + ZNS Estimate */}
        <div className="flex flex-col justify-between gap-2 border-t border-[#E5E1D8] bg-[#FAF9F6] px-5 py-3 text-[13px] text-[#57534E] lg:flex-row lg:items-center">
          <span>
            Tỷ lệ xác nhận không phải tỷ lệ đã gửi hay đã đọc; không tính nhóm chưa tạo phiếu.
          </span>
          {kpi.createdPending > 0 && (
            <span className="tabular-nums text-[#1C1917]">
              Tiết kiệm <strong>~{impact.estimatedSavedMinutes} phút</strong> rà soát · ZNS giả định
              (250đ/tin): nhắc hết {VND_FORMATTER.format(impact.znsAllPendingCostVnd)}đ, chỉ nhắc
              &gt;72h <strong>{VND_FORMATTER.format(impact.znsOverdue72hCostVnd)}đ</strong> (giảm{' '}
              {impact.znsSavingPercent}%).
            </span>
          )}
        </div>
      </section>

      {/* Main Flat Student Ledger */}
      <section aria-label="Danh sách phiếu học sinh" className="ts-sheet overflow-hidden">
        {/* Clean Table Utility Bar */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#E5E1D8] px-5 py-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm học sinh hoặc mã (VD: HS001)..."
                className="ts-input pl-9"
              />
            </div>

            {impact.overdue7dCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  setFilterStatus((prev) => (prev === 'OVERDUE_7D' ? 'ALL' : 'OVERDUE_7D'))
                }
                className={`min-h-[40px] rounded-[6px] border px-3.5 text-sm font-medium transition-colors cursor-pointer tabular-nums ${
                  filterStatus === 'OVERDUE_7D'
                    ? 'border-[#1C1917] bg-[#1C1917] text-white'
                    : 'border-[#DCD7CC] bg-white text-[#B91C1C] hover:bg-[#FAF9F6]'
                }`}
              >
                Quá hạn &gt; 7 ngày ({impact.overdue7dCount})
              </button>
            )}
          </div>

          {showBatchTools && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setSelectedPendingIds(
                    selectedPendingIds.length === allPendingInView.length
                      ? []
                      : allPendingInView.map((s) => s.id)
                  )
                }
                className="ts-btn-secondary tabular-nums"
              >
                {selectedPendingIds.length === allPendingInView.length
                  ? 'Bỏ chọn'
                  : `Chọn tất cả chờ (${allPendingInView.length})`}
              </button>
              {overdueInView.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedPendingIds(overdueInView.map((s) => s.id))}
                  className="ts-btn-secondary tabular-nums"
                >
                  Chọn quá hạn &gt;72h ({overdueInView.length})
                </button>
              )}
              <button
                type="button"
                disabled={selectedPendingIds.length === 0}
                onClick={openBatchModal}
                className="ts-btn-primary tabular-nums"
              >
                Nhắc hàng loạt ({selectedPendingIds.length})
              </button>
            </div>
          )}
        </div>

        {/* Hairline Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E1D8] bg-[#FAF9F6] text-[13px] font-medium text-[#57534E]">
                {showBatchTools && <th className="w-11 pl-5 pr-1 py-3" />}
                <th className="px-5 py-3">Học sinh &amp; Mã PIN riêng</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Phản hồi phụ huynh &amp; Lịch sử</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8]">
              {visibleSlips.length === 0 ? (
                <tr>
                  <td
                    colSpan={showBatchTools ? 5 : 4}
                    className="px-5 py-12 text-center text-sm text-[#78716C]"
                  >
                    Không có học sinh nào khớp bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                visibleSlips.map((slip) => {
                  const stu = state.students.find((s) => s.id === slip.studentId);
                  const meta = STATUS_META[slip.status];
                  const isPending = slip.status === 'CREATED_PENDING';
                  const isHighlighted = slip.id === highlightedSlipId;
                  const checked = isPending && selectedSet.has(slip.id);

                  return (
                    <tr
                      key={slip.id}
                      className={`transition-colors ${
                        isHighlighted
                          ? 'bg-[#ECFDF5]'
                          : checked
                          ? 'bg-[#FAF9F6]'
                          : 'hover:bg-[#FAF9F6]/70'
                      }`}
                    >
                      {showBatchTools && (
                        <td className="pl-5 pr-1 py-4 align-top">
                          {isPending && (
                            <input
                              type="checkbox"
                              aria-label={`Chọn ${stu?.fullName ?? ''}`}
                              checked={checked}
                              onChange={() =>
                                setSelectedPendingIds((prev) =>
                                  prev.includes(slip.id)
                                    ? prev.filter((id) => id !== slip.id)
                                    : [...prev, slip.id]
                                )
                              }
                              className="mt-1 h-4 w-4 rounded-[3px] border-[#CFC9BC] accent-[#1F6E65] cursor-pointer"
                            />
                          )}
                        </td>
                      )}
                      <td className="px-5 py-4 align-top">
                        <button
                          type="button"
                          onClick={() => onOpenSlipDrawer(slip.id)}
                          className="text-left text-[15px] font-medium text-[#1C1917] hover:text-[#1F6E65] cursor-pointer"
                        >
                          {stu?.fullName}
                        </button>
                        <p className="mt-0.5 text-[13px] text-[#78716C] tabular-nums">
                          {stu?.code} · PIN {stu?.accessPin} · {stu?.parentName}
                        </p>
                      </td>
                      <td className="px-4 py-4 align-top">
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`} />
                          <span className={`text-sm font-medium ${meta.textClass}`}>
                            {meta.label}
                          </span>
                        </div>
                        {isOverdue7d(slip) ? (
                          <p className="mt-1 pl-4 text-[13px] font-medium text-[#B91C1C]">
                            Quá hạn trên 7 ngày
                          </p>
                        ) : isOverdue72h(slip) ? (
                          <p className="mt-1 pl-4 text-[13px] text-[#B45309]">
                            Quá hạn trên 72 giờ
                          </p>
                        ) : null}
                      </td>
                      <td className="max-w-sm px-4 py-4 align-top">
                        {slip.status === 'CONFIRMED' ? (
                          <p className="line-clamp-2 text-sm text-[#1C1917]">
                            {slip.parentMessage
                              ? `“${slip.parentMessage}”`
                              : 'Phụ huynh đã xác nhận phiếu.'}
                          </p>
                        ) : slip.status === 'CREATED_PENDING' ? (
                          <p className="text-sm text-[#78716C]">
                            Phiếu tạo lúc {slip.createdAt}
                          </p>
                        ) : (
                          <p className="text-sm text-[#A8A29E]">Chưa phát sinh phiếu</p>
                        )}
                        {slip.reminderCount > 0 && (
                          <p className="mt-1 text-[13px] text-[#57534E] tabular-nums">
                            Đã nhắc {slip.reminderCount} lần
                            {slip.lastRemindedAt ? ` (${slip.lastRemindedAt})` : ''}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right align-top">
                        <div className="inline-flex flex-wrap items-center justify-end gap-3">
                          {slip.status === 'NOT_CREATED' ? (
                            <button
                              type="button"
                              onClick={() => createMockSlip(slip.id)}
                              className="ts-btn-secondary"
                            >
                              Tạo phiếu kết quả
                            </button>
                          ) : slip.status === 'CREATED_PENDING' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => openParentForSlip(slip)}
                                className="ts-link-action"
                              >
                                Góc nhìn PH
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </button>
                              <a
                                href={buildParallelParentUrl(slip)}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Mở tab Phụ huynh riêng tư song song"
                                aria-label={`Mở tab song song cho ${stu?.fullName ?? ''}`}
                                className="text-[#78716C] hover:text-[#1C1917]"
                              >
                                <SquareArrowOutUpRight className="h-4 w-4" />
                              </a>
                              <button
                                type="button"
                                onClick={() => onOpenSlipDrawer(slip.id)}
                                className="ts-btn-primary"
                              >
                                {slip.reminderCount >= 1
                                  ? `Nhắc lần ${slip.reminderCount + 1}`
                                  : 'Nhắc phụ huynh'}
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => openParentForSlip(slip)}
                                className="ts-link-action"
                              >
                                Xem phiếu
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenSlipDrawer(slip.id)}
                                className="ts-btn-secondary"
                              >
                                Nhắn cảm ơn
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#E5E1D8] bg-[#FAF9F6] px-5 py-3.5 text-[13px] text-[#57534E]">
            <span className="tabular-nums">
              Hiển thị {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredSlips.length)} trên {filteredSlips.length} học
              sinh
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="ts-btn-secondary min-h-[34px] px-2.5 py-1 text-[13px]"
              >
                <ChevronLeft className="h-4 w-4" /> Trước
              </button>
              <span className="px-2 font-medium text-[#1C1917] tabular-nums">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="ts-btn-secondary min-h-[34px] px-2.5 py-1 text-[13px]"
              >
                Sau <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Flat Editorial Batch Reminder Modal */}
      {batchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="ts-sheet ts-enter max-h-[90vh] w-full max-w-xl overflow-y-auto shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E1D8] px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[#1C1917]">
                  Mô phỏng nhắc hàng loạt ({selectedSlips.length} phiếu)
                </h2>
                <p className="mt-1 text-[13px] text-[#57534E]">
                  Ghi nhận lượt nhắc cục bộ — không gửi tin thật. Đã tạo phiếu không đồng nghĩa với
                  đã gửi hay đã đọc.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBatchModalOpen(false)}
                className="rounded p-1 text-[#78716C] hover:bg-[#F3F1EB] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              <div>
                <p className="text-[13px] font-medium text-[#57534E]">
                  Danh sách học sinh được chọn ({selectedSlips.length})
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1C1917]">
                  {selectedSlips
                    .map((sl) => state.students.find((x) => x.id === sl.studentId)?.fullName)
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>

              <div className="border-t border-[#E5E1D8] pt-4">
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-[13px] font-medium text-[#57534E]">
                    Nội dung lời nhắn áp dụng
                  </label>
                  <div className="flex gap-1.5">
                    {TONE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setBatchTone(opt.value);
                          const hasR2 = selectedSlips.some((s) => s.reminderCount >= 1);
                          setBatchTemplate(
                            getDefaultTemplate(hasR2 ? 'REMIND_2' : 'REMIND_1', opt.value, 0)
                          );
                        }}
                        className={`rounded-[4px] border px-2.5 py-1 text-[13px] font-medium cursor-pointer ${
                          batchTone === opt.value
                            ? 'border-[#1C1917] bg-[#1C1917] text-white'
                            : 'border-[#DCD7CC] bg-white text-[#57534E]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={4}
                  value={batchTemplate}
                  onChange={(e) => setBatchTemplate(e.target.value)}
                  className="ts-input resize-none"
                />
              </div>

              <GuardrailBox guardrail={batchGuardrail} hasContent={batchTemplate.trim().length > 0} />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E1D8] bg-[#FAF9F6] px-6 py-4">
              <button
                type="button"
                onClick={() => setBatchModalOpen(false)}
                className="ts-btn-secondary"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={!batchGuardrailPassed}
                onClick={() => {
                  logBatchReminders(
                    selectedSlips.map((s) => s.id),
                    {
                      messageTemplate: batchTemplate,
                      examTitle: activeBatch.title,
                      tone: batchTone,
                    }
                  );
                  setSelectedPendingIds([]);
                  setBatchModalOpen(false);
                }}
                className="ts-btn-primary"
              >
                Ghi nhận nhắc ({selectedSlips.length} phiếu)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
