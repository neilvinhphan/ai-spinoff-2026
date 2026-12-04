import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Send } from 'lucide-react';
import { useTracker } from '../TrackerContext';
import { STATUS_META } from '../utils/statusMeta';

interface GradingSlipsPageProps {
  onOpenSlipDrawer: (slipId: string) => void;
}

export function GradingSlipsPage({ onOpenSlipDrawer }: GradingSlipsPageProps) {
  const { state, sendSlipsToParents } = useTracker();
  const [selectedRoundId, setSelectedRoundId] = useState(state.rounds[0]?.id ?? 'round-3');
  const [filterMode, setFilterMode] = useState<'ALL' | 'NOT_SENT' | 'SENT'>('ALL');

  const slips = useMemo(() => {
    return state.slips.filter((s) => {
      if (s.roundId !== selectedRoundId) return false;
      if (filterMode === 'NOT_SENT' && s.status !== 'NOT_SENT') return false;
      if (filterMode === 'SENT' && s.status === 'NOT_SENT') return false;
      return true;
    });
  }, [state.slips, selectedRoundId, filterMode]);

  const notSentIds = useMemo(
    () =>
      state.slips
        .filter((s) => s.roundId === selectedRoundId && s.status === 'NOT_SENT')
        .map((s) => s.id),
    [state.slips, selectedRoundId]
  );

  return (
    <div className="space-y-5">
      {/* Header & Batch Send */}
      <div className="edu-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Chọn đợt chấm bài"
            value={selectedRoundId}
            onChange={(e) => setSelectedRoundId(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#0F172A]"
          >
            {state.rounds.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>

          <div className="flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs">
            {[
              { id: 'ALL' as const, label: 'Tất cả (32)' },
              { id: 'NOT_SENT' as const, label: `Chưa gửi (${notSentIds.length})` },
              { id: 'SENT' as const, label: 'Đã phát hành' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  filterMode === tab.id
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {notSentIds.length > 0 && (
          <button
            type="button"
            onClick={() => sendSlipsToParents(notSentIds)}
            className="edu-btn-primary text-xs"
          >
            <Send className="h-3.5 w-3.5" />
            Gửi tất cả phiếu chưa gửi ({notSentIds.length})
          </button>
        )}
      </div>

      {/* Slip Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {slips.map((slip) => {
          const stu = state.students.find((s) => s.id === slip.studentId);
          const meta = STATUS_META[slip.status];
          const isUnsent = slip.status === 'NOT_SENT';

          return (
            <div key={slip.id} className="edu-card-interactive flex flex-col justify-between p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {stu?.fullName}{' '}
                      <span className="text-xs font-normal text-[#64748B] tabular-nums">
                        ({stu?.code})
                      </span>
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {stu?.parentRelation} {stu?.parentName}
                    </p>
                  </div>
                  <span className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-sm font-bold text-[#2563EB] tabular-nums">
                    {slip.score.toFixed(1)}
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                  {slip.teacherSummary}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                  {meta.label}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenSlipDrawer(slip.id)}
                    className="edu-btn-secondary px-2.5 py-1 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Xem
                  </button>
                  {isUnsent ? (
                    <button
                      type="button"
                      onClick={() => sendSlipsToParents([slip.id])}
                      className="edu-btn-primary px-2.5 py-1 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Gửi PH
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#16A34A]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Đã phát hành
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
