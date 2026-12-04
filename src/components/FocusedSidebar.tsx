import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  FileText,
  GraduationCap,
  Inbox,
  LayoutGrid,
  Library,
  RotateCcw,
  Settings,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import type { ClassRoom, GradingBatch, KpiStats, WorkspaceTab } from '../types/tracker';

export interface FocusedSidebarProps {
  isFocusedMode: boolean;
  isCollapsedForSplit: boolean;
  classes: readonly ClassRoom[];
  batches: readonly GradingBatch[];
  batchKpiMap: Readonly<Record<string, KpiStats>>;
  overallKpi: KpiStats;
  activeClassId: string;
  activeBatchId: string;
  workspaceTab: WorkspaceTab;
  unrepliedMessageCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onBackToOriginalApp: () => void;
  onSelectOverview: () => void;
  onSelectInbox: () => void;
  onSelectClass: (classId: string) => void;
  onSelectBatch: (batchId: string) => void;
  onResetMockData?: () => void;
}

const DISABLED_ORIGINAL_MENU_ITEMS = [
  { id: 'exam-bank', label: 'Kho đề & Đáp án', Icon: FileText },
  { id: 'lesson-plan', label: 'KHGD / KHBD', Icon: BookOpen },
  { id: 'library', label: 'Kho sách & Tài liệu', Icon: Library },
  { id: 'quick-solve', label: 'Giải đề nhanh', Icon: Zap },
  { id: 'wallet', label: 'Ví & Chi phí', Icon: Wallet },
  { id: 'settings', label: 'Cài đặt', Icon: Settings },
] as const;

function renderBatchBadge(kpi: KpiStats | undefined) {
  if (!kpi) return null;
  if (kpi.createdPending > 0) {
    return (
      <span className="shrink-0 rounded-full bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#B45309]">
        {kpi.createdPending} chờ
      </span>
    );
  }
  if (kpi.createdTotal > 0 && kpi.confirmationRate === 100) {
    return (
      <span className="shrink-0 rounded-full bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#047857]">
        100%
      </span>
    );
  }
  return (
    <span className="shrink-0 rounded-full bg-[#F3F4F6] px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-[#4B5563]">
      {kpi.confirmationRate}%
    </span>
  );
}

interface SidebarContentProps {
  isFocusedMode: boolean;
  classes: readonly ClassRoom[];
  batches: readonly GradingBatch[];
  batchKpiMap: Readonly<Record<string, KpiStats>>;
  overallKpi: KpiStats;
  activeClassId: string;
  activeBatchId: string;
  workspaceTab: WorkspaceTab;
  unrepliedMessageCount: number;
  isMobileDrawer: boolean;
  onAfterSelect?: () => void;
  onBackToOriginalApp: () => void;
  onSelectOverview: () => void;
  onSelectInbox: () => void;
  onSelectClass: (classId: string) => void;
  onSelectBatch: (batchId: string) => void;
  onResetMockData?: () => void;
}

