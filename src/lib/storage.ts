import type {
  ActiveTimerState,
  AppNotification,
  ExamItem,
  StudySession,
  UserProfile,
} from '../types';
import { DEFAULT_GOAL_HOURS, MAX_GOAL_HOURS, MIN_GOAL_HOURS } from './constants';
import { isValidCalendarDate } from './dateUtils';

const SESSIONS_KEY = 'study_sprint_sessions_v1';
const GOAL_KEY = 'study_sprint_goal_v1';
const CUSTOM_SUBJECTS_KEY = 'study_sprint_custom_subjects_v1';
const PROFILE_KEY = 'study_sprint_profile_v1';
const TIMER_KEY = 'study_sprint_active_timer_v1';
const EXAMS_KEY = 'study_sprint_exams_v1';
const NOTIFICATIONS_KEY = 'study_sprint_notifications_v1';

function isValidSession(item: unknown): item is StudySession {
  if (!item || typeof item !== 'object') return false;
  const s = item as Partial<StudySession>;
  return (
    typeof s.id === 'string' &&
    s.id.length > 0 &&
    typeof s.date === 'string' &&
    isValidCalendarDate(s.date) &&
    typeof s.subject === 'string' &&
    s.subject.trim().length > 0 &&
    typeof s.minutes === 'number' &&
    Number.isFinite(s.minutes) &&
    s.minutes > 0 &&
    typeof s.confidence === 'number' &&
    s.confidence >= 1 &&
    s.confidence <= 5
  );
}

export function loadSessions(): StudySession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSession).map((s) => ({
      ...s,
      subject: s.subject.trim(),
      topic: typeof s.topic === 'string' ? s.topic.trim() : '',
      minutes: Math.round(s.minutes),
      confidence: Math.min(5, Math.max(1, Math.round(s.confidence))) as StudySession['confidence'],
      createdAt: typeof s.createdAt === 'number' ? s.createdAt : Date.now(),
      updatedAt: typeof s.updatedAt === 'number' ? s.updatedAt : Date.now(),
    }));
  } catch {
    return [];
  }
}

export function saveSessions(sessions: StudySession[]): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadGoalHours(): number {
  try {
    const raw = localStorage.getItem(GOAL_KEY);
    if (!raw) return DEFAULT_GOAL_HOURS;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < MIN_GOAL_HOURS || value > MAX_GOAL_HOURS) {
      return DEFAULT_GOAL_HOURS;
    }
    return Math.round(value * 10) / 10;
  } catch {
    return DEFAULT_GOAL_HOURS;
  }
}

