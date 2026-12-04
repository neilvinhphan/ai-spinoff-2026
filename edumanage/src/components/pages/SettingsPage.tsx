import { useState } from 'react';
import { Check, RotateCcw, Shield } from 'lucide-react';
import { NAV_ITEMS, ROLE_META } from '../../config/navigation';
import { useEduManage } from '../../store/EduManageContext';
import type { UserRole } from '../../types/edumanage';
import { ConfirmModal } from '../ui/ConfirmModal';

const ROLES: UserRole[] = ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'];

export function SettingsPage() {
  const { state, setAcademicFilter, resetDemoData } = useEduManage();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <div className="edu-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">Cấu hình năm học & Dữ liệu</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Quản lý thiết lập hiển thị chung cho toàn bộ nền tảng EduManage
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="edu-btn-danger"
          >
            <RotateCcw className="h-4 w-4" />
            Khôi phục dữ liệu mẫu (100 HS)
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Năm học hiện tại</label>
            <select
              value={state.academicYear}
              onChange={(e) => setAcademicFilter(e.target.value, state.semester)}
              className="edu-input"
            >
              <option value="2025-2026">2025-2026</option>
              <option value="2024-2025">2024-2025</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Học kỳ mặc định</label>
            <select
              value={state.semester}
              onChange={(e) =>
                setAcademicFilter(state.academicYear, e.target.value as 'HK1' | 'HK2')
              }
              className="edu-input"
            >
              <option value="HK2">Học kỳ II</option>
              <option value="HK1">Học kỳ I</option>
            </select>
          </div>
        </div>
      </div>

      {/* Role Permission Matrix */}
      <div className="edu-card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[#E2E8F0] px-5 py-4">
          <Shield className="h-4 w-4 text-[#2563EB]" />
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Ma trận phân quyền 4 vai trò (RBAC)
            </h3>
            <p className="text-xs text-[#64748B]">
              Sidebar và quyền thao tác trên toàn hệ thống tự động đồng bộ theo ma trận này
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                <th className="px-5 py-3">Module chức năng</th>
                {ROLES.map((role) => (
                  <th key={role} className="px-4 py-3 text-center">
                    {ROLE_META[role].shortLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {NAV_ITEMS.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3 font-medium text-[#0F172A]">{item.label}</td>
                  {ROLES.map((role) => {
                    const allowed = item.allowedRoles.includes(role);
                    return (
                      <td key={role} className="px-4 py-3 text-center">
                        {allowed ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="text-xs text-[#CBD5E1]">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Khôi phục toàn bộ dữ liệu mẫu?"
        description="Hành động này đặt lại toàn bộ 100 học sinh, điểm số, thông báo và hộp thư phản hồi về trạng thái ban đầu."
        confirmLabel="Khôi phục ngay"
        variant="danger"
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
