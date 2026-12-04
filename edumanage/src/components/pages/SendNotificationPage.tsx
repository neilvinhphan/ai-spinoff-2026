import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Info, Save, Send } from 'lucide-react';
import { useEduManage } from '../../store/EduManageContext';
import type { NotificationPriority, NotificationTargetType } from '../../types/edumanage';
import { ConfirmModal } from '../ui/ConfirmModal';

export function SendNotificationPage() {
  const { state, createNotification } = useEduManage();

  const [targetType, setTargetType] = useState<NotificationTargetType>('CLASS');
  const [targetClassId, setTargetClassId] = useState(state.classrooms[0]?.id ?? 'cls-10a1');
  const [targetStudentId, setTargetStudentId] = useState(state.students[0]?.id ?? 'stu-001');
  const [priority, setPriority] = useState<NotificationPriority>('IMPORTANT');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [lastSentStats, setLastSentStats] = useState<{
    title: string;
    targetLabel: string;
    total: number;
    delivered: number;
    read: number;
    unread: number;
  } | null>(null);

  const activeTeacher = state.teachers.find((t) => t.id === state.activeTeacherId);

  const targetMeta = useMemo(() => {
    const cls = state.classrooms.find((c) => c.id === targetClassId);
    const stu = state.students.find((s) => s.id === targetStudentId);
    const classSize = state.students.filter((s) => s.classId === targetClassId).length;

    switch (targetType) {
      case 'ALL_SCHOOL':
        return { label: `Toàn trường (${state.students.length} học sinh)`, count: state.students.length };
      case 'CLASS':
        return { label: `Học sinh lớp ${cls?.name ?? ''}`, count: classSize };
      case 'PARENTS_CLASS':
        return { label: `Phụ huynh lớp ${cls?.name ?? ''}`, count: classSize };
      case 'STUDENT':
        return { label: `Học sinh ${stu?.fullName ?? ''} (${stu?.code ?? ''})`, count: 1 };
      case 'PARENT_STUDENT':
        return { label: `Phụ huynh em ${stu?.fullName ?? ''}`, count: 1 };
    }
  }, [targetType, targetClassId, targetStudentId, state.classrooms, state.students]);

  const submitNotification = (isDraft: boolean) => {
    if (!title.trim() || !content.trim()) return;
    const total = targetMeta.count;
    createNotification({
      title: title.trim(),
      content: content.trim(),
      priority,
      source: state.currentRole === 'ADMIN' ? 'SCHOOL' : 'TEACHER',
      senderName:
        state.currentRole === 'ADMIN'
          ? 'Ban Giám hiệu'
          : activeTeacher?.fullName ?? 'Giáo viên',
      senderRole: state.currentRole,
      targetType,
      targetLabel: targetMeta.label,
      targetClassId: targetType === 'CLASS' || targetType === 'PARENTS_CLASS' ? targetClassId : undefined,
      targetStudentId:
        targetType === 'STUDENT' || targetType === 'PARENT_STUDENT' ? targetStudentId : undefined,
      scheduledAt: scheduledAt || undefined,
      isDraft,
      stats: {
        totalRecipients: total,
        deliveredInternal: isDraft ? 0 : total,
        readCount: 0,
        unreadCount: isDraft ? 0 : total,
      },
    });

    if (!isDraft) {
      setLastSentStats({
        title: title.trim(),
        targetLabel: targetMeta.label,
        total,
        delivered: total,
        read: 0,
        unread: total,
      });
      setTitle('');
      setContent('');
      setScheduledAt('');
    }
    setConfirmOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Honest Internal Delivery Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3 text-xs text-[#475569]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
        <p>
          <strong>Phạm vi phân phối:</strong> Thông báo được lưu và hiển thị tức thì trong{' '}
          <strong>Trung tâm Thông báo nội bộ</strong> của EduManage. Hệ thống không giả lập trạng
          thái đã gửi qua Email/SMS/Push khi chưa kết nối cổng dịch vụ thực tế.
        </p>
      </div>

      {lastSentStats && (
        <div className="edu-card border-[#BBF7D0] bg-[#F0FDF4]/60 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#16A34A]">
            <CheckCircle2 className="h-4 w-4" />
            Đã phát hành thông báo nội bộ: "{lastSentStats.title}"
          </div>
          <p className="mt-1 text-xs text-[#475569]">Đối tượng: {lastSentStats.targetLabel}</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3">
              <p className="text-[11px] text-[#64748B]">Tổng người nhận</p>
              <p className="text-lg font-bold text-[#0F172A] tabular-nums">{lastSentStats.total}</p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3">
              <p className="text-[11px] text-[#64748B]">Ghi nhận nội bộ</p>
              <p className="text-lg font-bold text-[#2563EB] tabular-nums">
                {lastSentStats.delivered}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3">
              <p className="text-[11px] text-[#64748B]">Đã đọc</p>
              <p className="text-lg font-bold text-[#16A34A] tabular-nums">{lastSentStats.read}</p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3">
              <p className="text-[11px] text-[#64748B]">Chưa đọc</p>
              <p className="text-lg font-bold text-[#F59E0B] tabular-nums">
                {lastSentStats.unread}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <div className="edu-card space-y-4 p-5 lg:col-span-7">
          <h2 className="text-base font-semibold text-[#0F172A]">Soạn thông báo mới</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Đối tượng nhận *
              </label>
              <select
                value={targetType}
                onChange={(e) => setTargetType(e.target.value as NotificationTargetType)}
                className="edu-input"
              >
                <option value="ALL_SCHOOL">Toàn trường</option>
                <option value="CLASS">Học sinh theo lớp</option>
                <option value="PARENTS_CLASS">Phụ huynh theo lớp</option>
                <option value="STUDENT">Học sinh cụ thể</option>
                <option value="PARENT_STUDENT">Phụ huynh học sinh cụ thể</option>
              </select>
            </div>

            {(targetType === 'CLASS' || targetType === 'PARENTS_CLASS') && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">Chọn lớp</label>
                <select
                  value={targetClassId}
                  onChange={(e) => setTargetClassId(e.target.value)}
                  className="edu-input"
                >
                  {state.classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      Lớp {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(targetType === 'STUDENT' || targetType === 'PARENT_STUDENT') && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Chọn học sinh
                </label>
                <select
                  value={targetStudentId}
                  onChange={(e) => setTargetStudentId(e.target.value)}
                  className="edu-input"
                >
                  {state.students.slice(0, 30).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.fullName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">Mức độ ưu tiên</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as NotificationPriority)}
                className="edu-input"
              >
                <option value="NORMAL">Thông thường</option>
                <option value="IMPORTANT">Quan trọng</option>
                <option value="URGENT">Khẩn cấp</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Lên lịch gửi (tùy chọn)
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="edu-input pl-9"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              Tiêu đề thông báo *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Nhắc lịch họp phụ huynh giữa Học kỳ II lớp 10A1"
              className="edu-input"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              Nội dung chi tiết *
            </label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập nội dung thông báo rõ ràng, đầy đủ thời gian và yêu cầu..."
              className="edu-input resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              disabled={!title.trim() || !content.trim()}
              onClick={() => submitNotification(true)}
              className="edu-btn-secondary"
            >
              <Save className="h-4 w-4" />
              Lưu nháp
            </button>
            <button
              type="button"
              disabled={!title.trim() || !content.trim()}
              onClick={() => setConfirmOpen(true)}
              className="edu-btn-primary"
            >
              <Send className="h-4 w-4" />
              Gửi thông báo nội bộ
            </button>
          </div>
        </div>

        {/* Live Preview */}
        <div className="edu-card p-5 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            Xem trước hiển thị (Live Preview)
          </p>
          <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  priority === 'URGENT'
                    ? 'bg-[#FEF2F2] text-[#EF4444]'
                    : priority === 'IMPORTANT'
                    ? 'bg-[#FFFBEB] text-[#B45309]'
                    : 'bg-[#FFFFFF] text-[#475569]'
                }`}
              >
                {priority === 'URGENT'
                  ? 'Khẩn cấp'
                  : priority === 'IMPORTANT'
                  ? 'Quan trọng'
                  : 'Thông thường'}
              </span>
              <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
                {targetMeta.count} người nhận
              </span>
            </div>

            <h3 className="mt-3 text-base font-semibold text-[#0F172A]">
              {title.trim() || 'Tiêu đề thông báo sẽ hiển thị tại đây'}
            </h3>
            <p className="mt-1 text-xs text-[#64748B]">
              Gửi tới: <strong className="text-[#0F172A]">{targetMeta.label}</strong>
            </p>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
              {content.trim() || 'Nội dung chi tiết thông báo sẽ hiển thị theo thời gian thực khi bạn nhập.'}
            </p>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Xác nhận phát hành thông báo nội bộ?"
        description={`Thông báo "${title}" sẽ được gửi tới ${targetMeta.label} (${targetMeta.count} người nhận) trong hệ thống EduManage.`}
        confirmLabel="Xác nhận gửi"
        onConfirm={() => submitNotification(false)}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
