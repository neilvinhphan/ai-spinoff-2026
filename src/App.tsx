import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { BatchReminderModal } from './components/BatchReminderModal';
import { ClassComparisonBar, type WorkspaceTab } from './components/ClassComparisonBar';
import { ClassOverviewTable } from './components/ClassOverviewTable';
import { FilterBar } from './components/FilterBar';
import { HeaderBar } from './components/HeaderBar';
import { KpiSummaryCards } from './components/KpiSummaryCards';
import { ParentSlipView } from './components/ParentSlipView';
import { ReminderDrawer } from './components/ReminderDrawer';
import { StudentTable } from './components/StudentTable';
import { MOCK_BATCHES, MOCK_CLASSES } from './data/mockData';
import { getBatchById, useTrackerStore } from './hooks/useTrackerStore';
import type { FilterStatus, StudentSlip } from './types/tracker';

type ActiveView = { mode: 'teacher' } | { mode: 'parent'; studentId: string };

function getInitialActiveView(slips: readonly StudentSlip[]): ActiveView {
  if (typeof window === 'undefined') return { mode: 'teacher' };
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'parent') {
    const studentId = params.get('student');
    if (studentId) {
      const found = slips.find(
        (slip) => slip.id === studentId && slip.status !== 'NOT_CREATED',
      );
      if (found) {
        return { mode: 'parent', studentId: found.id };
      }
    }
  }
  return { mode: 'teacher' };
}

function getInitialWorkspaceTab(): WorkspaceTab {
  if (typeof window === 'undefined') return 'class';
  const params = new URLSearchParams(window.location.search);
  return params.get('tab') === 'overview' ? 'overview' : 'class';
}

