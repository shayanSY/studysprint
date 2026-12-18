import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Calendar, Check, Clock, Plus, Timer, X } from 'lucide-react';
import type { ConfidenceLevel, StudySession } from '../types';
import {
  CONFIDENCE_LABELS,
  getSubjectColor,
  MAX_MINUTES_PER_SESSION,
  normalizeSubjectKey,
  PRESET_SUBJECTS,
} from '../lib/constants';
import { getLocalDateString, isValidCalendarDate } from '../lib/dateUtils';

interface SessionModalProps {
  open: boolean;
  editingSession: StudySession | null;
  initialSubject?: string;
  customSubjects: string[];
  onAddCustomSubject: (name: string) => void;
  onSave: (payload: {
    id?: string;
    date: string;
    subject: string;
    topic: string;
    minutes: number;
    confidence: ConfidenceLevel;
  }) => void;
  onSwitchToTimer?: (subject: string, topic: string) => void;
  onClose: () => void;
}

interface ValidationErrors {
  date?: string;
  subject?: string;
  minutes?: string;
  confidence?: string;
}

const MINUTE_QUICK_PICKS = [15, 30, 45, 60, 90];

export function SessionModal({
  open,
  editingSession,
  initialSubject,
  customSubjects,
  onAddCustomSubject,
  onSave,
  onSwitchToTimer,
  onClose,
}: SessionModalProps) {
  const todayStr = getLocalDateString();

  const [date, setDate] = useState(todayStr);
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [minutes, setMinutes] = useState('');
  const [confidence, setConfidence] = useState<ConfidenceLevel>(3);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});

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
    if (editingSession) {
      const k = normalizeSubjectKey(editingSession.subject);
      if (!seen.has(k)) list.push(editingSession.subject);
    }
    if (initialSubject) {
      const k = normalizeSubjectKey(initialSubject);
      if (!seen.has(k)) list.push(initialSubject);
    }
    return list;
  }, [customSubjects, editingSession, initialSubject]);

  useEffect(() => {
    if (!open) return;
    if (editingSession) {
      setDate(editingSession.date);
      setSubject(editingSession.subject);
      setTopic(editingSession.topic ?? '');
      setMinutes(String(editingSession.minutes));
      setConfidence(editingSession.confidence);
    } else {
      setDate(getLocalDateString());
      setSubject(initialSubject ?? '');
      setTopic('');
      setMinutes('45');
      setConfidence(3);
    }
    setShowCustomInput(false);
    setCustomInput('');
    setErrors({});
  }, [open, editingSession, initialSubject]);

  if (!open) return null;

  const handleAddCustom = () => {
    const trimmed = customInput.trim().replace(/\s+/g, ' ');
    if (!trimmed) return;
    if (trimmed.length > 32) {
      setErrors((prev) => ({ ...prev, subject: 'Subject name must be 32 characters or fewer.' }));
      return;
    }
    const existing = allSubjects.find(
      (s) => normalizeSubjectKey(s) === normalizeSubjectKey(trimmed)
    );
    const chosen = existing ?? trimmed;
    if (!existing) {
      onAddCustomSubject(trimmed);
    }
    setSubject(chosen);
    setCustomInput('');
    setShowCustomInput(false);
    setErrors((prev) => ({ ...prev, subject: undefined }));
  };

  const validate = (): ValidationErrors => {
    const next: ValidationErrors = {};

    const trimmedDate = date.trim();
    if (!trimmedDate) {
      next.date = 'Please pick a study date.';
    } else if (!isValidCalendarDate(trimmedDate)) {
      next.date = 'Please enter a real calendar date (YYYY-MM-DD).';
    } else if (trimmedDate > todayStr) {
      next.date = 'Future dates aren’t allowed. Choose today or an earlier date.';
    }

    const trimmedSubject = subject.trim();
    if (!trimmedSubject) {
      next.subject = 'Please select or add a subject.';
    } else if (trimmedSubject.length > 32) {
      next.subject = 'Subject name must be 32 characters or fewer.';
    }

    const trimmedMinutes = minutes.trim();
    if (!trimmedMinutes) {
      next.minutes = 'Please enter minutes studied.';
    } else {
      const parsed = Number(trimmedMinutes);
      if (!Number.isFinite(parsed)) {
        next.minutes = 'Minutes must be a valid number.';
      } else if (parsed <= 0) {
        next.minutes = 'Minutes studied must be greater than 0.';
      } else if (parsed > MAX_MINUTES_PER_SESSION) {
        next.minutes = `Please enter ${MAX_MINUTES_PER_SESSION} minutes (24h) or less.`;
      }
    }

    if (confidence < 1 || confidence > 5) {
      next.confidence = 'Choose a confidence rating from 1 to 5.';
    }

    return next;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      id: editingSession?.id,
      date: date.trim(),
      subject: subject.trim().replace(/\s+/g, ' '),
      topic: topic.trim(),
      minutes: Math.round(Number(minutes.trim())),
      confidence,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B3A4A]/35 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
      onClick={onClose}
    >
      <div
        className="neu-card animate-modal-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-b-none p-5 sm:rounded-b-[24px] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="session-modal-title"
              className="font-display text-2xl font-semibold text-[#2B3A4A]"
            >
              {editingSession ? 'Edit Study Session' : 'Log Study Session'}
            </h2>
            <p className="mt-0.5 text-xs text-[#665F54]">
              {editingSession
                ? 'Changes update your dashboard, chart, and alerts immediately.'
                : 'Track what you studied, how long, and how confident you felt.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close session form"
            className="neu-btn flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#5A6772]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
          {/* Date */}
          <div>
            <label
              htmlFor="session-date"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#5A6772] uppercase"
            >
              <Calendar className="h-3.5 w-3.5 text-[#C26D53]" />
              Date *
            </label>
            <input
              id="session-date"
              type="date"
              max={todayStr}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              className="neu-input w-full px-4 py-2.5 text-sm font-medium"
            />
            {errors.date && <p className="mt-1.5 text-xs font-medium text-[#A6563E]">{errors.date}</p>}
          </div>

          {/* Subject chips + custom */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[#5A6772] uppercase">
                Subject *
              </span>
              {!showCustomInput && (
                <button
                  type="button"
                  onClick={() => setShowCustomInput(true)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#C26D53] hover:text-[#A6563E]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Custom subject
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {allSubjects.map((item) => {
                const isSelected = normalizeSubjectKey(subject) === normalizeSubjectKey(item);
                const dotColor = getSubjectColor(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSubject(item);
                      setErrors((prev) => ({ ...prev, subject: undefined }));
                    }}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      isSelected ? 'neu-pill-active' : 'neu-btn text-[#2B3A4A]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: isSelected ? '#E8A58F' : dotColor }}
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
                  placeholder="e.g. Geography, Economics..."
                  maxLength={32}
                  className="neu-input flex-1 px-3.5 py-2 text-sm"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleAddCustom}
                  className="neu-btn-sage flex cursor-pointer items-center gap-1 px-3.5 py-2 text-xs font-semibold"
                >
                  <Check className="h-3.5 w-3.5" />
                  Add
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

            {errors.subject && (
              <p className="mt-1.5 text-xs font-medium text-[#A6563E]">{errors.subject}</p>
            )}
          </div>

          {/* Optional Topic */}
          <div>
            <label
              htmlFor="session-topic"
              className="mb-1.5 flex items-center justify-between text-xs font-semibold tracking-wider text-[#5A6772] uppercase"
            >
              <span>Topic / Notes</span>
              <span className="font-normal tracking-normal text-[#827A6E] normal-case">
                Optional
              </span>
            </label>
            <input
              id="session-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              maxLength={80}
              placeholder="e.g. Algebra, Cell Structure, Chapter 4"
              className="neu-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          {/* Minutes studied */}
          <div>
            <label
              htmlFor="session-minutes"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#5A6772] uppercase"
            >
              <Clock className="h-3.5 w-3.5 text-[#5F8467]" />
              Minutes Studied *
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative sm:w-36">
                <input
                  id="session-minutes"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_MINUTES_PER_SESSION}
                  step={1}
                  value={minutes}
                  onChange={(e) => {
                    setMinutes(e.target.value);
                    setErrors((prev) => ({ ...prev, minutes: undefined }));
                  }}
                  placeholder="45"
                  className="neu-input w-full px-4 py-2.5 pr-12 text-sm font-semibold"
                />
                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#665F54]">
                  min
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MINUTE_QUICK_PICKS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMinutes(String(m));
                      setErrors((prev) => ({ ...prev, minutes: undefined }));
                    }}
                    className={`cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                      Number(minutes) === m ? 'neu-pill-active' : 'neu-btn text-[#5A6772]'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>
            {errors.minutes && (
              <p className="mt-1.5 text-xs font-medium text-[#A6563E]">{errors.minutes}</p>
            )}
          </div>

          {/* Confidence 1-5 */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[#5A6772] uppercase">
                Confidence (1–5) *
              </span>
              <span
                className="text-xs font-semibold"
                style={{ color: CONFIDENCE_LABELS[confidence].color }}
              >
                {confidence} · {CONFIDENCE_LABELS[confidence].label}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {([1, 2, 3, 4, 5] as ConfidenceLevel[]).map((level) => {
                const selected = confidence === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setConfidence(level)}
                    aria-pressed={selected}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl py-2.5 transition ${
                      selected
                        ? 'text-[#FCFBF7] shadow-[4px_4px_10px_rgba(43,58,74,0.28),-2px_-2px_6px_rgba(255,254,250,0.85)]'
                        : 'neu-btn text-[#2B3A4A]'
                    }`}
                    style={
                      selected
                        ? { backgroundColor: CONFIDENCE_LABELS[level].color }
                        : undefined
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
            {errors.confidence && (
              <p className="mt-1.5 text-xs font-medium text-[#A6563E]">{errors.confidence}</p>
            )}
          </div>

          {/* Submit row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCD4C6]/65 pt-4">
            {!editingSession && onSwitchToTimer ? (
              <button
                type="button"
                onClick={() => onSwitchToTimer(subject || 'Physics', topic)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#5F8467] underline-offset-4 hover:text-[#4C7055] hover:underline"
              >
                <Timer className="h-3.5 w-3.5" />
                Start live timer instead
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="neu-btn cursor-pointer px-4 py-2.5 text-sm font-semibold text-[#2B3A4A]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="neu-btn-terracotta cursor-pointer px-6 py-2.5 text-sm font-semibold"
              >
                {editingSession ? 'Save Changes' : 'Save Session'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
