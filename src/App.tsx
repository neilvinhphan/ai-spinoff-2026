import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Inbox,
  LayoutGrid,
  X,
} from 'lucide-react';
import { ClassOverviewTable } from './components/ClassOverviewTable';
import { FeatureIntroOverlay } from './components/FeatureIntroOverlay';
import { FilterBar } from './components/FilterBar';
import { FocusedSidebar } from './components/FocusedSidebar';
import { HeaderBar } from './components/HeaderBar';
import {
  isUnrepliedParentMessageSlip,
  ParentMessagesInbox,
} from './components/ParentMessagesInbox';
import { ParentSlipView } from './components/ParentSlipView';
import { ReminderDrawer } from './components/ReminderDrawer';
import { Step3ResultsView } from './components/Step3ResultsView';
import { StudentTable } from './components/StudentTable';
import type { BatchThankYouPreset } from './data/messageTemplates';
import { getDirectChatTopicLabel, MOCK_BATCHES, MOCK_CLASSES } from './data/mockData';
import {
  computeKpiForSlips,
  getBatchById,
  useTrackerStore,
  ZNS_UNIT_COST_VND,
} from './hooks/useTrackerStore';
import type {
  DirectChatTopic,
  FilterStatus,
  KpiStats,
  StudentSlip,
  WorkspaceTab,
} from './types/tracker';

type ActiveView = { mode: 'teacher' } | { mode: 'parent'; studentId: string };
type BatchSubView = 'step3' | 'step4';
type ReminderDrawerState =
  | { mode: 'closed' }
  | { mode: 'single'; slipId: string }
  | { mode: 'batch'; slipIds: string[]; batchId: string };

const VND_FORMATTER = new Intl.NumberFormat('vi-VN');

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
  const tabParam = params.get('tab');
  if (tabParam === 'overview') return 'overview';
  if (tabParam === 'inbox') return 'inbox';
  return 'class';
}

