import { BookOpen, History, LayoutDashboard, Plus } from 'lucide-react';
import type { ActiveTab } from '../types';
import { formatShortDate } from '../lib/dateUtils';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onAddSession: () => void;
  weekStartStr: string;
  weekEndStr: string;
  totalSessions: number;
  streak: number;
}

export function Header({
  activeTab,
  onTabChange,
  onAddSession,
  weekStartStr,
  weekEndStr,
  totalSessions,
  streak,
}: HeaderProps) {
  return (
    <>
      {/* Desktop & Mobile Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#DCD4C6]/60 bg-[#F0ECE4]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className="flex cursor-pointer items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2B3A4A] text-[#F7F4EE] shadow-[4px_4px_10px_rgba(43,58,74,0.28),-3px_-3px_8px_rgba(255,254,250,0.9)]">
              <BookOpen className="h-5 w-5 text-[#E8A58F]" strokeWidth={2.2} />
            </div>
            <div>
              <div className="font-display text-lg leading-tight font-semibold tracking-tight text-[#2B3A4A] sm:text-xl">
                Study Sprint
              </div>
              <div className="hidden text-[11px] font-medium tracking-wide text-[#665F54] sm:block">
                {formatShortDate(weekStartStr)} – {formatShortDate(weekEndStr)} · Last 7 days
              </div>
            </div>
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
          <div className="flex items-center gap-2.5">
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
              onClick={onAddSession}
              className="neu-btn-terracotta flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-sm font-semibold sm:px-4 sm:py-2.5"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span className="hidden sm:inline">Log Session</span>
              <span className="sm:hidden">Log</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-4 bottom-4 left-4 z-30 mx-auto max-w-sm md:hidden"
      >
        <div className="neu-card flex items-center justify-around bg-[#F0ECE4]/96 px-3 py-2 backdrop-blur-md">
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className={`flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-2xl py-2 text-xs font-semibold transition-all ${
              activeTab === 'dashboard'
                ? 'neu-pill-active'
                : 'text-[#5A6772]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>

          <button
            type="button"
            onClick={onAddSession}
            aria-label="Log study session"
            className="neu-btn-terracotta mx-2 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl"
          >
            <Plus className="h-6 w-6" strokeWidth={2.5} />
          </button>

          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`relative flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-2xl py-2 text-xs font-semibold transition-all ${
              activeTab === 'history'
                ? 'neu-pill-active'
                : 'text-[#5A6772]'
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
