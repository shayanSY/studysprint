import { ArrowRight, CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ExamItem } from '../types';
import type { ExamInsight } from '../lib/analytics';
import { formatDuration, formatShortDate } from '../lib/dateUtils';

interface ExamCountdownCardProps {
  insights: ExamInsight[];
  onAddExam: () => void;
  onEditExam: (exam: ExamItem) => void;
  onDeleteExam: (exam: ExamItem) => void;
  onStudySubject: (subject: string) => void;
}

export function ExamCountdownCard({
  insights,
  onAddExam,
  onEditExam,
  onDeleteExam,
  onStudySubject,
}: ExamCountdownCardProps) {
  if (insights.length === 0) {
    return (
      <section aria-label="Exam countdown" className="neu-card-sm flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D6DCE3] text-[#2B3A4A]">
            <CalendarClock className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#2B3A4A]">Exam Countdown</h2>
            <p className="text-xs text-[#665F54]">
              Add an exam date & subjects to get reminders for the subjects you’ve studied less.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onAddExam}
          className="neu-btn inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#2B3A4A]"
        >
          <Plus className="h-3.5 w-3.5 text-[#C26D53]" />
          Add Exam
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Exam countdown" className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#2B3A4A] text-[#F7F4EE]">
            <CalendarClock className="h-3.5 w-3.5 text-[#E8A58F]" />
          </span>
          <h2 className="text-xs font-bold tracking-wider text-[#2B3A4A] uppercase">
            Exam Countdown
          </h2>
        </div>
        <button
          type="button"
          onClick={onAddExam}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#C26D53] hover:text-[#A6563E]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Exam
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {insights.map(({ exam, daysLeft, subjects, leastStudied, mostStudied }) => {
          const maxMinutes = Math.max(30, mostStudied.totalMinutes);
          const countdownText =
            daysLeft < 0
              ? 'Past'
              : daysLeft === 0
                ? 'Today!'
                : daysLeft === 1
                  ? 'Tomorrow!'
                  : `${daysLeft} days left`;

          return (
            <article key={exam.id} className="neu-card flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl font-semibold text-[#2B3A4A]">
                        {exam.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          daysLeft < 0
                            ? 'bg-[#DDD6C9] text-[#5A6772]'
                            : daysLeft <= 7
                              ? 'bg-[#C26D53] text-[#FCFBF7]'
                              : 'bg-[#2B3A4A] text-[#F7F4EE]'
                        }`}
                      >
                        {countdownText}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#665F54]">
                      Exam date: {formatShortDate(exam.date)} · {exam.subjects.length}{' '}
                      {exam.subjects.length === 1 ? 'subject' : 'subjects'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditExam(exam)}
                      aria-label={`Edit ${exam.name}`}
                      className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#5A6772]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExam(exam)}
                      aria-label={`Delete ${exam.name}`}
                      className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#A6563E]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Per-subject progress comparison */}
                <div className="mt-4 space-y-2.5">
                  {subjects.map((subj) => {
                    const widthPct =
                      subj.totalMinutes === 0
                        ? 0
                        : Math.max(8, Math.round((subj.totalMinutes / maxMinutes) * 100));
                    return (
                      <div key={subj.subject}>
                        <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: subj.color }}
                            />
                            <span className="font-semibold text-[#2B3A4A]">{subj.subject}</span>
                            {subj.isLeastStudied && daysLeft >= 0 && (
                              <span className="rounded-md bg-[#E9CFC6] px-1.5 py-0.5 text-[10px] font-bold text-[#A6563E]">
                                Least studied
                              </span>
                            )}
                          </div>
                          <span className="font-medium text-[#5A6772]">
                            {subj.totalMinutes > 0 ? formatDuration(subj.totalMinutes) : 'Not started'}
                            {subj.avgConfidence !== null
                              ? ` · ${subj.avgConfidence.toFixed(1)}/5`
                              : ''}
                          </span>
                        </div>
                        <div className="neu-inset-sm h-2.5 w-full overflow-hidden rounded-full p-[1px]">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: subj.isLeastStudied ? '#C26D53' : subj.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {daysLeft >= 0 && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCD4C6]/65 pt-3 text-xs">
                  <span className="text-[#5F5A52]">
                    Focus next: <strong className="text-[#2B3A4A]">{leastStudied.subject}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onStudySubject(leastStudied.subject)}
                    className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#C26D53] hover:text-[#A6563E]"
                  >
                    Log {leastStudied.subject}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
