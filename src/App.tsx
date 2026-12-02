import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Info, X } from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import { HeaderBar } from './components/HeaderBar';
import { KpiSummaryCards } from './components/KpiSummaryCards';
import { ParentSlipView } from './components/ParentSlipView';
import { StudentTable } from './components/StudentTable';
import { MOCK_CLASS_5A1 } from './data/mockData';
import { useTrackerStore } from './hooks/useTrackerStore';
import type { StudentSlip } from './types/tracker';

type ActiveView = { mode: 'teacher' } | { mode: 'parent'; studentId: string };

export default function App() {
  const {
    kpi,
    filterStatus,
    setFilterStatus,
    searchQuery,
    setSearchQuery,
    filteredSlips,
    getSlipById,
    createMockSlip,
    confirmSlip,
    resetMockData,
  } = useTrackerStore();

  const [activeView, setActiveView] = useState<ActiveView>({ mode: 'teacher' });
  const [highlightedStudentId, setHighlightedStudentId] = useState<string | null>(null);
  const [viewingMessageSlip, setViewingMessageSlip] = useState<StudentSlip | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightedStudentId) return;
    const timer = window.setTimeout(() => {
      setHighlightedStudentId(null);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [highlightedStudentId]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!viewingMessageSlip) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setViewingMessageSlip(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewingMessageSlip]);

  const handleOpenParentView = (studentId: string) => {
    setActiveView({ mode: 'parent', studentId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTeacher = (highlightId?: string) => {
    setActiveView({ mode: 'teacher' });
    if (highlightId) {
      setHighlightedStudentId(highlightId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateMockSlip = (studentId: string) => {
    createMockSlip(studentId);
    setToastMessage('Đã tạo phiếu mẫu (chuyển sang Chờ xác nhận)');
  };

  const handleConfirmSlip = (studentId: string, parentMessage: string) => {
    confirmSlip(studentId, parentMessage);
    setToastMessage('Đã ghi nhận xác nhận từ màn hình Phụ huynh');
  };

  const handleResetMockData = () => {
    resetMockData();
    setActiveView({ mode: 'teacher' });
    setHighlightedStudentId(null);
    setViewingMessageSlip(null);
    setToastMessage('Đã khôi phục dữ liệu mẫu ban đầu');
  };

  const activeParentSlip =
    activeView.mode === 'parent' ? getSlipById(activeView.studentId) : undefined;

  return (
    <div className="min-h-screen bg-[#F7F5EE] text-[#1F2937]">
      <HeaderBar
        activeRole={activeView.mode === 'parent' && activeParentSlip ? 'parent' : 'teacher'}
        onResetMockData={handleResetMockData}
      />

      <main className="mx-auto max-w-6xl px-4 py-6">
        {activeView.mode === 'parent' && activeParentSlip ? (
          <ParentSlipView
            classRoom={MOCK_CLASS_5A1}
            slip={activeParentSlip}
            onConfirm={handleConfirmSlip}
            onBackToTeacher={handleBackToTeacher}
          />
        ) : (
          <div className="space-y-5">
            {/* Thông tin lớp & đợt chấm */}
            <section className="flex flex-col gap-3 rounded-2xl border border-[#E6E2D6] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F6E65]/10 text-[#1F6E65]">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#1F6E65] px-2.5 py-0.5 text-xs font-bold text-white">
                      {MOCK_CLASS_5A1.name}
                    </span>
                    <span className="text-xs font-medium text-[#4B5563]">
                      Ngày chấm: {MOCK_CLASS_5A1.examDate}
                    </span>
                  </div>
                  <h2 className="mt-1 text-base font-bold text-[#1F2937] sm:text-lg">
                    {MOCK_CLASS_5A1.examTitle}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-[#E6E2D6] bg-[#F7F5EE] px-3 py-2 text-xs text-[#4B5563]">
                <Info className="h-4 w-4 shrink-0 text-[#1F6E65]" aria-hidden="true" />
                <span>Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc</span>
              </div>
            </section>

            {/* 4 thẻ KPI */}
            <KpiSummaryCards
              kpi={kpi}
              filterStatus={filterStatus}
              onSelectFilter={setFilterStatus}
            />

            {/* Bộ lọc 1 chạm + Tìm nhanh */}
            <FilterBar
              kpi={kpi}
              filterStatus={filterStatus}
              onSelectFilter={setFilterStatus}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            {/* Danh sách học sinh */}
            <StudentTable
              slips={filteredSlips}
              highlightedStudentId={highlightedStudentId}
              onOpenParentView={handleOpenParentView}
              onCreateMockSlip={handleCreateMockSlip}
              onViewMessage={(slip) => setViewingMessageSlip(slip)}
              onResetFilters={() => {
                setFilterStatus('ALL');
                setSearchQuery('');
              }}
            />
          </div>
        )}
      </main>

      {/* Modal xem chi tiết lời nhắn phụ huynh */}
      {viewingMessageSlip ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="message-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setViewingMessageSlip(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E6E2D6] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E6E2D6] pb-3">
              <div>
                <h3 id="message-modal-title" className="text-base font-bold text-[#1F2937]">
                  Lời nhắn của phụ huynh
                </h3>
                <p className="mt-0.5 text-xs text-[#4B5563]">
                  {viewingMessageSlip.studentName} · {viewingMessageSlip.parentName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingMessageSlip(null)}
                aria-label="Đóng hộp thoại"
                className="rounded-lg p-1.5 text-[#4B5563] hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
              <p className="text-sm leading-relaxed text-[#1F2937]">
                {viewingMessageSlip.parentMessage
                  ? `“${viewingMessageSlip.parentMessage}”`
                  : 'Phụ huynh đã xác nhận phiếu kết quả (không kèm lời nhắn).'}
              </p>
              {viewingMessageSlip.confirmedAt ? (
                <p className="mt-2 text-xs font-medium text-[#047857]">
                  Thời điểm xác nhận: {viewingMessageSlip.confirmedAt}
                </p>
              ) : null}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingMessageSlip(null)}
                className="min-h-[40px] rounded-xl bg-[#1F6E65] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#185850] cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Toast thông báo gọn */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-[#1F6E65]/30 bg-[#1F6E65] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      ) : null}
    </div>
  );
}
