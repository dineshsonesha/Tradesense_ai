import React, { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { MarketProvider } from './context/MarketContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Watchlist from './pages/Watchlist';
import Alerts from './pages/Alerts';
import History from './pages/History';
import Settings from './pages/Settings';
import Assistant from './pages/Assistant';

function AppContent({ clerkEnabled }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState(() => localStorage.getItem('tradesense_theme') || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('tradesense_theme', theme);
  }, [theme]);

  return (
    <div className={`app-shell theme-${theme} min-h-screen flex flex-col selection:bg-blue-500 selection:text-white`}>
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        clerkEnabled={clerkEnabled}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:ml-64 lg:w-[calc(100%-16rem)] lg:max-w-none lg:px-10 xl:px-12 py-6 lg:py-8">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'watchlist' && <Watchlist setActiveTab={setActiveTab} />}
        {activeTab === 'alerts' && <Alerts />}
        {activeTab === 'history' && <History />}
        {activeTab === 'settings' && <Settings />}
        {activeTab === 'assistant' && <Assistant />}
      </main>

    </div>
  );
}

export default function App({ clerkEnabled = false }) {
  return (
    <AuthProvider clerkEnabled={clerkEnabled}>
      <MarketProvider>
        <AppContent clerkEnabled={clerkEnabled} />
      </MarketProvider>
    </AuthProvider>
  );
}
