import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { FeedbackTable } from './module/components/FeedbackTable';
import { KpiStrip } from './module/components/KpiStrip';
import { ParentSimulationView } from './module/components/ParentSimulationView';
import { SlipDrawer } from './module/components/SlipDrawer';
import { ToastStack } from './module/components/ToastStack';
import { TopHeader } from './module/components/TopHeader';
import { BATCH_INFO } from './module/seedData';
import { useFeedbackStore } from './module/useFeedbackStore';
import { ScalingDemoWorkspace } from './scaling-demo/ScalingDemoWorkspace';
import type { AppRole } from './scaling-demo/types';
import { useScalingDemoStore } from './scaling-demo/useScalingDemoStore';

function readInitialRole(): AppRole {
  if (typeof window === 'undefined') return 'SUBJECT_TEACHER';
  const hash = window.location.hash;
  if (hash === '#demo=homeroom') return 'HOMEROOM_TEACHER';
  if (hash === '#demo=admin') return 'SCHOOL_ADMIN';
  return 'SUBJECT_TEACHER';
}

export default function App() {
  const {
    slips,
    filteredSlips,
    classFilter,
    setClassFilter,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    kpi,
    classMetrics,
    activeParentSlip,
    openParentSimulation,
    closeParentSimulation,
    createQuickSlip,
    recordReminder,
    confirmParentSlip,
    resetMockData,
    toasts,
    pushToast,
    dismissToast,
  } = useFeedbackStore();

  const scaling = useScalingDemoStore(pushToast);

  const [activeRole, setActiveRole] = useState<AppRole>(() => readInitialRole());
  const [detailStudentId, setDetailStudentId] = useState<string | null>(null);
  const [compareClassesOpen, setCompareClassesOpen] = useState(false);
  const [highlightedStudentId, setHighlightedStudentId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nextHash =
      activeRole === 'HOMEROOM_TEACHER'
        ? '#demo=homeroom'
        : activeRole === 'SCHOOL_ADMIN'
          ? '#demo=admin'
          : '';
    if (window.location.hash !== nextHash) {
      const base = `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, '', nextHash ? `${base}${nextHash}` : base);
    }
  }, [activeRole]);

  useEffect(() => {
    if (!highlightedStudentId) return;
    const timer = window.setTimeout(() => setHighlightedStudentId(null), 2400);
    return () => window.clearTimeout(timer);
  }, [highlightedStudentId]);

  const activeDetailSlip = detailStudentId
    ? slips.find((item) => item.id === detailStudentId) ?? null
    : null;

  const handleChangeRole = (nextRole: AppRole) => {
    setDetailStudentId(null);
    setCompareClassesOpen(false);
    if (activeParentSlip) {
      closeParentSimulation();
    }
    setActiveRole(nextRole);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenParent = (studentId: string) => {
    setDetailStudentId(null);
    setCompareClassesOpen(false);
    setActiveRole('SUBJECT_TEACHER');
    openParentSimulation(studentId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTeacher = (highlightId?: string) => {
    if (highlightId && statusFilter === 'CREATED_PENDING') {
      setStatusFilter('ALL');
    }
    closeParentSimulation();
    if (highlightId) {
      setHighlightedStudentId(highlightId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetMain = () => {
    setDetailStudentId(null);
    setCompareClassesOpen(false);
    setHighlightedStudentId(null);
    resetMockData();
  };

  const isParentView = Boolean(activeParentSlip) && activeRole === 'SUBJECT_TEACHER';

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A]">
      <TopHeader
        activeRole={activeRole}
        onChangeRole={handleChangeRole}
        isParentView={isParentView}
        onBackToTeacher={() => handleBackToTeacher()}
        onResetMainData={handleResetMain}
        onResetScalingData={scaling.resetScalingDemo}
      />

      <main
        id="main-content"
        className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8"
      >
        {isParentView && activeParentSlip ? (
          <ParentSimulationView
            slip={activeParentSlip}
            onConfirm={confirmParentSlip}
            onBackToTeacher={handleBackToTeacher}
          />
        ) : activeRole !== 'SUBJECT_TEACHER' ? (
          <ScalingDemoWorkspace
            role={activeRole}
            students={scaling.students}
            classSummaries={scaling.classSummaries}
            unitSummaries={scaling.unitSummaries}
            orgMetrics={scaling.orgMetrics}
            onRecordSingleReminder={scaling.recordSingleSubjectReminder}
            onRecordConsolidatedReminder={scaling.recordConsolidatedReminder}
            onChangeRole={handleChangeRole}
            onNotify={pushToast}
          />
        ) : (
          <div className="ed-enter space-y-6">
            {/* Editorial Title Row with crisp SVG chevrons */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-1 text-[13px] text-[#64748B]">
                  <span>Lớp học</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" aria-hidden="true" />
                  <span>{BATCH_INFO.batchName}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" aria-hidden="true" />
                  <span className="font-medium text-[#2563EB]">
                    {BATCH_INFO.moduleName}
                  </span>
                </div>
                <h1 className="font-display mt-1.5 text-[26px] font-extrabold tracking-tight text-[#0F172A]">
                  {BATCH_INFO.moduleName}
                </h1>
              </div>

              <p className="text-[13px] text-[#64748B]">
                {BATCH_INFO.subjectName}, 12 học sinh mẫu
              </p>
            </div>

            {/* 1. 7+5 Executive Overview Band */}
            <KpiStrip
              kpi={kpi}
              classMetrics={classMetrics}
              selectedClass={classFilter}
              onSelectClass={setClassFilter}
              activeFilter={statusFilter}
              onSelectFilter={setStatusFilter}
              onOpenClassCompare={() => setCompareClassesOpen(true)}
            />

            {/* 2. Focused 5-Column Student Table + Class Compare Pop-up */}
            <FeedbackTable
              slips={filteredSlips}
              kpi={kpi}
              classMetrics={classMetrics}
              selectedClass={classFilter}
              onSelectClass={setClassFilter}
              statusFilter={statusFilter}
              onSelectStatus={setStatusFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              highlightedStudentId={highlightedStudentId}
              compareOpen={compareClassesOpen}
              onCloseCompare={() => setCompareClassesOpen(false)}
              onCreateQuickSlip={createQuickSlip}
              onOpenDetail={setDetailStudentId}
              onOpenParentSimulation={handleOpenParent}
            />
          </div>
        )}
      </main>

      {/* Centered 2-tab Pop-up for Subject Teacher slip details */}
      <SlipDrawer
        slip={activeRole === 'SUBJECT_TEACHER' ? activeDetailSlip : null}
        allSlips={slips}
        onClose={() => setDetailStudentId(null)}
        onRecordReminder={recordReminder}
        onOpenParentSimulation={handleOpenParent}
        onNotify={pushToast}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
