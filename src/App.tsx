import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ActiveTab,
  ActiveTimerState,
  AppNotification,
  ConfidenceLevel,
  ExamItem,
  NotificationCategory,
  SmartAlert,
  StudySession,
  UserProfile,
} from './types';
import { normalizeSubjectKey } from './lib/constants';
import {
  computeDashboardMetrics,
  computeExamInsights,
  sortSessionsNewestFirst,
} from './lib/analytics';
import { formatDuration, getLocalDateString } from './lib/dateUtils';
import { generateSampleSessions } from './lib/sampleData';
import {
  DEFAULT_TIMER_STATE,
  loadCustomSubjects,
  loadExams,
  loadGoalHours,
  loadNotifications,
  loadSessions,
  loadTimerState,
  loadUserProfile,
  saveCustomSubjects,
  saveExams,
  saveGoalHours,
  saveNotifications,
  saveSessions,
  saveTimerState,
  saveUserProfile,
  type BackupPayload,
} from './lib/storage';
import { Header } from './components/Header';
import { EmptyState } from './components/EmptyState';
import { DashboardView } from './components/DashboardView';
import { FocusTimerView, formatClock } from './components/FocusTimerView';
import { HistoryView } from './components/HistoryView';
import { SessionModal } from './components/SessionModal';
import { GoalModal } from './components/GoalModal';
import { ProfileModal } from './components/ProfileModal';
import { ExamModal } from './components/ExamModal';
import { DataModal } from './components/DataModal';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { ConfirmModal } from './components/ConfirmModal';
import { WalkthroughGuide, TOUR_STEPS } from './components/WalkthroughGuide';
import { Toast } from './components/Toast';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function App() {
  const [sessions, setSessions] = useState<StudySession[]>(() => loadSessions());
  const [goalHours, setGoalHours] = useState<number>(() => loadGoalHours());
  const [customSubjects, setCustomSubjects] = useState<string[]>(() => loadCustomSubjects());
  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile());
  const [timer, setTimer] = useState<ActiveTimerState>(() => loadTimerState());
  const [exams, setExams] = useState<ExamItem[]>(() => loadExams());
  const [notifications, setNotifications] = useState<AppNotification[]>(() => loadNotifications());
  const [tickNow, setTickNow] = useState<number>(() => Date.now());

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Walkthrough / Interactive Trial Tour state
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [tourUsedTempData, setTourUsedTempData] = useState(false);
  const preTourSessionsRef = useRef<StudySession[] | null>(null);

  // Modals & Drawers
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [prefillSubject, setPrefillSubject] = useState<string | undefined>(undefined);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<ExamItem | null>(null);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<StudySession | null>(null);
  const [pendingExamDelete, setPendingExamDelete] = useState<ExamItem | null>(null);

  const [toast, setToast] = useState<{ message: string; tone: 'sage' | 'navy' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const firstName = profile.name ? profile.name.split(/\s+/)[0] : '';

  const showToast = useCallback((message: string, tone: 'sage' | 'navy' = 'navy') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const pushNotification = useCallback(
    (entry: {
      dedupeKey?: string;
      category: NotificationCategory;
      tone: AppNotification['tone'];
      title: string;
      message: string;
    }) => {
      setNotifications((prev) => {
        if (entry.dedupeKey && prev.some((n) => n.dedupeKey === entry.dedupeKey)) {
          return prev;
        }
        const next: AppNotification = {
          id: makeId('notif'),
          dedupeKey: entry.dedupeKey,
          timestamp: Date.now(),
          category: entry.category,
          tone: entry.tone,
          title: entry.title,
          message: entry.message,
          read: false,
        };
        return [next, ...prev].slice(0, 60);
      });
    },
    []
  );

  // Persist to browser localStorage
  useEffect(() => {
    if (tourOpen && tourUsedTempData) return;
    saveSessions(sessions);
  }, [sessions, tourOpen, tourUsedTempData]);

  useEffect(() => {
    saveGoalHours(goalHours);
  }, [goalHours]);

  useEffect(() => {
    saveCustomSubjects(customSubjects);
  }, [customSubjects]);

  useEffect(() => {
    saveUserProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveTimerState(timer);
  }, [timer]);

  useEffect(() => {
    saveExams(exams);
  }, [exams]);

  useEffect(() => {
    if (tourOpen && tourUsedTempData) return;
    saveNotifications(notifications);
  }, [notifications, tourOpen, tourUsedTempData]);

  // Live ticker when stopwatch is running
  useEffect(() => {
    if (timer.status !== 'running') return;
    setTickNow(Date.now());
    const id = window.setInterval(() => setTickNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [timer.status]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const elapsedMs = useMemo(() => {
    if (timer.status === 'running' && timer.startedAt !== null) {
      return timer.accumulatedMs + Math.max(0, tickNow - timer.startedAt);
    }
    return timer.accumulatedMs;
  }, [timer, tickNow]);

  const sortedSessions = useMemo(() => sortSessionsNewestFirst(sessions), [sessions]);
  const todayStr = getLocalDateString();

  const metrics = useMemo(
    () => computeDashboardMetrics(sessions, goalHours, todayStr, profile.name, exams),
    [sessions, goalHours, todayStr, profile.name, exams]
  );

  const examInsights = useMemo(
    () => computeExamInsights(exams, metrics.subjectStats, todayStr),
    [exams, metrics.subjectStats, todayStr]
  );

  // Sync smart alerts & streak milestones into the saved Notification Log (deduped by day + alert id)
  useEffect(() => {
    if (sessions.length === 0 && exams.length === 0) return;

    const toAdd: AppNotification[] = [];
    for (const alert of metrics.alerts) {
      const cat: NotificationCategory =
        alert.category === 'exam'
          ? 'exam'
          : alert.category === 'goal'
            ? 'goal'
            : alert.category === 'confidence'
              ? 'confidence'
              : 'reminder';
      const dedupeKey = `${todayStr}:${alert.id}`;
      toAdd.push({
        id: makeId('notif'),
        dedupeKey,
        timestamp: Date.now(),
        category: cat,
        tone: alert.tone,
        title: alert.title,
        message: alert.message,
        read: false,
      });
    }

    if (metrics.currentStreak >= 2) {
      toAdd.push({
        id: makeId('notif'),
        dedupeKey: `${todayStr}:streak-${metrics.currentStreak}`,
        timestamp: Date.now(),
        category: 'streak',
        tone: 'sage',
        title: `${metrics.currentStreak}-Day Study Streak!`,
        message: firstName
          ? `Awesome consistency, ${firstName}! You’ve studied ${metrics.currentStreak} days in a row.`
          : `Awesome consistency! You’ve studied ${metrics.currentStreak} days in a row.`,
        read: false,
      });
    }

    setNotifications((prev) => {
      const existingKeys = new Set(prev.map((n) => n.dedupeKey).filter(Boolean));
      const fresh = toAdd.filter((item) => item.dedupeKey && !existingKeys.has(item.dedupeKey));
      if (fresh.length === 0) return prev;
      return [...fresh.reverse(), ...prev].slice(0, 60);
    });
  }, [metrics.alerts, metrics.currentStreak, sessions.length, exams.length, todayStr, firstName]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Onboarding handlers
  const handleCompleteOnboarding = (name: string, chosenGoal: number) => {
    setProfile({ name, onboardingDone: true });
    setGoalHours(chosenGoal);
    showToast(`Welcome, ${name.split(/\s+/)[0]}! Goal set to ${chosenGoal}h/week.`, 'sage');
  };

  const handleSkipOnboarding = () => {
    setProfile((prev) => ({ ...prev, onboardingDone: true }));
  };

  const handleSaveName = (name: string) => {
    setProfile({ name, onboardingDone: true });
    showToast(name ? `Updated name to ${name}` : 'Cleared saved name', 'sage');
  };

  // Tour / Walkthrough handlers
  const preTourNotificationsRef = useRef<AppNotification[] | null>(null);

  const handleStartTour = () => {
    if (!profile.onboardingDone) {
      setProfile((prev) => ({ ...prev, onboardingDone: true }));
    }
    preTourNotificationsRef.current = notifications;
    if (sessions.length === 0) {
      preTourSessionsRef.current = [];
      setTourUsedTempData(true);
      setSessions(generateSampleSessions(getLocalDateString()));
    } else {
      preTourSessionsRef.current = sessions;
      setTourUsedTempData(false);
    }
    setTourStep(0);
    setTourOpen(true);
    setActiveTab(TOUR_STEPS[0].tab);
  };

  const handleTourStepChange = (nextIndex: number) => {
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, nextIndex));
    setTourStep(clamped);
    setActiveTab(TOUR_STEPS[clamped].tab);
  };

  const handleTourFinish = () => {
    // Always remove temporary sample data once the guided tour ends.
    const shouldClearTemp = tourUsedTempData;
    const restoredSessions = shouldClearTemp ? [] : (preTourSessionsRef.current ?? sessions);
    const restoredNotifications = shouldClearTemp
      ? (preTourNotificationsRef.current ?? [])
      : notifications;

    setTourOpen(false);
    setTourUsedTempData(false);
    preTourSessionsRef.current = null;
    preTourNotificationsRef.current = null;

    if (shouldClearTemp) {
      setSessions(restoredSessions);
      setNotifications(restoredNotifications);
      saveSessions(restoredSessions);
      saveNotifications(restoredNotifications);
    }
    setActiveTab('dashboard');
    showToast(
      shouldClearTemp
        ? firstName
          ? `Tour finished, ${firstName}! Sample data cleared for a clean start.`
          : 'Tour finished! Sample data cleared for a clean start.'
        : 'Tour finished!',
      'sage'
    );
  };

  // Session modal handlers
  const openAddModal = (subject?: string) => {
    setEditingSession(null);
    setPrefillSubject(subject);
    setSessionModalOpen(true);
  };

  const openEditModal = (session: StudySession) => {
    setEditingSession(session);
    setPrefillSubject(undefined);
    setSessionModalOpen(true);
  };

  const handleSaveSession = (
    payload: {
      id?: string;
      date: string;
      subject: string;
      topic: string;
      minutes: number;
      confidence: ConfidenceLevel;
    },
    source: 'manual' | 'timer' = 'manual'
  ) => {
    const now = Date.now();
    const nameSuffix = firstName ? `, ${firstName}` : '';
    const topicPart = payload.topic ? ` · ${payload.topic}` : '';

    if (payload.id) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === payload.id
            ? {
                ...s,
                date: payload.date,
                subject: payload.subject,
                topic: payload.topic,
                minutes: payload.minutes,
                confidence: payload.confidence,
                updatedAt: now,
              }
            : s
        )
      );
      pushNotification({
        category: 'session',
        tone: 'navy',
        title: `Updated ${payload.subject}`,
        message: `Edited ${payload.subject}${topicPart} (${formatDuration(payload.minutes)}, confidence ${payload.confidence}/5).`,
      });
      showToast(`Updated ${payload.subject} session${nameSuffix}`, 'sage');
    } else {
      const created: StudySession = {
        id: makeId('session'),
        date: payload.date,
        subject: payload.subject,
        topic: payload.topic,
        minutes: payload.minutes,
        confidence: payload.confidence,
        createdAt: now,
        updatedAt: now,
      };
      setSessions((prev) => [created, ...prev]);
      pushNotification({
        category: 'session',
        tone: 'sage',
        title: source === 'timer' ? `Timer completed · ${payload.subject}` : `Studied ${payload.subject}`,
        message: `Logged ${formatDuration(payload.minutes)} of ${payload.subject}${topicPart} — confidence ${payload.confidence}/5.`,
      });
      showToast(`Logged ${formatDuration(payload.minutes)} of ${payload.subject}${nameSuffix}!`, 'sage');
    }
  };

  // Focus Timer handlers
  const handleTimerUpdateMeta = (subject: string, topic: string) => {
    setTimer((prev) => ({ ...prev, subject, topic }));
  };

  const handleTimerStart = () => {
    const now = Date.now();
    setTickNow(now);
    setTimer((prev) => ({
      ...prev,
      status: 'running',
      startedAt: now,
      accumulatedMs: 0,
      sessionDate: getLocalDateString(),
    }));
    showToast(`Timer started for ${timer.subject}${firstName ? `, ${firstName}` : ''}!`, 'navy');
  };

  const handleTimerPause = () => {
    const now = Date.now();
    setTimer((prev) => {
      if (prev.status !== 'running' || prev.startedAt === null) return prev;
      return {
        ...prev,
        status: 'paused',
        startedAt: null,
        accumulatedMs: prev.accumulatedMs + Math.max(0, now - prev.startedAt),
      };
    });
  };

  const handleTimerResume = () => {
    const now = Date.now();
    setTickNow(now);
    setTimer((prev) => ({
      ...prev,
      status: 'running',
      startedAt: now,
    }));
  };

  const handleTimerDiscard = () => {
    setTimer((prev) => ({
      ...DEFAULT_TIMER_STATE,
      subject: prev.subject,
      topic: '',
    }));
    showToast('Timer reset', 'navy');
  };

  const handleTimerComplete = (payload: {
    date: string;
    subject: string;
    topic: string;
    minutes: number;
    confidence: ConfidenceLevel;
  }) => {
    handleSaveSession(payload, 'timer');
    setTimer((prev) => ({
      ...DEFAULT_TIMER_STATE,
      subject: prev.subject,
      topic: '',
    }));
    if (!tourOpen) setActiveTab('dashboard');
  };

  const handleSwitchToTimer = (subject: string, topic: string) => {
    setSessionModalOpen(false);
    setTimer((prev) => (prev.status === 'idle' ? { ...prev, subject, topic } : prev));
    setActiveTab('timer');
  };

  // Exam handlers
  const handleSaveExam = (payload: {
    id?: string;
    name: string;
    date: string;
    subjects: string[];
  }) => {
    if (payload.id) {
      setExams((prev) =>
        prev.map((e) =>
          e.id === payload.id
            ? { ...e, name: payload.name, date: payload.date, subjects: payload.subjects }
            : e
        )
      );
      showToast(`Updated ${payload.name}`, 'sage');
    } else {
      const created: ExamItem = {
        id: makeId('exam'),
        name: payload.name,
        date: payload.date,
        subjects: payload.subjects,
        createdAt: Date.now(),
      };
      setExams((prev) => [...prev, created]);
      pushNotification({
        category: 'exam',
        tone: 'navy',
        title: `Exam added · ${payload.name}`,
        message: `Counting down to ${payload.date} covering ${payload.subjects.join(', ')}.`,
      });
      showToast(`Added exam countdown: ${payload.name}`, 'sage');
    }
  };

  const handleConfirmExamDelete = () => {
    if (!pendingExamDelete) return;
    const name = pendingExamDelete.name;
    setExams((prev) => prev.filter((e) => e.id !== pendingExamDelete.id));
    setPendingExamDelete(null);
    showToast(`Deleted ${name}`, 'navy');
  };

  // Delete / Import / Export handlers
  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const label = pendingDelete.subject;
    setSessions((prev) => prev.filter((s) => s.id !== pendingDelete.id));
    setPendingDelete(null);
    showToast(`Deleted ${label} session`, 'navy');
  };

  const handleDeleteAllData = () => {
    setSessions([]);
    setExams([]);
    setNotifications([]);
    setCustomSubjects([]);
    saveSessions([]);
    saveExams([]);
    saveNotifications([]);
    saveCustomSubjects([]);
    setActiveTab('dashboard');
    showToast('Deleted all saved data from this browser', 'navy');
  };

  const handleImportBackup = (data: BackupPayload, mode: 'replace' | 'merge') => {
    if (mode === 'replace') {
      setSessions(data.sessions);
      setExams(data.exams);
      setNotifications(data.notifications);
      setCustomSubjects(data.customSubjects);
      setGoalHours(data.goalHours);
      if (data.profile.name) {
        setProfile({ name: data.profile.name, onboardingDone: true });
      } else {
        setProfile((prev) => ({ ...prev, onboardingDone: true }));
      }
      showToast(`Restored ${data.sessions.length} sessions & ${data.exams.length} exams!`, 'sage');
    } else {
      setSessions((prev) => {
        const ids = new Set(prev.map((s) => s.id));
        const additions = data.sessions.filter((s) => !ids.has(s.id));
        return [...additions, ...prev];
      });
      setExams((prev) => {
        const ids = new Set(prev.map((e) => e.id));
        const additions = data.exams.filter((e) => !ids.has(e.id));
        return [...prev, ...additions];
      });
      setCustomSubjects((prev) => {
        const keys = new Set(prev.map((s) => normalizeSubjectKey(s)));
        const additions = data.customSubjects.filter((s) => !keys.has(normalizeSubjectKey(s)));
        return [...prev, ...additions];
      });
      setNotifications((prev) => {
        const ids = new Set(prev.map((n) => n.id));
        const additions = data.notifications.filter((n) => !ids.has(n.id));
        return [...additions, ...prev].slice(0, 60);
      });
      showToast(`Merged backup data (${data.sessions.length} sessions checked)`, 'sage');
    }
    setActiveTab('dashboard');
  };

  const handleAddCustomSubject = (name: string) => {
    setCustomSubjects((prev) => {
      if (prev.some((s) => normalizeSubjectKey(s) === normalizeSubjectKey(name))) {
        return prev;
      }
      return [...prev, name];
    });
  };

  const handleSaveGoal = (hours: number) => {
    setGoalHours(hours);
    pushNotification({
      category: 'goal',
      tone: 'navy',
      title: 'Weekly goal updated',
      message: `Your study target is now ${hours} hours per week.`,
    });
    showToast(`Weekly goal set to ${hours} hours`, 'sage');
  };

  const handleLoadSampleData = () => {
    const sample = generateSampleSessions(getLocalDateString());
    setSessions(sample);
    setActiveTab('dashboard');
    showToast('Loaded fictional sample sessions', 'sage');
  };

  const handleAlertAction = (alert: SmartAlert) => {
    if (alert.actionType === 'edit-goal') {
      setGoalModalOpen(true);
      return;
    }
    if (alert.actionType === 'open-exams') {
      setEditingExam(null);
      setExamModalOpen(true);
      return;
    }
    if (alert.actionType === 'log-subject' && alert.actionSubject) {
      openAddModal(alert.actionSubject);
      return;
    }
    openAddModal();
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    showToast('Cleared notification log', 'navy');
  };

  const backupData: BackupPayload = useMemo(
    () => ({
      app: 'Study Sprint',
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      goalHours,
      customSubjects,
      sessions,
      exams,
      notifications,
    }),
    [profile, goalHours, customSubjects, sessions, exams, notifications]
  );

  const shortTimerLabel = formatClock(elapsedMs);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddSession={() => openAddModal()}
        onStartTour={handleStartTour}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenDataModal={() => setDataModalOpen(true)}
        unreadNotifications={unreadCount}
        totalSessions={sessions.length}
        streak={metrics.currentStreak}
        timerRunning={timer.status === 'running'}
        timerElapsedLabel={shortTimerLabel}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-28 sm:px-6 sm:pt-7 md:pb-12">
        {activeTab === 'timer' ? (
          <FocusTimerView
            userName={profile.name}
            timer={timer}
            elapsedMs={elapsedMs}
            customSubjects={customSubjects}
            onAddCustomSubject={handleAddCustomSubject}
            onUpdateTimerMeta={handleTimerUpdateMeta}
            onStart={handleTimerStart}
            onPause={handleTimerPause}
            onResume={handleTimerResume}
            onDiscard={handleTimerDiscard}
            onCompleteSession={handleTimerComplete}
          />
        ) : sessions.length === 0 && exams.length === 0 ? (
          <EmptyState
            userName={profile.name}
            onboardingDone={profile.onboardingDone}
            goalHours={goalHours}
            onCompleteOnboarding={handleCompleteOnboarding}
            onSkipOnboarding={handleSkipOnboarding}
            onAddSession={() => openAddModal()}
            onLoadSampleData={handleLoadSampleData}
            onStartTour={handleStartTour}
            onStartTimer={() => setActiveTab('timer')}
            onEditGoal={() => setGoalModalOpen(true)}
            onEditName={() => setProfileModalOpen(true)}
          />
        ) : activeTab === 'dashboard' ? (
          <DashboardView
            userName={profile.name}
            metrics={metrics}
            examInsights={examInsights}
            recentSessions={sortedSessions.slice(0, 3)}
            onEditName={() => setProfileModalOpen(true)}
            onEditGoal={() => setGoalModalOpen(true)}
            onOpenTimer={() => setActiveTab('timer')}
            onOpenNotifications={() => setNotificationsOpen(true)}
            onAddExam={() => {
              setEditingExam(null);
              setExamModalOpen(true);
            }}
            onEditExam={(exam) => {
              setEditingExam(exam);
              setExamModalOpen(true);
            }}
            onDeleteExam={(exam) => setPendingExamDelete(exam)}
            onAlertAction={handleAlertAction}
            onLogSubject={(subject) => openAddModal(subject)}
            onViewHistory={() => setActiveTab('history')}
            onEditSession={openEditModal}
            onDeleteSession={(s) => setPendingDelete(s)}
          />
        ) : (
          <HistoryView
            sessions={sortedSessions}
            onEditSession={openEditModal}
            onDeleteSession={(s) => setPendingDelete(s)}
            onOpenDataModal={() => setDataModalOpen(true)}
          />
        )}
      </main>

      {/* Subtle footer */}
      <footer className="hidden border-t border-[#DCD4C6]/60 py-5 text-center text-xs text-[#736B5E] md:block">
        Study Sprint · Saved locally in your browser · No account or server required
      </footer>

      {/* Notifications Column Drawer */}
      <NotificationsDrawer
        open={notificationsOpen}
        notifications={notifications}
        metrics={metrics}
        onMarkAllRead={handleMarkAllRead}
        onClearNotifications={handleClearNotifications}
        onClose={() => setNotificationsOpen(false)}
      />

      {/* Interactive Walkthrough Guide Overlay */}
      {tourOpen && (
        <WalkthroughGuide
          stepIndex={tourStep}
          userName={profile.name}
          onPrev={() => handleTourStepChange(tourStep - 1)}
          onNext={() => handleTourStepChange(tourStep + 1)}
          onFinish={handleTourFinish}
          onClose={handleTourFinish}
        />
      )}

      {/* Modals */}
      <SessionModal
        open={sessionModalOpen}
        editingSession={editingSession}
        initialSubject={prefillSubject}
        customSubjects={customSubjects}
        onAddCustomSubject={handleAddCustomSubject}
        onSave={(payload) => handleSaveSession(payload, 'manual')}
        onSwitchToTimer={handleSwitchToTimer}
        onClose={() => setSessionModalOpen(false)}
      />

      <GoalModal
        open={goalModalOpen}
        currentGoal={goalHours}
        onSave={handleSaveGoal}
        onClose={() => setGoalModalOpen(false)}
      />

      <ProfileModal
        open={profileModalOpen}
        currentName={profile.name}
        onSave={handleSaveName}
        onClose={() => setProfileModalOpen(false)}
      />

      <ExamModal
        open={examModalOpen}
        editingExam={editingExam}
        customSubjects={customSubjects}
        onAddCustomSubject={handleAddCustomSubject}
        onSave={handleSaveExam}
        onClose={() => setExamModalOpen(false)}
      />

      <DataModal
        open={dataModalOpen}
        backupData={backupData}
        onImport={handleImportBackup}
        onDeleteAll={handleDeleteAllData}
        onClose={() => setDataModalOpen(false)}
      />

      <ConfirmModal
        open={pendingDelete !== null}
        title="Delete session?"
        description={
          pendingDelete
            ? `Remove your ${pendingDelete.minutes}-minute ${pendingDelete.subject} session from ${pendingDelete.date}? Your dashboard totals, chart, and alerts will update immediately.`
            : ''
        }
        confirmLabel="Delete Session"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmModal
        open={pendingExamDelete !== null}
        title="Delete exam countdown?"
        description={
          pendingExamDelete
            ? `Remove "${pendingExamDelete.name}" (${pendingExamDelete.date}) from your exam countdowns?`
            : ''
        }
        confirmLabel="Delete Exam"
        onConfirm={handleConfirmExamDelete}
        onCancel={() => setPendingExamDelete(null)}
      />

      {toast && <Toast message={toast.message} tone={toast.tone} />}
    </div>
  );
}

export default App;
