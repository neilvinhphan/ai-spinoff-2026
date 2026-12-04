import { useMemo, useState } from 'react';
import { Bell, CheckCheck, Eye, Search } from 'lucide-react';
import { useEduManage } from '../../store/EduManageContext';
import { formatDateTimeVi } from '../../utils/format';

type NotiTab = 'ALL' | 'UNREAD' | 'READ' | 'IMPORTANT' | 'SCHOOL' | 'TEACHER';

export function NotificationsPage() {
  const { state, markNotificationRead, markAllNotificationsRead } = useEduManage();
  const [tab, setTab] = useState<NotiTab>('ALL');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const published = useMemo(() => state.notifications.filter((n) => !n.isDraft), [state.notifications]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return published.filter((n) => {
      if (tab === 'UNREAD' && n.isRead) return false;
      if (tab === 'READ' && !n.isRead) return false;
      if (tab === 'IMPORTANT' && n.priority === 'NORMAL') return false;
      if (tab === 'SCHOOL' && n.source !== 'SCHOOL') return false;
      if (tab === 'TEACHER' && n.source !== 'TEACHER') return false;
      if (q && !n.title.toLowerCase().includes(q) && !n.content.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [published, tab, search]);

  const activeNoti = filtered.find((n) => n.id === selectedId) ?? filtered[0] ?? null;
  const unreadCount = published.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-5">
      {/* Tabs & Search */}
      <div className="edu-card flex flex-col justify-between gap-3 p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL' as const, label: `Tất cả (${published.length})` },
            { id: 'UNREAD' as const, label: `Chưa đọc (${unreadCount})` },
            { id: 'READ' as const, label: 'Đã đọc' },
            { id: 'IMPORTANT' as const, label: 'Quan trọng' },
            { id: 'SCHOOL' as const, label: 'Nhà trường' },
            { id: 'TEACHER' as const, label: 'Giáo viên' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === item.id
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm thông báo..."
              className="edu-input py-1.5 pl-8 text-xs"
            />
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="edu-btn-secondary shrink-0 px-3 py-1.5 text-xs"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Đọc tất cả
            </button>
          )}
        </div>
      </div>

      {/* Split Inbox */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="edu-card overflow-hidden lg:col-span-5">
          <div className="max-h-[600px] divide-y divide-[#E2E8F0] overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#64748B]">Không có thông báo phù hợp.</p>
            ) : (
              filtered.map((n) => {
                const isSelected = activeNoti?.id === n.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(n.id);
                      if (!n.isRead) markNotificationRead(n.id);
                    }}
                    className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                      isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        n.isRead ? 'bg-transparent' : 'bg-[#2563EB]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            n.priority === 'URGENT'
                              ? 'bg-[#FEF2F2] text-[#EF4444]'
                              : n.priority === 'IMPORTANT'
                              ? 'bg-[#FFFBEB] text-[#B45309]'
                              : 'bg-[#F1F5F9] text-[#475569]'
                          }`}
                        >
                          {n.priority === 'URGENT'
                            ? 'Khẩn cấp'
                            : n.priority === 'IMPORTANT'
                            ? 'Quan trọng'
                            : 'Thông thường'}
                        </span>
                        <span className="text-[11px] text-[#64748B] tabular-nums">
                          {formatDateTimeVi(n.createdAt)}
                        </span>
                      </div>
                      <p
                        className={`mt-1 line-clamp-1 text-sm ${
                          n.isRead ? 'font-medium text-[#475569]' : 'font-semibold text-[#0F172A]'
                        }`}
                      >
                        {n.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B]">
                        {n.senderName} · {n.targetLabel}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="edu-card p-6 lg:col-span-7">
          {activeNoti ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      activeNoti.priority === 'URGENT'
                        ? 'bg-[#FEF2F2] text-[#EF4444]'
                        : activeNoti.priority === 'IMPORTANT'
                        ? 'bg-[#FFFBEB] text-[#B45309]'
                        : 'bg-[#F1F5F9] text-[#475569]'
                    }`}
                  >
                    {activeNoti.priority === 'URGENT'
                      ? 'Khẩn cấp'
                      : activeNoti.priority === 'IMPORTANT'
                      ? 'Quan trọng'
                      : 'Thông thường'}
                  </span>
                  <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-xs font-medium text-[#475569]">
                    {activeNoti.source === 'SCHOOL' ? 'Nhà trường' : 'Giáo viên'}
                  </span>
                </div>
                {!activeNoti.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(activeNoti.id)}
                    className="edu-btn-secondary px-2.5 py-1 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Đánh dấu đã đọc
                  </button>
                )}
              </div>

              <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">{activeNoti.title}</h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Người gửi: <strong className="text-[#0F172A]">{activeNoti.senderName}</strong> · Đối
                tượng: {activeNoti.targetLabel} · {formatDateTimeVi(activeNoti.createdAt)}
              </p>

              <div className="mt-5 whitespace-pre-line rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#1E293B]">
                {activeNoti.content}
              </div>

              {/* Internal delivery stats */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatBox label="Tổng đối tượng" value={activeNoti.stats.totalRecipients} />
                <StatBox label="Ghi nhận nội bộ" value={activeNoti.stats.deliveredInternal} />
                <StatBox label="Đã đọc" value={activeNoti.stats.readCount} accent="text-[#16A34A]" />
                <StatBox label="Chưa đọc" value={activeNoti.stats.unreadCount} accent="text-[#F59E0B]" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center text-[#64748B]">
              <Bell className="h-8 w-8 opacity-40" />
              <p className="mt-2 text-sm">Chọn một thông báo để xem chi tiết.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBox({
  label,
  value,
  accent = 'text-[#0F172A]',
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p className={`mt-1 text-lg font-bold tabular-nums ${accent}`}>{value}</p>
    </div>
  );
}
