import { useMemo, useState } from 'react';
import {
  Check,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Timer as TimerIcon,
  X,
} from 'lucide-react';
import type { ActiveTimerState, ConfidenceLevel } from '../types';
import {
  CONFIDENCE_LABELS,
  getSubjectColor,
  MAX_MINUTES_PER_SESSION,
  normalizeSubjectKey,
  PRESET_SUBJECTS,
} from '../lib/constants';
import { formatDuration, getLocalDateString } from '../lib/dateUtils';

interface FocusTimerViewProps {
  userName: string;
  timer: ActiveTimerState;
  elapsedMs: number;
  customSubjects: string[];
  onAddCustomSubject: (name: string) => void;
  onUpdateTimerMeta: (subject: string, topic: string) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onDiscard: () => void;
  onCompleteSession: (payload: {
    date: string;
    subject: string;
    topic: string;
    minutes: number;
    confidence: ConfidenceLevel;
  }) => void;
}

export function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export function FocusTimerView({
  userName,
  timer,
  elapsedMs,
  customSubjects,
  onAddCustomSubject,
  onUpdateTimerMeta,
  onStart,
  onPause,
  onResume,
  onDiscard,
  onCompleteSession,
}: FocusTimerViewProps) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [checkInMinutes, setCheckInMinutes] = useState('1');
  const [checkInConfidence, setCheckInConfidence] = useState<ConfidenceLevel>(3);
  const [checkInError, setCheckInError] = useState('');
  const [wasRunningBeforeStop, setWasRunningBeforeStop] = useState(false);

  const firstName = userName ? userName.split(/\s+/)[0] : '';

  const allSubjects = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const name of [...PRESET_SUBJECTS, ...customSubjects]) {
      const k = normalizeSubjectKey(name);
      if (!seen.has(k)) {
        seen.add(k);
        list.push(name);
      }
    }
    const tk = normalizeSubjectKey(timer.subject);
    if (timer.subject && !seen.has(tk)) list.push(timer.subject);
    return list;
  }, [customSubjects, timer.subject]);

  const handleAddCustom = () => {
    const trimmed = customInput.trim().replace(/\s+/g, ' ');
    if (!trimmed || trimmed.length > 32) return;
    const existing = allSubjects.find(
      (s) => normalizeSubjectKey(s) === normalizeSubjectKey(trimmed)
    );
    const chosen = existing ?? trimmed;
    if (!existing) onAddCustomSubject(trimmed);
    onUpdateTimerMeta(chosen, timer.topic);
    setCustomInput('');
    setShowCustomInput(false);
  };

  const handleStopClick = () => {
    const isRunning = timer.status === 'running';
    setWasRunningBeforeStop(isRunning);
    if (isRunning) onPause();
    const roundedMinutes = Math.min(
      MAX_MINUTES_PER_SESSION,
      Math.max(1, Math.round(elapsedMs / 60000))
    );
    setCheckInMinutes(String(roundedMinutes));
    setCheckInConfidence(3);
    setCheckInError('');
    setShowCheckIn(true);
  };

  const handleCancelCheckIn = () => {
    setShowCheckIn(false);
    if (wasRunningBeforeStop) onResume();
  };

  const handleSaveCheckIn = () => {
    const parsed = Number(checkInMinutes.trim());
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > MAX_MINUTES_PER_SESSION) {
      setCheckInError(`Please enter between 1 and ${MAX_MINUTES_PER_SESSION} minutes.`);
      return;
    }
    onCompleteSession({
      date: timer.sessionDate || getLocalDateString(),
      subject: timer.subject.trim() || 'General',
      topic: timer.topic.trim(),
      minutes: Math.round(parsed),
      confidence: checkInConfidence,
    });
    setShowCheckIn(false);
  };

  // SVG progress ring fills every 60 minutes (3600 seconds)
  const radius = 96;
  const circumference = 2 * Math.PI * radius;
  const cycleProgress = ((elapsedMs / 1000) % 3600) / 3600;
  const dashOffset =
    elapsedMs > 0 && cycleProgress === 0 ? 0 : circumference * (1 - cycleProgress);

  const isIdle = timer.status === 'idle';
  const isRunning = timer.status === 'running';
  const subjectColor = getSubjectColor(timer.subject);

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-6">
      <div className="px-1">
        <h1 className="font-display text-2xl font-semibold text-[#2B3A4A] sm:text-3xl">
          Focus Timer
        </h1>
        <p className="mt-0.5 text-xs text-[#665F54] sm:text-sm">
          Pick what you’re studying, start the watch, and rate your confidence when you stop.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Setup Card */}
        <section className="neu-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-[#5A6772] uppercase">
                  Subject
                </span>
                {!showCustomInput && (
                  <button
                    type="button"
                    onClick={() => setShowCustomInput(true)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#C26D53] hover:text-[#A6563E]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Custom
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {allSubjects.map((item) => {
                  const selected =
                    normalizeSubjectKey(timer.subject) === normalizeSubjectKey(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onUpdateTimerMeta(item, timer.topic)}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        selected ? 'neu-pill-active' : 'neu-btn text-[#2B3A4A]'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: selected ? '#E8A58F' : getSubjectColor(item),
                        }}
                      />
                      {item}
                    </button>
                  );
                })}
              </div>

              {showCustomInput && (
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustom();
                      }
                    }}
                    placeholder="e.g. Geography"
                    maxLength={32}
                    className="neu-input flex-1 px-3 py-2 text-xs"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleAddCustom}
                    className="neu-btn-sage flex cursor-pointer items-center gap-1 px-3 py-2 text-xs font-semibold"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCustomInput(false);
                      setCustomInput('');
                    }}
                    aria-label="Cancel custom subject"
                    className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#5A6772]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="timer-topic"
                className="mb-1.5 flex items-center justify-between text-xs font-bold tracking-wider text-[#5A6772] uppercase"
              >
                <span>Topic</span>
                <span className="font-normal tracking-normal text-[#827A6E] normal-case">
                  Optional
                </span>
              </label>
              <input
                id="timer-topic"
                type="text"
                maxLength={80}
                value={timer.topic}
                onChange={(e) => onUpdateTimerMeta(timer.subject, e.target.value)}
                placeholder="e.g. Kinematics, Organic Reactions"
                className="neu-input w-full px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="neu-inset mt-6 p-3.5 text-xs leading-relaxed text-[#5F5A52]">
            <span className="font-semibold text-[#2B3A4A]">Tip:</span> Your stopwatch uses real
            timestamps and saves locally — even if you switch tabs or check your Dashboard, it
            keeps counting accurately.
          </div>
        </section>

        {/* Live Stopwatch Dial Card */}
        <section className="neu-card flex flex-col items-center justify-center p-6 text-center sm:p-8 lg:col-span-7">
          {/* Active Subject Pill */}
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EBE6DC] px-3.5 py-1.5 text-xs font-bold text-[#2B3A4A]">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: subjectColor }}
            />
            <span>{timer.subject || 'Physics'}</span>
            {timer.topic.trim() && (
              <span className="font-medium text-[#665F54]">· {timer.topic.trim()}</span>
            )}
          </div>

          {/* Circular Neumorphic Dial */}
          <div
            className="relative mt-6 flex h-60 w-60 items-center justify-center bg-gradient-to-br from-[#F4F1EA] to-[#E6E0D5] shadow-[10px_10px_22px_rgba(191,182,166,0.68),-10px_-10px_22px_rgba(255,254,250,0.95)] sm:h-64 sm:w-64"
            style={{ borderRadius: '9999px' }}
          >
            <div
              className="neu-inset flex h-52 w-52 items-center justify-center sm:h-54 sm:w-54"
              style={{ borderRadius: '9999px' }}
            >
              <svg
                className="absolute inset-0 h-full w-full -rotate-90 p-2"
                viewBox="0 0 220 220"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="timerRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C26D53" />
                    <stop offset="100%" stopColor="#84A98C" />
                  </linearGradient>
                </defs>
                <circle
                  cx="110"
                  cy="110"
                  r={radius}
                  fill="none"
                  stroke="#DDD6C9"
                  strokeWidth="10"
                />
                <circle
                  cx="110"
                  cy="110"
                  r={radius}
                  fill="none"
                  stroke="url(#timerRingGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-500 ease-linear"
                />
              </svg>

              <div className="relative z-10 flex flex-col items-center">
                <span className="font-display text-4xl font-semibold tracking-tight text-[#2B3A4A] tabular-nums sm:text-[42px]">
                  {formatClock(elapsedMs)}
                </span>
                <span
                  className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase ${
                    isRunning
                      ? 'bg-[#E9CFC6] text-[#A6563E]'
                      : isIdle
                        ? 'bg-[#E3DCD0] text-[#5A6772]'
                        : 'bg-[#D6DCE3] text-[#2B3A4A]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isRunning
                        ? 'animate-pulse bg-[#C26D53]'
                        : isIdle
                          ? 'bg-[#827A6E]'
                          : 'bg-[#2B3A4A]'
                    }`}
                  />
                  {isRunning ? 'Studying' : isIdle ? 'Ready' : 'Paused'}
                </span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {isIdle ? (
              <button
                type="button"
                onClick={onStart}
                className="neu-btn-terracotta flex cursor-pointer items-center gap-2 px-7 py-3 text-sm font-semibold"
              >
                <Play className="h-4 w-4 fill-current" />
                Start Studying
              </button>
            ) : (
              <>
                {isRunning ? (
                  <button
                    type="button"
                    onClick={onPause}
                    className="neu-btn flex cursor-pointer items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#2B3A4A]"
                  >
                    <Pause className="h-4 w-4" />
                    Pause
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onResume}
                    className="neu-btn-navy flex cursor-pointer items-center gap-2 px-5 py-2.5 text-sm font-semibold"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Resume
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleStopClick}
                  className="neu-btn-terracotta flex cursor-pointer items-center gap-2 px-5 py-2.5 text-sm font-semibold"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop & Save
                </button>

                <button
                  type="button"
                  onClick={onDiscard}
                  title="Discard timer"
                  aria-label="Discard timer"
                  className="neu-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#665F54] hover:text-[#A6563E]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Post-Session Confidence Check-in Modal */}
      {showCheckIn && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B3A4A]/40 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkin-title"
          onClick={handleCancelCheckIn}
        >
          <div
            className="neu-card animate-modal-in w-full max-w-md rounded-b-none p-6 sm:rounded-b-[24px] sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#D3E1D6] text-[#4C7055]">
                  <TimerIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="checkin-title"
                    className="font-display text-xl font-semibold text-[#2B3A4A]"
                  >
                    Session Complete!
                  </h2>
                  <p className="text-xs text-[#665F54]">
                    {timer.subject}
                    {timer.topic.trim() ? ` · ${timer.topic.trim()}` : ''} · Logged{' '}
                    {formatClock(elapsedMs)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCancelCheckIn}
                aria-label="Resume timer"
                className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#5A6772]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed font-medium text-[#2B3A4A]">
              {firstName ? `Nice focus, ${firstName}! ` : 'Nice focus! '}
              What was your confidence after your study?
            </p>

            {/* Confidence rating */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                <span className="tracking-wider text-[#5A6772] uppercase">Confidence (1–5)</span>
                <span style={{ color: CONFIDENCE_LABELS[checkInConfidence].color }}>
                  {checkInConfidence} · {CONFIDENCE_LABELS[checkInConfidence].label}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {([1, 2, 3, 4, 5] as ConfidenceLevel[]).map((level) => {
                  const selected = checkInConfidence === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setCheckInConfidence(level)}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl py-2.5 transition ${
                        selected
                          ? 'text-[#FCFBF7] shadow-[4px_4px_10px_rgba(43,58,74,0.28)]'
                          : 'neu-btn text-[#2B3A4A]'
                      }`}
                      style={
                        selected ? { backgroundColor: CONFIDENCE_LABELS[level].color } : undefined
                      }
                    >
                      <span className="text-base leading-none font-bold">{level}</span>
                      <span
                        className={`mt-1 text-[10px] font-medium ${
                          selected ? 'text-[#FCFBF7]/90' : 'text-[#665F54]'
                        }`}
                      >
                        {CONFIDENCE_LABELS[level].short}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editable rounded minutes */}
            <div className="mt-5">
              <label
                htmlFor="checkin-minutes"
                className="mb-1.5 flex items-center justify-between text-xs font-semibold tracking-wider text-[#5A6772] uppercase"
              >
                <span>Minutes to save</span>
                <span className="font-normal tracking-normal text-[#827A6E] normal-case">
                  {formatDuration(Number(checkInMinutes) || 0)}
                </span>
              </label>
              <input
                id="checkin-minutes"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_MINUTES_PER_SESSION}
                value={checkInMinutes}
                onChange={(e) => {
                  setCheckInMinutes(e.target.value);
                  setCheckInError('');
                }}
                className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
              />
              {checkInError && (
                <p className="mt-1.5 text-xs font-medium text-[#A6563E]">{checkInError}</p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelCheckIn}
                className="neu-btn cursor-pointer px-4 py-2.5 text-xs font-semibold text-[#2B3A4A]"
              >
                Keep Studying
              </button>
              <button
                type="button"
                onClick={handleSaveCheckIn}
                className="neu-btn-terracotta cursor-pointer px-5 py-2.5 text-xs font-semibold"
              >
                Save Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
