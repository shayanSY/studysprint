import {
  Bell,
  BookOpen,
  Compass,
  Database,
  History,
  LayoutDashboard,
  Plus,
  Timer,
} from 'lucide-react';
import type { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onAddSession: () => void;
  onStartTour: () => void;
  onOpenNotifications: () => void;
  onOpenDataModal: () => void;
  unreadNotifications: number;
  totalSessions: number;
  streak: number;
  timerRunning: boolean;
  timerElapsedLabel: string;
}

export function Header({
  activeTab,
  onTabChange,
  onAddSession,
  onStartTour,
  onOpenNotifications,
  onOpenDataModal,
  unreadNotifications,
  totalSessions,
  streak,
  timerRunning,
  timerElapsedLabel,
}: HeaderProps) {
  return (
    <>
      {/* Desktop & Mobile Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#DCD4C6]/60 bg-[#F0ECE4]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
          {/* Brand — clean, no date range subtitle */}
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className="flex cursor-pointer items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2B3A4A] text-[#F7F4EE] shadow-[4px_4px_10px_rgba(43,58,74,0.28),-3px_-3px_8px_rgba(255,254,250,0.9)]">
              <BookOpen className="h-5 w-5 text-[#E8A58F]" strokeWidth={2.2} />
            </div>
            <span className="font-display text-lg leading-tight font-semibold tracking-tight text-[#2B3A4A] sm:text-xl">
              Study Sprint
            </span>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav
            aria-label="Primary navigation"
            className="neu-inset-sm hidden items-center gap-1 p-1 md:flex"
          >
            <button
              type="button"
              onClick={() => onTabChange('dashboard')}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'neu-pill-active'
                  : 'text-[#5A6772] hover:text-[#2B3A4A]'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onTabChange('timer')}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                activeTab === 'timer'
                  ? 'neu-pill-active'
                  : 'text-[#5A6772] hover:text-[#2B3A4A]'
              }`}
            >
              <Timer className="h-4 w-4" />
              Timer
              {timerRunning && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C26D53] px-2 py-0.5 text-[10px] leading-none font-bold text-[#FCFBF7] tabular-nums">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FCFBF7]" />
                  {timerElapsedLabel}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onTabChange('history')}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                activeTab === 'history'
                  ? 'neu-pill-active'
                  : 'text-[#5A6772] hover:text-[#2B3A4A]'
              }`}
            >
              <History className="h-4 w-4" />
              History
              {totalSessions > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none font-semibold ${
                    activeTab === 'history'
                      ? 'bg-[#C26D53] text-[#FCFBF7]'
                      : 'bg-[#DDD5C7] text-[#2B3A4A]'
                  }`}
                >
                  {totalSessions}
                </span>
              )}
            </button>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {streak > 0 && (
              <div
                className="hidden items-center gap-1.5 rounded-full bg-[#2B3A4A] px-3 py-1.5 text-xs font-semibold text-[#F7F4EE] shadow-[3px_3px_8px_rgba(43,58,74,0.22),-2px_-2px_6px_rgba(255,254,250,0.85)] lg:flex"
                title="Consecutive days with a study session"
              >
                <span className="h-2 w-2 rounded-full bg-[#84A98C]" />
                {streak}-Day Streak
              </div>
            )}

            <button
              type="button"
              onClick={onStartTour}
              title="Launch interactive walkthrough"
              aria-label="Launch interactive walkthrough"
              className="neu-btn hidden cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#2B3A4A] sm:flex sm:px-3.5 sm:py-2.5"
            >
              <Compass className="h-4 w-4 text-[#5F8467]" />
              <span className="hidden lg:inline">Tour</span>
            </button>

            <button
              type="button"
              onClick={onOpenNotifications}
              title="Notifications"
              aria-label={`Open notifications${unreadNotifications > 0 ? ` (${unreadNotifications} unread)` : ''}`}
              className="neu-btn relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#2B3A4A] sm:h-10 sm:w-10"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C26D53] px-1 text-[10px] leading-none font-bold text-[#FCFBF7] shadow-sm">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenDataModal}
              title="Download, import, or delete your data"
              aria-label="Manage your data"
              className="neu-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#2B3A4A] sm:h-10 sm:w-10"
            >
              <Database className="h-4 w-4 text-[#5A6772]" />
            </button>

            <button
              type="button"
              onClick={onAddSession}
              className="neu-btn-terracotta flex cursor-pointer items-center gap-1.5 px-3 py-2 text-sm font-semibold sm:px-4 sm:py-2.5"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span className="hidden sm:inline">Log Session</span>
              <span className="sm:hidden">Log</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Running Timer Quick Pill (when on another tab) */}
      {timerRunning && activeTab !== 'timer' && (
        <button
          type="button"
          onClick={() => onTabChange('timer')}
          className="animate-fade-up fixed top-16 left-1/2 z-30 flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-[#2B3A4A] px-4 py-1.5 text-xs font-semibold text-[#F7F4EE] shadow-[0_6px_16px_rgba(43,58,74,0.28)] tabular-nums md:hidden"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#C26D53]" />
          Studying · {timerElapsedLabel}
        </button>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-3 bottom-3 left-3 z-30 mx-auto max-w-sm md:hidden"
      >
        <div className="neu-card flex items-center justify-between gap-1 px-2.5 py-2">
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className={`flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition-all ${
              activeTab === 'dashboard' ? 'neu-pill-active' : 'text-[#5A6772]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Home
          </button>

          <button
            type="button"
            onClick={() => onTabChange('timer')}
            className={`relative flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition-all ${
              activeTab === 'timer' ? 'neu-pill-active' : 'text-[#5A6772]'
            }`}
          >
            <Timer className="h-4 w-4" />
            <span>Timer</span>
            {timerRunning && (
              <span className="absolute top-1.5 right-3 h-2 w-2 animate-pulse rounded-full bg-[#C26D53]" />
            )}
          </button>

          <button
            type="button"
            onClick={onAddSession}
            aria-label="Log study session"
            className="neu-btn-terracotta mx-1 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl"
          >
            <Plus className="h-5 w-5" strokeWidth={2.5} />
          </button>

          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition-all ${
              activeTab === 'history' ? 'neu-pill-active' : 'text-[#5A6772]'
            }`}
          >
            <History className="h-4 w-4" />
            <span>History{totalSessions > 0 ? ` (${totalSessions})` : ''}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
