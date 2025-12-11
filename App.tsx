import React, { useState } from 'react';
import { ViewState } from './types';
import { Home } from './components/Home';
import { ClientFlow } from './components/ClientFlow';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { DeveloperLogin } from './components/DeveloperLogin';
import { DeveloperDashboard } from './components/DeveloperDashboard';

export default function App() {
  const [view, setView] = useState<ViewState>('HOME');

  return (
    <div className="min-h-screen bg-rose-50 flex items-center justify-center p-4">
      {view === 'HOME' && (
        <Home onNavigate={setView} />
      )}
      
      {view === 'CLIENT' && (
        <ClientFlow onBackToHome={() => setView('HOME')} />
      )}

      {view === 'ADMIN_LOGIN' && (
        <AdminLogin 
          onLoginSuccess={() => setView('ADMIN_DASHBOARD')}
          onBack={() => setView('HOME')}
        />
      )}

      {view === 'ADMIN_DASHBOARD' && (
        <AdminDashboard onLogout={() => setView('HOME')} />
      )}

      {view === 'DEV_LOGIN' && (
        <DeveloperLogin 
          onSuccess={() => setView('DEV_DASHBOARD')}
          onBack={() => setView('HOME')}
        />
      )}

      {view === 'DEV_DASHBOARD' && (
        <DeveloperDashboard onLogout={() => setView('HOME')} />
      )}
    </div>
  );
}
