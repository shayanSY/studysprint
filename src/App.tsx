import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActiveTab, ConfidenceLevel, SmartAlert, StudySession } from './types';
import { normalizeSubjectKey } from './lib/constants';
import { computeDashboardMetrics, sortSessionsNewestFirst } from './lib/analytics';
import { getLocalDateString } from './lib/dateUtils';
import { generateSampleSessions } from './lib/sampleData';
import {
  loadCustomSubjects,
  loadGoalHours,
  loadSessions,
  saveCustomSubjects,
  saveGoalHours,
  saveSessions,
} from './lib/storage';
import { Header } from './components/Header';
import { EmptyState } from './components/EmptyState';
import { DashboardView } from './components/DashboardView';
import { HistoryView } from './components/HistoryView';
import { SessionModal } from './components/SessionModal';
import { GoalModal } from './components/GoalModal';
import { ConfirmModal } from './components/ConfirmModal';
import { Toast } from './components/Toast';

export function App() {
  const [sessions, setSessions] = useState<StudySession[]>(() => loadSessions());
  const [goalHours, setGoalHours] = useState<number>(() => loadGoalHours());
  const [customSubjects, setCustomSubjects] = useState<string[]>(() => loadCustomSubjects());
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [prefillSubject, setPrefillSubject] = useState<string | undefined>(undefined);
  const [goalModalOpen, setGoalModalOpen] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<StudySession | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const [toast, setToast] = useState<{ message: string; tone: 'sage' | 'navy' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, tone: 'sage' | 'navy' = 'navy') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3000);
  };

  // Persist to browser localStorage
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    saveGoalHours(goalHours);
  }, [goalHours]);

  useEffect(() => {
    saveCustomSubjects(customSubjects);
  }, [customSubjects]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const sortedSessions = useMemo(() => sortSessionsNewestFirst(sessions), [sessions]);
  const todayStr = getLocalDateString();

  const metrics = useMemo(
    () => computeDashboardMetrics(sessions, goalHours, todayStr),
    [sessions, goalHours, todayStr]
  );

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
      showToast(`Updated ${payload.subject} session`, 'sage');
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
      showToast(`Logged ${payload.minutes} min of ${payload.subject}`, 'sage');
    }
  };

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

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddSession={() => openAddModal()}
        weekStartStr={metrics.weekStartStr}
        weekEndStr={metrics.weekEndStr}
        totalSessions={sessions.length}
        streak={metrics.currentStreak}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-28 sm:px-6 sm:pt-7 md:pb-12">
        {sessions.length === 0 ? (
          <EmptyState
            goalHours={goalHours}
            onAddSession={() => openAddModal()}
            onLoadSampleData={handleLoadSampleData}
            onEditGoal={() => setGoalModalOpen(true)}
          />
        ) : activeTab === 'dashboard' ? (
          <DashboardView
            metrics={metrics}
            recentSessions={sortedSessions.slice(0, 3)}
            onEditGoal={() => setGoalModalOpen(true)}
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

      {/* Modals */}
      <SessionModal
        open={sessionModalOpen}
        editingSession={editingSession}
        initialSubject={prefillSubject}
        customSubjects={customSubjects}
        onAddCustomSubject={handleAddCustomSubject}
        onSave={handleSaveSession}
        onClose={() => setSessionModalOpen(false)}
      />

      <GoalModal
        open={goalModalOpen}
        currentGoal={goalHours}
        onSave={handleSaveGoal}
        onClose={() => setGoalModalOpen(false)}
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
