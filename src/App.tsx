import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  MessageSquareQuote,
  Sparkles,
  X,
} from 'lucide-react';
import type { WorkspaceTab } from './components/ClassComparisonBar';
import { ClassOverviewTable } from './components/ClassOverviewTable';
import { FilterBar, OperationalImpactStrip } from './components/FilterBar';
import { FocusedSidebar } from './components/FocusedSidebar';
import { HeaderBar } from './components/HeaderBar';
import { KpiSummaryCards } from './components/KpiSummaryCards';
import { ParentSlipView } from './components/ParentSlipView';
import { ReminderDrawer } from './components/ReminderDrawer';
import { StudentTable } from './components/StudentTable';
import { MOCK_BATCHES, MOCK_CLASSES } from './data/mockData';
import {
  computeKpiForSlips,
  getBatchById,
  useTrackerStore,
} from './hooks/useTrackerStore';
import type { FilterStatus, KpiStats, StudentSlip } from './types/tracker';

type ActiveView = { mode: 'teacher' } | { mode: 'parent'; studentId: string };
type BatchSubView = 'step3' | 'branch3b' | 'step4';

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

function getInitialBatchSubView(): BatchSubView {
  if (typeof window === 'undefined') return 'step4';
  const params = new URLSearchParams(window.location.search);
  const stepParam = params.get('step');
  if (stepParam === 'results') return 'step3';
  if (stepParam === 'comments') return 'branch3b';
  return 'step4';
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
    resetMockData,
  } = useTrackerStore();

  const [activeView, setActiveView] = useState<ActiveView>(() =>
    getInitialActiveView(slips),
  );
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>(() =>
    getInitialWorkspaceTab(),
  );
  const [batchSubView, setBatchSubView] = useState<BatchSubView>(() =>
    getInitialBatchSubView(),
  );
  const [splitSlipId, setSplitSlipId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [highlightedStudentId, setHighlightedStudentId] = useState<string | null>(null);
  const [viewingMessageSlip, setViewingMessageSlip] = useState<StudentSlip | null>(null);
  const [reminderDrawerSlipId, setReminderDrawerSlipId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const batchKpiMap = useMemo<Record<string, KpiStats>>(() => {
    const map: Record<string, KpiStats> = {};
    for (const batch of MOCK_BATCHES) {
      map[batch.id] = computeKpiForSlips(
        slips.filter((slip) => slip.batchId === batch.id),
      );
    }
    return map;
  }, [slips]);

  const activeBatchSlips = useMemo(
    () => slips.filter((slip) => slip.batchId === activeBatch.id),
    [slips, activeBatch.id],
  );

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

  const activeParentSlip =
    activeView.mode === 'parent' ? getSlipById(activeView.studentId) : undefined;
  const isParentView = activeView.mode === 'parent' && Boolean(activeParentSlip);

  const activeSplitSlip = splitSlipId ? getSlipById(splitSlipId) : undefined;
  const isSplitActive =
    !isParentView &&
    workspaceTab === 'class' &&
    batchSubView === 'step4' &&
    Boolean(activeSplitSlip);

  const isFocusedMode =
    isParentView || workspaceTab === 'overview' || batchSubView === 'step4';

  const handleOpenParentView = (studentId: string) => {
    if (isSplitActive) {
      setSplitSlipId(studentId);
      return;
    }
    setReminderDrawerSlipId(null);
    setActiveView({ mode: 'parent', studentId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTeacher = (highlightId?: string) => {
    if (highlightId && (filterStatus === 'CREATED_PENDING' || filterStatus === 'OVERDUE_72H')) {
      setFilterStatus('ALL');
    }
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setBatchSubView('step4');
    if (highlightId) {
      setHighlightedStudentId(highlightId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectClassFromSidebar = (classId: string) => {
    selectClass(classId, 'ALL');
    setWorkspaceTab('class');
    setActiveView({ mode: 'teacher' });
    setSplitSlipId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectBatchFromSidebar = (batchId: string) => {
    selectBatch(batchId, 'ALL');
    setWorkspaceTab('class');
    setActiveView({ mode: 'teacher' });
    setSplitSlipId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOverview = () => {
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('overview');
    setSplitSlipId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToOriginalApp = () => {
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setBatchSubView('step3');
    setSplitSlipId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToClass = (
    classId: string,
    initialFilter: FilterStatus = 'ALL',
    batchId?: string,
  ) => {
    selectClass(classId, initialFilter, batchId);
    setWorkspaceTab('class');
    setBatchSubView('step4');
    setSplitSlipId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSplitView = () => {
    if (isSplitActive) {
      setSplitSlipId(null);
      return;
    }

    const candidate =
      activeBatchSlips.find((slip) => slip.status === 'CREATED_PENDING') ??
      activeBatchSlips.find((slip) => slip.status !== 'NOT_CREATED');

    if (!candidate) {
      setToastMessage('Chưa có phiếu nào được tạo trong đợt này để chia đôi 2 vai');
      return;
    }

    setReminderDrawerSlipId(null);
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setBatchSubView('step4');
    setSplitSlipId(candidate.id);
  };

  const handleCreateMockSlip = (studentId: string) => {
    createMockSlip(studentId);
    setToastMessage('Đã tạo phiếu — chuyển sang Chờ xác nhận');
  };

  const handleConfirmSlip = (studentId: string, parentMessage: string) => {
    confirmSlip(studentId, parentMessage);
    setToastMessage('Đã ghi nhận xác nhận từ phiếu phụ huynh');
  };

  const handleResetMockData = () => {
    resetMockData();
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setBatchSubView('step4');
    setSplitSlipId(null);
    setMobileMenuOpen(false);
    setHighlightedStudentId(null);
    setViewingMessageSlip(null);
    setReminderDrawerSlipId(null);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setToastMessage('Đã làm mới dữ liệu mẫu cho cả 2 lớp');
  };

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

    const isDefaultContext =
      effectiveClass === MOCK_CLASSES[0].id &&
      effectiveBatch === MOCK_BATCHES[0].id &&
      workspaceTab === 'class' &&
      effectiveView === 'teacher';

    let nextUrl = window.location.pathname;

    if (isDefaultContext) {
      if (batchSubView !== 'step4') {
        const params = new URLSearchParams();
        params.set('step', batchSubView === 'step3' ? 'results' : 'comments');
        nextUrl = `${window.location.pathname}?${params.toString()}`;
      }
    } else {
      const params = new URLSearchParams();
      params.set('class', effectiveClass);
      params.set('batch', effectiveBatch);
      params.set('tab', workspaceTab);
      params.set('view', effectiveView);
      if (effectiveView === 'parent' && activeParentSlip) {
        params.set('student', activeParentSlip.id);
      } else if (workspaceTab === 'class' && batchSubView !== 'step4') {
        params.set('step', batchSubView === 'step3' ? 'results' : 'comments');
      }
      nextUrl = `${window.location.pathname}?${params.toString()}`;
    }

    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [
    activeClassId,
    activeBatchId,
    workspaceTab,
    batchSubView,
    activeView,
    activeParentSlip,
  ]);

  const activeParentClassRoom = activeParentSlip
    ? MOCK_CLASSES.find((cls) => cls.id === activeParentSlip.classId) ?? activeClass
    : activeClass;

  const activeParentBatch = activeParentSlip
    ? getBatchById(activeParentSlip.batchId)
    : activeBatch;

  const activeSplitClassRoom = activeSplitSlip
    ? MOCK_CLASSES.find((cls) => cls.id === activeSplitSlip.classId) ?? activeClass
    : activeClass;

  const activeSplitBatch = activeSplitSlip
    ? getBatchById(activeSplitSlip.batchId)
    : activeBatch;

  const activeDrawerSlip = reminderDrawerSlipId
    ? getSlipById(reminderDrawerSlipId) ?? null
    : null;

  const activeDrawerBatch = activeDrawerSlip
    ? getBatchById(activeDrawerSlip.batchId)
    : activeBatch;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1E293B]">
      <HeaderBar
        activeRole={isParentView ? 'parent' : 'teacher'}
        isSplitViewOpen={isSplitActive}
        onToggleSplitView={handleToggleSplitView}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onResetMockData={handleResetMockData}
      />

      <div className="flex min-h-[calc(100vh-84px)]">
        <FocusedSidebar
          isFocusedMode={isFocusedMode}
          isCollapsedForSplit={isSplitActive}
          classes={MOCK_CLASSES}
          batches={MOCK_BATCHES}
          batchKpiMap={batchKpiMap}
          overallKpi={overallKpi}
          activeClassId={activeClassId}
          activeBatchId={activeBatchId}
          workspaceTab={workspaceTab}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onBackToOriginalApp={handleBackToOriginalApp}
          onSelectOverview={handleSelectOverview}
          onSelectClass={handleSelectClassFromSidebar}
          onSelectBatch={handleSelectBatchFromSidebar}
        />

        <main className="min-w-0 flex-1 px-3 py-4 sm:px-6 lg:px-7">
          {isParentView && activeParentSlip ? (
            <ParentSlipView
              key={activeParentSlip.id}
              classRoom={activeParentClassRoom}
              batch={activeParentBatch}
              slip={activeParentSlip}
              onConfirm={handleConfirmSlip}
              onBackToTeacher={handleBackToTeacher}
            />
          ) : workspaceTab === 'overview' ? (
            <div className="animate-fade-in space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  data-testid="tab-active-class"
                  onClick={() => setWorkspaceTab('class')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#1E293B] ring-1 ring-stone-200/80 shadow-xs transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#1F6E65]" aria-hidden="true" />
                  <span>Quay lại {activeClass.name}</span>
                </button>
                <p className="text-xs font-medium text-slate-500">
                  Tổng quan tiến độ xác nhận toàn bộ các lớp
                </p>
              </div>

              <ClassOverviewTable
                classSummaries={classSummaries}
                overallKpi={overallKpi}
                activeClassId={activeClassId}
                onJumpToClass={handleJumpToClass}
              />
            </div>
          ) : (
            <div className="space-y-3">
              {/* Đầu bài cố định của Đợt chấm */}
              <section
                aria-label="Thông tin đợt chấm và tiến trình 4 bước"
                className="rounded-2xl bg-white px-4 py-3 ring-1 ring-stone-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <button
                      type="button"
                      onClick={handleSelectOverview}
                      className="inline-flex items-center gap-1 font-semibold text-[#1F6E65] transition-colors hover:text-[#185850] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{activeClass.name}</span>
                    </button>
                    <span className="text-stone-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="tabular-nums">
                      Môn {activeBatch.subject} · {activeBatch.gradedAt}
                    </span>

                    <div className="relative">
                      <select
                        id="batch-selector"
                        data-testid="batch-selector"
                        aria-label="Chọn đợt chấm"
                        value={activeBatch.id}
                        onChange={(e) => handleSelectBatchFromSidebar(e.target.value)}
                        className="min-h-[30px] max-w-[230px] appearance-none truncate rounded-lg bg-[#FAF9F6] py-1 pl-2.5 pr-7 text-xs font-medium text-[#1E293B] ring-1 ring-stone-200/80 transition-colors hover:ring-stone-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                      >
                        {classBatches.map((batch) => (
                          <option key={batch.id} value={batch.id}>
                            {batch.title} ({batch.gradedAt})
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="branch-3b-btn"
                    onClick={() => {
                      setSplitSlipId(null);
                      setBatchSubView('branch3b');
                    }}
                    className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]/35 cursor-pointer ${
                      batchSubView === 'branch3b'
                        ? 'bg-[#D97706] text-white shadow-xs'
                        : 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#FDE68A] hover:bg-amber-100/70'
                    }`}
                  >
                    <MessageSquareQuote className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Nhận xét (Nhánh 3B)</span>
                  </button>
                </div>

                <div className="mt-2.5 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                  <h1 className="text-lg font-bold tracking-tight text-[#1E293B] sm:text-xl text-pretty">
                    {activeBatch.title}
                  </h1>

                  {/* Thanh 4 bước segmented pill */}
                  <nav
                    aria-label="Tiến trình quy trình Trợ lý chấm bài"
                    data-testid="workflow-context-bar"
                    className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-stone-100/90 p-1"
                  >
                    <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#047857]">
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Đề bài</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#047857]">
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Chấm bài</span>
                    </span>

                    <button
                      type="button"
                      data-testid="step-pill-step3"
                      aria-current={batchSubView === 'step3' ? 'step' : undefined}
                      onClick={() => {
                        setSplitSlipId(null);
                        setBatchSubView('step3');
                      }}
                      className={`inline-flex min-h-[30px] items-center rounded-lg px-2.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                        batchSubView === 'step3'
                          ? 'bg-white font-semibold text-[#1F6E65] shadow-xs'
                          : 'font-medium text-slate-600 hover:text-[#1E293B]'
                      }`}
                    >
                      Kết quả (Bước 3)
                    </button>

                    <button
                      type="button"
                      data-testid="step-pill-step4"
                      aria-current={batchSubView === 'step4' ? 'step' : undefined}
                      onClick={() => setBatchSubView('step4')}
                      className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                        batchSubView === 'step4'
                          ? 'bg-[#1F6E65] font-semibold text-white shadow-xs'
                          : 'font-medium text-slate-600 hover:text-[#1E293B]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          batchSubView === 'step4' ? 'bg-emerald-200' : 'bg-[#1F6E65]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>Phản hồi PH (Bước 4)</span>
                    </button>
                  </nav>
                </div>
              </section>

              {/* Nội dung theo bước */}
              {batchSubView === 'step3' ? (
                <section
                  key={`step3-${activeBatch.id}`}
                  className="animate-fade-in rounded-2xl bg-white p-5 ring-1 ring-stone-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <span className="inline-flex items-center rounded-full bg-[#E6F4F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#1F6E65]">
                        Bước 3 · Bảng kết quả chấm bài (v1.15.12)
                      </span>
                      <h2 className="text-base font-bold text-[#1E293B]">
                        {activeClass.name} · {activeBatch.title}
                      </h2>
                      <p className="text-xs leading-relaxed text-slate-600 tabular-nums">
                        Tổng sĩ số giả lập: <strong>{kpi.total}</strong> học sinh · Đã tạo{' '}
                        <strong>{kpi.createdTotal}</strong> phiếu kết quả ({kpi.confirmed} đã xác
                        nhận, {kpi.createdPending} chờ xác nhận). Bảng điểm chi tiết Bước 3 sẽ được
                        hoàn thiện ở Đợt UI-2.
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBatchSubView('branch3b')}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#FFFBEB] px-3.5 py-1.5 text-xs font-semibold text-[#B45309] ring-1 ring-[#FDE68A] transition-colors hover:bg-amber-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]/35 cursor-pointer"
                      >
                        <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Nhận xét (Nhánh 3B)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBatchSubView('step4')}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#185850] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sang Bước 4 · Phản hồi PH</span>
                      </button>
                    </div>
                  </div>
                </section>
              ) : batchSubView === 'branch3b' ? (
                <section
                  key={`branch3b-${activeBatch.id}`}
                  className="animate-fade-in rounded-2xl bg-white p-5 ring-1 ring-amber-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <span className="inline-flex items-center rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] ring-1 ring-[#FDE68A]">
                        Nhánh 3B · Nhận xét bài làm (v1.15.12)
                      </span>
                      <h2 className="text-base font-bold text-[#1E293B]">
                        Nhận xét &amp; góp ý cho {activeClass.name}
                      </h2>
                      <p className="text-xs leading-relaxed text-slate-600">
                        Không gian chỉnh sửa nhận xét chi tiết từng học sinh của nhánh 3B sẽ được
                        dựng đầy đủ ở Đợt UI-2. Thầy/cô có thể chuyển sang Bước 4 để theo dõi xác
                        nhận từ phụ huynh.
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBatchSubView('step3')}
                        className="inline-flex min-h-[38px] items-center rounded-xl bg-stone-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-stone-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                      >
                        Quay lại Kết quả (Bước 3)
                      </button>
                      <button
                        type="button"
                        onClick={() => setBatchSubView('step4')}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#185850] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sang Bước 4 · Phản hồi PH</span>
                      </button>
                    </div>
                  </div>
                </section>
              ) : (
                <div
                  key={`${activeClassId}:${activeBatchId}`}
                  className={`animate-fade-in ${
                    isSplitActive
                      ? 'grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]'
                      : ''
                  }`}
                >
                  <div className="min-w-0 space-y-2.5">
                    {/* Thanh hợp nhất: Tiến độ xác nhận + Bộ lọc 1 chạm + Tìm kiếm */}
                    <div className="space-y-1.5 rounded-2xl bg-white px-3.5 py-2.5 ring-1 ring-stone-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-3">
                        <KpiSummaryCards kpi={kpi} />
                        <div
                          className="hidden h-5 w-px shrink-0 bg-stone-200 lg:block"
                          aria-hidden="true"
                        />
                        <FilterBar
                          kpi={kpi}
                          operationalImpact={operationalImpact}
                          filterStatus={filterStatus}
                          onSelectFilter={setFilterStatus}
                          searchQuery={searchQuery}
                          onSearchChange={setSearchQuery}
                        />
                      </div>

                      <p className="flex items-center gap-1.5 border-t border-stone-100 pt-1.5 text-[11px] text-slate-500">
                        <Info className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
                        <span>
                          Lưu ý: Đã tạo phiếu không đồng nghĩa với đã gửi hay đã đọc. Học sinh chưa
                          tạo phiếu không tính vào mẫu số tỷ lệ.
                        </span>
                      </p>
                    </div>

                    {/* Bảng danh sách học sinh */}
                    <StudentTable
                      slips={filteredSlips}
                      resetPageKey={`${activeClassId}:${activeBatchId}:${filterStatus}:${searchQuery}`}
                      highlightedStudentId={highlightedStudentId}
                      onOpenParentView={handleOpenParentView}
                      onCreateMockSlip={handleCreateMockSlip}
                      onOpenReminderDrawer={(slip) => setReminderDrawerSlipId(slip.id)}
                      onViewMessage={(slip) => setViewingMessageSlip(slip)}
                      onResetFilters={() => {
                        setFilterStatus('ALL');
                        setSearchQuery('');
                      }}
                    />

                    {/* Thanh ước tính vận hành mỏng dưới bảng */}
                    <OperationalImpactStrip kpi={kpi} operationalImpact={operationalImpact} />
                  </div>

                  {/* Khung Chia đôi 2 vai: Màn hình Phụ huynh song song */}
                  {isSplitActive && activeSplitSlip ? (
                    <aside
                      aria-label="Khung mô phỏng phụ huynh song song"
                      data-testid="split-parent-pane"
                      className="animate-fade-in rounded-2xl border border-stone-200/80 bg-white/70 p-3 xl:sticky xl:top-20"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-stone-200/70 pb-2">
                        <span className="text-xs font-semibold text-[#1F6E65]">
                          Góc nhìn Phụ huynh · {activeSplitSlip.studentName}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSplitSlipId(null)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 transition-colors hover:bg-stone-100 hover:text-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Đóng</span>
                        </button>
                      </div>

                      <ParentSlipView
                        key={activeSplitSlip.id}
                        classRoom={activeSplitClassRoom}
                        batch={activeSplitBatch}
                        slip={activeSplitSlip}
                        onConfirm={handleConfirmSlip}
                        onBackToTeacher={(highlightId) => {
                          if (highlightId) {
                            if (
                              filterStatus === 'CREATED_PENDING' ||
                              filterStatus === 'OVERDUE_72H'
                            ) {
                              setFilterStatus('ALL');
                            }
                            setHighlightedStudentId(highlightId);
                          }
                          setSplitSlipId(null);
                        }}
                      />
                    </aside>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Drawer soạn lời nhắn + Kiểm tra an toàn */}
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

      {/* Modal xem chi tiết lời nhắn phụ huynh */}
      {viewingMessageSlip ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="message-modal-title"
          className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[2px] overscroll-contain"
          onClick={() => setViewingMessageSlip(null)}
        >
          <div
            className="animate-view-enter w-full max-w-md rounded-2xl bg-white p-5 ring-1 ring-stone-200/80 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3">
              <div>
                <h3 id="message-modal-title" className="text-base font-bold text-[#1E293B]">
                  Lời nhắn của phụ huynh
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {viewingMessageSlip.studentName} · {viewingMessageSlip.parentName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingMessageSlip(null)}
                aria-label="Đóng hộp thoại"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-[#ECFDF5] p-4 ring-1 ring-[#A7F3D0]/80">
              <p className="text-sm leading-relaxed text-[#1E293B]">
                {viewingMessageSlip.parentMessage
                  ? `“${viewingMessageSlip.parentMessage}”`
                  : 'Phụ huynh đã xác nhận phiếu kết quả (không kèm lời nhắn).'}
              </p>
              {viewingMessageSlip.confirmedAt ? (
                <p className="mt-2 text-xs font-medium tabular-nums text-[#047857]">
                  Thời điểm xác nhận: {viewingMessageSlip.confirmedAt}
                </p>
              ) : null}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingMessageSlip(null)}
                className="min-h-[38px] rounded-xl bg-[#1F6E65] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#185850] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Toast thông báo trượt êm từ dưới */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-up fixed inset-x-4 bottom-4 z-50 flex items-center gap-2 rounded-xl bg-[#1F6E65] px-4 py-2.5 text-sm font-medium text-white shadow-lg sm:left-auto sm:right-4 sm:max-w-md"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      ) : null}
    </div>
  );
}