function getInitialBatchSubView(): BatchSubView {
  if (typeof window === 'undefined') return 'step3';
  const params = new URLSearchParams(window.location.search);
  const stepParam = params.get('step');
  if (stepParam === 'step4' || stepParam === 'tracker') return 'step4';
  return 'step3';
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
    createBatchMockSlips,
    confirmSlip,
    submitDirectChatRequest,
    confirmDirectChatRequest,
    declineDirectChatRequest,
    logReminder,
    logBatchReminder,
    logBatchThankYou,
    triggerSystemReminder,
    triggerBatchSystemReminder,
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
  const [selectedSlipIds, setSelectedSlipIds] = useState<string[]>([]);
  const [reminderDrawer, setReminderDrawer] = useState<ReminderDrawerState>({
    mode: 'closed',
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [introVisible, setIntroVisible] = useState(false);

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

  const validSelectedIds = useMemo(() => {
    if (selectedSlipIds.length === 0) return [];
    const pendingSet = new Set(
      activeBatchSlips
        .filter((slip) => slip.status === 'CREATED_PENDING')
        .map((slip) => slip.id),
    );
    return selectedSlipIds.filter((id) => pendingSet.has(id));
  }, [selectedSlipIds, activeBatchSlips]);

  const unrepliedMessageCount = useMemo(
    () => slips.filter(isUnrepliedParentMessageSlip).length,
    [slips],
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
    }, 3800);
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
    isParentView ||
    workspaceTab === 'overview' ||
    workspaceTab === 'inbox' ||
    batchSubView === 'step4';

  const handleOpenParentView = (studentId: string) => {
    if (isSplitActive) {
      setSplitSlipId(studentId);
      return;
    }
    setReminderDrawer({ mode: 'closed' });
    setIntroVisible(false);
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
    setSelectedSlipIds([]);
    setWorkspaceTab('class');
    setActiveView({ mode: 'teacher' });
    setSplitSlipId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectBatchFromSidebar = (batchId: string) => {
    selectBatch(batchId, 'ALL');
    setSelectedSlipIds([]);
    setWorkspaceTab('class');
    setActiveView({ mode: 'teacher' });
    setSplitSlipId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOverview = () => {
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('overview');
    setSplitSlipId(null);
    setSelectedSlipIds([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectInbox = () => {
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('inbox');
    setSplitSlipId(null);
    setSelectedSlipIds([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToOriginalApp = () => {
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setBatchSubView('step3');
    setSplitSlipId(null);
    setSelectedSlipIds([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToClass = (
    classId: string,
    initialFilter: FilterStatus = 'ALL',
    batchId?: string,
  ) => {
    selectClass(classId, initialFilter, batchId);
    setSelectedSlipIds([]);
    setWorkspaceTab('class');
    setBatchSubView('step4');
    setSplitSlipId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSplitForStudent = (studentId: string) => {
    setReminderDrawer({ mode: 'closed' });
    setIntroVisible(false);
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setBatchSubView('step4');
    setSplitSlipId((prev) => (prev === studentId ? null : studentId));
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

    setReminderDrawer({ mode: 'closed' });
    setIntroVisible(false);
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setBatchSubView('step4');
    setSplitSlipId(candidate.id);
  };

  const handleEnterStep4WithIntro = () => {
    if (batchSubView === 'step4') return;
    setBatchSubView('step4');
    setIntroVisible(true);
  };

  const handleCreateMockSlip = (studentId: string) => {
    createMockSlip(studentId);
    setToastMessage('Đã tạo phiếu — chuyển sang Chờ xác nhận');
  };

  const handleCreateBatchMockSlips = () => {
    const notCreatedCount = activeBatchSlips.filter(
      (slip) => slip.status === 'NOT_CREATED',
    ).length;
    if (notCreatedCount === 0) return;
    createBatchMockSlips(activeBatch.id);
    setToastMessage(`Đã tạo ${notCreatedCount} phiếu — chuyển sang Chờ xác nhận`);
  };

  const handleToggleSelectSlip = (studentId: string) => {
    setSelectedSlipIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId],
    );
  };

  const handleTriggerSystemReminder = (slip: StudentSlip) => {
    if (slip.status !== 'CREATED_PENDING') return;
    const nextRound = slip.reminderCount + 1;
    triggerSystemReminder(slip.id);
    const baseToast = `Đã phát thông báo hệ thống lần ${nextRound} cho PH em ${slip.studentName} · Ước tính ZNS ${VND_FORMATTER.format(ZNS_UNIT_COST_VND)}đ (mô phỏng)`;
    setToastMessage(
      nextRound >= 4
        ? `${baseToast} · Gợi ý: có thể trao đổi trực tiếp nếu cần`
        : baseToast,
    );
  };

  const handleTriggerBatchSystemReminder = () => {
    const count = validSelectedIds.length;
    if (count === 0) return;
    triggerBatchSystemReminder(validSelectedIds);
    setSelectedSlipIds([]);
    setToastMessage(
      `Đã phát thông báo hệ thống cho ${count} phiếu chờ · Ước tính ZNS ${VND_FORMATTER.format(count * ZNS_UNIT_COST_VND)}đ (mô phỏng)`,
    );
  };

  const handleBatchQuickReply = (slipIds: string[], preset: BatchThankYouPreset) => {
    if (slipIds.length === 0) return;
    logBatchThankYou(slipIds, {
      templateContent: preset.content,
      tone: preset.tone,
    });
    setToastMessage(
      `Đã lưu phản hồi nhanh cho ${slipIds.length} phụ huynh (tự điền tên từng em)`,
    );
  };

  const handleConfirmSlip = (studentId: string, parentMessage: string) => {
    confirmSlip(studentId, parentMessage);
    if (isSplitActive) {
      setHighlightedStudentId(studentId);
    }
    setToastMessage('Đã ghi nhận xác nhận từ phiếu phụ huynh');
  };

  const handleRequestDirectChat = (
    studentId: string,
    payload: {
      topic: DirectChatTopic;
      timeSlot: string;
      question: string;
      parentMessage?: string;
    },
  ) => {
    submitDirectChatRequest(studentId, payload);
    if (isSplitActive) {
      setHighlightedStudentId(studentId);
    }
    setToastMessage('Đã ghi nhận yêu cầu trao đổi trực tiếp vào mục Lời nhắn PH');
  };

  const handleConfirmDirectChat = (slip: StudentSlip) => {
    confirmDirectChatRequest(slip.id);
    setToastMessage(`Đã xác nhận lịch hẹn trao đổi trực tiếp với PH em ${slip.studentName}`);
  };

  const handleDeclineDirectChat = (slip: StudentSlip, reason: string) => {
    declineDirectChatRequest(slip.id, reason);
    setToastMessage(`Đã từ chối lịch hẹn trao đổi trực tiếp của PH em ${slip.studentName}`);
  };

  const handleResetMockData = () => {
    resetMockData();
    setActiveView({ mode: 'teacher' });
    setWorkspaceTab('class');
    setBatchSubView('step3');
    setSplitSlipId(null);
    setMobileMenuOpen(false);
    setHighlightedStudentId(null);
    setViewingMessageSlip(null);
    setSelectedSlipIds([]);
    setReminderDrawer({ mode: 'closed' });
    setIntroVisible(false);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setToastMessage('Đã đặt lại dữ liệu mẫu');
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
      if (batchSubView !== 'step3') {
        const params = new URLSearchParams();
        params.set('step', 'step4');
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
      } else if (workspaceTab === 'class' && batchSubView !== 'step3') {
        params.set('step', 'step4');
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

  const activeParentBatchSlips = useMemo(
    () => slips.filter((slip) => slip.batchId === activeParentBatch.id),
    [slips, activeParentBatch.id],
  );

  const activeSplitClassRoom = activeSplitSlip
    ? MOCK_CLASSES.find((cls) => cls.id === activeSplitSlip.classId) ?? activeClass
    : activeClass;

  const activeSplitBatch = activeSplitSlip
    ? getBatchById(activeSplitSlip.batchId)
    : activeBatch;

  const activeDrawerSlip =
    reminderDrawer.mode === 'single' ? getSlipById(reminderDrawer.slipId) ?? null : null;

  const activeDrawerBatchSlips = useMemo(() => {
    if (reminderDrawer.mode !== 'batch') return undefined;
    return reminderDrawer.slipIds
      .map((id) => getSlipById(id))
      .filter(
        (slip): slip is StudentSlip =>
          Boolean(slip && slip.status === 'CREATED_PENDING'),
      );
  }, [reminderDrawer, getSlipById]);

  const isDrawerOpen =
    (reminderDrawer.mode === 'single' && Boolean(activeDrawerSlip)) ||
    (reminderDrawer.mode === 'batch' &&
      Boolean(activeDrawerBatchSlips && activeDrawerBatchSlips.length > 0));

  const activeDrawerBatch =
    reminderDrawer.mode === 'batch'
      ? getBatchById(reminderDrawer.batchId)
      : activeDrawerSlip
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

      <div className="flex min-h-[calc(100vh-56px)]">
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
          unrepliedMessageCount={unrepliedMessageCount}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onBackToOriginalApp={handleBackToOriginalApp}
          onSelectOverview={handleSelectOverview}
          onSelectInbox={handleSelectInbox}
          onSelectClass={handleSelectClassFromSidebar}
          onSelectBatch={handleSelectBatchFromSidebar}
          onResetMockData={handleResetMockData}
        />

        <main
          className={`min-w-0 flex-1 px-3 py-2.5 sm:px-6 lg:px-7 ${
            isParentView ? 'pb-8 lg:pb-14' : 'pb-24 lg:pb-14'
          }`}
        >
          {isParentView && activeParentSlip ? (
            <ParentSlipView
              key={activeParentSlip.id}
              classRoom={activeParentClassRoom}
              batch={activeParentBatch}
              slip={activeParentSlip}
              batchSlips={activeParentBatchSlips}
              onSwitchStudent={(studentId) => setActiveView({ mode: 'parent', studentId })}
              onConfirm={handleConfirmSlip}
              onRequestDirectChat={handleRequestDirectChat}
              onBackToTeacher={handleBackToTeacher}
            />
          ) : workspaceTab === 'inbox' ? (
            <ParentMessagesInbox
              slips={slips}
              classes={MOCK_CLASSES}
              batches={MOCK_BATCHES}
              onReplyWithAi={(slip) =>
                setReminderDrawer({ mode: 'single', slipId: slip.id })
              }
              onOpenParentSlip={(slip) => {
                selectBatch(slip.batchId, 'ALL');
                handleOpenParentView(slip.id);
              }}
              onBatchQuickReply={handleBatchQuickReply}
              onConfirmDirectChat={handleConfirmDirectChat}
              onDeclineDirectChat={handleDeclineDirectChat}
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
                  <span>{activeClass.name}</span>
                </button>
                <p className="text-xs font-medium text-slate-500">
                  Tiến độ xác nhận các lớp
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
            <div className="space-y-2">
              {/* Đầu bài cố định của Đợt chấm */}
              <section
                aria-label="Thông tin đợt chấm"
                className="rounded-2xl border border-[#E6E2D6]/75 bg-white px-4 py-2 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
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
                      {!activeBatch.title.toLowerCase().includes(activeBatch.subject.toLowerCase())
                        ? `${activeBatch.subject} · `
                        : ''}
                      {activeBatch.gradedAt}
                    </span>

                    {classBatches.length > 1 ? (
                      <div className="relative">
                        <select
                          id="batch-selector"
                          data-testid="batch-selector"
                          aria-label="Chọn đợt chấm"
                          value={activeBatch.id}
                          onChange={(e) => handleSelectBatchFromSidebar(e.target.value)}
                          className="min-h-[28px] max-w-[230px] appearance-none truncate rounded-lg bg-[#FAF9F6] py-0.5 pl-2.5 pr-7 text-xs font-medium text-[#1E293B] ring-1 ring-stone-200/80 transition-colors hover:ring-stone-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                        >
                          {classBatches.map((batch) => (
                            <option key={batch.id} value={batch.id}>
                              {batch.title}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="mt-1.5 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                  <h1 className="text-base font-bold tracking-tight text-[#1E293B] sm:text-lg text-pretty">
                    {activeBatch.title}
                  </h1>

                  {/* Thanh 4 bước segmented pill */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <nav
                      aria-label="Tiến trình quy trình Trợ lý chấm bài"
                      data-testid="workflow-context-bar"
                      className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-stone-100/90 p-0.5"
                    >
                      <span className="hidden sm:inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium text-[#047857]">
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Đề bài</span>
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium text-[#047857]">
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
                        className={`inline-flex min-h-[28px] items-center rounded-lg px-2.5 py-0.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                          batchSubView === 'step3'
                            ? 'bg-white font-semibold text-[#1F6E65] shadow-xs'
                            : 'font-medium text-slate-600 hover:text-[#1E293B]'
                        }`}
                      >
                        Kết quả
                      </button>

                      <button
                        type="button"
                        data-testid="step-pill-step4"
                        aria-current={batchSubView === 'step4' ? 'step' : undefined}
                        onClick={handleEnterStep4WithIntro}
                        className={`inline-flex min-h-[28px] items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-0.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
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
                        <span>Đồng hành cùng con</span>
                      </button>
                    </nav>
                  </div>
                </div>

                {/* Dải KPI Tỷ lệ xác nhận tích hợp gọn trong thẻ Đợt chấm */}
                {batchSubView === 'step4' ? (
                  <div className="mt-2 flex flex-col gap-1.5 border-t border-stone-100 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums sm:w-auto">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Tỷ lệ xác nhận
                      </span>
                      <span
                        data-testid="kpi-confirmation-rate"
                        className="text-lg font-bold leading-none tracking-tight text-[#1F6E65] sm:text-xl"
                      >
                        {kpi.confirmationRate}%
                      </span>
                      <span
                        aria-label={`${kpi.confirmed}/${kpi.createdTotal} phiếu đã tạo`}
                        className="ml-auto text-xs font-semibold text-slate-600 sm:ml-0 sm:font-medium"
                      >
                        {kpi.confirmed}/{kpi.createdTotal}
                        <span className="hidden sm:inline"> phiếu đã tạo</span>
                      </span>
                      {kpi.notCreated > 0 ? (
                        <span className="hidden sm:inline-flex rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#4B5563]">
                          {kpi.notCreated} chưa tạo
                        </span>
                      ) : null}
                    </div>

                    <div
                      aria-hidden="true"
                      className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6E2D6]/75 sm:h-2 sm:w-44 md:w-56"
                    >
                      <div
                        className="h-full rounded-full bg-[#1F6E65] transition-[width] duration-500 ease-out"
                        style={{ width: `${kpi.confirmationRate}%` }}
                      />
                    </div>
                  </div>
                ) : null}
              </section>

              {/* Nội dung theo bước */}
              {batchSubView === 'step3' ? (
                <Step3ResultsView
                  classRoom={activeClass}
                  batch={activeBatch}
                  slips={activeBatchSlips}
                  kpi={kpi}
                  onCreateMockSlip={handleCreateMockSlip}
                  onGoToStep4={handleEnterStep4WithIntro}
                  onNotify={(msg) => setToastMessage(msg)}
                />
              ) : (
                <div
                  key={`${activeClassId}:${activeBatchId}`}
                  className={`animate-fade-in ${
                    isSplitActive
                      ? 'flex flex-col gap-4 lg:flex-row lg:items-start'
                      : ''
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <FilterBar
                      kpi={kpi}
                      operationalImpact={operationalImpact}
                      filterStatus={filterStatus}
                      onSelectFilter={setFilterStatus}
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                    />

                    <StudentTable
                      slips={filteredSlips}
                      kpi={kpi}
                      filterStatus={filterStatus}
                      selectedIds={validSelectedIds}
                      resetPageKey={`${activeClassId}:${activeBatchId}:${filterStatus}:${searchQuery}`}
                      highlightedStudentId={highlightedStudentId}
                      isSplitActive={isSplitActive}
                      activeSplitSlipId={activeSplitSlip?.id ?? null}
                      onToggleSelectSlip={handleToggleSelectSlip}
                      onSetSelectedIds={setSelectedSlipIds}
                      onOpenParentView={handleOpenParentView}
                      onOpenSplitForStudent={handleOpenSplitForStudent}
                      onCreateMockSlip={handleCreateMockSlip}
                      onCreateBatchMockSlips={handleCreateBatchMockSlips}
                      onOpenReminderDrawer={(slip) =>
                        setReminderDrawer({ mode: 'single', slipId: slip.id })
                      }
                      onTriggerSystemReminder={handleTriggerSystemReminder}
                      onTriggerBatchSystemReminder={handleTriggerBatchSystemReminder}
                      onViewMessage={(slip) => setViewingMessageSlip(slip)}
                      onResetFilters={() => {
                        setFilterStatus('ALL');
                        setSearchQuery('');
                      }}
                    />
                  </div>

                  {/* Khung Chia đôi 2 vai: Màn hình Phụ huynh sticky bên phải */}
                  {isSplitActive && activeSplitSlip ? (
                    <aside
                      aria-label="Khung góc nhìn phụ huynh song song"
                      data-testid="split-parent-pane"
                      className="animate-fade-in w-full lg:sticky lg:top-[68px] lg:w-[360px] lg:shrink-0 xl:w-[390px]"
                    >
                      <ParentSlipView
                        key={activeSplitSlip.id}
                        classRoom={activeSplitClassRoom}
                        batch={activeSplitBatch}
                        slip={activeSplitSlip}
                        isSplit
                        onCloseSplit={() => setSplitSlipId(null)}
                        onConfirm={handleConfirmSlip}
                        onRequestDirectChat={handleRequestDirectChat}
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
        isOpen={isDrawerOpen}
        slip={activeDrawerSlip}
        batchSlips={activeDrawerBatchSlips}
        batch={activeDrawerBatch}
        onClose={() => setReminderDrawer({ mode: 'closed' })}
        onLogReminder={(studentId, payload) => {
          logReminder(studentId, payload);
        }}
        onLogBatchReminder={(slipIds, payload) => {
          logBatchReminder(slipIds, payload);
          setSelectedSlipIds([]);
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
                  Lời nhắn PH
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {viewingMessageSlip.studentName} · {viewingMessageSlip.studentCode}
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

            {viewingMessageSlip.directChatRequest ? (
              <div
                className={`mt-4 space-y-1.5 rounded-2xl p-4 ring-1 ${
                  viewingMessageSlip.directChatRequest.status === 'PENDING'
                    ? 'bg-[#FFFBEB] ring-[#FDE68A]'
                    : viewingMessageSlip.directChatRequest.status === 'DECLINED'
                      ? 'bg-[#FEF2F2] ring-[#FECACA]'
                      : 'bg-[#ECFDF5] ring-[#A7F3D0]/80'
                }`}
              >
                <p
                  className={`text-xs font-bold ${
                    viewingMessageSlip.directChatRequest.status === 'PENDING'
                      ? 'text-[#B45309]'
                      : viewingMessageSlip.directChatRequest.status === 'DECLINED'
                        ? 'text-[#B91C1C]'
                        : 'text-[#047857]'
                  }`}
                >
                  Yêu cầu trao đổi trực tiếp ·{' '}
                  {getDirectChatTopicLabel(viewingMessageSlip.directChatRequest.topic)} (
                  {viewingMessageSlip.directChatRequest.timeSlot})
                </p>
                <p className="text-sm leading-relaxed text-[#1E293B]">
                  “{viewingMessageSlip.directChatRequest.question}”
                </p>
                {viewingMessageSlip.directChatRequest.status === 'DECLINED' &&
                viewingMessageSlip.directChatRequest.declineReason ? (
                  <p className="rounded-xl bg-white/90 p-2.5 text-xs text-[#B91C1C]">
                    <strong>Lý do từ chối:</strong>{' '}
                    <span className="text-[#1E293B]">
                      {viewingMessageSlip.directChatRequest.declineReason}
                    </span>
                  </p>
                ) : null}
                <p className="text-xs font-medium tabular-nums text-slate-500">
                  {viewingMessageSlip.directChatRequest.status === 'PENDING'
                    ? `Chờ xác nhận lịch · ${viewingMessageSlip.directChatRequest.requestedAt}`
                    : viewingMessageSlip.directChatRequest.status === 'DECLINED'
                      ? `Đã từ chối · ${viewingMessageSlip.directChatRequest.resolvedAt ?? viewingMessageSlip.directChatRequest.requestedAt}`
                      : `Đã xác nhận lịch hẹn · ${viewingMessageSlip.directChatRequest.resolvedAt ?? viewingMessageSlip.directChatRequest.requestedAt}`}
                </p>
              </div>
            ) : null}

            {!viewingMessageSlip.directChatRequest ||
            (viewingMessageSlip.parentMessage &&
              viewingMessageSlip.parentMessage.trim() !==
                viewingMessageSlip.directChatRequest.question.trim()) ? (
              <div className="mt-4 rounded-2xl bg-[#ECFDF5] p-4 ring-1 ring-[#A7F3D0]/80">
                <p className="text-sm leading-relaxed text-[#1E293B]">
                  {viewingMessageSlip.parentMessage
                    ? `“${viewingMessageSlip.parentMessage}”`
                    : 'Phụ huynh đã xác nhận phiếu kết quả (không kèm lời nhắn).'}
                </p>
                {viewingMessageSlip.confirmedAt ? (
                  <p className="mt-2 text-xs font-medium tabular-nums text-[#047857]">
                    Xác nhận: {viewingMessageSlip.confirmedAt}
                  </p>
                ) : null}
              </div>
            ) : null}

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
          data-testid="app-toast"
          className="animate-toast-up fixed inset-x-3 bottom-[72px] z-50 flex items-center gap-2 rounded-xl bg-[#1F6E65] px-4 py-2.5 text-sm font-medium text-white shadow-lg sm:left-auto sm:right-4 sm:max-w-md lg:bottom-14"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      {/* Thanh điều hướng dưới cùng thân thiện 1 tay cho Mobile (< lg) */}
      {!isParentView ? (
        <nav
          data-testid="mobile-bottom-nav"
          aria-label="Điều hướng nhanh trên di động"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-stone-200/90 bg-white/95 backdrop-blur-md lg:hidden"
        >
          <button
            type="button"
            data-testid="mobile-nav-class"
            onClick={() => {
              if (workspaceTab !== 'class') {
                setWorkspaceTab('class');
                setSplitSlipId(null);
              } else {
                setMobileMenuOpen(true);
              }
            }}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-2 py-1 text-[11px] transition-colors cursor-pointer ${
              workspaceTab === 'class'
                ? 'font-semibold text-[#1F6E65]'
                : 'font-medium text-slate-500 hover:text-[#1E293B]'
            }`}
          >
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate">{activeClass.name}</span>
          </button>

          <button
            type="button"
            data-testid="mobile-nav-overview"
            onClick={handleSelectOverview}
            className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-2 py-1 text-[11px] transition-colors cursor-pointer ${
              workspaceTab === 'overview'
                ? 'font-semibold text-[#1F6E65]'
                : 'font-medium text-slate-500 hover:text-[#1E293B]'
            }`}
          >
            <div className="relative">
              <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
              {overallKpi.createdPending > 0 ? (
                <span className="absolute -right-3.5 -top-1.5 rounded-full bg-[#FFFBEB] px-1 text-[9px] font-bold tabular-nums text-[#B45309] ring-1 ring-[#FDE68A]">
                  {overallKpi.createdPending}
                </span>
              ) : null}
            </div>
            <span>Tổng quan</span>
          </button>

          <button
            type="button"
            data-testid="mobile-nav-inbox"
            onClick={handleSelectInbox}
            className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-2 py-1 text-[11px] transition-colors cursor-pointer ${
              workspaceTab === 'inbox'
                ? 'font-semibold text-[#1F6E65]'
                : 'font-medium text-slate-500 hover:text-[#1E293B]'
            }`}
          >
            <div className="relative">
              <Inbox className="h-4 w-4 shrink-0" aria-hidden="true" />
              {unrepliedMessageCount > 0 ? (
                <span className="absolute -right-3 -top-1.5 rounded-full bg-[#FFFBEB] px-1 text-[9px] font-bold tabular-nums text-[#B45309] ring-1 ring-[#FDE68A]">
                  {unrepliedMessageCount}
                </span>
              ) : null}
            </div>
            <span>Lời nhắn PH</span>
          </button>
        </nav>
      ) : null}

      <FeatureIntroOverlay
        open={introVisible}
        onClose={() => setIntroVisible(false)}
      />
    </div>
  );
}
