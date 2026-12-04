import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarCheck,
  FileText,
  GraduationCap,
  History,
  MessageSquare,
  User,
  Users,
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
import { useEduManage } from '../../store/EduManageContext';
import type { Student } from '../../types/edumanage';
import { formatDateTimeVi, formatDateVi, getInitials } from '../../utils/format';

type ProfileTab =
  | 'personal'
  | 'parent'
  | 'results'
  | 'grade-history'
  | 'attendance'
  | 'assignments'
  | 'remarks'
  | 'notifications';

const TABS: { id: ProfileTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'personal', label: 'Cá nhân', icon: User },
  { id: 'parent', label: 'Phụ huynh', icon: Users },
  { id: 'results', label: 'Kết quả', icon: GraduationCap },
  { id: 'grade-history', label: 'Lịch sử điểm', icon: History },
  { id: 'attendance', label: 'Chuyên cần', icon: CalendarCheck },
  { id: 'assignments', label: 'Bài tập', icon: BookOpen },
  { id: 'remarks', label: 'Nhận xét', icon: MessageSquare },
  { id: 'notifications', label: 'Lịch sử thông báo', icon: Bell },
];

interface StudentDetailViewProps {
  student: Student;
  onBack: () => void;
}

export function StudentDetailView({ student, onBack }: StudentDetailViewProps) {
  const { state } = useEduManage();
  const [activeTab, setActiveTab] = useState<ProfileTab>('personal');

  const classroom = state.classrooms.find((c) => c.id === student.classId);
  const parent = state.parents.find((p) => p.id === student.parentId);
  const homeroomTeacher = state.teachers.find((t) => t.id === classroom?.homeroomTeacherId);

  const studentSubmissions = state.submissions.filter((sub) => sub.studentId === student.id);
  const relatedNotifications = state.notifications.filter(
    (n) =>
      !n.isDraft &&
      (n.targetType === 'ALL_SCHOOL' ||
        n.targetClassId === student.classId ||
        n.targetStudentId === student.id)
  );

  const subjectChartData = student.grades.map((g) => {
    const sub = state.subjects.find((s) => s.id === g.subjectId);
    return {
      subject: sub?.name.replace(' học', '') ?? g.subjectId,
      average: g.average,
    };
  });

  const allAuditEntries = student.grades.flatMap((g) => {
    const sub = state.subjects.find((s) => s.id === g.subjectId);
    return g.history.map((h) => ({ ...h, subjectName: sub?.name ?? g.subjectId }));
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="edu-card p-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại danh sách học sinh
        </button>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-sm font-bold text-[#2563EB]">
              {getInitials(student.fullName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-[#0F172A]">{student.fullName}</h2>
                <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-xs font-medium text-[#475569] tabular-nums">
                  {student.code}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    student.status === 'ACTIVE'
                      ? 'bg-[#F0FDF4] text-[#16A34A]'
                      : student.status === 'WARNING'
                      ? 'bg-[#FEF2F2] text-[#EF4444]'
                      : 'bg-[#F1F5F9] text-[#64748B]'
                  }`}
                >
                  {student.status === 'ACTIVE'
                    ? 'Đang học'
                    : student.status === 'WARNING'
                    ? 'Cần theo dõi'
                    : 'Tạm nghỉ'}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#64748B]">
                Lớp {classroom?.name} ({classroom?.roomNumber}) · GVCN: {homeroomTeacher?.fullName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 border-t border-[#E2E8F0] pt-3 sm:border-t-0 sm:pt-0">
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Điểm TB</p>
              <p className="text-xl font-bold text-[#2563EB] tabular-nums">
                {student.gpa.toFixed(1)}
              </p>
            </div>
            <div className="h-8 w-px bg-[#E2E8F0]" />
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Học lực</p>
              <p className="text-sm font-semibold text-[#0F172A]">{student.academicRank}</p>
            </div>
            <div className="h-8 w-px bg-[#E2E8F0]" />
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Chuyên cần</p>
              <p className="text-xl font-bold text-[#16A34A] tabular-nums">
                {student.attendanceRate}%
              </p>
            </div>
          </div>
        </div>

        {/* 8 Profile Tabs */}
        <div className="mt-5 flex gap-1 overflow-x-auto border-t border-[#E2E8F0] pt-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'personal' && (
        <div className="edu-card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <InfoRow label="Họ và tên" value={student.fullName} />
          <InfoRow label="Mã học sinh" value={student.code} />
          <InfoRow label="Giới tính" value={student.gender} />
          <InfoRow label="Ngày sinh" value={formatDateVi(student.dateOfBirth)} />
          <InfoRow label="Email học sinh" value={student.email} />
          <InfoRow label="Khu vực cư trú" value={student.address} />
          <InfoRow label="Lớp hiện tại" value={`${classroom?.name ?? ''} (${classroom?.roomNumber ?? ''})`} />
          <InfoRow label="Năm học" value={state.academicYear} />
        </div>
      )}

      {activeTab === 'parent' && (
        <div className="edu-card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <InfoRow label="Họ tên phụ huynh" value={parent?.fullName ?? '—'} />
          <InfoRow label="Quan hệ" value={parent?.relationship ?? '—'} />
          <InfoRow label="Số điện thoại" value={parent?.phone ?? '—'} />
          <InfoRow label="Email liên hệ" value={parent?.email ?? '—'} />
          <InfoRow label="Nghề nghiệp" value={parent?.occupation ?? '—'} />
          <InfoRow label="Kênh trao đổi" value="Hộp thư nội bộ EduManage (2 chiều)" />
        </div>
      )}

      {activeTab === 'results' && (
        <div className="edu-card p-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">Biểu đồ kết quả 8 môn học</h3>
          <p className="text-xs text-[#64748B]">Điểm trung bình môn tính theo trọng số (Miệng 1, 15p 1, 1 tiết 2, Cuối kỳ 3)</p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="subject" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="average" name="ĐTB môn" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'grade-history' && (
        <div className="space-y-5">
          <div className="edu-card overflow-hidden">
            <div className="border-b border-[#E2E8F0] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#0F172A]">Bảng điểm chi tiết 8 môn</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                    <th className="px-5 py-3">Môn học</th>
                    <th className="px-4 py-3 text-right">Miệng (HS1)</th>
                    <th className="px-4 py-3 text-right">15 phút (HS1)</th>
                    <th className="px-4 py-3 text-right">Giữa kỳ (HS2)</th>
                    <th className="px-4 py-3 text-right">Cuối kỳ (HS3)</th>
                    <th className="px-5 py-3 text-right">ĐTB môn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {student.grades.map((g) => {
                    const sub = state.subjects.find((s) => s.id === g.subjectId);
                    return (
                      <tr key={g.subjectId} className="hover:bg-[#F8FAFC]">
                        <td className="px-5 py-3 font-medium text-[#0F172A]">{sub?.name}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{g.oral.toFixed(1)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{g.quiz15.toFixed(1)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{g.midterm.toFixed(1)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{g.final.toFixed(1)}</td>
                        <td className="px-5 py-3 text-right font-semibold text-[#2563EB] tabular-nums">
                          {g.average.toFixed(1)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="edu-card p-5">
            <h3 className="text-sm font-semibold text-[#0F172A]">Lịch sử chỉnh sửa điểm (Audit Trail)</h3>
            {allAuditEntries.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748B]">Chưa có lần chỉnh sửa điểm nào được ghi nhận.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {allAuditEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#0F172A]">
                        {entry.subjectName} · Cột {entry.field}: {entry.oldValue} →{' '}
                        <span className="text-[#2563EB]">{entry.newValue}</span>
                      </span>
                      <span className="text-[#64748B]">{formatDateTimeVi(entry.editedAt)}</span>
                    </div>
                    <p className="mt-1 text-[#475569]">
                      Người sửa: {entry.editedBy} — Lý do: {entry.reason}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="edu-card overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Lịch sử điểm danh ({student.attendance.length} buổi gần nhất)
            </h3>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {student.attendance.map((att) => (
              <div key={att.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <div>
                  <p className="font-medium text-[#0F172A] tabular-nums">{formatDateVi(att.date)}</p>
                  {att.note && <p className="text-xs text-[#64748B]">{att.note}</p>}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    att.status === 'PRESENT'
                      ? 'bg-[#F0FDF4] text-[#16A34A]'
                      : att.status === 'LATE'
                      ? 'bg-[#FFFBEB] text-[#B45309]'
                      : 'bg-[#FEF2F2] text-[#EF4444]'
                  }`}
                >
                  {att.status === 'PRESENT'
                    ? 'Có mặt'
                    : att.status === 'LATE'
                    ? 'Đi muộn'
                    : att.status === 'EXCUSED'
                    ? 'Vắng có phép'
                    : 'Vắng không phép'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="edu-card overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#0F172A]">Bài tập & Trạng thái chấm</h3>
          </div>
          {studentSubmissions.length === 0 ? (
            <p className="p-5 text-sm text-[#64748B]">Học sinh chưa có bài nộp trong đợt gần nhất.</p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {studentSubmissions.map((sub) => {
                const asg = state.assignments.find((a) => a.id === sub.assignmentId);
                return (
                  <div key={sub.id} className="flex items-start justify-between gap-4 px-5 py-3.5">
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">{asg?.title}</p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {sub.submittedAt
                          ? `Nộp lúc ${formatDateTimeVi(sub.submittedAt)}`
                          : 'Chưa nộp bài'}
                      </p>
                      {sub.teacherFeedback && (
                        <p className="mt-1.5 text-xs text-[#475569]">
                          Nhận xét GV: {sub.teacherFeedback}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      {sub.finalScore !== undefined ? (
                        <span className="text-base font-bold text-[#16A34A] tabular-nums">
                          {sub.finalScore.toFixed(1)}/10
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-medium text-[#B45309]">
                          {sub.status === 'NOT_SUBMITTED' ? 'Chưa nộp' : 'Chờ chấm'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'remarks' && (
        <div className="edu-card p-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">Nhận xét của giáo viên</h3>
          <div className="mt-3 space-y-3">
            {student.remarks.length === 0 ? (
              <p className="text-sm text-[#64748B]">Chưa có nhận xét nào.</p>
            ) : (
              student.remarks.map((rem) => (
                <div key={rem.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F172A]">
                      {rem.teacherName} · {rem.subjectName}
                    </span>
                    <span className="text-[#64748B]">{formatDateVi(rem.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#475569]">{rem.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="edu-card overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Thông báo liên quan ({relatedNotifications.length})
            </h3>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {relatedNotifications.slice(0, 8).map((n) => (
              <div key={n.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                <div className="flex items-start gap-2.5">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                  <div>
                    <p className="text-sm font-medium text-[#0F172A]">{n.title}</p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {n.senderName} · {formatDateTimeVi(n.createdAt)}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                  {n.targetLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
      <p className="text-[11px] font-medium text-[#64748B]">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-[#0F172A]">{value}</p>
    </div>
  );
}
