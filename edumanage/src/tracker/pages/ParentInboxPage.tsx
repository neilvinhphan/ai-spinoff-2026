import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useTracker } from '../TrackerContext';
import { STATUS_META } from '../utils/statusMeta';

interface ParentInboxPageProps {
  onOpenSlipDrawer: (slipId: string) => void;
}

export function ParentInboxPage({ onOpenSlipDrawer }: ParentInboxPageProps) {
  const { state, openParentForSlip } = useTracker();
  const [filter, setFilter] = useState<'ALL' | 'CONFIRMED_MSG' | 'REMINDED'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedSlipId, setSelectedSlipId] = useState<string | null>(null);

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.slips
      .filter((s) => Boolean(s.parentMessage) || s.reminderLogs.length > 0)
      .filter((s) => {
        if (filter === 'CONFIRMED_MSG' && !s.parentMessage) return false;
        if (filter === 'REMINDED' && s.reminderLogs.length === 0) return false;
        if (q) {
          const stu = state.students.find((x) => x.id === s.studentId);
          return (
            stu?.fullName.toLowerCase().includes(q) ||
            stu?.code.toLowerCase().includes(q) ||
            stu?.parentName.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [state.slips, state.students, filter, search]);

  const activeSlip = items.find((i) => i.id === selectedSlipId) ?? items[0] ?? null;
  const activeStudent = state.students.find((s) => s.id === activeSlip?.studentId) ?? null;
  const activeBatch = state.batches.find((b) => b.id === activeSlip?.batchId) ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917]">
          Phản hồi phụ huynh
        </h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Đọc lời nhắn gia đình để lại khi xác nhận phiếu và theo dõi lịch sử nhắc của giáo viên.
        </p>
      </div>

      <div className="ts-sheet grid grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Left List */}
        <div className="border-b border-[#E5E1D8] lg:col-span-4 lg:border-b-0 lg:border-r">
          <div className="space-y-3 border-b border-[#E5E1D8] bg-[#FAF9F6] p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm học sinh..."
                className="ts-input pl-9"
              />
            </div>
            <div className="flex gap-3 text-[13px]">
              {[
                { id: 'ALL' as const, label: `Tất cả (${items.length})` },
                { id: 'CONFIRMED_MSG' as const, label: 'Có lời nhắn' },
                { id: 'REMINDED' as const, label: 'Đã nhắc' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`font-medium cursor-pointer ${
                    filter === tab.id
                      ? 'text-[#1C1917] underline decoration-[#1F6E65] decoration-2 underline-offset-4'
                      : 'text-[#78716C] hover:text-[#1C1917]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[540px] divide-y divide-[#E5E1D8] overflow-y-auto">
            {items.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#78716C]">Không có bản ghi phù hợp.</p>
            ) : (
              items.map((slip) => {
                const stu = state.students.find((x) => x.id === slip.studentId);
                const meta = STATUS_META[slip.status];
                const selected = activeSlip?.id === slip.id;
                return (
                  <button
                    key={slip.id}
                    type="button"
                    onClick={() => setSelectedSlipId(slip.id)}
                    className={`w-full px-4 py-3.5 text-left transition-colors cursor-pointer ${
                      selected ? 'bg-[#F3F1EB]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-[#1C1917]">
                        {stu?.fullName}
                      </span>
                      <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`} />
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#78716C]">
                      Lớp {slip.classId} · {stu?.parentName}
                    </p>
                    {slip.parentMessage && (
                      <p className="mt-1 line-clamp-1 text-[13px] text-[#57534E]">
                        “{slip.parentMessage}”
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail */}
        <div className="p-6 sm:p-8 lg:col-span-8">
          {activeSlip && activeStudent && activeBatch ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E1D8] pb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#1C1917]">{activeStudent.fullName}</h2>
                  <p className="mt-1 text-[13px] text-[#78716C]">
                    {activeStudent.parentName} · Lớp {activeBatch.classId} · {activeBatch.title}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openParentForSlip(activeSlip)}
                    className="ts-link-action"
                  >
                    Xem phiếu PH
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSlipDrawer(activeSlip.id)}
                    className="ts-btn-primary"
                  >
                    {activeSlip.status === 'CONFIRMED' ? 'Soạn lời cảm ơn' : 'Soạn lời nhắc'}
                  </button>
                </div>
              </div>

              {activeSlip.parentMessage && (
                <div className="border-l-2 border-[#1F6E65] pl-4">
                  <p className="text-[13px] font-medium text-[#78716C]">
                    Phụ huynh nhắn lúc {activeSlip.confirmedAt}
                  </p>
                  <p className="mt-1.5 text-base leading-relaxed text-[#1C1917]">
                    “{activeSlip.parentMessage}”
                  </p>
                </div>
              )}

              <div>
                <h3 className="text-[13px] font-medium text-[#78716C]">
                  Lịch sử nhắc từ giáo viên ({activeSlip.reminderLogs.length})
                </h3>
                {activeSlip.reminderLogs.length === 0 ? (
                  <p className="mt-2 text-sm text-[#78716C]">
                    Chưa có lượt nhắc nào cho học sinh này.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-[#E5E1D8] border-t border-[#E5E1D8]">
                    {activeSlip.reminderLogs.map((log) => (
                      <div key={log.id} className="py-3.5">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="font-medium text-[#1C1917]">
                            {log.scenario === 'THANK_YOU'
                              ? 'Cảm ơn (mẫu)'
                              : `Mô phỏng nhắc lần ${log.round}`}
                          </span>
                          <span className="text-[#78716C] tabular-nums">{log.timestamp}</span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                          {log.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-[#78716C]">
              Chọn một học sinh bên trái để xem chi tiết phản hồi.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
