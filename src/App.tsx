import { useState } from 'react';
import { StudyBaseProvider } from './studybase/context/StudyBaseContext';
import { StudyBaseShell, ViewTab } from './studybase/layout/StudyBaseShell';
import { OverviewPage } from './studybase/pages/OverviewPage';
import { TimetablePage } from './studybase/pages/TimetablePage';
import { StudySpacePage } from './studybase/pages/StudySpacePage';
import { NotePadPage } from './studybase/pages/NotePadPage';
import { ResearchLabPage } from './studybase/pages/ResearchLabPage';
import { VideoLibraryPage } from './studybase/pages/VideoLibraryPage';
import { ExamSimulatorPage } from './studybase/pages/ExamSimulatorPage';
import { ProgressPage } from './studybase/pages/ProgressPage';
import { ProfilePage } from './studybase/pages/ProfilePage';

function App() {
  const [currentTab, setCurrentTab] = useState<ViewTab>('overview');

  const renderContent = () => {
    switch (currentTab) {
      case 'overview':
        return <OverviewPage onNavigate={setCurrentTab} />;
      case 'timetable':
        return <TimetablePage />;
      case 'study-space':
        return <StudySpacePage />;
      case 'video-library':
        return <VideoLibraryPage />;
      case 'note-pad':
        return <NotePadPage />;
      case 'research':
        return <ResearchLabPage />;
      case 'exam-simulator':
        return <ExamSimulatorPage />;
      case 'progress':
        return <ProgressPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <div className="p-4 text-center text-slate-500">Content for {currentTab} coming soon...</div>;
    }
  };

  return (
    <StudyBaseProvider>
      <StudyBaseShell currentTab={currentTab} onSelectTab={setCurrentTab}>
        {renderContent()}
      </StudyBaseShell>
    </StudyBaseProvider>
  );
}

export default App;


