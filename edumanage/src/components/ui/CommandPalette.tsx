import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Compass, Search, ShieldCheck, User, X } from 'lucide-react';
import { getAllowedNavItems, ROLE_META } from '../../config/navigation';
import { useEduManage } from '../../store/EduManageContext';
import type { NavPageId, UserRole } from '../../types/edumanage';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: NavPageId) => void;
  onSelectStudent: (studentId: string) => void;
}

const ROLES: UserRole[] = ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'];

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onSelectStudent,
}: CommandPaletteProps) {
  const { state, setRole } = useEduManage();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const allowedNav = getAllowedNavItems(state.currentRole);
  const q = query.trim().toLowerCase();

  const matchedNav = useMemo(
    () => allowedNav.filter((item) => !q || item.label.toLowerCase().includes(q)),
    [allowedNav, q]
  );

  const matchedStudents = useMemo(() => {
    if (state.currentRole === 'STUDENT' || state.currentRole === 'PARENT') return [];
    if (!q) return state.students.slice(0, 4);
    return state.students
      .filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [state.students, state.currentRole, q]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0F172A]/45 p-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh và điều hướng"
      onClick={onClose}
    >
      <div
        className="edu-card edu-modal-enter w-full max-w-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#64748B]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm nhanh học sinh (VD: HS1001), chuyển trang hoặc đổi vai trò..."
            className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm nhanh"
            className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto p-3">
          {/* Quick Role Switch */}
          <div>
            <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Chuyển nhanh vai trò
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {ROLES.map((role) => {
                const active = state.currentRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setRole(role);
                      onClose();
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                        : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {ROLE_META[role].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation */}
          {matchedNav.length > 0 && (
            <div>
              <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Chức năng
              </p>
              <div className="space-y-0.5">
                {matchedNav.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-[#1E293B] hover:bg-[#F8FAFC]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Compass className="h-4 w-4 text-[#64748B]" />
                      {item.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#94A3B8]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Students */}
          {matchedStudents.length > 0 && (
            <div>
              <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Hồ sơ học sinh (100 HS)
              </p>
              <div className="space-y-0.5">
                {matchedStudents.map((stu) => {
                  const cls = state.classrooms.find((c) => c.id === stu.classId);
                  return (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => {
                        onSelectStudent(stu.id);
                        onNavigate('students');
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-[#F8FAFC]"
                    >
                      <span className="flex items-center gap-2.5">
                        <User className="h-4 w-4 text-[#2563EB]" />
                        <span className="font-medium text-[#0F172A]">{stu.fullName}</span>
                        <span className="text-xs text-[#64748B] tabular-nums">
                          {stu.code} · {cls?.name}
                        </span>
                      </span>
                      <span className="text-xs font-semibold text-[#2563EB] tabular-nums">
                        ĐTB {stu.gpa.toFixed(1)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-[11px] text-[#64748B]">
          <span>Phím tắt: Ctrl + K để mở bất cứ lúc nào</span>
          <span>ESC để đóng</span>
        </div>
      </div>
    </div>
  );
}
