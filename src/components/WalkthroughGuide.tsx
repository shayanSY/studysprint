import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';
import type { ActiveTab } from '../types';

export interface TourStep {
  id: string;
  tab: ActiveTab;
  title: string;
  comment: string;
  tryIt: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'alerts',
    tab: 'dashboard',
    title: 'Smart Alerts',
    comment:
      'These three cards watch your last 7 days automatically. They spot neglected subjects (3+ days), track your weekly goal gap, and highlight where confidence is lowest.',
    tryIt: 'Click "Log Science" on the alert card to see the form pre-fill and update the alert live.',
  },
  {
    id: 'kpis',
    tab: 'dashboard',
    title: 'Weekly Goal & Summary',
    comment:
      'Your top cards show hours studied in the last 7 days, progress toward your custom weekly target, and your weakest subject by average confidence.',
    tryIt: 'Tap "Edit" on the Weekly Goal card to adjust your hours and watch the progress bar move.',
  },
  {
    id: 'charts',
    tab: 'dashboard',
    title: 'Subject & Daily Charts',
    comment:
      'See where your study hours actually go and spot quiet days at a glance. Toggle between "7 Days" and "All Time" anytime.',
    tryIt: 'Hover or tap any bar in the charts to inspect exact minutes and confidence.',
  },
  {
    id: 'timer',
    tab: 'timer',
    title: 'Live Focus Timer',
    comment:
      'Starting a session right now? Pick a subject and topic, press Start Studying, and the stopwatch runs even if you switch tabs. When you stop, it asks for your confidence.',
    tryIt: 'Try pressing Start Studying, wait a second, then Stop & Save to see the confidence check-in.',
  },
  {
    id: 'history',
    tab: 'history',
    title: 'Saved History & Filters',
    comment:
      'Every session is saved newest-first in your browser — no login needed. Search topics, filter by subject or dates, and edit or delete any record.',
    tryIt: 'Type "Algebra" in the search box or edit a session to see totals recalculate instantly.',
  },
  {
    id: 'finish',
    tab: 'dashboard',
    title: 'You’re ready to sprint!',
    comment:
      'That wraps up the tour! When you finish, the fictional sample data from this walkthrough is removed automatically so your workspace starts clean.',
    tryIt: 'Click "Finish Tour" below — your name and weekly goal stay saved.',
  },
];

interface WalkthroughGuideProps {
  stepIndex: number;
  userName: string;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
  onClose: () => void;
}

export function WalkthroughGuide({
  stepIndex,
  userName,
  onPrev,
  onNext,
  onFinish,
  onClose,
}: WalkthroughGuideProps) {
  const step = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;
  const firstName = userName ? userName.split(/\s+/)[0] : '';

  return (
    <aside
      aria-label="Interactive Walkthrough Guide"
      className="animate-modal-in fixed right-3 bottom-24 left-3 z-40 mx-auto max-w-md md:right-6 md:bottom-6 md:left-auto md:mx-0 md:w-[370px]"
    >
      <div className="rounded-3xl border border-[#42556A] bg-[#2B3A4A]/97 p-5 text-[#F7F4EE] shadow-[0_14px_34px_rgba(43,58,74,0.34)] backdrop-blur-md">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#C26D53] text-[#FCFBF7]">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="text-[11px] font-bold tracking-wider text-[#E8A58F] uppercase">
              Guide · Step {stepIndex + 1} of {TOUR_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close walkthrough"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#384B5E] text-[#CBD4DD] transition hover:bg-[#44596F] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Step dots */}
        <div className="mt-3 flex items-center gap-1.5">
          {TOUR_STEPS.map((s, idx) => (
            <span
              key={s.id}
              className={`h-1 flex-1 rounded-full transition-all ${
                idx <= stepIndex ? 'bg-[#84A98C]' : 'bg-[#42556A]'
              }`}
            />
          ))}
        </div>

        {/* Commentary */}
        <h3 className="font-display mt-3.5 text-lg font-semibold text-[#FCFBF7]">
          {isLast && firstName ? `You’re ready, ${firstName}!` : step.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#E2E6EA]">{step.comment}</p>
        <div className="mt-3 rounded-xl bg-[#22303D] px-3 py-2 text-[11px] leading-relaxed text-[#CFE0D2]">
          <span className="font-bold text-[#84A98C]">Try it: </span>
          {step.tryIt}
        </div>

        {/* Controls */}
        {isLast ? (
          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#384B5E] px-3.5 py-2.5 text-xs font-semibold text-[#F7F4EE] transition hover:bg-[#44596F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={onFinish}
              className="cursor-pointer rounded-xl bg-[#84A98C] px-5 py-2.5 text-xs font-bold text-[#1F2D3A] transition hover:brightness-105"
            >
              Finish Tour
            </button>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onPrev}
              disabled={isFirst}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#384B5E] px-3.5 py-2 text-xs font-semibold text-[#F7F4EE] transition hover:bg-[#44596F] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C26D53] px-4 py-2 text-xs font-semibold text-[#FCFBF7] transition hover:bg-[#CE795E]"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
