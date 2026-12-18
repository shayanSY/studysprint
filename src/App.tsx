import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  ActiveTab,
  ActiveTimerState,
  ConfidenceLevel,
  SmartAlert,
  StudySession,
  UserProfile,
} from './types';
import { normalizeSubjectKey } from './lib/constants';
import { computeDashboardMetrics, sortSessionsNewestFirst } from './lib/analytics';
import { getLocalDateString } from './lib/dateUtils';
import { generateSampleSessions } from './lib/sampleData';
import {
  DEFAULT_TIMER_STATE,
  loadCustomSubjects,
  loadGoalHours,
  loadSessions,
  loadTimerState,
  loadUserProfile,
  saveCustomSubjects,
  saveGoalHours,
  saveSessions,
  saveTimerState,
  saveUserProfile,
} from './lib/storage';
import { Header } from './components/Header';
import { EmptyState } from './components/EmptyState';
import { DashboardView } from './components/DashboardView';
import { FocusTimerView, formatClock } from './components/FocusTimerView';
import { HistoryView } from './components/HistoryView';
import { SessionModal } from './components/SessionModal';
import { GoalModal } from './components/GoalModal';
import { ProfileModal } from './components/ProfileModal';
import { ConfirmModal } from './components/ConfirmModal';
import { WalkthroughGuide, TOUR_STEPS } from './components/WalkthroughGuide';
import { Toast } from './components/Toast';

export function App() {
  const [sessions, setSessions] = useState<StudySession[]>(() => loadSessions());
  const [goalHours, setGoalHours] = useState<number>(() => loadGoalHours());
  const [customSubjects, setCustomSubjects] = useState<string[]>(() => loadCustomSubjects());
  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile());
  const [timer, setTimer] = useState<ActiveTimerState>(() => loadTimerState());
  const [tickNow, setTickNow] = useState<number>(() => Date.now());

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Walkthrough / Interactive Trial Tour state
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [tourUsedTempData, setTourUsedTempData] = useState(false);
  const preTourSessionsRef = useRef<StudySession[] | null>(null);

  // Modals
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [prefillSubject, setPrefillSubject] = useState<string | undefined>(undefined);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<StudySession | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const [toast, setToast] = useState<{ message: string; tone: 'sage' | 'navy' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const firstName = profile.name ? profile.name.split(/\s+/)[0] : '';

  const showToast = (message: string, tone: 'sage' | 'navy' = 'navy') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  // Persist to browser localStorage
  useEffect(() => {
    // When running a temporary walkthrough with sample data, avoid overwriting
    // the user's real saved data until they choose "Keep Sample Data".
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
    () => computeDashboardMetrics(sessions, goalHours, todayStr, profile.name),
    [sessions, goalHours, todayStr, profile.name]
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
  const handleStartTour = () => {
    if (!profile.onboardingDone) {
      setProfile((prev) => ({ ...prev, onboardingDone: true }));
    }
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

  const handleTourKeepData = () => {
    setTourOpen(false);
    setTourUsedTempData(false);
    preTourSessionsRef.current = null;
    saveSessions(sessions);
    setActiveTab('dashboard');
    showToast(
      firstName
        ? `Sample data kept — have fun exploring, ${firstName}!`
        : 'Sample data kept — explore freely!',
      'sage'
    );
  };

  const handleTourStartFresh = () => {
    const restored = tourUsedTempData ? [] : (preTourSessionsRef.current ?? []);
    setTourOpen(false);
    setTourUsedTempData(false);
    preTourSessionsRef.current = null;
    setSessions(restored);
    saveSessions(restored);
    setActiveTab('dashboard');
    showToast('Ready for a fresh start!', 'navy');
  };

  const handleTourClose = () => {
    if (tourUsedTempData) {
      handleTourStartFresh();
      return;
    }
    setTourOpen(false);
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

  const handleSaveSession = (payload: {
    id?: string;
    date: string;
    subject: string;
    topic: string;
    minutes: number;
    confidence: ConfidenceLevel;
  }) => {
    const now = Date.now();
    const nameSuffix = firstName ? `, ${firstName}` : '';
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
      showToast(`Updated ${payload.subject} session${nameSuffix}`, 'sage');
    } else {
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `session-${now}-${Math.random().toString(36).slice(2, 8)}`;

      const created: StudySession = {
        id,
        date: payload.date,
        subject: payload.subject,
        topic: payload.topic,
        minutes: payload.minutes,
        confidence: payload.confidence,
        createdAt: now,
        updatedAt: now,
      };
      setSessions((prev) => [created, ...prev]);
      showToast(`Logged ${payload.minutes} min of ${payload.subject}${nameSuffix}!`, 'sage');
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
    handleSaveSession(payload);
    setTimer((prev) => ({
      ...DEFAULT_TIMER_STATE,
      subject: prev.subject,
      topic: '',
    }));
    if (!tourOpen) setActiveTab('dashboard');
  };

  const handleSwitchToTimer = (subject: string, topic: string) => {
    setSessionModalOpen(false);
    setTimer((prev) =>
      prev.status === 'idle' ? { ...prev, subject, topic } : prev
    );
    setActiveTab('timer');
  };

  // Delete / clear
  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const label = pendingDelete.subject;
    setSessions((prev) => prev.filter((s) => s.id !== pendingDelete.id));
    setPendingDelete(null);
    showToast(`Deleted ${label} session`, 'navy');
  };

  const handleConfirmClearAll = () => {
    setSessions([]);
    setConfirmClearAll(false);
    setActiveTab('dashboard');
    showToast('Cleared all saved study sessions', 'navy');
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
    if (alert.actionType === 'log-subject' && alert.actionSubject) {
      openAddModal(alert.actionSubject);
      return;
    }
    openAddModal();
  };

  const shortTimerLabel = formatClock(elapsedMs);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddSession={() => openAddModal()}
        onStartTour={handleStartTour}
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
        ) : sessions.length === 0 ? (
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
            recentSessions={sortedSessions.slice(0, 3)}
            onEditName={() => setProfileModalOpen(true)}
            onEditGoal={() => setGoalModalOpen(true)}
            onOpenTimer={() => setActiveTab('timer')}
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
            onClearAll={() => setConfirmClearAll(true)}
          />
        )}
      </main>

      {/* Subtle footer */}
      <footer className="hidden border-t border-[#DCD4C6]/60 py-5 text-center text-xs text-[#736B5E] md:block">
        Study Sprint · Saved locally in your browser · No account or server required
      </footer>

      {/* Interactive Walkthrough Guide Overlay */}
      {tourOpen && (
        <WalkthroughGuide
          stepIndex={tourStep}
          userName={profile.name}
          onPrev={() => handleTourStepChange(tourStep - 1)}
          onNext={() => handleTourStepChange(tourStep + 1)}
          onKeepData={handleTourKeepData}
          onStartFresh={handleTourStartFresh}
          onClose={handleTourClose}
        />
      )}

      {/* Modals */}
      <SessionModal
        open={sessionModalOpen}
        editingSession={editingSession}
        initialSubject={prefillSubject}
        customSubjects={customSubjects}
        onAddCustomSubject={handleAddCustomSubject}
        onSave={handleSaveSession}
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
        open={confirmClearAll}
        title="Clear all saved data?"
        description="This permanently removes all study sessions stored in your browser. You can always load sample data or start logging fresh sessions right after."
        confirmLabel="Clear Everything"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setConfirmClearAll(false)}
      />

      {toast && <Toast message={toast.message} tone={toast.tone} />}
    </div>
  );
}

export default App;
