import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BarChart3,
  Compass,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Timer,
  User,
} from 'lucide-react';
import { MAX_GOAL_HOURS, MIN_GOAL_HOURS } from '../lib/constants';
import { formatHoursCompact } from '../lib/dateUtils';

interface EmptyStateProps {
  userName: string;
  onboardingDone: boolean;
  goalHours: number;
  onCompleteOnboarding: (name: string, goalHours: number) => void;
  onSkipOnboarding: () => void;
  onAddSession: () => void;
  onLoadSampleData: () => void;
  onStartTour: () => void;
  onStartTimer: () => void;
  onEditGoal: () => void;
  onEditName: () => void;
}

const GOAL_PICKS = [5, 8, 10, 14, 20];

export function EmptyState({
  userName,
  onboardingDone,
  goalHours,
  onCompleteOnboarding,
  onSkipOnboarding,
  onAddSession,
  onLoadSampleData,
  onStartTour,
  onStartTimer,
  onEditGoal,
  onEditName,
}: EmptyStateProps) {
  const [nameInput, setNameInput] = useState(userName);
  const [goalInput, setGoalInput] = useState('');
  const [error, setError] = useState('');

  const handleOnboardingSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = nameInput.trim().replace(/\s+/g, ' ');
    if (!trimmedName) {
      setError('Please enter your first name or a nickname.');
      return;
    }
    const trimmedGoal = goalInput.trim();
    if (!trimmedGoal) {
      setError('Please choose how many hours you want to study this week.');
      return;
    }
    const parsedGoal = Number(trimmedGoal);
    if (!Number.isFinite(parsedGoal) || parsedGoal < MIN_GOAL_HOURS || parsedGoal > MAX_GOAL_HOURS) {
      setError(`Weekly target must be between ${MIN_GOAL_HOURS} and ${MAX_GOAL_HOURS} hours.`);
      return;
    }
    onCompleteOnboarding(trimmedName, Math.round(parsedGoal * 10) / 10);
  };

  // Step 1: First-visit personal setup (Name + Weekly Goal)
  if (!onboardingDone) {
    return (
      <section className="animate-fade-up mx-auto max-w-xl py-4 sm:py-10">
        <div className="neu-card px-6 py-8 sm:px-9 sm:py-11">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-[#2B3A4A] text-[#F7F4EE] shadow-[6px_6px_14px_rgba(43,58,74,0.28),-5px_-5px_12px_rgba(255,254,250,0.92)]">
              <Sparkles className="h-6 w-6 text-[#E6A38C]" strokeWidth={2} />
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#2B3A4A] sm:text-4xl">
              Welcome to Study Sprint
            </h1>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#5F5A52]">
              Quick 10-second setup so your dashboard, alerts, and progress bar are tailored to
              you. Everything stays only in your browser.
            </p>
          </div>

          <form onSubmit={handleOnboardingSubmit} className="mt-7 space-y-5" noValidate>
            {/* Name */}
            <div>
              <label
                htmlFor="onboarding-name"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#5A6772] uppercase"
              >
                <User className="h-3.5 w-3.5 text-[#C26D53]" />
                What’s your name?
              </label>
              <input
                id="onboarding-name"
                type="text"
                maxLength={32}
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  setError('');
                }}
                placeholder="e.g. Riya (first name or nickname)"
                className="neu-input w-full px-4 py-3 text-sm font-medium"
                autoFocus
              />
            </div>

            {/* Weekly goal */}
            <div>
              <label
                htmlFor="onboarding-goal"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#5A6772] uppercase"
              >
                <Target className="h-3.5 w-3.5 text-[#5F8467]" />
                How much do you want to study this week?
              </label>
              <div className="relative">
                <input
                  id="onboarding-goal"
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  min={MIN_GOAL_HOURS}
                  max={MAX_GOAL_HOURS}
                  value={goalInput}
                  onChange={(e) => {
                    setGoalInput(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter hours (e.g. 10)"
                  className="neu-input w-full px-4 py-3 pr-20 text-sm font-semibold"
                />
                <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs font-semibold text-[#665F54]">
                  hrs / week
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {GOAL_PICKS.map((h) => {
                  const active = goalInput.trim() !== '' && Number(goalInput) === h;
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => {
                        setGoalInput(String(h));
                        setError('');
                      }}
                      className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        active ? 'neu-pill-active' : 'neu-btn text-[#2B3A4A]'
                      }`}
                    >
                      {h} hrs
                    </button>
                  );
                })}
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-[#A6563E]">{error}</p>}

            <div className="flex flex-col items-center gap-3 pt-2">
              <button
                type="submit"
                className="neu-btn-terracotta flex w-full cursor-pointer items-center justify-center gap-2 px-6 py-3 text-sm font-semibold"
              >
                Continue to Study Sprint
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onSkipOnboarding}
                className="cursor-pointer text-xs font-medium text-[#665F54] underline-offset-4 hover:text-[#2B3A4A] hover:underline"
              >
                Skip for now
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-[11px] text-[#7D7569]">
            Saved locally on this device · No account, login, or server required
          </p>
        </div>
      </section>
    );
  }

  const firstName = userName ? userName.split(/\s+/)[0] : '';

  // Step 2: 3-Option Welcome Hub
  return (
    <section className="animate-fade-up mx-auto max-w-4xl py-4 sm:py-9">
      <div className="neu-card px-6 py-10 text-center sm:px-10 sm:py-12">
        <div className="mx-auto mb-5 flex h-15 w-15 items-center justify-center rounded-3xl bg-[#2B3A4A] text-[#F7F4EE] shadow-[6px_6px_14px_rgba(43,58,74,0.28),-5px_-5px_12px_rgba(255,254,250,0.92)]">
          <Sparkles className="h-7 w-7 text-[#E6A38C]" strokeWidth={2} />
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#2B3A4A] sm:text-4xl">
          {firstName ? `Ready to sprint, ${firstName}?` : 'Ready to start your sprint?'}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#5F5A52] sm:text-base">
          Choose how you’d like to begin — log a finished session, explore with sample data,
          or take a quick interactive walkthrough where every button works live.
        </p>

        {/* Personal goal + name pills */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onEditGoal}
            className="neu-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2B3A4A]"
          >
            <Target className="h-3.5 w-3.5 text-[#5F8467]" />
            Goal: {formatHoursCompact(goalHours)} / week
            <Pencil className="h-3 w-3 text-[#827A6E]" />
          </button>
          <button
            type="button"
            onClick={onEditName}
            className="neu-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2B3A4A]"
          >
            <User className="h-3.5 w-3.5 text-[#C26D53]" />
            {firstName ? firstName : 'Set your name'}
            <Pencil className="h-3 w-3 text-[#827A6E]" />
          </button>
        </div>

        {/* The 3 Primary Options */}
        <div className="mt-8 grid gap-4 text-left md:grid-cols-3">
          {/* Option 1: Log Session */}
          <div className="neu-card-sm flex h-full flex-col justify-between p-5">
            <div>
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E9CFC6] text-[#A6563E]">
                <Plus className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#2B3A4A]">
                Log a Session
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#665F54]">
                Record a study session you just finished with subject, topic, minutes, and
                confidence rating.
              </p>
            </div>
            <button
              type="button"
              onClick={onAddSession}
              className="neu-btn-terracotta mt-5 flex w-full cursor-pointer items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Log Session
            </button>
          </div>

          {/* Option 2: Sample Data */}
          <div className="neu-card-sm flex h-full flex-col justify-between p-5">
            <div>
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D3E1D6] text-[#4C7055]">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#2B3A4A]">
                Load Sample Data
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#665F54]">
                Instantly populate fictional sessions from the last 7 days to see charts,
                progress, and smart alerts right away.
              </p>
            </div>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="neu-btn mt-5 flex w-full cursor-pointer items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#2B3A4A]"
            >
              <BarChart3 className="h-4 w-4 text-[#5F8467]" />
              Load Sample Data
            </button>
          </div>

          {/* Option 3: Interactive Walkthrough */}
          <div className="neu-card-sm flex h-full flex-col justify-between border border-[#2B3A4A]/10 p-5">
            <div>
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2B3A4A] text-[#F7F4EE]">
                <Compass className="h-5 w-5 text-[#E8A58F]" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#2B3A4A]">
                Try Walkthrough
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#665F54]">
                Open a live trial dashboard with a short guided commentary explaining every
                feature while you click around freely.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartTour}
              className="neu-btn-navy mt-5 flex w-full cursor-pointer items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold"
            >
              <Compass className="h-4 w-4 text-[#84A98C]" />
              Start Interactive Tour
            </button>
          </div>
        </div>

        {/* Subtle shortcut to live timer */}
        <div className="mt-7 border-t border-[#DCD4C6]/65 pt-5">
          <button
            type="button"
            onClick={onStartTimer}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#2B3A4A] underline-offset-4 transition hover:text-[#C26D53] hover:underline"
          >
            <Timer className="h-4 w-4 text-[#C26D53]" />
            About to study right now? Open the live Focus Timer
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
