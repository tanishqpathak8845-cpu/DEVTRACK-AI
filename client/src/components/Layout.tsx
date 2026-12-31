import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ListChecks,
  Sparkles,
  CalendarClock,
  ClipboardCheck,
  RefreshCw,
  BarChart3,
  Trophy,
  History,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Sun,
  Moon,
  Timer,
  Flame,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { PomodoroTimer } from './PomodoroTimer';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/subjects', label: 'All Subjects', icon: BookOpen },
  { to: '/syllabus', label: 'Complete Syllabus', icon: ListChecks },
  { to: '/mentor', label: 'AI Mentor', icon: Sparkles },
  { to: '/planner', label: 'Daily Planner', icon: CalendarClock },
  { to: '/quizzes', label: 'Tests & Quizzes', icon: ClipboardCheck },
  { to: '/revisions', label: 'Revision Center', icon: RefreshCw },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/history', label: 'Study History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/syllabus?q=${encodeURIComponent(searchQuery.trim())}`);
      setSidebarOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-white/[0.07] bg-[#0b0b12]/95 lg:bg-[#0b0b12]/70 backdrop-blur-xl flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-white/[0.06]">
          <NavLink to="/dashboard" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-600/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">DEVTRACK AI</div>
              <div className="text-[10px] text-zinc-400 tracking-wide uppercase">Learning Mentor</div>
            </div>
          </NavLink>
          <button className="lg:hidden text-zinc-400" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/25 to-cyan-500/10 text-white border border-violet-500/30'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/[0.06] space-y-2">
          <div className="glass-card p-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-zinc-200 truncate">{user?.name}</span>
              <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                <Flame className="w-3.5 h-3.5" /> {user?.streak || 0}d
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1.5">
              <span>Level {user?.level || 1}</span>
              <span>{user?.xp || 0} XP</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all"
                style={{ width: `${user?.progressPct || 0}%` }}
              />
            </div>
          </div>
          <button
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="no-print sticky top-0 z-30 h-16 border-b border-white/[0.07] bg-[#09090d]/75 backdrop-blur-xl px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden btn-ghost p-2 rounded-lg"
            >
              <Menu className="w-4 h-4" />
            </button>
            <form onSubmit={handleSearch} className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any subject, topic, or subtopic..."
                className="input-field w-full pl-9 pr-3 py-1.5 text-sm"
              />
            </form>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTimer((s) => !s)}
              className="btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5"
              title="Pomodoro Timer"
            >
              <Timer className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Timer</span>
            </button>
            <button
              onClick={toggleTheme}
              className="btn-ghost p-2 rounded-lg"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>
          </div>
        </header>

        {/* Floating Pomodoro Timer */}
        {showTimer && (
          <div className="no-print fixed bottom-5 right-5 z-50">
            <PomodoroTimer onClose={() => setShowTimer(false)} />
          </div>
        )}

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
