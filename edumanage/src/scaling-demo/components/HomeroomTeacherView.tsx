import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Info,
  Search,
  Users,
  X,
} from 'lucide-react';
import { ModalShell } from '../../module/components/ModalShell';
import { STATUS_CONFIG } from '../../module/seedData';
import { HOMEROOM_CLASSES, SUBJECT_CLASSES_10A1 } from '../mockScalingData';
import type { HomeroomStudent, MultiSubjectSlip, SubjectClassInfo } from '../types';
import { computeSlipMetrics } from '../useScalingDemoStore';

interface HomeroomTeacherViewProps {
  students: readonly HomeroomStudent[];
  onSelectStudent: (studentId: string) => void;
  onRecordSingleReminder: (studentId: string, slipId: string) => void;
}

type HomeroomViewTab = 'students' | 'pending_slips';

export function HomeroomTeacherView({
  students,
  onSelectStudent,
  onRecordSingleReminder,
}: HomeroomTeacherViewProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('ALL');
  const [onlyPending, setOnlyPending] = useState(false);
  const [viewTab, setViewTab] = useState<HomeroomViewTab>('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFormulaTip, setShowFormulaTip] = useState(false);
  const [subjectsModalOpen, setSubjectsModalOpen] = useState(false);

  const homeroomClass = HOMEROOM_CLASSES[0];
  const subjectMap = useMemo(
    () => new Map<string, SubjectClassInfo>(SUBJECT_CLASSES_10A1.map((s) => [s.id, s])),
    [],
  );

  const scopedSlips = useMemo(
    () =>
      students.flatMap((student) =>
        student.subjectSlips.filter(
          (slip) =>
            selectedSubjectId === 'ALL' || slip.subjectClassId === selectedSubjectId,
        ),
      ),
    [students, selectedSubjectId],
  );

  const metrics = useMemo(() => computeSlipMetrics(scopedSlips), [scopedSlips]);

  const studentsWithPendingCount = useMemo(
    () =>
      students.filter((student) =>
        student.subjectSlips.some(
          (slip) =>
            slip.status === 'CREATED_PENDING' &&
            (selectedSubjectId === 'ALL' || slip.subjectClassId === selectedSubjectId),
        ),
      ).length,
    [students, selectedSubjectId],
  );

  const subjectSummaries = useMemo(
    () =>
      SUBJECT_CLASSES_10A1.map((subject) => {
        const subSlips = students.flatMap((st) =>
          st.subjectSlips.filter((sl) => sl.subjectClassId === subject.id),
        );
        return {
          subject,
          metrics: computeSlipMetrics(subSlips),
        };
      }),
    [students],
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((student) => {
      if (
        q &&
        !student.studentName.toLowerCase().includes(q) &&
        !student.studentCode.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (onlyPending) {
        return student.subjectSlips.some(
          (slip) =>
            slip.status === 'CREATED_PENDING' &&
            (selectedSubjectId === 'ALL' || slip.subjectClassId === selectedSubjectId),
        );
      }
      return true;
    });
  }, [students, searchQuery, onlyPending, selectedSubjectId]);

  const crossSubjectPendingSlips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: {
      student: HomeroomStudent;
      slip: MultiSubjectSlip;
      subject: SubjectClassInfo;
    }[] = [];

    for (const student of students) {
      for (const slip of student.subjectSlips) {
        if (slip.status !== 'CREATED_PENDING') continue;
        if (selectedSubjectId !== 'ALL' && slip.subjectClassId !== selectedSubjectId) {
          continue;
        }
        const subject = subjectMap.get(slip.subjectClassId);
        if (!subject) continue;
        if (q) {
          const hit =
            student.studentName.toLowerCase().includes(q) ||
            subject.subjectName.toLowerCase().includes(q) ||
            subject.teacherName.toLowerCase().includes(q);
          if (!hit) continue;
        }
        list.push({ student, slip, subject });
      }
    }
    return list;
  }, [students, selectedSubjectId, searchQuery, subjectMap]);

  return (
    <>
      <div className="space-y-6">
        {/* Clean Editorial Heading with SVG chevrons */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-1 text-[13px] text-[#64748B]">
              <span>Bản mở rộng quy mô</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" aria-hidden="true" />
              <span>1 lớp chủ nhiệm</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" aria-hidden="true" />
              <span>{students.length} học sinh</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" aria-hidden="true" />
              <span className="font-medium text-[#2563EB]">
                {SUBJECT_CLASSES_10A1.length} lớp bộ môn
              </span>
            </div>
            <h1 className="font-display mt-1.5 text-[26px] font-extrabold tracking-tight text-[#0F172A]">
              Lớp chủ nhiệm 10A1
            </h1>
          </div>

          <p className="text-[13px] text-[#64748B]">
            Phụ trách:{' '}
            <strong className="font-medium text-[#0F172A]">
              {homeroomClass.homeroomTeacherName}
            </strong>
          </p>
        </div>

        {/* 7 + 5 Executive Overview Band */}
        <section
          aria-label="Tổng quan đa môn lớp chủ nhiệm 10A1"
          className="grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          {/* Left 7 columns: Overall Multi-subject Rate + 4-Subject Visual Matrix */}
          <div className="ed-card relative flex flex-col justify-between p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Tỷ lệ xác nhận đa môn của lớp 10A1
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSubjectsModalOpen(true)}
                    className="ed-link-action text-[#2563EB]"
                  >
                    Chi tiết 4 môn
                  </button>
                  <button
                    type="button"
                    aria-label="Giải thích công thức tỷ lệ xác nhận đa môn"
                    onClick={() => setShowFormulaTip((prev) => !prev)}
                    onMouseEnter={() => setShowFormulaTip(true)}
                    onMouseLeave={() => setShowFormulaTip(false)}
                    className="rounded p-1 text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
                  >
                    <Info className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <span className="font-display tabular-nums text-[38px] font-extrabold tracking-tight text-[#0F172A] leading-none">
                  {metrics.confirmationRate}%
                </span>
                <span className="tabular-nums text-[14px] text-[#475569]">
                  {metrics.confirmedSlips} trên {metrics.createdSlips} phiếu đã tạo
                </span>
              </div>

              {showFormulaTip ? (
                <div
                  role="tooltip"
                  className="absolute top-12 right-5 z-30 w-[300px] rounded-lg border border-[#0F172A] bg-[#0F172A] p-3.5 text-[13px] leading-relaxed text-white shadow-lg"
                >
                  Công thức: <strong className="font-semibold">Đã xác nhận chia số phiếu đã tạo</strong>{' '}
                  (không cộng {metrics.notCreatedSlips} phiếu chưa tạo). Đây{' '}
                  <strong className="font-semibold">không phải</strong> tỷ lệ đã gửi hay đã đọc.
                </div>
              ) : null}
            </div>

            {/* 4-Subject Bird's-Eye Mini Bars (click any subject to filter!) */}
            <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-[#E5E7EB] pt-4 sm:grid-cols-2">
              {subjectSummaries.map(({ subject, metrics: subMetrics }) => {
                const active = selectedSubjectId === subject.id;
                return (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() =>
                      setSelectedSubjectId(active ? 'ALL' : subject.id)
                    }
                    className="block w-full cursor-pointer text-left group"
                  >
                    <div className="flex items-center justify-between text-[13px]">
                      <span
                        className={`font-medium ${
                          active
                            ? 'text-[#2563EB]'
                            : 'text-[#0F172A] group-hover:text-[#2563EB]'
                        }`}
                      >
                        {subject.subjectName}
                      </span>
                      <span className="tabular-nums font-semibold text-[#0F172A]">
                        {subMetrics.confirmationRate}%
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
                      aria-hidden="true"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          subMetrics.confirmationRate < 50
                            ? 'bg-[#D97706]'
                            : 'bg-[#2563EB]'
                        }`}
                        style={{ width: `${subMetrics.confirmationRate}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 columns: 2 Key Homeroom Actions */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <button
              type="button"
              data-active={viewTab === 'pending_slips'}
              onClick={() => setViewTab('pending_slips')}
              className="ed-interactive-tile flex cursor-pointer items-center justify-between gap-4 p-5 text-left"
            >
              <div>
                <span className="text-[13px] font-medium text-[#64748B]">
                  Tồn đọng chéo toàn bộ môn
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display tabular-nums text-[28px] font-extrabold tracking-tight text-[#B45309] leading-none">
                    {metrics.pendingSlips}
                  </span>
                  <span className="text-[14px] font-medium text-[#0F172A]">
                    phiếu chưa xác nhận
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-[#2563EB]">
                  Bấm xem danh sách tồn đọng chéo các môn
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[#0F172A]">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              data-active={viewTab === 'students' && onlyPending}
              onClick={() => {
                setViewTab('students');
                setOnlyPending((prev) => !prev);
              }}
              className="ed-interactive-tile flex flex-1 cursor-pointer items-center justify-between gap-4 p-5 text-left"
            >
              <div>
                <span className="text-[13px] font-medium text-[#64748B]">
                  Nhắc gộp cho phụ huynh
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display tabular-nums text-[28px] font-extrabold tracking-tight text-[#0F172A] leading-none">
                    {studentsWithPendingCount}
                  </span>
                  <span className="tabular-nums text-[14px] font-medium text-[#475569]">
                    trên {students.length} học sinh còn môn chờ
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-[#64748B]">
                  Gom nhắc một lần thay vì từng môn nhắn rời rạc.
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[#0F172A]">
                <Users className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>
          </div>
        </section>

        {/* Clean Focused Homeroom Table */}
        <section aria-label="Danh sách lớp chủ nhiệm 10A1" className="ed-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-[#E5E7EB] px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewTab('students')}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                  viewTab === 'students'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                }`}
              >
                Theo học sinh{' '}
                <span className="tabular-nums opacity-75">({filteredStudents.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setViewTab('pending_slips')}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                  viewTab === 'pending_slips'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                }`}
              >
                Phiếu chưa xác nhận chéo môn{' '}
                <span className="tabular-nums opacity-75">
                  ({crossSubjectPendingSlips.length})
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Lọc theo môn học"
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="ed-input h-9 w-auto cursor-pointer px-3 text-[13px] font-medium"
              >
                <option value="ALL">Tất cả 4 môn</option>
                {SUBJECT_CLASSES_10A1.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.subjectName} ({sub.teacherName.replace(' (Mẫu)', '')})
                  </option>
                ))}
              </select>

              {viewTab === 'students' ? (
                <button
                  type="button"
                  aria-pressed={onlyPending}
                  onClick={() => setOnlyPending((prev) => !prev)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    onlyPending
                      ? 'border-[#B45309] bg-[#FFFBEB] text-[#B45309]'
                      : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  Chỉ chưa xác nhận
                </button>
              ) : null}

              <div className="relative w-full sm:w-[210px]">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm học sinh..."
                  aria-label="Tìm kiếm học sinh lớp chủ nhiệm"
                  className="ed-input h-9 pr-7 pl-8 text-[13px]"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="absolute top-1/2 right-2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          {viewTab === 'students' ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[13px] font-medium text-[#64748B]">
                    <th className="py-3 pr-3 pl-5 whitespace-nowrap">Học sinh</th>
                    <th className="px-3 py-3">Tình trạng các lớp bộ môn</th>
                    <th className="px-3 py-3 whitespace-nowrap">Tiến độ xác nhận</th>
                    <th className="py-3 pr-5 pl-3 text-right whitespace-nowrap">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredStudents.map((student) => {
                    const visibleSlips =
                      selectedSubjectId === 'ALL'
                        ? student.subjectSlips
                        : student.subjectSlips.filter(
                            (s) => s.subjectClassId === selectedSubjectId,
                          );
                    const stMetrics = computeSlipMetrics(visibleSlips);

                    return (
                      <tr
                        key={student.id}
                        onClick={() => onSelectStudent(student.id)}
                        className="cursor-pointer transition-colors hover:bg-[#F8FAFC]"
                      >
                        <td className="py-3.5 pr-3 pl-5 align-middle whitespace-nowrap">
                          <div className="font-medium text-[#0F172A]">
                            {student.studentName}
                          </div>
                          <div className="tabular-nums text-[13px] text-[#94A3B8]">
                            Mã {student.studentCode}
                          </div>
                        </td>

                        <td className="px-3 py-3.5 align-middle">
                          <div className="flex flex-wrap gap-2">
                            {visibleSlips.map((slip) => {
                              const sub = subjectMap.get(slip.subjectClassId);
                              const stMeta = STATUS_CONFIG[slip.status];
                              return (
                                <span
                                  key={slip.slipId}
                                  title={`${sub?.subjectName ?? ''} (${sub?.teacherName ?? ''}): ${slip.score.toFixed(1)}/${slip.maxScore} — ${stMeta.label}`}
                                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 py-1 text-[13px]"
                                >
                                  <span
                                    className="h-2 w-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: stMeta.dotHex }}
                                    aria-hidden="true"
                                  />
                                  <span className="text-[#475569]">
                                    {sub?.shortName ?? 'Môn'}
                                  </span>
                                  <span className="tabular-nums font-semibold text-[#0F172A]">
                                    {slip.score.toFixed(1)}
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        </td>

                        <td className="tabular-nums px-3 py-3.5 align-middle whitespace-nowrap">
                          <div className="text-[14px] font-semibold text-[#0F172A]">
                            {stMetrics.confirmedSlips}/{stMetrics.createdSlips}{' '}
                            <span className="font-normal text-[#64748B]">
                              ({stMetrics.confirmationRate}%)
                            </span>
                          </div>
                          {stMetrics.pendingSlips > 0 ? (
                            <div className="text-[13px] text-[#B45309]">
                              Còn {stMetrics.pendingSlips} môn chờ xác nhận
                            </div>
                          ) : (
                            <div className="text-[13px] text-[#15803D]">
                              Đã xác nhận đủ
                            </div>
                          )}
                        </td>

                        <td
                          className="py-3.5 pr-5 pl-3 text-right align-middle whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectStudent(student.id)}
                            className="ed-link-action font-semibold text-[#2563EB]"
                          >
                            <span>Hồ sơ đa môn</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[13px] font-medium text-[#64748B]">
                    <th className="py-3 pr-3 pl-5">Học sinh</th>
                    <th className="px-3 py-3">Môn học và giáo viên</th>
                    <th className="px-3 py-3 whitespace-nowrap">Điểm</th>
                    <th className="px-3 py-3 whitespace-nowrap">Số lần nhắc</th>
                    <th className="py-3 pr-5 pl-3 text-right whitespace-nowrap">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {crossSubjectPendingSlips.map(({ student, slip, subject }) => (
                    <tr
                      key={slip.slipId}
                      className="transition-colors hover:bg-[#F8FAFC]"
                    >
                      <td className="py-3.5 pr-3 pl-5 align-middle font-medium text-[#0F172A] whitespace-nowrap">
                        {student.studentName}
                      </td>
                      <td className="px-3 py-3.5 align-middle">
                        <span className="font-medium text-[#0F172A]">
                          {subject.subjectName}
                        </span>
                        <span className="ml-2 text-[13px] text-[#64748B]">
                          {subject.teacherName}
                        </span>
                      </td>
                      <td className="tabular-nums px-3 py-3.5 align-middle font-semibold text-[#0F172A] whitespace-nowrap">
                        {slip.score.toFixed(1)}/{slip.maxScore}
                      </td>
                      <td className="tabular-nums px-3 py-3.5 align-middle text-[13px] text-[#64748B] whitespace-nowrap">
                        {slip.reminderCount > 0 ? `${slip.reminderCount} lần` : 'Chưa nhắc'}
                      </td>
                      <td className="py-3.5 pr-5 pl-3 text-right align-middle whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              onRecordSingleReminder(student.id, slip.slipId)
                            }
                            className="ed-link-action"
                          >
                            Ghi nhận nhắc
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectStudent(student.id)}
                            className="ed-btn-secondary !min-h-[32px] !px-3"
                          >
                            Hồ sơ
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#F8F9FB] px-5 py-2.5 text-[13px] text-[#64748B]">
            <span>
              Lưu ý: Đã tạo phiếu không đồng nghĩa với đã gửi, đã nhận hay đã đọc. Bấm vào dòng học sinh để xem hồ sơ đa môn.
            </span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                Đã xác nhận
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
                Chưa xác nhận
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#94A3B8]" aria-hidden="true" />
                Chưa tạo phiếu
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Pop-up: Detailed 4 Subject Teachers Breakdown */}
      <ModalShell
        isOpen={subjectsModalOpen}
        onClose={() => setSubjectsModalOpen(false)}
        title="Tiến độ 4 lớp bộ môn thuộc lớp 10A1"
        subtitle="Bấm vào một môn để lọc nhanh danh sách học sinh theo đúng môn đó."
        maxWidthClass="max-w-[540px]"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setSelectedSubjectId('ALL');
                setSubjectsModalOpen(false);
              }}
              className="ed-link-action"
            >
              Hiển thị cả 4 môn
            </button>
            <button
              type="button"
              onClick={() => setSubjectsModalOpen(false)}
              className="ed-btn-secondary"
            >
              Đóng
            </button>
          </>
        }
      >
        <div className="divide-y divide-[#E5E7EB]">
          {subjectSummaries.map(({ subject, metrics: subMetrics }) => (
            <button
              key={subject.id}
              type="button"
              onClick={() => {
                setSelectedSubjectId(subject.id);
                setSubjectsModalOpen(false);
              }}
              className="block w-full cursor-pointer py-3.5 text-left transition-colors first:pt-0 last:pb-0 hover:opacity-85"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="font-display text-[15px] font-semibold text-[#0F172A]">
                    {subject.subjectName}
                  </span>
                  <span className="ml-2 text-[13px] text-[#64748B]">
                    {subject.teacherName}
                  </span>
                </div>
                <span className="font-display tabular-nums text-[17px] font-bold text-[#0F172A]">
                  {subMetrics.confirmationRate}%
                </span>
              </div>

              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-[#2563EB]"
                  style={{ width: `${subMetrics.confirmationRate}%` }}
                />
              </div>

              <div className="tabular-nums mt-2 flex gap-4 text-[13px] text-[#64748B]">
                <span>
                  Đã xác nhận: {subMetrics.confirmedSlips} trên {subMetrics.createdSlips}
                </span>
                {subMetrics.pendingSlips > 0 ? (
                  <span className="text-[#B45309]">
                    Chưa xác nhận: {subMetrics.pendingSlips}
                  </span>
                ) : (
                  <span className="text-[#15803D]">Đã xác nhận đủ</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </ModalShell>
    </>
  );
}
