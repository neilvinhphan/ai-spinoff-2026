import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Clock,
  Eye,
  Info,
  Search,
  Send,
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
import { useTracker } from '../TrackerContext';
import type { KpiFilterId } from '../types';
import { formatShortTime, STATUS_META } from '../utils/statusMeta';

interface FeedbackTrackerPageProps {
  onOpenSlipDrawer: (slipId: string) => void;
}

const DEFAULT_REMINDER_TEMPLATE =
  'Kính gửi {phu_huynh}, cô nhắc nhẹ gia đình xem phiếu nhận xét của em {hoc_sinh} (điểm {diem}/10) và xác nhận hoặc trao đổi lại với cô nếu cần hỗ trợ thêm nhé ạ.';

export function FeedbackTrackerPage({ onOpenSlipDrawer }: FeedbackTrackerPageProps) {
  const { state, sendBatchReminder } = useTracker();

  const [selectedRoundId, setSelectedRoundId] = useState<string>(state.rounds[0]?.id ?? 'round-3');
  const [kpiFilter, setKpiFilter] = useState<KpiFilterId>('ALL_SENT');
  const [search, setSearch] = useState('');
  const [selectedSlipIds, setSelectedSlipIds] = useState<string[]>([]);

  const [remindModalOpen, setRemindModalOpen] = useState(false);
  const [reminderMessage, setReminderMessage] = useState(DEFAULT_REMINDER_TEMPLATE);

  // Slips for the selected round (or all rounds)
  const roundSlips = useMemo(() => {
    if (selectedRoundId === 'ALL') return state.slips;
    return state.slips.filter((s) => s.roundId === selectedRoundId);
  }, [state.slips, selectedRoundId]);

  const sentSlips = useMemo(
    () => roundSlips.filter((s) => s.status !== 'NOT_SENT'),
    [roundSlips]
  );

  const counts = useMemo(() => {
    const replied = sentSlips.filter((s) => s.status === 'REPLIED' || s.status === 'RESOLVED').length;
    const viewedNoReply = sentSlips.filter((s) => s.status === 'VIEWED_NO_REPLY').length;
    const unviewedOverdue = sentSlips.filter((s) => s.status === 'UNVIEWED_OVERDUE').length;
    const needsAction = sentSlips.filter((s) => s.status === 'NEEDS_ACTION').length;
    return {
      allSent: sentSlips.length,
      replied,
      viewedNoReply,
      unviewedOverdue,
      needsAction,
      replyRate: sentSlips.length > 0 ? Math.round((replied / sentSlips.length) * 100) : 0,
    };
  }, [sentSlips]);

  // Filtered rows for the smart table
  const visibleSlips = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sentSlips.filter((slip) => {
      if (kpiFilter === 'REPLIED' && slip.status !== 'REPLIED' && slip.status !== 'RESOLVED') {
        return false;
      }
      if (kpiFilter === 'VIEWED_NO_REPLY' && slip.status !== 'VIEWED_NO_REPLY') return false;
      if (kpiFilter === 'UNVIEWED_OVERDUE' && slip.status !== 'UNVIEWED_OVERDUE') return false;
      if (kpiFilter === 'NEEDS_ACTION' && slip.status !== 'NEEDS_ACTION') return false;

      if (q) {
        const stu = state.students.find((s) => s.id === slip.studentId);
        const round = state.rounds.find((r) => r.id === slip.roundId);
        const match =
          stu?.fullName.toLowerCase().includes(q) ||
          stu?.code.toLowerCase().includes(q) ||
          stu?.parentName.toLowerCase().includes(q) ||
          round?.title.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [sentSlips, kpiFilter, search, state.students, state.rounds]);

  // Compact Recharts overview across 3 rounds
  const roundChartData = useMemo(() => {
    return [...state.rounds].reverse().map((round, idx) => {
      const items = state.slips.filter((s) => s.roundId === round.id && s.status !== 'NOT_SENT');
      const done = items.filter((s) => s.status === 'REPLIED' || s.status === 'RESOLVED').length;
      const pending = items.filter(
        (s) => s.status === 'VIEWED_NO_REPLY' || s.status === 'UNVIEWED_OVERDUE'
      ).length;
      return {
        name: `Đợt ${idx + 1}`,
        fullTitle: round.title,
        replied: done,
        pending,
      };
    });
  }, [state.rounds, state.slips]);

  const toggleSelect = (id: string) => {
    setSelectedSlipIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAllPendingVisible = () => {
    const pendingIds = visibleSlips
      .filter((s) => s.status === 'UNVIEWED_OVERDUE' || s.status === 'VIEWED_NO_REPLY')
      .map((s) => s.id);
    setSelectedSlipIds(pendingIds);
  };

  const allVisibleChecked =
    visibleSlips.length > 0 && visibleSlips.every((s) => selectedSlipIds.includes(s.id));

  const toggleAllVisible = () => {
    if (allVisibleChecked) {
      setSelectedSlipIds([]);
    } else {
      setSelectedSlipIds(visibleSlips.map((s) => s.id));
    }
  };

  const selectedSlipsDetail = useMemo(
    () => state.slips.filter((s) => selectedSlipIds.includes(s.id)),
    [state.slips, selectedSlipIds]
  );

  const kpiCards: Array<{
    id: KpiFilterId;
    label: string;
    value: number;
    subtext: string;
    accent: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'ALL_SENT',
      label: 'Tổng phiếu đã gửi',
      value: counts.allSent,
      subtext: `Tỷ lệ phản hồi ${counts.replyRate}%`,
      accent: 'text-[#0F172A]',
      icon: Send,
    },
    {
      id: 'REPLIED',
      label: 'Đã phản hồi / Xong',
      value: counts.replied,
      subtext: 'Phụ huynh đã xác nhận',
      accent: 'text-[#16A34A]',
      icon: CheckCircle2,
    },
    {
      id: 'VIEWED_NO_REPLY',
      label: 'Đã xem (chưa trả lời)',
      value: counts.viewedNoReply,
      subtext: 'Nên nhắc nhẹ lần 2',
      accent: 'text-[#F59E0B]',
      icon: Eye,
    },
    {
      id: 'UNVIEWED_OVERDUE',
      label: 'Chưa xem / Quá hạn',
      value: counts.unviewedOverdue,
      subtext: 'Quá 48h chưa mở phiếu',
      accent: 'text-[#EF4444]',
      icon: Clock,
    },
    {
      id: 'NEEDS_ACTION',
      label: 'Cần GV xử lý',
      value: counts.needsAction,
      subtext: 'Phụ huynh đang chờ đáp',
      accent: 'text-[#EF4444]',
      icon: AlertCircle,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Round Selector + Compact Recharts Progress */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="edu-card flex flex-col justify-between gap-4 p-5 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                Trung tâm Theo dõi Phản hồi · Lớp {state.className}
              </span>
              <h2 className="mt-2 text-lg font-semibold text-[#0F172A]">
                Lọc nhanh nhóm phụ huynh chưa phản hồi trong 1 cú click
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Bấm vào bất kỳ thẻ KPI nào bên dưới để lọc ngay danh sách và gửi nhắc lại lần 2 hàng
                loạt.
              </p>
            </div>

            <div className="w-full sm:w-auto">
              <label htmlFor="round-select" className="mb-1 block text-[11px] font-medium text-[#64748B]">
                Đợt phiếu chấm bài
              </label>
              <select
                id="round-select"
                value={selectedRoundId}
                onChange={(e) => {
                  setSelectedRoundId(e.target.value);
                  setSelectedSlipIds([]);
                }}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#2563EB] focus:outline-none sm:w-72"
              >
                {state.rounds.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
                <option value="ALL">Tất cả 3 đợt phiếu ({state.slips.length} phiếu)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[11px] text-[#475569]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
            <span>
              Dữ liệu lưu cục bộ trên trình duyệt (<code>localStorage</code>). Hệ thống chỉ ghi nhận
              trạng thái nhắc nhở nội bộ, không giả lập gửi SMS/Zalo/Email bên ngoài.
            </span>
          </div>
        </div>

        {/* Compact Recharts Chart */}
        <div className="edu-card p-4 lg:col-span-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold text-[#0F172A]">Tiến độ phản hồi 3 đợt</p>
            <span className="text-[11px] text-[#64748B] tabular-nums">32 HS/đợt</span>
          </div>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roundChartData} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="replied" name="Đã phản hồi" fill="#16A34A" radius={[3, 3, 0, 0]} />
                <Bar dataKey="pending" name="Chưa phản hồi" fill="#F59E0B" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5 Clickable KPI Filter Cards */}
      <section aria-label="Bộ lọc KPI trạng thái phản hồi">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            const active = kpiFilter === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  setKpiFilter(card.id);
                  setSelectedSlipIds([]);
                }}
                className={`edu-card p-4 text-left transition-all ${
                  active
                    ? 'border-[#2563EB] ring-2 ring-[#2563EB]/15'
                    : 'hover:border-[#CBD5E1] hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#64748B]">{card.label}</span>
                  <Icon className={`h-4 w-4 shrink-0 ${card.accent}`} />
                </div>
                <p className={`mt-2.5 text-2xl font-bold tracking-tight tabular-nums ${card.accent}`}>
                  {card.value}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">{card.subtext}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Table Toolbar + Batch Action Bar */}
      <div className="edu-card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3.5 sm:flex-row sm:items-center">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm học sinh, phụ huynh (VD: HS01)..."
              className="edu-input py-1.5 pl-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={selectAllPendingVisible}
              className="edu-btn-secondary px-3 py-1.5 text-xs"
            >
              Chọn nhóm chưa xem / chưa trả lời
            </button>
            {selectedSlipIds.length > 0 && (
              <button
                type="button"
                onClick={() => setRemindModalOpen(true)}
                className="edu-btn-primary px-3 py-1.5 text-xs"
              >
                <BellRing className="h-3.5 w-3.5" />
                Gửi nhắc lại lần 2 ({selectedSlipIds.length})
              </button>
            )}
          </div>
        </div>

        {/* Smart Feedback Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Chọn tất cả dòng hiển thị"
                    checked={allVisibleChecked}
                    onChange={toggleAllVisible}
                    className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
                  />
                </th>
                <th className="px-3 py-3">Học sinh</th>
                <th className="px-3 py-3">Phụ huynh</th>
                <th className="px-3 py-3">Phiếu / Bài kiểm tra</th>
                <th className="px-3 py-3 text-right">Điểm</th>
                <th className="px-3 py-3">Trạng thái</th>
                <th className="px-3 py-3">Cập nhật cuối</th>
                <th className="px-4 py-3 text-right">Số lần nhắc</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {visibleSlips.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-[#64748B]">
                    Không có phiếu nào khớp bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                visibleSlips.map((slip) => {
                  const stu = state.students.find((s) => s.id === slip.studentId);
                  const round = state.rounds.find((r) => r.id === slip.roundId);
                  const meta = STATUS_META[slip.status];
                  const checked = selectedSlipIds.includes(slip.id);

                  return (
                    <tr
                      key={slip.id}
                      className={`transition-colors ${
                        checked ? 'bg-[#EFF6FF]/60' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Chọn ${stu?.fullName ?? ''}`}
                          checked={checked}
                          onChange={() => toggleSelect(slip.id)}
                          className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => onOpenSlipDrawer(slip.id)}
                          className="text-left font-semibold text-[#0F172A] hover:text-[#2563EB] hover:underline"
                        >
                          {stu?.fullName}
                        </button>
                        <p className="text-[11px] text-[#64748B] tabular-nums">{stu?.code}</p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs font-medium text-[#1E293B]">
                          {stu?.parentRelation} {stu?.parentName}
                        </p>
                        <p className="text-[11px] text-[#64748B] tabular-nums">{stu?.parentPhone}</p>
                      </td>
                      <td className="max-w-[230px] px-3 py-3">
                        <p className="truncate text-xs font-medium text-[#475569]">{round?.title}</p>
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-[#0F172A] tabular-nums">
                        {slip.score.toFixed(1)}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-[#64748B] tabular-nums">
                        {formatShortTime(slip.lastUpdatedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${
                            slip.reminderCount > 0
                              ? 'bg-[#FFFBEB] text-[#B45309]'
                              : 'bg-[#F1F5F9] text-[#64748B]'
                          }`}
                        >
                          {slip.reminderCount} lần
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Batch Remind Level-2 Confirmation Modal */}
      {remindModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="edu-card edu-modal-enter w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  Xác nhận gửi nhắc lại lần 2 ({selectedSlipsDetail.length} phụ huynh)
                </h3>
                <p className="text-xs text-[#64748B]">
                  Ghi nhận nhắc nhở nội bộ cho nhóm phụ huynh đã chọn
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRemindModalOpen(false)}
                className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <p className="mb-1.5 text-xs font-medium text-[#475569]">
                  Danh sách người nhận ({selectedSlipsDetail.length})
                </p>
                <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                  {selectedSlipsDetail.map((s) => {
                    const stu = state.students.find((x) => x.id === s.studentId);
                    return (
                      <span
                        key={s.id}
                        className="rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium text-[#0F172A]"
                      >
                        {stu?.parentRelation} {stu?.parentName} ({stu?.fullName})
                      </span>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Nội dung lời nhắn nhắc lại (tự điền tên học sinh, phụ huynh, điểm)
                </label>
                <textarea
                  rows={4}
                  value={reminderMessage}
                  onChange={(e) => setReminderMessage(e.target.value)}
                  className="edu-input resize-none text-xs leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-3">
                <button
                  type="button"
                  onClick={() => setRemindModalOpen(false)}
                  className="edu-btn-secondary"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sendBatchReminder(selectedSlipIds, reminderMessage);
                    setSelectedSlipIds([]);
                    setRemindModalOpen(false);
                  }}
                  className="edu-btn-primary"
                >
                  <BellRing className="h-4 w-4" />
                  Xác nhận gửi nhắc ({selectedSlipsDetail.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
