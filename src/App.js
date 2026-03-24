import { useState } from 'react';
import { StoreProvider } from './store';
import { Sidebar } from './components';
import Dashboard from './Dashboard';
import Boards from './Boards';
import TimeTracker from './TimeTracker';
import Leaves from './Leaves';
import { UserManagement, LeaveAllocation, Notifications, AuditLog, Analytics, AllTasks, Settings, TeamDashboard } from './Pages';

function AppContent() {
  const [page, setPage] = useState('dashboard');

  const pages = {
    dashboard: <Dashboard onNavigate={setPage} />,
    boards: <Boards />,
    tasks: <AllTasks onNavigate={setPage} />,
    timer: <TimeTracker />,
    users: <UserManagement />,
    team: <TeamDashboard />,
    leaves: <Leaves />,
    'leave-allocation': <LeaveAllocation />,
    analytics: <Analytics />,
    notifications: <Notifications />,
    audit: <AuditLog />,
    settings: <Settings />,
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar currentPage={page} onNavigate={setPage} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {pages[page] || <Dashboard onNavigate={setPage} />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
