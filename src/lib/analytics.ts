import type {
  DashboardMetrics,
  ExamItem,
  SmartAlert,
  StudySession,
  SubjectStat,
} from '../types';
import { getSubjectColor, INACTIVITY_ALERT_DAYS, normalizeSubjectKey } from './constants';
import {
  addDays,
  daysBetween,
  formatDayLabel,
  formatDuration,
  formatHours,
  formatHoursCompact,
  formatShortDate,
  getLast7DaysRange,
  getLocalDateString,
} from './dateUtils';

export function sortSessionsNewestFirst(sessions: StudySession[]): StudySession[] {
  return [...sessions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });
}

function calculateStreak(sessions: StudySession[], todayStr: string): number {
  if (sessions.length === 0) return 0;
  const dateSet = new Set(sessions.map((s) => s.date));

  let anchor = todayStr;
  if (!dateSet.has(todayStr)) {
    const yesterday = addDays(todayStr, -1);
    if (!dateSet.has(yesterday)) return 0;
    anchor = yesterday;
  }

  let streak = 0;
  let cursor = anchor;
  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export interface ExamSubjectBreakdown {
  subject: string;
  totalMinutes: number;
  weeklyMinutes: number;
  avgConfidence: number | null;
  sessionCount: number;
  color: string;
  isLeastStudied: boolean;
}

export interface ExamInsight {
  exam: ExamItem;
  daysLeft: number;
  subjects: ExamSubjectBreakdown[];
  leastStudied: ExamSubjectBreakdown;
  mostStudied: ExamSubjectBreakdown;
  totalExamMinutes: number;
}

export function computeExamInsights(
  exams: ExamItem[],
  subjectStats: SubjectStat[],
  todayStr: string = getLocalDateString()
): ExamInsight[] {
  const statsByKey = new Map<string, SubjectStat>();
  for (const s of subjectStats) {
    statsByKey.set(s.key, s);
  }

  return [...exams]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((exam) => {
      const daysLeft = daysBetween(todayStr, exam.date);
      const rawSubjects = exam.subjects.map((subj) => {
        const st = statsByKey.get(normalizeSubjectKey(subj));
        return {
          subject: subj,
          totalMinutes: st?.totalMinutes ?? 0,
          weeklyMinutes: st?.weeklyMinutes ?? 0,
          avgConfidence: st ? st.avgConfidence : null,
          sessionCount: st?.sessionCount ?? 0,
          color: getSubjectColor(subj),
          isLeastStudied: false,
        };
      });

      const sortedAsc = [...rawSubjects].sort(
        (a, b) => a.totalMinutes - b.totalMinutes || (a.avgConfidence ?? 0) - (b.avgConfidence ?? 0)
      );
      const least = sortedAsc[0];
      const most = sortedAsc[sortedAsc.length - 1];

      const subjects = rawSubjects.map((s) => ({
        ...s,
        isLeastStudied: rawSubjects.length > 1 && s.subject === least.subject && least.totalMinutes < most.totalMinutes,
      }));

      // If all subjects are 0 min, mark the first as least studied so user gets a nudge
      if (rawSubjects.length > 0 && least.totalMinutes === 0 && most.totalMinutes === 0) {
        subjects[0].isLeastStudied = true;
      }

      const totalExamMinutes = rawSubjects.reduce((sum, s) => sum + s.totalMinutes, 0);

      return {
        exam,
        daysLeft,
        subjects,
        leastStudied: least,
        mostStudied: most,
        totalExamMinutes,
      };
    });
}

export function computeDashboardMetrics(
  sessions: StudySession[],
  goalHours: number,
  todayStr: string = getLocalDateString(),
  userName: string = '',
  exams: ExamItem[] = []
): DashboardMetrics {
  const { start: weekStartStr, end: weekEndStr, dates: weekDates } = getLast7DaysRange(todayStr);
  const weekDateSet = new Set(weekDates);

  let weeklyMinutes = 0;
  let totalMinutes = 0;
  let weeklySessionCount = 0;
  let confidenceSum = 0;
  const weeklyDaysWithData = new Set<string>();
  const dailyMinutesMap = new Map<string, number>();

  for (const d of weekDates) {
    dailyMinutesMap.set(d, 0);
  }

  interface GroupAccumulator {
    key: string;
    subject: string;
    totalMinutes: number;
    weeklyMinutes: number;
    sessionCount: number;
    weeklySessionCount: number;
    confidenceSum: number;
    lastStudiedDate: string;
  }

  const subjectMap = new Map<string, GroupAccumulator>();

  for (const s of sessions) {
    totalMinutes += s.minutes;
    confidenceSum += s.confidence;
    const isThisWeek = weekDateSet.has(s.date);

    if (isThisWeek) {
      weeklyMinutes += s.minutes;
      weeklySessionCount += 1;
      weeklyDaysWithData.add(s.date);
      dailyMinutesMap.set(s.date, (dailyMinutesMap.get(s.date) ?? 0) + s.minutes);
    }

    const key = normalizeSubjectKey(s.subject);
    const existing = subjectMap.get(key);
    if (existing) {
      existing.totalMinutes += s.minutes;
      existing.weeklyMinutes += isThisWeek ? s.minutes : 0;
      existing.sessionCount += 1;
      existing.weeklySessionCount += isThisWeek ? 1 : 0;
      existing.confidenceSum += s.confidence;
      if (s.date > existing.lastStudiedDate) {
        existing.lastStudiedDate = s.date;
        existing.subject = s.subject;
      }
    } else {
      subjectMap.set(key, {
        key,
        subject: s.subject,
        totalMinutes: s.minutes,
        weeklyMinutes: isThisWeek ? s.minutes : 0,
        sessionCount: 1,
        weeklySessionCount: isThisWeek ? 1 : 0,
        confidenceSum: s.confidence,
        lastStudiedDate: s.date,
      });
    }
  }

  const subjectStats: SubjectStat[] = Array.from(subjectMap.values())
    .map((g) => ({
      key: g.key,
      subject: g.subject,
      totalMinutes: g.totalMinutes,
      weeklyMinutes: g.weeklyMinutes,
      sessionCount: g.sessionCount,
      weeklySessionCount: g.weeklySessionCount,
      avgConfidence: Math.round((g.confidenceSum / g.sessionCount) * 10) / 10,
      lastStudiedDate: g.lastStudiedDate,
      daysSinceLastStudied: Math.max(0, daysBetween(g.lastStudiedDate, todayStr)),
      color: getSubjectColor(g.subject),
    }))
    .sort((a, b) => b.weeklyMinutes - a.weeklyMinutes || b.totalMinutes - a.totalMinutes);

  const lowestConfidenceSubject =
    subjectStats.length > 0
      ? [...subjectStats].sort(
          (a, b) =>
            a.avgConfidence - b.avgConfidence ||
            a.totalMinutes - b.totalMinutes ||
            b.daysSinceLastStudied - a.daysSinceLastStudied
        )[0]
      : null;

  // Rule: if every subject has average confidence >= 4, there is no weakest subject.
  const weakestSubject =
    lowestConfidenceSubject && lowestConfidenceSubject.avgConfidence < 4
      ? lowestConfidenceSubject
      : null;

  const strongestSubject =
    subjectStats.length > 0
      ? [...subjectStats].sort(
          (a, b) => b.avgConfidence - a.avgConfidence || b.totalMinutes - a.totalMinutes
        )[0]
      : null;

  const weeklyHours = Math.round((weeklyMinutes / 60) * 100) / 100;
  const weeklyHoursDisplay = Math.round(weeklyHours * 10) / 10;
  const totalHours = Math.round((totalMinutes / 60) * 100) / 100;
  const safeGoal = Math.max(0.5, goalHours);
  const remainingHours = Math.max(0, Math.round((safeGoal - weeklyHoursDisplay) * 10) / 10);
  const goalMinutes = safeGoal * 60;
  const progressPercent = Math.min(100, Math.round((weeklyMinutes * 100) / goalMinutes + 1e-9));

  const dailyBreakdown = weekDates.map((d) => {
    const mins = dailyMinutesMap.get(d) ?? 0;
    return {
      date: d,
      label: formatShortDate(d),
      shortDay: formatDayLabel(d),
      minutes: mins,
      hours: Math.round((mins / 60) * 10) / 10,
    };
  });

  const examInsights = computeExamInsights(exams, subjectStats, todayStr);

  const alerts = buildSmartAlerts({
    sessions,
    subjectStats,
    weakestSubject,
    weeklyMinutes,
    weeklyHours,
    goalHours: safeGoal,
    remainingHours,
    progressPercent,
    todayStr,
    userName: userName.trim(),
    examInsights,
  });

  return {
    todayStr,
    weekStartStr,
    weekEndStr,
    weeklyMinutes,
    weeklyHours,
    totalMinutes,
    totalHours,
    goalHours: safeGoal,
    remainingHours,
    progressPercent,
    weeklySessionCount,
    daysStudiedThisWeek: weeklyDaysWithData.size,
    currentStreak: calculateStreak(sessions, todayStr),
    avgConfidenceOverall:
      sessions.length > 0 ? Math.round((confidenceSum / sessions.length) * 10) / 10 : 0,
    subjectStats,
    weakestSubject,
    strongestSubject,
    dailyBreakdown,
    alerts,
  };
}

function buildSmartAlerts(params: {
  sessions: StudySession[];
  subjectStats: SubjectStat[];
  weakestSubject: SubjectStat | null;
  weeklyMinutes: number;
  weeklyHours: number;
  goalHours: number;
  remainingHours: number;
  progressPercent: number;
  todayStr: string;
  userName: string;
  examInsights: ExamInsight[];
}): SmartAlert[] {
  const {
    sessions,
    subjectStats,
    weakestSubject,
    weeklyMinutes,
    weeklyHours,
    goalHours,
    remainingHours,
    progressPercent,
    userName,
    examInsights,
  } = params;

  if (sessions.length === 0 && examInsights.length === 0) return [];

  const first = userName ? userName.split(/\s+/)[0] : '';
  const lead = (sentence: string) =>
    first ? `${first}, ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}` : sentence;

  const alerts: SmartAlert[] = [];

  // 0. Upcoming Exam Countdown alert (if an exam is upcoming)
  const upcomingExam = examInsights.find((i) => i.daysLeft >= 0);
  if (upcomingExam) {
    const { exam, daysLeft, leastStudied, mostStudied } = upcomingExam;
    const countdownLabel =
      daysLeft === 0 ? 'today' : daysLeft === 1 ? 'tomorrow' : `in ${daysLeft} days`;
    const msg =
      leastStudied.totalMinutes === 0
        ? first
          ? `${first}, ${exam.name} is ${countdownLabel} — you haven’t studied ${leastStudied.subject} yet!`
          : `${exam.name} is ${countdownLabel} — you haven’t studied ${leastStudied.subject} yet!`
        : exam.subjects.length > 1 && leastStudied.totalMinutes < mostStudied.totalMinutes
          ? first
            ? `${first}, ${exam.name} is ${countdownLabel} — you’ve studied ${leastStudied.subject} the least (${formatDuration(leastStudied.totalMinutes)} vs ${mostStudied.subject} ${formatDuration(mostStudied.totalMinutes)}).`
            : `${exam.name} is ${countdownLabel} — you’ve studied ${leastStudied.subject} the least (${formatDuration(leastStudied.totalMinutes)} vs ${mostStudied.subject} ${formatDuration(mostStudied.totalMinutes)}).`
          : first
            ? `${first}, ${exam.name} is ${countdownLabel} — ${formatDuration(upcomingExam.totalExamMinutes)} logged across exam subjects so far.`
            : `${exam.name} is ${countdownLabel} — ${formatDuration(upcomingExam.totalExamMinutes)} logged across exam subjects so far.`;

    alerts.push({
      id: `exam-${exam.id}-${daysLeft}-${leastStudied.totalMinutes}`,
      tone: daysLeft <= 7 ? 'terracotta' : 'navy',
      category: 'exam',
      title: daysLeft === 0 ? `${exam.name} Today` : `Exam in ${daysLeft}d`,
      message: msg,
      meta: `Prioritize ${leastStudied.subject} before ${formatShortDate(exam.date)}.`,
      actionLabel: `Study ${leastStudied.subject}`,
      actionType: 'log-subject',
      actionSubject: leastStudied.subject,
    });
  }

  if (sessions.length === 0) return alerts;

  // 1. Date-based inactivity alert (checks last 7 days / 3+ day gap)
  const overdueSubjects = [...subjectStats]
    .filter((s) => s.daysSinceLastStudied >= INACTIVITY_ALERT_DAYS)
    .sort((a, b) => b.daysSinceLastStudied - a.daysSinceLastStudied);

  if (overdueSubjects.length > 0) {
    const primary = overdueSubjects[0];
    const dayWord = primary.daysSinceLastStudied === 1 ? 'day' : 'days';
    const extraNote =
      overdueSubjects.length > 1
        ? ` Also due: ${overdueSubjects
            .slice(1, 3)
            .map((s) => `${s.subject} (${s.daysSinceLastStudied}d)`)
            .join(', ')}.`
        : `Last studied on ${formatShortDate(primary.lastStudiedDate)}.`;

    alerts.push({
      id: `inactive-${primary.key}-${primary.daysSinceLastStudied}`,
      tone: 'terracotta',
      category: 'inactivity',
      title: `Revise ${primary.subject}`,
      message: lead(
        `You haven’t studied ${primary.subject} for ${primary.daysSinceLastStudied} ${dayWord}. Time to revise it!`
      ),
      meta: extraNote.trim(),
      actionLabel: `Log ${primary.subject}`,
      actionType: 'log-subject',
      actionSubject: primary.subject,
    });
  } else {
    alerts.push({
      id: 'all-subjects-recent',
      tone: 'sage',
      category: 'positive',
      title: 'Great subject balance',
      message: first
        ? `Nice work, ${first}! Every subject you track was revised in the last 2 days.`
        : 'Every subject you track was revised in the last 2 days.',
      meta: `Tracking ${subjectStats.length} active ${subjectStats.length === 1 ? 'subject' : 'subjects'}.`,
      actionLabel: 'Log session',
      actionType: 'log-any',
    });
  }

  // 2. Weekly target progress alert (goal + date-window calculation)
  const goalMinutes = goalHours * 60;
  if (weeklyMinutes < goalMinutes) {
    const pacePerDay = Math.max(15, Math.ceil((remainingHours * 60) / 3 / 5) * 5);
    alerts.push({
      id: `goal-short-${Math.round(remainingHours * 10)}`,
      tone: 'navy',
      category: 'goal',
      title: 'Weekly target check-in',
      message: lead(`You’re ${formatHours(remainingHours)} short of this week’s target.`),
      meta: `${formatHoursCompact(weeklyHours)} of ${formatHoursCompact(goalHours)} logged (${progressPercent}%). Try ~${pacePerDay} min/day over the next 3 days.`,
      actionLabel: 'Add session',
      actionType: 'log-any',
    });
  } else {
    const surplus = Math.round(((weeklyMinutes - goalMinutes) / 60) * 10) / 10;
    alerts.push({
      id: `goal-met-${Math.round(surplus * 10)}`,
      tone: 'sage',
      category: 'positive',
      title: 'Weekly goal reached!',
      message: lead(
        surplus > 0
          ? `You crushed your ${formatHours(goalHours)} target by ${formatHours(surplus)}.`
          : `You hit your exact ${formatHours(goalHours)} study goal for the last 7 days.`
      ),
      meta: 'Consider raising next week’s target slightly to keep stretching.',
      actionLabel: 'Adjust goal',
      actionType: 'edit-goal',
    });
  }

  // 3. Lowest confidence / weakest subject alert
  if (weakestSubject) {
    alerts.push({
      id: `weak-${weakestSubject.key}-${weakestSubject.avgConfidence}`,
      tone: 'terracotta',
      category: 'confidence',
      title: `Boost ${weakestSubject.subject}`,
      message: first
        ? `${first}, ${weakestSubject.subject} has your lowest confidence at ${weakestSubject.avgConfidence.toFixed(1)}/5.`
        : `${weakestSubject.subject} has your lowest confidence at ${weakestSubject.avgConfidence.toFixed(1)}/5.`,
      meta: 'A short 25-minute active-recall session can lift this quickly.',
      actionLabel: `Practice ${weakestSubject.subject}`,
      actionType: 'log-subject',
      actionSubject: weakestSubject.subject,
    });
  } else if (subjectStats.length > 0) {
    const allPerfect = subjectStats.every((s) => s.avgConfidence === 5);
    alerts.push({
      id: allPerfect ? 'confidence-perfect' : 'confidence-strong-all',
      tone: 'sage',
      category: 'positive',
      title: 'Everything is good',
      message: allPerfect
        ? 'Everything is good. You don’t have any weakest subject currently.'
        : 'Everything is good. Your progress is good.',
      meta: 'Every subject has an average confidence of 4.0/5 or higher.',
    });
  }

  return alerts;
}
