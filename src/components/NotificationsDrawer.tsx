import { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarClock,
  CheckCheck,
  Flame,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import type { AppNotification, DashboardMetrics, NotificationCategory } from '../types';
import { formatHours } from '../lib/dateUtils';

interface NotificationsDrawerProps {
  open: boolean;
  notifications: AppNotification[];
  metrics: DashboardMetrics;
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
  onClose: () => void;
}

type FilterKey = 'all' | 'reminders' | 'studied' | 'exams';

function formatRelativeTime(ts: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const d = new Date(ts);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getCategoryIcon(category: NotificationCategory) {
  switch (category) {
    case 'session':
      return <BookOpen className="h-3.5 w-3.5" />;
    case 'streak':
      return <Flame className="h-3.5 w-3.5" />;
    case 'goal':
      return <Target className="h-3.5 w-3.5" />;
    case 'exam':
      return <CalendarClock className="h-3.5 w-3.5" />;
    case 'confidence':
      return <Sparkles className="h-3.5 w-3.5" />;
    default:
      return <Bell className="h-3.5 w-3.5" />;
  }
}

function getToneClasses(tone: AppNotification['tone']) {
  if (tone === 'terracotta') return 'bg-[#E9CFC6] text-[#A6563E]';
  if (tone === 'sage') return 'bg-[#D3E1D6] text-[#4C7055]';
  return 'bg-[#D6DCE3] text-[#2B3A4A]';
}

export function NotificationsDrawer({
  open,
  notifications,
  metrics,
  onMarkAllRead,
  onClearNotifications,
  onClose,
}: NotificationsDrawerProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    if (filter === 'studied') return notifications.filter((n) => n.category === 'session' || n.category === 'streak');
    if (filter === 'exams') return notifications.filter((n) => n.category === 'exam');
    return notifications.filter(
      (n) =>
        n.category === 'reminder' ||
        n.category === 'goal' ||
        n.category === 'confidence'
    );
  }, [notifications, filter]);

  if (!open) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2B3A4A]/35 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-title"
      onClick={onClose}
    >
      <aside
        className="animate-modal-in flex h-full w-full max-w-md flex-col bg-[#F0ECE4] shadow-[-12px_0_32px_rgba(43,58,74,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#DCD4C6] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2B3A4A] text-[#F7F4EE]">
              <Bell className="h-4 w-4 text-[#E8A58F]" />
            </div>
            <div>
              <h2
                id="notifications-title"
                className="font-display text-lg font-semibold text-[#2B3A4A]"
              >
                Notifications
              </h2>
              <p className="text-[11px] text-[#665F54]">
                {unreadCount > 0 ? `${unreadCount} unread · ` : ''}Saved in your browser
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#5A6772]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live snapshot strip */}
        <div className="grid grid-cols-2 gap-2.5 border-b border-[#DCD4C6]/75 bg-[#ECE7DD]/70 px-5 py-3">
          <div className="neu-card-sm px-3 py-2.5">
            <div className="text-[10px] font-bold tracking-wider text-[#665F54] uppercase">
              Weekly Quota
            </div>
            <div className="mt-0.5 text-sm font-bold text-[#2B3A4A]">
              {metrics.remainingHours > 0
                ? `${formatHours(metrics.remainingHours)} left`
                : 'Goal reached!'}
            </div>
          </div>
          <div className="neu-card-sm px-3 py-2.5">
            <div className="text-[10px] font-bold tracking-wider text-[#665F54] uppercase">
              Study Streak
            </div>
            <div className="mt-0.5 text-sm font-bold text-[#5F8467]">
              {metrics.currentStreak > 0
                ? `${metrics.currentStreak} ${metrics.currentStreak === 1 ? 'day' : 'days'} active`
                : 'Start today'}
            </div>
          </div>
        </div>

        {/* Filter chips + quick actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCD4C6]/65 px-5 py-3">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'reminders', label: 'Reminders' },
                { id: 'studied', label: 'Studied' },
                { id: 'exams', label: 'Exams' },
              ] as Array<{ id: FilterKey; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`cursor-pointer rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                  filter === tab.id ? 'neu-pill-active' : 'neu-btn text-[#5A6772]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Saved Notification List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
          {filtered.length > 0 ? (
            filtered.map((item) => (
              <article
                key={item.id}
                className={`neu-card-sm flex gap-3 p-3.5 transition ${
                  !item.read ? 'ring-1 ring-[#C26D53]/45' : ''
                }`}
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${getToneClasses(item.tone)}`}
                >
                  {getCategoryIcon(item.category)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#2B3A4A]">{item.title}</h3>
                    <span className="shrink-0 text-[10px] font-medium text-[#827A6E]">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5F5A52]">{item.message}</p>
                </div>
                {!item.read && (
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C26D53]"
                    title="Unread"
                  />
                )}
              </article>
            ))
          ) : (
            <div className="neu-inset flex flex-col items-center justify-center p-8 text-center">
              <Bell className="h-7 w-7 text-[#9B9386]" />
              <p className="mt-2 text-sm font-semibold text-[#2B3A4A]">No notifications yet</p>
              <p className="mt-1 text-xs text-[#665F54]">
                As you log sessions, build streaks, or add exams, reminders will be saved here.
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between gap-2 border-t border-[#DCD4C6] px-5 py-3.5">
            <button
              type="button"
              onClick={onMarkAllRead}
              disabled={unreadCount === 0}
              className="neu-btn inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#2B3A4A] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CheckCheck className="h-3.5 w-3.5 text-[#5F8467]" />
              Mark all read
            </button>
            <button
              type="button"
              onClick={onClearNotifications}
              className="neu-btn inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#A6563E]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear log
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
