import { BarChart3, BellRing, Plus, Sparkles, Target } from 'lucide-react';
import { formatHoursCompact } from '../lib/dateUtils';

interface EmptyStateProps {
  goalHours: number;
  onAddSession: () => void;
  onLoadSampleData: () => void;
  onEditGoal: () => void;
}

export function EmptyState({
  goalHours,
  onAddSession,
  onLoadSampleData,
  onEditGoal,
}: EmptyStateProps) {
  return (
    <section className="animate-fade-up mx-auto max-w-3xl py-4 sm:py-10">
      <div className="neu-card px-6 py-10 text-center sm:px-10 sm:py-14">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-[#2B3A4A] text-[#F7F4EE] shadow-[6px_6px_14px_rgba(43,58,74,0.28),-5px_-5px_12px_rgba(255,254,250,0.92)]">
          <Sparkles className="h-7 w-7 text-[#E6A38C]" strokeWidth={2} />
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#2B3A4A] sm:text-4xl">
          Welcome to Study Sprint
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#5F5A52] sm:text-base">
          Your calm, browser-saved study tracker. Log each session in seconds to watch your
          weekly target progress, subject chart, weakest topics, and smart revision reminders
          update automatically.
        </p>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onAddSession}
            className="neu-btn-terracotta flex w-full cursor-pointer items-center justify-center gap-2 px-6 py-3 text-sm font-semibold sm:w-auto"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Log Your First Session
          </button>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="neu-btn flex w-full cursor-pointer items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#2B3A4A] sm:w-auto"
          >
            <BarChart3 className="h-4 w-4 text-[#5F8467]" />
            Load Sample Data
          </button>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={onEditGoal}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#5A6772] underline-offset-4 transition hover:text-[#2B3A4A] hover:underline"
          >
            <Target className="h-3.5 w-3.5 text-[#C26D53]" />
            Current weekly goal: {formatHoursCompact(goalHours)} · Click to adjust
          </button>
        </div>

        {/* Minimal 3-pillar summary */}
        <div className="mt-9 grid gap-3.5 text-left sm:grid-cols-3">
          <div className="neu-inset p-4">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#E9CFC6] text-[#A6563E]">
              <Target className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-[#2B3A4A]">Weekly Goal</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#665F54]">
              Tracks the last 7 days including today toward your target hours.
            </p>
          </div>
          <div className="neu-inset p-4">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#D3E1D6] text-[#4C7055]">
              <BarChart3 className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-[#2B3A4A]">Subject Insights</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#665F54]">
              Spot where your time goes and which subject has the lowest confidence.
            </p>
          </div>
          <div className="neu-inset p-4">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#D9DFE5] text-[#2B3A4A]">
              <BellRing className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-[#2B3A4A]">Smart Alerts</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#665F54]">
              Dynamic reminders when a subject slips 3+ days or your pace falls behind.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
