import { useState } from 'react';
import { SlipDetailDrawer } from './tracker/components/SlipDetailDrawer';
import { TrackerShell } from './tracker/components/TrackerShell';
import { ClassStudentsPage } from './tracker/pages/ClassStudentsPage';
import { FeedbackTrackerPage } from './tracker/pages/FeedbackTrackerPage';
import { GradingSlipsPage } from './tracker/pages/GradingSlipsPage';
import { ParentInboxPage } from './tracker/pages/ParentInboxPage';
import { ParentPortalPage } from './tracker/pages/ParentPortalPage';
import { TrackerProvider, useTracker } from './tracker/TrackerContext';
import type { TeacherNavId } from './tracker/types';

function ParentFeedbackTrackerApp() {
  const { state } = useTracker();
  const [activeNav, setActiveNav] = useState<TeacherNavId>('tracker');
  const [drawerSlipId, setDrawerSlipId] = useState<string | null>(null);

  const renderTeacherPage = () => {
    switch (activeNav) {
      case 'tracker':
        return <FeedbackTrackerPage onOpenSlipDrawer={setDrawerSlipId} />;
      case 'slips':
        return <GradingSlipsPage onOpenSlipDrawer={setDrawerSlipId} />;
      case 'inbox':
        return <ParentInboxPage />;
      case 'students':
        return <ClassStudentsPage onOpenSlipDrawer={setDrawerSlipId} />;
    }
  };

  return (
    <TrackerShell activeNav={activeNav} onSelectNav={setActiveNav}>
      {state.role === 'PARENT' ? <ParentPortalPage /> : renderTeacherPage()}

      <SlipDetailDrawer slipId={drawerSlipId} onClose={() => setDrawerSlipId(null)} />
    </TrackerShell>
  );
}

export default function App() {
  return (
    <TrackerProvider>
      <ParentFeedbackTrackerApp />
    </TrackerProvider>
  );
}