export function saveGoalHours(hours: number): void {
  try {
    localStorage.setItem(GOAL_KEY, String(hours));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCustomSubjects(): string[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SUBJECTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      .map((s) => s.trim());
  } catch {
    return [];
  }
}

export function saveCustomSubjects(subjects: string[]): void {
  try {
    localStorage.setItem(CUSTOM_SUBJECTS_KEY, JSON.stringify(subjects));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { name: '', onboardingDone: false };
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name.trim().slice(0, 40) : '',
      onboardingDone: Boolean(parsed.onboardingDone),
    };
  } catch {
    return { name: '', onboardingDone: false };
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const DEFAULT_TIMER_STATE: ActiveTimerState = {
  subject: 'Physics',
  topic: '',
  status: 'idle',
  startedAt: null,
  accumulatedMs: 0,
  sessionDate: null,
};

export function loadTimerState(): ActiveTimerState {
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return DEFAULT_TIMER_STATE;
    const parsed = JSON.parse(raw) as Partial<ActiveTimerState>;
    const validStatus =
      parsed.status === 'running' || parsed.status === 'paused' || parsed.status === 'idle'
        ? parsed.status
        : 'idle';
    return {
      subject:
        typeof parsed.subject === 'string' && parsed.subject.trim()
          ? parsed.subject.trim()
          : 'Physics',
      topic: typeof parsed.topic === 'string' ? parsed.topic : '',
      status: validStatus,
      startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : null,
      accumulatedMs:
        typeof parsed.accumulatedMs === 'number' && parsed.accumulatedMs >= 0
          ? parsed.accumulatedMs
          : 0,
      sessionDate: typeof parsed.sessionDate === 'string' ? parsed.sessionDate : null,
    };
  } catch {
    return DEFAULT_TIMER_STATE;
  }
}

export function saveTimerState(state: ActiveTimerState): void {
  try {
    localStorage.setItem(TIMER_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function isValidExam(item: unknown): item is ExamItem {
  if (!item || typeof item !== 'object') return false;
  const e = item as Partial<ExamItem>;
  return (
    typeof e.id === 'string' &&
    e.id.length > 0 &&
    typeof e.name === 'string' &&
    e.name.trim().length > 0 &&
    typeof e.date === 'string' &&
    isValidCalendarDate(e.date) &&
    Array.isArray(e.subjects) &&
    e.subjects.some((s) => typeof s === 'string' && s.trim().length > 0)
  );
}

export function loadExams(): ExamItem[] {
  try {
    const raw = localStorage.getItem(EXAMS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidExam).map((e) => ({
      ...e,
      name: e.name.trim(),
      subjects: e.subjects.filter((s) => typeof s === 'string' && s.trim().length > 0).map((s) => s.trim()),
      createdAt: typeof e.createdAt === 'number' ? e.createdAt : Date.now(),
    }));
  } catch {
    return [];
  }
}

export function saveExams(exams: ExamItem[]): void {
  try {
    localStorage.setItem(EXAMS_KEY, JSON.stringify(exams));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadNotifications(): AppNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((n): n is AppNotification => {
        if (!n || typeof n !== 'object') return false;
        const item = n as Partial<AppNotification>;
        return (
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.message === 'string' &&
          typeof item.timestamp === 'number'
        );
      })
      .slice(0, 60);
  } catch {
    return [];
  }
}

export function saveNotifications(items: AppNotification[]): void {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(items.slice(0, 60)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface BackupPayload {
  app: 'Study Sprint';
  version: 1;
  exportedAt: string;
  profile: UserProfile;
  goalHours: number;
  customSubjects: string[];
  sessions: StudySession[];
  exams: ExamItem[];
  notifications: AppNotification[];
}

export function validateBackupJson(rawText: string): {
  ok: true;
  data: BackupPayload;
} | {
  ok: false;
  error: string;
} {
  if (!rawText.trim()) {
    return { ok: false, error: 'Please upload a backup JSON file or paste backup data first.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'That doesn’t look like valid JSON. Please check and try again.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Invalid backup format.' };
  }

  const obj = parsed as Record<string, unknown>;
  const rawSessions = obj.sessions;
  if (!Array.isArray(rawSessions)) {
    return { ok: false, error: 'Backup is missing a valid "sessions" list.' };
  }

  const validSessions = rawSessions.filter(isValidSession).map((s) => ({
    ...s,
    subject: s.subject.trim(),
    topic: typeof s.topic === 'string' ? s.topic.trim() : '',
    minutes: Math.round(s.minutes),
    confidence: Math.min(5, Math.max(1, Math.round(s.confidence))) as StudySession['confidence'],
    createdAt: typeof s.createdAt === 'number' ? s.createdAt : Date.now(),
    updatedAt: typeof s.updatedAt === 'number' ? s.updatedAt : Date.now(),
  }));

  if (rawSessions.length > 0 && validSessions.length === 0) {
    return { ok: false, error: 'No valid study sessions were found inside this backup.' };
  }

  const rawProfile = obj.profile as Partial<UserProfile> | undefined;
  const profile: UserProfile = {
    name: typeof rawProfile?.name === 'string' ? rawProfile.name.trim().slice(0, 40) : '',
    onboardingDone: true,
  };

  const goalNum = Number(obj.goalHours);
  const goalHours =
    Number.isFinite(goalNum) && goalNum >= MIN_GOAL_HOURS && goalNum <= MAX_GOAL_HOURS
      ? Math.round(goalNum * 10) / 10
      : DEFAULT_GOAL_HOURS;

  const customSubjects = Array.isArray(obj.customSubjects)
    ? obj.customSubjects
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim())
    : [];

  const exams = Array.isArray(obj.exams) ? obj.exams.filter(isValidExam) : [];
  const notifications = Array.isArray(obj.notifications)
    ? (obj.notifications as AppNotification[])
        .filter(
          (n) =>
            n &&
            typeof n === 'object' &&
            typeof n.id === 'string' &&
            typeof n.title === 'string' &&
            typeof n.message === 'string'
        )
        .slice(0, 60)
    : [];

  return {
    ok: true,
    data: {
      app: 'Study Sprint',
      version: 1,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      profile,
      goalHours,
      customSubjects,
      sessions: validSessions,
      exams,
      notifications,
    },
  };
}
