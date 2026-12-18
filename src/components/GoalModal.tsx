import { useEffect, useState, type FormEvent } from 'react';
import { Target, X } from 'lucide-react';
import { MAX_GOAL_HOURS, MIN_GOAL_HOURS } from '../lib/constants';

interface GoalModalProps {
  open: boolean;
  currentGoal: number;
  onSave: (hours: number) => void;
  onClose: () => void;
}

const PRESET_GOALS = [5, 8, 10, 14, 20];

export function GoalModal({ open, currentGoal, onSave, onClose }: GoalModalProps) {
  const [value, setValue] = useState(String(currentGoal));
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setValue(String(currentGoal));
      setError('');
    }
  }, [open, currentGoal]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Please enter your weekly study hours goal.');
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      setError('Please enter a valid number.');
      return;
    }
    if (parsed < MIN_GOAL_HOURS) {
      setError(`Goal must be at least ${MIN_GOAL_HOURS} hours per week.`);
      return;
    }
    if (parsed > MAX_GOAL_HOURS) {
      setError(`Goal cannot exceed ${MAX_GOAL_HOURS} hours per week.`);
      return;
    }
    onSave(Math.round(parsed * 10) / 10);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B3A4A]/35 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-modal-title"
      onClick={onClose}
    >
      <div
        className="neu-card animate-modal-in w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2B3A4A] text-[#F7F4EE]">
              <Target className="h-5 w-5 text-[#84A98C]" />
            </div>
            <div>
              <h2
                id="goal-modal-title"
                className="font-display text-xl font-semibold text-[#2B3A4A]"
              >
                Weekly Study Goal
              </h2>
              <p className="text-xs text-[#665F54]">Target hours across the last 7 days</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close goal dialog"
            className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#5A6772]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label
              htmlFor="weekly-goal-input"
              className="mb-2 block text-xs font-semibold tracking-wider text-[#5A6772] uppercase"
            >
              Hours per week
            </label>
            <div className="relative">
              <input
                id="weekly-goal-input"
                type="number"
                step="0.5"
                min={MIN_GOAL_HOURS}
                max={MAX_GOAL_HOURS}
                inputMode="decimal"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setError('');
                }}
                className="neu-input w-full px-4 py-3 pr-16 text-lg font-semibold"
                placeholder="10"
              />
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs font-semibold text-[#665F54]">
                hrs / wk
              </span>
            </div>
            {error && <p className="mt-2 text-xs font-medium text-[#A6563E]">{error}</p>}
          </div>

          <div>
            <div className="mb-2 text-[11px] font-semibold tracking-wider text-[#665F54] uppercase">
              Quick picks
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESET_GOALS.map((preset) => {
                const active = Number(value) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setValue(String(preset));
                      setError('');
                    }}
                    className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      active ? 'neu-pill-active' : 'neu-btn text-[#2B3A4A]'
                    }`}
                  >
                    {preset} hrs
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="neu-btn cursor-pointer px-4 py-2.5 text-sm font-semibold text-[#2B3A4A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="neu-btn-navy cursor-pointer px-5 py-2.5 text-sm font-semibold"
            >
              Save Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
