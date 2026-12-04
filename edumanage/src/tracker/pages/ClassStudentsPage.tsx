import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useTracker } from '../TrackerContext';
import { computeKpi, STATUS_META } from '../utils/statusMeta';

interface ClassStudentsPageProps {
  onOpenSlipDrawer: (slipId: string) => void;
  onJumpToTracker: () => void;
}

export function ClassStudentsPage({
  onOpenSlipDrawer,
  onJumpToTracker,
}: ClassStudentsPageProps) {
  const { state, activeClassId, selectClass } = useTracker();
  const [search, setSearch] = useState('');

  const classRows = useMemo(() => {
    return state.classes.map((cls) => {
      const clsSlips = state.slips.filter((s) => s.classId === cls.id);
      const kpi = computeKpi(clsSlips);
      return { cls, kpi };
    });
  }, [state.classes, state.slips]);

  const classStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students
      .filter((s) => s.classId === activeClassId)
      .filter(
        (s) =>
          !q ||
          s.fullName.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.parentName.toLowerCase().includes(q)
      );
  }, [state.students, activeClassId, search]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917]">
          Tổng quan các lớp
        </h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Đối chiếu tỷ lệ xác nhận giữa các lớp phụ trách và quản lý mã PIN tra cứu riêng của từng
          gia đình.
        </p>
      </div>

      {/* Unified Class Comparison Sheet */}
      <section className="ts-sheet grid grid-cols-1 divide-y divide-[#E5E1D8] md:grid-cols-2 md:divide-x md:divide-y-0">
        {classRows.map(({ cls, kpi }) => {
          const selected = cls.id === activeClassId;
          return (
            <div key={cls.id} className={`p-6 ${selected ? 'bg-[#FAF9F6]' : 'bg-white'}`}>
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#1C1917]">{cls.name}</h2>
                  <p className="mt-0.5 text-[13px] text-[#78716C]">{cls.description}</p>
                </div>
                <span className="text-3xl font-semibold tracking-tight text-[#1F6E65] tabular-nums">
                  {kpi.confirmationRate}%
                </span>
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#ECE8DF]">
                <div
                  className="h-full bg-[#1F6E65] transition-all duration-300"
                  style={{ width: `${kpi.confirmationRate}%` }}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#57534E] tabular-nums">
                <span>
                  Đã xác nhận {kpi.confirmed} · Chờ xác nhận {kpi.createdPending} · Chưa tạo{' '}
                  {kpi.notCreated}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    selectClass(cls.id);
                    onJumpToTracker();
                  }}
                  className="ts-link-action"
                >
                  Mở lớp {cls.id}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Roster Table */}
      <section className="ts-sheet overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E1D8] px-5 py-4">
          <h2 className="text-base font-semibold text-[#1C1917]">
            Danh sách học sinh {activeClassId} ({classStudents.length})
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A29E]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm học sinh..."
              className="ts-input pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E1D8] bg-[#FAF9F6] text-[13px] font-medium text-[#57534E]">
                <th className="px-5 py-3">Mã HS</th>
                <th className="px-4 py-3">Học sinh &amp; Phụ huynh</th>
                <th className="px-4 py-3">PIN riêng tư</th>
                <th className="px-4 py-3">Trạng thái các đợt</th>
                <th className="px-5 py-3 text-right">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8]">
              {classStudents.map((stu) => {
                const stuSlips = state.slips.filter((sl) => sl.studentId === stu.id);
                const latest = stuSlips[0];
                return (
                  <tr key={stu.id} className="hover:bg-[#FAF9F6]/70">
                    <td className="px-5 py-3.5 text-[13px] font-medium text-[#78716C] tabular-nums">
                      {stu.code}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#1C1917]">{stu.fullName}</p>
                      <p className="text-[13px] text-[#78716C]">{stu.parentName}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-[#1C1917] tabular-nums">
                      {stu.accessPin}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-3">
                        {stuSlips.map((sl, idx) => {
                          const meta = STATUS_META[sl.status];
                          return (
                            <button
                              key={sl.id}
                              type="button"
                              onClick={() => onOpenSlipDrawer(sl.id)}
                              className="inline-flex items-center gap-1.5 text-[13px] font-medium hover:underline cursor-pointer"
                            >
                              <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                              <span className={meta.textClass}>
                                Đợt {idx + 1}: {meta.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {latest && (
                        <button
                          type="button"
                          onClick={() => onOpenSlipDrawer(latest.id)}
                          className="ts-link-action"
                        >
                          Mở phiếu
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
