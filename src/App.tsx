import { useCallback, useEffect, useState } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { MedicalReportsPage } from './pages/MedicalReportsPage';
import { PrescriptionsPage } from './pages/PrescriptionsPage';
import { MedicalHistoryPage } from './pages/MedicalHistoryPage';
import { TerminologyPage } from './pages/TerminologyPage';
import { NutritionPage } from './pages/NutritionPage';
import { AskMedExPage } from './pages/AskMedExPage';
import { ExploreBodyPage } from './pages/ExploreBodyPage';
import { SettingsPage } from './pages/SettingsPage';
import type { PageId } from './types/navigation';

const VALID_PAGES: PageId[] = [
  'dashboard',
  'reports',
  'prescriptions',
  'history',
  'terminology',
  'nutrition',
  'ask',
  'body',
  'settings',
];

function getPageFromHash(): PageId {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'dashboard';
}

export function App() {
  const [activePage, setActivePage] = useState<PageId>(getPageFromHash);
  const [draftAskQuery, setDraftAskQuery] = useState<string | undefined>(
    undefined
  );

  // Keep browser Back/Forward in sync with hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = useCallback((page: PageId, draftQuery?: string) => {
    if (draftQuery) {
      setDraftAskQuery(draftQuery);
    }
    setActivePage(page);
    window.location.hash = `#/${page}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDraftConsumed = useCallback(() => {
    setDraftAskQuery(undefined);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'reports':
        return <MedicalReportsPage />;
      case 'prescriptions':
        return <PrescriptionsPage />;
      case 'history':
        return <MedicalHistoryPage />;
      case 'terminology':
        return <TerminologyPage onNavigate={handleNavigate} />;
      case 'nutrition':
        return <NutritionPage onNavigate={handleNavigate} />;
      case 'ask':
        return (
          <AskMedExPage
            initialDraft={draftAskQuery}
            onDraftConsumed={handleDraftConsumed}
          />
        );
      case 'body':
        return <ExploreBodyPage onNavigate={handleNavigate} />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <AppLayout activePage={activePage} onNavigate={handleNavigate}>
      {renderPage()}
    </AppLayout>
  );
}

export default App;
