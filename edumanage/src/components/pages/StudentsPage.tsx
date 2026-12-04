import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEduManage } from '../../store/EduManageContext';
import type { Student, StudentStatus } from '../../types/edumanage';
import { downloadCsv } from '../../utils/format';
import { ConfirmModal } from '../ui/ConfirmModal';
import { StudentDetailView } from './StudentDetailView';

interface StudentsPageProps {
  initialStudentId: string | null;
  onClearInitialStudent: () => void;
}

const PAGE_SIZE = 10;

export function StudentsPage({ initialStudentId, onClearInitialStudent }: StudentsPageProps) {
  const { state, addStudent, updateStudent, deleteStudent, pushToast } = useEduManage();

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(initialStudentId);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StudentStatus>('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'gpa' | 'attendance'>('gpa');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const [formState, setFormState] = useState({
    fullName: '',
    gender: 'Nam' as 'Nam' | 'Nữ',
    dateOfBirth: '2010-05-15',
    classId: state.classrooms[0]?.id ?? 'cls-10a1',
    status: 'ACTIVE' as StudentStatus,
    address: 'Quận Cầu Giấy, Hà Nội',
    parentName: '',
    parentRelation: 'Mẹ' as 'Bố' | 'Mẹ' | 'Người giám hộ',
    parentPhone: '0900-200-888',
  });

  const activeStudent = useMemo(
    () => state.students.find((s) => s.id === (selectedStudentId ?? initialStudentId)) ?? null,
    [state.students, selectedStudentId, initialStudentId]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students
      .filter((stu) => {
        if (classFilter !== 'ALL' && stu.classId !== classFilter) return false;
        if (statusFilter !== 'ALL' && stu.status !== statusFilter) return false;
        if (q) {
          return (
            stu.fullName.toLowerCase().includes(q) ||
            stu.code.toLowerCase().includes(q) ||
            stu.email.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        const factor = sortDir === 'asc' ? 1 : -1;
        if (sortBy === 'name') return a.fullName.localeCompare(b.fullName, 'vi') * factor;
        if (sortBy === 'attendance') return (a.attendanceRate - b.attendanceRate) * factor;
        return (a.gpa - b.gpa) * factor;
      });
  }, [state.students, search, classFilter, statusFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedStudents = filteredStudents.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  if (activeStudent) {
    return (
      <StudentDetailView
        student={activeStudent}
        onBack={() => {
          setSelectedStudentId(null);
          onClearInitialStudent();
        }}
      />
    );
  }

  const toggleSort = (field: 'name' | 'gpa' | 'attendance') => {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('desc');
    }
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setFormState({
      fullName: '',
      gender: 'Nam',
      dateOfBirth: '2010-05-15',
      classId: state.classrooms[0]?.id ?? 'cls-10a1',
      status: 'ACTIVE',
      address: 'Quận Cầu Giấy, Hà Nội',
      parentName: '',
      parentRelation: 'Mẹ',
      parentPhone: '0900-200-888',
    });
    setModalOpen(true);
  };

  const openEditModal = (stu: Student) => {
    setEditingStudent(stu);
    const parent = state.parents.find((p) => p.id === stu.parentId);
    setFormState({
      fullName: stu.fullName,
      gender: stu.gender,
      dateOfBirth: stu.dateOfBirth,
      classId: stu.classId,
      status: stu.status,
      address: stu.address,
      parentName: parent?.fullName ?? '',
      parentRelation: parent?.relationship ?? 'Mẹ',
      parentPhone: parent?.phone ?? '',
    });
    setModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.fullName.trim()) return;
    if (editingStudent) {
      updateStudent(editingStudent.id, {
        fullName: formState.fullName.trim(),
        gender: formState.gender,
        dateOfBirth: formState.dateOfBirth,
        classId: formState.classId,
        status: formState.status,
        address: formState.address,
      });
    } else {
      addStudent(formState);
    }
    setModalOpen(false);
  };

  const handleExportCsv = () => {
    const headers = ['Mã HS', 'Họ và tên', 'Giới tính', 'Lớp', 'ĐTB', 'Học lực', 'Chuyên cần (%)', 'Trạng thái'];
    const rows = filteredStudents.map((s) => {
      const cls = state.classrooms.find((c) => c.id === s.classId)?.name ?? '';
      return [s.code, s.fullName, s.gender, cls, s.gpa.toFixed(1), s.academicRank, s.attendanceRate, s.status];
    });
    downloadCsv(`edumanage_hoc_sinh_${state.academicYear}.csv`, headers, rows);
    pushToast({
      type: 'success',
      title: 'Đã xuất tệp CSV danh sách học sinh',
      description: `${filteredStudents.length} bản ghi đã được tải xuống.`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="edu-card flex flex-col justify-between gap-3 p-4 lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tên, mã HS (VD: HS1001)..."
              className="edu-input pl-9"
            />
          </div>

          <select
            aria-label="Lọc theo lớp"
            value={classFilter}
            onChange={(e) => {
              setClassFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="ALL">Tất cả lớp (5)</option>
            {state.classrooms.map((c) => (
              <option key={c.id} value={c.id}>
                Lớp {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | StudentStatus);
              setPage(1);
            }}
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="ALL">Mọi trạng thái</option>
            <option value="ACTIVE">Đang học</option>
            <option value="WARNING">Cần theo dõi</option>
            <option value="LEAVE">Tạm nghỉ</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={handleExportCsv} className="edu-btn-secondary">
            <Download className="h-4 w-4" />
            Xuất CSV
          </button>
          <button type="button" onClick={openAddModal} className="edu-btn-primary">
            <Plus className="h-4 w-4" />
            Thêm học sinh
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="edu-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                <th className="px-4 py-3">Mã HS</th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    Họ và tên <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">Lớp</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('gpa')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    ĐTB <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">Học lực</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('attendance')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    Chuyên cần <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {paginatedStudents.map((stu) => {
                const cls = state.classrooms.find((c) => c.id === stu.classId);
                return (
                  <tr key={stu.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-medium text-[#64748B] tabular-nums">{stu.code}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentId(stu.id)}
                        className="font-semibold text-[#0F172A] hover:text-[#2563EB] hover:underline text-left"
                      >
                        {stu.fullName}
                      </button>
                      <p className="text-xs text-[#64748B]">{stu.gender}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#0F172A]">{cls?.name}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#2563EB] tabular-nums">
                      {stu.gpa.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#475569]">
                      {stu.academicRank}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[#0F172A] tabular-nums">
                      {stu.attendanceRate}%
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          stu.status === 'ACTIVE'
                            ? 'bg-[#F0FDF4] text-[#16A34A]'
                            : stu.status === 'WARNING'
                            ? 'bg-[#FEF2F2] text-[#EF4444]'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {stu.status === 'ACTIVE'
                          ? 'Đang học'
                          : stu.status === 'WARNING'
                          ? 'Cần theo dõi'
                          : 'Tạm nghỉ'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedStudentId(stu.id)}
                          title="Xem hồ sơ 8 tab"
                          className="rounded-md p-1.5 text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(stu)}
                          title="Chỉnh sửa"
                          className="rounded-md p-1.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingStudent(stu)}
                          title="Xóa học sinh"
                          className="rounded-md p-1.5 text-[#475569] hover:bg-[#FEF2F2] hover:text-[#EF4444]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B] sm:flex-row">
          <p className="tabular-nums">
            Hiển thị {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredStudents.length)} trên tổng số{' '}
            <strong className="text-[#0F172A]">{filteredStudents.length}</strong> học sinh
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="edu-btn-secondary px-2.5 py-1 text-xs disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Trước
            </button>
            <span className="px-2 font-medium text-[#0F172A] tabular-nums">
              Trang {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="edu-btn-secondary px-2.5 py-1 text-xs disabled:opacity-40"
            >
              Sau <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Student Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4" role="dialog" aria-modal="true">
          <div className="edu-card w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="text-base font-semibold text-[#0F172A]">
                {editingStudent ? 'Chỉnh sửa hồ sơ học sinh' : 'Thêm học sinh mới'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Đóng"
                className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#475569]">Họ và tên *</label>
                  <input
                    required
                    type="text"
                    value={formState.fullName}
                    onChange={(e) => setFormState((f) => ({ ...f, fullName: e.target.value }))}
                    placeholder="Nguyễn Minh Khang"
                    className="edu-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#475569]">Giới tính</label>
                  <select
                    value={formState.gender}
                    onChange={(e) => setFormState((f) => ({ ...f, gender: e.target.value as 'Nam' | 'Nữ' }))}
                    className="edu-input"
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#475569]">Lớp học</label>
                  <select
                    value={formState.classId}
                    onChange={(e) => setFormState((f) => ({ ...f, classId: e.target.value }))}
                    className="edu-input"
                  >
                    {state.classrooms.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#475569]">Ngày sinh</label>
                  <input
                    type="date"
                    value={formState.dateOfBirth}
                    onChange={(e) => setFormState((f) => ({ ...f, dateOfBirth: e.target.value }))}
                    className="edu-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#475569]">Trạng thái</label>
                  <select
                    value={formState.status}
                    onChange={(e) => setFormState((f) => ({ ...f, status: e.target.value as StudentStatus }))}
                    className="edu-input"
                  >
                    <option value="ACTIVE">Đang học</option>
                    <option value="WARNING">Cần theo dõi</option>
                    <option value="LEAVE">Tạm nghỉ</option>
                  </select>
                </div>
                {!editingStudent && (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#475569]">Tên phụ huynh</label>
                      <input
                        type="text"
                        value={formState.parentName}
                        onChange={(e) => setFormState((f) => ({ ...f, parentName: e.target.value }))}
                        placeholder="Nguyễn Thị Lan"
                        className="edu-input"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#475569]">SĐT phụ huynh</label>
                      <input
                        type="text"
                        value={formState.parentPhone}
                        onChange={(e) => setFormState((f) => ({ ...f, parentPhone: e.target.value }))}
                        className="edu-input"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="edu-btn-secondary">
                  Hủy bỏ
                </button>
                <button type="submit" className="edu-btn-primary">
                  {editingStudent ? 'Lưu cập nhật' : 'Thêm học sinh'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingStudent)}
        title={`Xóa hồ sơ học sinh ${deletingStudent?.fullName ?? ''}?`}
        description="Hành động này sẽ gỡ học sinh khỏi danh sách lớp và cập nhật lại toàn bộ biểu đồ thống kê."
        confirmLabel="Xóa hồ sơ"
        variant="danger"
        onConfirm={() => {
          if (deletingStudent) deleteStudent(deletingStudent.id);
          setDeletingStudent(null);
        }}
        onCancel={() => setDeletingStudent(null)}
      />
    </div>
  );
}