export default function App() {
  const {
    slips,
    activeClassId,
    activeClass,
    activeBatchId,
    activeBatch,
    classBatches,
    selectClass,
    selectBatch,
    classSummaries,
    kpi,
    overallKpi,
    operationalImpact,
    filterStatus,
    setFilterStatus,
    searchQuery,
    setSearchQuery,
    filteredSlips,
    getSlipById,
    createMockSlip,
    confirmSlip,
    logReminder,
    logBatchReminders,
    resetMockData,
  } = useTrackerStore();

  const [activeView, setActiveView] = useState<ActiveView>(() =>
    getInitialActiveView(slips),
  );
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>(() =>
    getInitialWorkspaceTab(),
  );
  const [highlightedStudentId, setHighlightedStudentId] = useState<string | null>(null);
  const [viewingMessageSlip, setViewingMessageSlip] = useState<StudentSlip | null>(null);
  const [reminderDrawerSlipId, setReminderDrawerSlipId] = useState<string | null>(null);
  const [selectedPendingIds, setSelectedPendingIds] = useState<string[]>([]);
  const [batchReminderOpen, setBatchReminderOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setSelectedPendingIds([]);
    setBatchReminderOpen(false);
  }, [activeClassId, activeBatchId, filterStatus]);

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
    setReminderDrawerSlipId(null);
    setActiveView({ mode: 'parent', studentId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTeacher = (highlightId?: string) => {
    if (
      highlightId &&
      (filterStatus === 'CREATED_PENDING' ||
        filterStatus === 'OVERDUE_72H' ||
        filterStatus === 'OVERDUE_7D')
    ) {
      setFilterStatus('ALL');
    }
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    if (highlightId) {
      setHighlightedStudentId(highlightId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToClass = (
    classId: string,
    initialFilter: FilterStatus = 'ALL',
    batchId?: string,
  ) => {
    selectClass(classId, initialFilter, batchId);
    setWorkspaceTab('class');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateMockSlip = (studentId: string) => {
    createMockSlip(studentId);
    setToastMessage('Đã tạo phiếu (mô phỏng) — chuyển sang Chờ xác nhận');
  };

  const handleConfirmSlip = (studentId: string, parentMessage: string) => {
    confirmSlip(studentId, parentMessage);
    setToastMessage('Đã ghi nhận xác nhận từ màn hình Phụ huynh');
  };

  const handleResetMockData = () => {
    resetMockData();
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setHighlightedStudentId(null);
    setViewingMessageSlip(null);
    setReminderDrawerSlipId(null);
    setSelectedPendingIds([]);
    setBatchReminderOpen(false);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setToastMessage('Đã khôi phục dữ liệu mẫu ban đầu cho cả 2 lớp');
  };

  const activeParentSlip =
    activeView.mode === 'parent' ? getSlipById(activeView.studentId) : undefined;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const effectiveView =
      activeView.mode === 'parent' && activeParentSlip ? 'parent' : 'teacher';
    const effectiveClass =
      effectiveView === 'parent' && activeParentSlip
        ? activeParentSlip.classId
        : activeClassId;
    const effectiveBatch =
      effectiveView === 'parent' && activeParentSlip
        ? activeParentSlip.batchId
        : activeBatchId;

    const isDefaultState =
      effectiveClass === MOCK_CLASSES[0].id &&
      effectiveBatch === MOCK_BATCHES[0].id &&
      workspaceTab === 'class' &&
      effectiveView === 'teacher';

    let nextUrl = window.location.pathname;
    if (!isDefaultState) {
      const params = new URLSearchParams();
      params.set('class', effectiveClass);
      params.set('batch', effectiveBatch);
      params.set('tab', workspaceTab);
      params.set('view', effectiveView);
      if (effectiveView === 'parent' && activeParentSlip) {
        params.set('student', activeParentSlip.id);
      }
      nextUrl = `${window.location.pathname}?${params.toString()}`;
    }

    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [activeClassId, activeBatchId, workspaceTab, activeView, activeParentSlip]);

  const activeParentClassRoom = activeParentSlip
    ? MOCK_CLASSES.find((cls) => cls.id === activeParentSlip.classId) ?? activeClass
    : activeClass;

  const activeParentBatch = activeParentSlip
    ? getBatchById(activeParentSlip.batchId)
    : activeBatch;

  const activeDrawerSlip = reminderDrawerSlipId
    ? getSlipById(reminderDrawerSlipId) ?? null
    : null;

  const activeDrawerBatch = activeDrawerSlip
    ? getBatchById(activeDrawerSlip.batchId)
    : activeBatch;

  return (
    <div className="min-h-screen bg-[#F7F5EE] text-[#1F2937]">
      <HeaderBar
        activeRole={activeView.mode === 'parent' && activeParentSlip ? 'parent' : 'teacher'}
        onResetMockData={handleResetMockData}
      />

      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-4 sm:py-6">
        {activeView.mode === 'parent' && activeParentSlip ? (
          <ParentSlipView
            classRoom={activeParentClassRoom}
            batch={activeParentBatch}
            slip={activeParentSlip}
            onConfirm={handleConfirmSlip}
            onBackToTeacher={handleBackToTeacher}
          />
        ) : (
          <div className="space-y-4 sm:space-y-5">
            {/* Kiến trúc 3 tầng & Thanh tiến trình 4 bước v1.15.9 */}
            <ClassComparisonBar
              classSummaries={classSummaries}
              activeClassId={activeClassId}
              activeBatch={activeBatch}
              classBatches={classBatches}
              activeBatchKpi={kpi}
              workspaceTab={workspaceTab}
              onChangeWorkspaceTab={setWorkspaceTab}
              onSelectClass={(classId) => selectClass(classId, 'ALL')}
              onSelectBatch={(batchId) => selectBatch(batchId, 'ALL')}
            />

            {workspaceTab === 'overview' ? (
              <ClassOverviewTable
                classSummaries={classSummaries}
                overallKpi={overallKpi}
                activeClassId={activeClassId}
                onJumpToClass={handleJumpToClass}
              />
            ) : (
              <>
                {/* 4 thẻ KPI (bấm lọc 1 chạm) */}
                <KpiSummaryCards
                  kpi={kpi}
                  activeFilter={filterStatus}
                  onSelectFilter={setFilterStatus}
                />

                {/* Bộ lọc 1 chạm + Quá hạn >72h / >7 ngày + Dải nối Business */}
                <FilterBar
                  kpi={kpi}
                  operationalImpact={operationalImpact}
                  filterStatus={filterStatus}
                  onSelectFilter={setFilterStatus}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />

                {/* Danh sách học sinh kèm Nhắc hàng loạt, Nhật ký sổ gọn & Phân trang > 20 HS */}
                <StudentTable
                  slips={filteredSlips}
                  resetPageKey={`${activeClassId}:${activeBatchId}:${filterStatus}:${searchQuery}`}
                  highlightedStudentId={highlightedStudentId}
                  selectedPendingIds={selectedPendingIds}
                  onToggleSelectPending={(studentId) =>
                    setSelectedPendingIds((prev) =>
                      prev.includes(studentId)
                        ? prev.filter((id) => id !== studentId)
                        : [...prev, studentId],
                    )
                  }
                  onSelectPendingBatch={setSelectedPendingIds}
                  onOpenBatchReminder={() => setBatchReminderOpen(true)}
                  onOpenParentView={handleOpenParentView}
                  onCreateMockSlip={handleCreateMockSlip}
                  onOpenReminderDrawer={(slip) => setReminderDrawerSlipId(slip.id)}
                  onViewMessage={(slip) => setViewingMessageSlip(slip)}
                  onResetFilters={() => {
                    setFilterStatus('ALL');
                    setSearchQuery('');
                  }}
                />
              </>
            )}
          </div>
        )}
      </main>

      {/* Điểm cộng 2 & 3: Drawer soạn mẫu lời nhắn + AI Guardrail + Mô phỏng nhắc lần 2 */}
      <ReminderDrawer
        isOpen={Boolean(activeDrawerSlip)}
        slip={activeDrawerSlip}
        batch={activeDrawerBatch}
        onClose={() => setReminderDrawerSlipId(null)}
        onLogReminder={(studentId, payload) => {
          logReminder(studentId, payload);
        }}
        onNotify={(msg) => setToastMessage(msg)}
      />

      {/* Modal mô phỏng nhắc hàng loạt kèm Guardrail 3 chốt */}
      <BatchReminderModal
        isOpen={batchReminderOpen}
        slips={filteredSlips.filter(
          (s) => s.status === 'CREATED_PENDING' && selectedPendingIds.includes(s.id),
        )}
        batch={activeBatch}
        onClose={() => setBatchReminderOpen(false)}
        onConfirm={({ studentIds, messageTemplate, tone }) => {
          logBatchReminders(studentIds, {
            messageTemplate,
            examTitle: activeBatch.title,
            tone,
          });
          setSelectedPendingIds([]);
          setBatchReminderOpen(false);
          setToastMessage(
            `Đã ghi nhận mô phỏng nhắc cho ${studentIds.length} phiếu chờ xác nhận (không gửi tin thật)`,
          );
        }}
      />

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
          className="fixed inset-x-4 bottom-4 z-50 flex items-center gap-2 rounded-xl border border-[#1F6E65]/30 bg-[#1F6E65] px-4 py-2.5 text-sm font-medium text-white shadow-lg sm:left-auto sm:right-4 sm:max-w-md"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      ) : null}
    </div>
  );
}
