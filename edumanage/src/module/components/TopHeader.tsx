import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { AppRole } from '../../scaling-demo/types';
import { BATCH_INFO } from '../seedData';
import { ModalShell } from './ModalShell';

interface TopHeaderProps {
  activeRole: AppRole;
  onChangeRole: (role: AppRole) => void;
  isParentView: boolean;
  onBackToTeacher: () => void;
  onResetMainData: () => void;
  onResetScalingData?: () => void;
}

const ROLE_TABS: { id: AppRole; step: string; label: string }[] = [
  { id: 'SUBJECT_TEACHER', step: '01', label: 'Giáo viên bộ môn' },
  { id: 'HOMEROOM_TEACHER', step: '02', label: 'Giáo viên chủ nhiệm' },
  { id: 'SCHOOL_ADMIN', step: '03', label: 'Ban Giám hiệu' },
];

export function TopHeader({
  activeRole,
  onChangeRole,
  isParentView,
  onBackToTeacher,
  onResetMainData,
  onResetScalingData,
}: TopHeaderProps) {
  const [optionsOpen, setOptionsOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-[#E5E7EB] bg-[#FFFFFF]">
        <a className="skip-link" href="#main-content">
          Bỏ qua tới nội dung chính
        </a>

        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
          {/* Left: Clean geometric SVG mark + Wordmark */}
          <button
            type="button"
            onClick={() => {
              if (isParentView) onBackToTeacher();
              else onChangeRole('SUBJECT_TEACHER');
            }}
            className="flex shrink-0 cursor-pointer items-center gap-2.5 text-left"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="28" height="28" rx="6" fill="#0F172A" />
              <path
                d="M9.5 14.2L12.6 17.3L18.8 10.8"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display hidden text-[15px] font-bold tracking-tight text-[#0F172A] sm:inline">
              {BATCH_INFO.appName}
            </span>
          </button>

          {/* Center: 3-tier scaling underline navigation */}
          {!isParentView ? (
            <nav
              aria-label="Chuyển đổi góc nhìn theo quy mô"
              className="flex h-full items-stretch gap-5 overflow-x-auto sm:gap-8"
            >
              {ROLE_TABS.map((tab) => {
                const active = activeRole === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onChangeRole(tab.id)}
                    className={`relative flex h-full cursor-pointer items-center gap-2 whitespace-nowrap text-[14px] transition-colors ${
                      active
                        ? 'font-semibold text-[#0F172A]'
                        : 'font-medium text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <span
                      className={`tabular-nums hidden text-[13px] font-semibold md:inline ${
                        active ? 'text-[#2563EB]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {tab.step}
                    </span>
                    <span>{tab.label}</span>
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#2563EB]"
                      />
                    ) : null}
                  </button>
                );
              })}
            </nav>
          ) : (
            <span className="text-[14px] font-medium text-[#64748B]">
              Mô phỏng phiếu kết quả của phụ huynh
            </span>
          )}

          {/* Right: Single crisp control */}
          <div className="flex shrink-0 items-center">
            {isParentView ? (
              <button
                type="button"
                onClick={onBackToTeacher}
                className="ed-btn-secondary !min-h-[34px]"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Quay lại bảng giáo viên</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setOptionsOpen(true)}
                className="ed-btn-secondary !min-h-[34px]"
              >
                <SlidersHorizontal
                  className="h-3.5 w-3.5 text-[#64748B]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Tùy chọn</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Options / Standards / Reset Pop-up */}
      <ModalShell
        isOpen={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        title="Tùy chọn mô phỏng và đặt lại dữ liệu"
        subtitle="Toàn bộ dữ liệu lưu cục bộ trên trình duyệt, không gửi tin nhắn thật."
        maxWidthClass="max-w-[500px]"
        footer={
          <>
            <span className="text-[13px] text-[#64748B]">
              Tải lại trang vẫn giữ nguyên trạng thái trình diễn.
            </span>
            <button
              type="button"
              onClick={() => setOptionsOpen(false)}
              className="ed-btn-secondary"
            >
              Đóng
            </button>
          </>
        }
      >
        <div className="space-y-5">
          {/* Core De 08 rules */}
          <div className="space-y-2.5 border-l-2 border-[#2563EB] pl-4 text-[13px] text-[#334155]">
            <p className="font-display text-[14px] font-semibold text-[#0F172A]">
              Quy ước hiển thị chuẩn Đề 08
            </p>
            <ul className="m-0 space-y-1.5 pl-0 list-none">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  Chỉ sử dụng 3 trạng thái: <strong className="font-semibold text-[#0F172A]">Chưa tạo phiếu</strong>,{' '}
                  <strong className="font-semibold text-[#0F172A]">Đã tạo phiếu – chưa xác nhận</strong> và{' '}
                  <strong className="font-semibold text-[#0F172A]">Đã xác nhận</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold text-[#0F172A]">
                    Tỷ lệ xác nhận bằng số phiếu đã xác nhận chia số phiếu đã tạo
                  </strong>{' '}
                  (không cộng nhóm chưa tạo phiếu). Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc.
                </span>
              </li>
            </ul>
          </div>

          {/* Separate Reset Controls */}
          <div className="space-y-2.5 border-t border-[#E5E7EB] pt-4">
            <h3 className="text-[14px] font-semibold text-[#0F172A]">
              Khôi phục dữ liệu mẫu ban đầu
            </h3>

            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] px-4 py-3">
              <div>
                <div className="text-[14px] font-medium text-[#0F172A]">
                  Dữ liệu Giáo viên bộ môn
                </div>
                <div className="text-[13px] text-[#64748B]">
                  12 học sinh mẫu thuộc lớp 10A1 và lớp 10A2
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onResetMainData();
                  setOptionsOpen(false);
                }}
                className="ed-btn-secondary shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Đặt lại</span>
              </button>
            </div>

            {onResetScalingData ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] px-4 py-3">
                <div>
                  <div className="text-[14px] font-medium text-[#0F172A]">
                    Dữ liệu bản mở rộng quy mô
                  </div>
                  <div className="text-[13px] text-[#64748B]">
                    Lớp chủ nhiệm 10A1 đa môn và 7 lớp toàn hệ thống
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onResetScalingData();
                    setOptionsOpen(false);
                  }}
                  className="ed-btn-secondary shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Đặt lại</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </ModalShell>
    </>
  );
}
