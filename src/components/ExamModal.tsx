import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarClock, Check, Plus, X } from 'lucide-react';
import type { ExamItem } from '../types';
import { getSubjectColor, normalizeSubjectKey, PRESET_SUBJECTS } from '../lib/constants';
import { getLocalDateString, isValidCalendarDate } from '../lib/dateUtils';

interface ExamModalProps {
  open: boolean;
  editingExam: ExamItem | null;
  customSubjects: string[];
  onAddCustomSubject: (name: string) => void;
  onSave: (payload: { id?: string; name: string; date: string; subjects: string[] }) => void;
  onClose: () => void;
}

export function ExamModal({
  open,
  editingExam,
  customSubjects,
  onAddCustomSubject,
  onSave,
  onClose,
}: ExamModalProps) {
  const todayStr = getLocalDateString();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [error, setError] = useState('');

  const allSubjects = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const s of [...PRESET_SUBJECTS, ...customSubjects, ...(editingExam?.subjects ?? [])]) {
      const k = normalizeSubjectKey(s);
      if (!seen.has(k)) {
        seen.add(k);
        list.push(s);
      }
    }
    return list;
  }, [customSubjects, editingExam]);

  useEffect(() => {
    if (!open) return;
    if (editingExam) {
      setName(editingExam.name);
      setDate(editingExam.date);
      setSelectedSubjects(editingExam.subjects);
    } else {
      setName('');
      setDate('');
      setSelectedSubjects([]);
    }
    setCustomInput('');
    setError('');
  }, [open, editingExam]);

  if (!open) return null;

  const toggleSubject = (subject: string) => {
    setError('');
    const key = normalizeSubjectKey(subject);
    setSelectedSubjects((prev) =>
      prev.some((s) => normalizeSubjectKey(s) === key)
        ? prev.filter((s) => normalizeSubjectKey(s) !== key)
        : [...prev, subject]
    );
  };

  const handleAddCustom = () => {
    const trimmed = customInput.trim().replace(/\s+/g, ' ');
    if (!trimmed || trimmed.length > 32) return;
    const existing = allSubjects.find(
      (s) => normalizeSubjectKey(s) === normalizeSubjectKey(trimmed)
    );
    const chosen = existing ?? trimmed;
    if (!existing) onAddCustomSubject(trimmed);
    setSelectedSubjects((prev) =>
      prev.some((s) => normalizeSubjectKey(s) === normalizeSubjectKey(chosen))
        ? prev
        : [...prev, chosen]
    );
    setCustomInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim().replace(/\s+/g, ' ');
    if (!trimmedName) {
      setError('Please enter an exam name (e.g., Midterm Exams).');
      return;
    }
    if (!date.trim() || !isValidCalendarDate(date.trim())) {
      setError('Please choose a valid exam date.');
      return;
    }
    if (selectedSubjects.length === 0) {
      setError('Select at least one subject coming in this exam.');
      return;
    }
    onSave({
      id: editingExam?.id,
      name: trimmedName,
      date: date.trim(),
      subjects: selectedSubjects,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B3A4A]/40 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-modal-title"
      onClick={onClose}
    >
      <div
        className="neu-card animate-modal-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-b-none p-5 sm:rounded-b-[24px] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2B3A4A] text-[#F7F4EE]">
              <CalendarClock className="h-5 w-5 text-[#E8A58F]" />
            </div>
            <div>
              <h2
                id="exam-modal-title"
                className="font-display text-xl font-semibold text-[#2B3A4A]"
              >
                {editingExam ? 'Edit Exam Countdown' : 'Add Exam Countdown'}
              </h2>
              <p className="text-xs text-[#665F54]">
                Track subjects coming in the exam & get smart prep nudges
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close exam form"
            className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#5A6772]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="exam-name"
              className="mb-1.5 block text-xs font-bold tracking-wider text-[#5A6772] uppercase"
            >
              Exam Name *
            </label>
            <input
              id="exam-name"
              type="text"
              maxLength={48}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Midterm Exams, Final Term, Unit Test"
              className="neu-input w-full px-4 py-2.5 text-sm font-medium"
              autoFocus
            />
          </div>

          <div>
            <label
              htmlFor="exam-date"
              className="mb-1.5 block text-xs font-bold tracking-wider text-[#5A6772] uppercase"
            >
              Exam Date *
            </label>
            <input
              id="exam-date"
              type="date"
              min={todayStr}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setError('');
              }}
              className="neu-input w-full px-4 py-2.5 text-sm font-medium"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-[#5A6772] uppercase">
                Subjects in this exam *
              </span>
              <span className="text-[11px] font-semibold text-[#5F8467]">
                {selectedSubjects.length} selected
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {allSubjects.map((subject) => {
                const selected = selectedSubjects.some(
                  (s) => normalizeSubjectKey(s) === normalizeSubjectKey(subject)
                );
                return (
                  <button
                    key={subject}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleSubject(subject)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      selected ? 'neu-pill-active' : 'neu-btn text-[#2B3A4A]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: selected ? '#84A98C' : getSubjectColor(subject),
                      }}
                    />
                    {subject}
                    {selected && <Check className="h-3 w-3" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                maxLength={32}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustom();
                  }
                }}
                placeholder="Add another subject..."
                className="neu-input flex-1 px-3.5 py-2 text-xs"
              />
              <button
                type="button"
                onClick={handleAddCustom}
                className="neu-btn inline-flex cursor-pointer items-center gap-1 px-3 py-2 text-xs font-semibold text-[#2B3A4A]"
              >
                <Plus className="h-3.5 w-3.5 text-[#5F8467]" />
                Add
              </button>
            </div>
          </div>

          {error && <p className="text-xs font-semibold text-[#A6563E]">{error}</p>}

          <div className="flex items-center justify-end gap-3 border-t border-[#DCD4C6]/65 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="neu-btn cursor-pointer px-4 py-2.5 text-xs font-semibold text-[#2B3A4A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="neu-btn-terracotta cursor-pointer px-5 py-2.5 text-xs font-semibold"
            >
              {editingExam ? 'Save Changes' : 'Save Exam'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