function ClassBatchTree({
  classes,
  batches,
  batchKpiMap,
  activeClassId,
  activeBatchId,
  workspaceTab,
  isMobileDrawer,
  onAfterSelect,
  onSelectClass,
  onSelectBatch,
}: Pick<
  SidebarContentProps,
  | 'classes'
  | 'batches'
  | 'batchKpiMap'
  | 'activeClassId'
  | 'activeBatchId'
  | 'workspaceTab'
  | 'isMobileDrawer'
  | 'onAfterSelect'
  | 'onSelectClass'
  | 'onSelectBatch'
>) {
  const [expandedClassIds, setExpandedClassIds] = useState<Record<string, boolean>>(() => ({
    [activeClassId]: true,
  }));

  useEffect(() => {
    setExpandedClassIds((prev) =>
      prev[activeClassId] ? prev : { ...prev, [activeClassId]: true },
    );
  }, [activeClassId]);

  const toggleClassExpand = (classId: string) => {
    setExpandedClassIds((prev) => ({
      ...prev,
      [classId]: !prev[classId],
    }));
  };

  return (
    <div className="space-y-2.5">
      <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Lớp học
      </p>

      <div className="space-y-2">
        {classes.map((cls) => {
          const classBatches = batches.filter((batch) => batch.classId === cls.id);
          const classPending = classBatches.reduce(
            (sum, batch) => sum + (batchKpiMap[batch.id]?.createdPending ?? 0),
            0,
          );
          const isClassSelected = workspaceTab === 'class' && cls.id === activeClassId;
          const isExpanded = Boolean(expandedClassIds[cls.id]);

          return (
            <div key={cls.id} className="space-y-1">
              <div
                className={`flex items-center gap-1 rounded-xl pr-1 transition-colors ${
                  isClassSelected
                    ? 'bg-stone-100/90 text-[#1E293B]'
                    : 'text-slate-600 hover:bg-[#FAF9F6] hover:text-[#1E293B]'
                }`}
              >
                <button
                  type="button"
                  data-testid={isMobileDrawer ? undefined : `class-tab-${cls.id}`}
                  aria-expanded={isExpanded}
                  onClick={() => {
                    if (isExpanded) {
                      toggleClassExpand(cls.id);
                      return;
                    }
                    setExpandedClassIds((prev) => ({ ...prev, [cls.id]: true }));
                    onSelectClass(cls.id);
                    onAfterSelect?.();
                  }}
                  className={`flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                    isClassSelected ? 'font-semibold text-[#1E293B]' : 'font-medium'
                  }`}
                >
                  <span className="min-w-0 truncate">{cls.name}</span>
                  {classPending > 0 ? (
                    <span className="shrink-0 rounded-full bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#B45309]">
                      {classPending} chờ
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#047857]">
                      100%
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  data-testid={isMobileDrawer ? undefined : `class-toggle-${cls.id}`}
                  onClick={() => toggleClassExpand(cls.id)}
                  aria-expanded={isExpanded}
                  aria-label={
                    isExpanded
                      ? `Thu gọn danh sách phiếu của ${cls.name}`
                      : `Mở rộng danh sách phiếu của ${cls.name}`
                  }
                  title={isExpanded ? 'Thu gọn danh sách phiếu' : 'Xem các phiếu'}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-stone-200/60 hover:text-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isExpanded ? 'rotate-0' : '-rotate-90'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                  isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <div
                    aria-hidden={!isExpanded}
                    className="ml-2 space-y-0.5 border-l border-stone-200/80 pl-2 pt-0.5"
                  >
                    {classBatches.map((batch) => {
                      const batchKpi = batchKpiMap[batch.id];
                      const isBatchActive =
                        workspaceTab === 'class' && batch.id === activeBatchId;

                      return (
                        <button
                          key={batch.id}
                          type="button"
                          tabIndex={isExpanded ? undefined : -1}
                          data-testid={isMobileDrawer ? undefined : `batch-tab-${batch.id}`}
                          onClick={() => {
                            onSelectBatch(batch.id);
                            onAfterSelect?.();
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                            isBatchActive
                              ? 'bg-[#E6F4F1] text-[#1F6E65]'
                              : 'text-slate-600 hover:bg-[#FAF9F6] hover:text-[#1E293B]'
                          }`}
                        >
                          <p
                            title={`${batch.title} (${batch.gradedAt})`}
                            className={`min-w-0 truncate text-xs leading-snug ${
                              isBatchActive ? 'font-semibold text-[#1F6E65]' : 'font-medium'
                            }`}
                          >
                            {batch.title}
                          </p>
                          {renderBatchBadge(batchKpi)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SidebarContent({
  isFocusedMode,
  classes,
  batches,
  batchKpiMap,
  overallKpi,
  activeClassId,
  activeBatchId,
  workspaceTab,
  unrepliedMessageCount,
  isMobileDrawer,
  onAfterSelect,
  onBackToOriginalApp,
  onSelectOverview,
  onSelectInbox,
  onSelectClass,
  onSelectBatch,
}: SidebarContentProps) {
  return (
    <div
      key={isFocusedMode ? 'focused' : 'original'}
      className={`flex flex-1 flex-col p-3 ${
        isFocusedMode ? 'animate-sidebar-drill-in' : 'animate-sidebar-drill-out'
      }`}
    >
      {isFocusedMode ? (
        <>
          {/* Nút quay lại bài chấm */}
          <div className="border-b border-stone-100 pb-2.5">
            <button
              type="button"
              data-testid={isMobileDrawer ? undefined : 'sidebar-back-to-tlcb'}
              onClick={() => {
                onBackToOriginalApp();
                onAfterSelect?.();
              }}
              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-[#FAF9F6] hover:text-[#1F6E65] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#1F6E65]" aria-hidden="true" />
              <span className="truncate">Về bài chấm</span>
            </button>
          </div>

          {/* Nút Tổng quan các lớp & Lời nhắn PH */}
          <div className="mt-3 space-y-1">
            <button
              type="button"
              data-testid={isMobileDrawer ? undefined : 'tab-class-overview'}
              onClick={() => {
                onSelectOverview();
                onAfterSelect?.();
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                workspaceTab === 'overview'
                  ? 'bg-[#E6F4F1] font-semibold text-[#1F6E65]'
                  : 'font-medium text-slate-700 hover:bg-[#FAF9F6] hover:text-[#1E293B]'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Tổng quan</span>
              </span>
              {overallKpi.createdPending > 0 ? (
                <span className="shrink-0 rounded-full bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#B45309]">
                  {overallKpi.createdPending} chờ
                </span>
              ) : (
                <span className="shrink-0 rounded-full bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#047857]">
                  100%
                </span>
              )}
            </button>

            <button
              type="button"
              data-testid={isMobileDrawer ? undefined : 'tab-parent-inbox'}
              onClick={() => {
                onSelectInbox();
                onAfterSelect?.();
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer ${
                workspaceTab === 'inbox'
                  ? 'bg-[#E6F4F1] font-semibold text-[#1F6E65]'
                  : 'font-medium text-slate-700 hover:bg-[#FAF9F6] hover:text-[#1E293B]'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Inbox className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Lời nhắn PH</span>
              </span>
              {unrepliedMessageCount > 0 ? (
                <span
                  data-testid={isMobileDrawer ? undefined : 'sidebar-inbox-badge'}
                  className="shrink-0 rounded-full bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#B45309]"
                >
                  {unrepliedMessageCount}
                </span>
              ) : (
                <span
                  data-testid={isMobileDrawer ? undefined : 'sidebar-inbox-badge'}
                  className="shrink-0 rounded-full bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#047857]"
                >
                  0
                </span>
              )}
            </button>
          </div>

          {/* Cây Danh sách lớp */}
          <div className="mt-3 border-t border-stone-100 pt-3">
            <ClassBatchTree
              classes={classes}
              batches={batches}
              batchKpiMap={batchKpiMap}
              activeClassId={activeClassId}
              activeBatchId={activeBatchId}
              workspaceTab={workspaceTab}
              isMobileDrawer={isMobileDrawer}
              onAfterSelect={onAfterSelect}
              onSelectClass={onSelectClass}
              onSelectBatch={onSelectBatch}
            />
          </div>
        </>
      ) : (
        <>
          {/* Menu điều hướng chính: 7 mục */}
          <nav aria-label="Điều hướng Trợ lý chấm bài" className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onSelectClass(activeClassId);
                onAfterSelect?.();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl bg-[#E6F4F1] px-3 py-2 text-left text-xs font-semibold text-[#1F6E65] transition-colors hover:bg-[#dceee9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
            >
              <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Lớp học</span>
            </button>

            {DISABLED_ORIGINAL_MENU_ITEMS.map(({ id, label, Icon }) => (
              <span
                key={id}
                className="block cursor-not-allowed"
              >
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="pointer-events-none flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-400 opacity-60"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              </span>
            ))}
          </nav>

          {/* Cây Danh sách lớp bên dưới */}
          <div className="mt-3 border-t border-stone-100 pt-3">
            <ClassBatchTree
              classes={classes}
              batches={batches}
              batchKpiMap={batchKpiMap}
              activeClassId={activeClassId}
              activeBatchId={activeBatchId}
              workspaceTab={workspaceTab}
              isMobileDrawer={isMobileDrawer}
              onAfterSelect={onAfterSelect}
              onSelectClass={onSelectClass}
              onSelectBatch={onSelectBatch}
            />
          </div>
        </>
      )}

      {/* Linh vật căn giữa phía dưới danh sách lớp */}
      <div
        data-testid={isMobileDrawer ? 'mobile-sidebar-mascot' : 'sidebar-mascot'}
        className="mt-auto flex justify-center pb-1 pt-4"
      >
        <img
          src="/image1.png"
          alt="Linh vật Trợ lý chấm bài"
          className="h-28 w-auto select-none object-contain lg:h-32"
          draggable={false}
        />
      </div>
    </div>
  );
}

export function FocusedSidebar({
  isFocusedMode,
  isCollapsedForSplit,
  classes,
  batches,
  batchKpiMap,
  overallKpi,
  activeClassId,
  activeBatchId,
  workspaceTab,
  unrepliedMessageCount,
  mobileOpen,
  onCloseMobile,
  onBackToOriginalApp,
  onSelectOverview,
  onSelectInbox,
  onSelectClass,
  onSelectBatch,
  onResetMockData,
}: FocusedSidebarProps) {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) {
      setConfirmResetOpen(false);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Sidebar cố định 248px (thu gọn mượt khi bật Chia đôi 2 vai) */}
      <aside
        aria-label="Thanh điều hướng lớp học"
        aria-hidden={isCollapsedForSplit}
        className={`hidden shrink-0 border-stone-200/80 bg-white transition-[width,opacity] duration-200 ease-out lg:block ${
          isCollapsedForSplit
            ? 'pointer-events-none w-0 overflow-hidden border-r-0 opacity-0'
            : 'w-[248px] border-r opacity-100'
        }`}
      >
        <div className="sticky top-14 flex h-[calc(100vh-56px)] w-[248px] flex-col overflow-y-auto overscroll-contain">
          <SidebarContent
            isFocusedMode={isFocusedMode}
            classes={classes}
            batches={batches}
            batchKpiMap={batchKpiMap}
            overallKpi={overallKpi}
            activeClassId={activeClassId}
            activeBatchId={activeBatchId}
            workspaceTab={workspaceTab}
            unrepliedMessageCount={unrepliedMessageCount}
            isMobileDrawer={false}
            onBackToOriginalApp={onBackToOriginalApp}
            onSelectOverview={onSelectOverview}
            onSelectInbox={onSelectInbox}
            onSelectClass={onSelectClass}
            onSelectBatch={onSelectBatch}
          />
        </div>
      </aside>

      {/* Mobile Slide-over Drawer (< lg) */}
      {mobileOpen ? (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 flex bg-slate-900/35 backdrop-blur-[2px] lg:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onCloseMobile();
            }
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Danh sách lớp và điều hướng"
            className="animate-drawer-in-left flex h-full w-[268px] max-w-[85vw] flex-col border-r border-stone-200/80 bg-white shadow-2xl"
          >
            <div className="flex h-14 items-center justify-between border-b border-stone-200/80 px-3.5">
              <span className="text-sm font-bold text-[#1E293B]">Danh sách lớp</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Đóng thanh điều hướng"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6E65]/35 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain">
              <SidebarContent
                isFocusedMode={isFocusedMode}
                classes={classes}
                batches={batches}
                batchKpiMap={batchKpiMap}
                overallKpi={overallKpi}
                activeClassId={activeClassId}
                activeBatchId={activeBatchId}
                workspaceTab={workspaceTab}
                unrepliedMessageCount={unrepliedMessageCount}
                isMobileDrawer
                onAfterSelect={onCloseMobile}
                onBackToOriginalApp={onBackToOriginalApp}
                onSelectOverview={onSelectOverview}
                onSelectInbox={onSelectInbox}
                onSelectClass={onSelectClass}
                onSelectBatch={onSelectBatch}
              />
            </div>

            {onResetMockData ? (
              <div className="border-t border-[#EFE7D6] bg-[#FBF8F1] px-3.5 py-2.5 text-[11px] font-medium text-[#8A5A12]">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">Dữ liệu giả lập</span>
                  {confirmResetOpen ? (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onResetMockData();
                          setConfirmResetOpen(false);
                          onCloseMobile();
                        }}
                        className="rounded-full bg-[#1F6E65] px-2 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        Xác nhận
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetOpen(false)}
                        className="rounded-full px-2 py-0.5 text-[11px] font-medium text-[#8A5A12] cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      data-testid="mobile-reset-mock-btn"
                      onClick={() => setConfirmResetOpen(true)}
                      className="inline-flex shrink-0 items-center gap-1 font-semibold underline decoration-[#8A5A12]/50 underline-offset-2 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Đặt lại mẫu</span>
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      ) : null}
    </>
  );
}
