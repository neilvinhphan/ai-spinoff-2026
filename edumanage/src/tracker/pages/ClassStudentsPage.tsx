import { useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { useTracker } from '../TrackerContext';
import { STATUS_META } from '../utils/statusMeta';

interface ClassStudentsPageProps {
  onOpenSlipDrawer: (slipId: string) => void;
}

export function ClassStudentsPage({ onOpenSlipDrawer }: ClassStudentsPageProps) {
  const { state } = useTracker();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students.filter(
      (s) =>
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q)
    );
  }, [state.students, search]);

  return (
    <div className="space-y-4">
      <div className="edu-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Danh sách Lớp {state.className} ({state.students.length} học sinh)
          </h2>
          <p className="text-xs text-[#64748B]">
            Xem nhanh điểm trung bình 3 đợt và lịch sử trạng thái phản hồi của phụ huynh từng em
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm học sinh / phụ huynh..."
            className="edu-input py-1.5 pl-8 text-xs"
          />
        </div>
      </div>

      <div className="edu-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                <th className="px-4 py-3">Mã HS</th>
                <th className="px-4 py-3">Học sinh</th>
                <th className="px-4 py-3">Phụ huynh liên kết</th>
                <th className="px-4 py-3 text-right">ĐTB 3 đợt</th>
                <th className="px-4 py-3">Lịch sử phản hồi (Đợt 1 → Đợt 3)</th>
                <th className="px-4 py-3 text-right">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((stu) => {
                const stuSlips = state.rounds
                  .slice()
                  .reverse()
                  .map((r) => state.slips.find((sl) => sl.roundId === r.id && sl.studentId === stu.id));
                const validSlips = stuSlips.filter((x): x is NonNullable<typeof x> => Boolean(x));
                const avg =
                  validSlips.reduce((sum, s) => sum + s.score, 0) / Math.max(1, validSlips.length);
                const latestSlip = validSlips[validSlips.length - 1];

                return (
                  <tr key={stu.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 text-xs font-semibold text-[#64748B] tabular-nums">
                      {stu.code}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0F172A]">{stu.fullName}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-[#1E293B]">
                        {stu.parentRelation} {stu.parentName}
                      </p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">{stu.parentPhone}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#2563EB] tabular-nums">
                      {avg.toFixed(1)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {validSlips.map((sl, idx) => {
                          const meta = STATUS_META[sl.status];
                          return (
                            <button
                              key={sl.id}
                              type="button"
                              onClick={() => onOpenSlipDrawer(sl.id)}
                              title={`Mở chi tiết Đợt ${idx + 1}: ${meta.label}`}
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-opacity hover:opacity-80 ${meta.badgeClass}`}
                            >
                              Đ{idx + 1}: {meta.label}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {latestSlip && (
                        <button
                          type="button"
                          onClick={() => onOpenSlipDrawer(latestSlip.id)}
                          className="edu-btn-secondary px-2.5 py-1 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Mở phiếu mới
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
