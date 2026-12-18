export type ConfidenceLevel = 1 | 2 | 3 | 4 | 5;

export interface StudySession {
  id: string;
  /** Local calendar date in YYYY-MM-DD format */
  date: string;
  subject: string;
  topic?: string;
  minutes: number;
  confidence: ConfidenceLevel;
  createdAt: number;
  updatedAt: number;
}

export interface StudySessionDraft {
  date: string;
  subject: string;
  topic: string;
  minutes: string;
  confidence: ConfidenceLevel;
}

export type ActiveTab = 'dashboard' | 'timer' | 'history';

export interface UserProfile {
  name: string;
  onboardingDone: boolean;
}

export interface ActiveTimerState {
  subject: string;
  topic: string;
  status: 'idle' | 'running' | 'paused';
  /** Timestamp (ms) when current running segment began */
  startedAt: number | null;
  /** Elapsed milliseconds accumulated before current segment */
  accumulatedMs: number;
  /** Date string (YYYY-MM-DD) when the session was originally started */
  sessionDate: string | null;
}

export type DateRangePreset = 'all' | '7d' | '30d' | 'custom';

export interface HistoryFilters {
  search: string;
  subject: string; // 'ALL' or subject name
  datePreset: DateRangePreset;
  startDate: string;
  endDate: string;
}

export interface SubjectStat {
  key: string;
  subject: string;
  totalMinutes: number;
  weeklyMinutes: number;
  sessionCount: number;
  weeklySessionCount: number;
  avgConfidence: number;
  lastStudiedDate: string;
  daysSinceLastStudied: number;
  color: string;
}

export type AlertTone = 'terracotta' | 'sage' | 'navy';

export interface ExamItem {
  id: string;
  name: string;
  /** Local calendar date in YYYY-MM-DD format */
  date: string;
  subjects: string[];
  createdAt: number;
}

export type NotificationCategory =
  | 'session'
  | 'reminder'
  | 'goal'
  | 'streak'
  | 'confidence'
  | 'exam';

export interface AppNotification {
  id: string;
  /** Unique dedupe key for recurring automatic reminders */
  dedupeKey?: string;
  timestamp: number;
  category: NotificationCategory;
  tone: AlertTone;
  title: string;
  message: string;
  read: boolean;
}

export interface SmartAlert {
  id: string;
  tone: AlertTone;
  category: 'inactivity' | 'goal' | 'confidence' | 'exam' | 'positive';
  title: string;
  message: string;
  meta: string;
  actionLabel?: string;
  actionType?: 'log-subject' | 'log-any' | 'edit-goal' | 'open-exams';
  actionSubject?: string;
}

export interface DashboardMetrics {
  todayStr: string;
  weekStartStr: string;
  weekEndStr: string;
  weeklyMinutes: number;
  weeklyHours: number;
  totalMinutes: number;
  totalHours: number;
  goalHours: number;
  remainingHours: number;
  progressPercent: number;
  weeklySessionCount: number;
  daysStudiedThisWeek: number;
  currentStreak: number;
  avgConfidenceOverall: number;
  subjectStats: SubjectStat[];
  weakestSubject: SubjectStat | null;
  strongestSubject: SubjectStat | null;
  dailyBreakdown: Array<{
    date: string;
    label: string;
    shortDay: string;
    minutes: number;
    hours: number;
  }>;
  alerts: SmartAlert[];
}
