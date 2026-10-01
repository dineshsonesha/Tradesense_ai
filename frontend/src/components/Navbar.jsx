import React, { useState } from 'react';
import { Activity, Bell, Settings, LogOut, History, Bookmark, LayoutDashboard, Moon, Sun, Bot, X } from 'lucide-react';
import { Show, SignInButton, SignUpButton, UserButton, useClerk, useUser } from '@clerk/react';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import AssistantPanel from './AssistantPanel';

const ClerkProfile = () => {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  if (!isLoaded || !user) return null;

  return (
    <div className="flex items-center gap-3 border-t border-white/10 pt-4">
      <UserButton afterSignOutUrl="/" />
      <div className="min-w-0">
        <p className="truncate text-xs font-bold text-white">{user.fullName || user.username || 'User'}</p>
        <p className="truncate text-[10px] text-slate-400">{user.primaryEmailAddress?.emailAddress || 'Signed in'}</p>
      </div>
      <button onClick={() => signOut()} aria-label="Sign out" title="Sign out" className="ml-auto rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"><LogOut className="h-4 w-4" /></button>
    </div>
  );
};

const Navbar = ({ activeTab, setActiveTab, theme, onToggleTheme, clerkEnabled }) => {
  const { user, logout, openAuthModal } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'watchlist', label: 'Watchlist',  icon: Bookmark },
    { id: 'alerts',    label: 'Alerts',     icon: Bell },
    { id: 'history',   label: 'History',    icon: History },
    { id: 'settings',  label: 'Settings',   icon: Settings },
  ];
  const mobileTabs = tabs;

  return (
    <>
      <aside className="app-nav fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r backdrop-blur-md lg:flex">
        <div className="flex h-full w-full flex-col px-5 py-6">
          {/* Brand */}
          <div className="flex items-center space-x-3 cursor-pointer mb-12" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="block text-lg font-black tracking-tight watt-title">TradeSense AI</span>
              <span className="block text-[9px] uppercase tracking-[0.18em] watt-muted">Financial intelligence</span>
            </div>
          </div>

          {/* Nav tabs */}
          <nav className="flex flex-col gap-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center space-x-3 px-3 py-3 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15'
                    : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${activeTab === id ? 'text-white' : 'text-slate-400'}`} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          {/* Right side */}
          <div className="mt-auto flex flex-col gap-3">
            <button
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-xs font-semibold text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
            </button>

            {/* Clerk auth controls */}
            {clerkEnabled ? (
              <>
                <Show when="signed-out">
                  <div className="flex items-center space-x-1.5">
                    <SignInButton mode="modal">
                      <button className="w-full rounded-lg border watt-grid-line px-3 py-2.5 text-xs font-semibold watt-muted hover:text-blue-600 transition-colors">
                        Sign In
                      </button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <button className="w-full rounded-lg watt-button px-3 py-2.5 text-xs font-bold transition-all">
                        Sign Up
                      </button>
                    </SignUpButton>
                  </div>
                </Show>
                <Show when="signed-in"><ClerkProfile /></Show>
              </>
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 px-2.5 py-2 rounded-lg watt-raised transition-all text-xs"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-[10px]">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline font-semibold text-slate-200">{user.name}</span>
                </button>
                {showUserMenu && (
                  <div className="absolute left-full bottom-0 ml-3 w-52 watt-surface rounded-xl shadow-2xl py-1 z-50">
                    <div className="px-3 py-2 border-b border-slate-800">
                      <p className="text-[10px] text-slate-500">Signed in as</p>
                      <p className="text-xs font-bold text-slate-200 truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => { logout(); setShowUserMenu(false); }}
                      className="w-full text-left px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 flex items-center space-x-2 mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-1.5">
                <button onClick={() => openAuthModal('login')} className="px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                  Sign In
                </button>
                <button onClick={() => openAuthModal('register')} className="px-3 py-1.5 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg shadow shadow-emerald-500/20 transition-all">
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b watt-grid-line bg-[var(--nav)]/95 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2.5" onClick={() => setActiveTab('dashboard')}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600"><Activity className="h-4 w-4 text-white" /></div>
          <div><p className="text-sm font-black watt-title">TradeSense AI</p><p className="text-[8px] uppercase tracking-widest watt-muted">Financial intelligence</p></div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onToggleTheme} aria-label="Toggle theme" className="rounded-lg p-2 watt-muted">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          {clerkEnabled && <Show when="signed-in"><UserButton afterSignOutUrl="/" /></Show>}
        </div>
      </div>

      {showAssistant && (
        <div className="fixed bottom-24 right-4 z-50 w-[min(380px,calc(100vw-2rem))] lg:bottom-24 lg:right-8">
          <div className="relative">
            <button onClick={() => setShowAssistant(false)} aria-label="Close AI assistant" title="Close AI assistant" className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-900">
              <X className="h-4 w-4" />
            </button>
            <AssistantPanel compact />
          </div>
        </div>
      )}
      <button onClick={() => setShowAssistant((current) => !current)} aria-label={showAssistant ? 'Close AI assistant' : 'Open AI assistant'} title={showAssistant ? 'Close AI assistant' : 'Open AI assistant'} className="fixed bottom-24 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl shadow-blue-600/30 transition hover:scale-105 lg:bottom-8 lg:right-8">
        {showAssistant ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </button>

      <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-2xl border watt-grid-line bg-[var(--surface)]/95 p-2 shadow-2xl backdrop-blur-md lg:hidden">
        {mobileTabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)} className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[9px] font-bold ${activeTab === id ? 'bg-blue-500/10 text-blue-600' : 'watt-muted'}`}>
            <Icon className="h-4 w-4" /><span>{label}</span>
          </button>
        ))}
      </nav>

      {!clerkEnabled && <AuthModal />}
    </>
  );
};

export default Navbar;
