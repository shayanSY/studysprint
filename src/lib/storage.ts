import type { ActiveTimerState, StudySession, UserProfile } from '../types';
import { DEFAULT_GOAL_HOURS, MAX_GOAL_HOURS, MIN_GOAL_HOURS } from './constants';
import { isValidCalendarDate } from './dateUtils';

const SESSIONS_KEY = 'study_sprint_sessions_v1';
const GOAL_KEY = 'study_sprint_goal_v1';
const CUSTOM_SUBJECTS_KEY = 'study_sprint_custom_subjects_v1';
const PROFILE_KEY = 'study_sprint_profile_v1';
const TIMER_KEY = 'study_sprint_active_timer_v1';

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
