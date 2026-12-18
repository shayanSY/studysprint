import { Calendar, Clock, Pencil, Trash2 } from 'lucide-react';
import type { StudySession } from '../types';
import { CONFIDENCE_LABELS, getSubjectColor } from '../lib/constants';
import { formatDuration, formatReadableDate } from '../lib/dateUtils';

interface SessionItemProps {
  session: StudySession;
  todayStr: string;
  onEdit: (session: StudySession) => void;
  onDelete: (session: StudySession) => void;
}

export function SessionItem({ session, todayStr, onEdit, onDelete }: SessionItemProps) {
  const color = getSubjectColor(session.subject);
  const confMeta = CONFIDENCE_LABELS[session.confidence];

  return (
    <article className="neu-card-sm flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3.5">
        <div
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-[#FCFBF7] shadow-[3px_3px_8px_rgba(43,58,74,0.16),-2px_-2px_6px_rgba(255,254,250,0.85)]"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        >
          {session.subject.slice(0, 2).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h3 className="text-sm font-bold text-[#2B3A4A] sm:text-[15px]">
              {session.subject}
            </h3>
            {session.topic && (
              <span className="truncate text-xs font-medium text-[#665F54]">
                · {session.topic}
              </span>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#5A6772]">
            <span className="inline-flex items-center gap-1 font-medium">
              <Calendar className="h-3.5 w-3.5 text-[#8A8173]" />
              {formatReadableDate(session.date, todayStr)}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#2B3A4A]">
              <Clock className="h-3.5 w-3.5 text-[#C26D53]" />
              {formatDuration(session.minutes)}
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EBE6DC] px-2.5 py-0.5 text-[11px] font-semibold"
              style={{ color: confMeta.color }}
              title={`Confidence ${session.confidence} out of 5 (${confMeta.label})`}
            >
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((dot) => (
                  <span
                    key={dot}
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: dot <= session.confidence ? confMeta.color : '#CFC7B8',
                    }}
                  />
                ))}
              </span>
              {session.confidence}/5
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#DCD4C6]/60 pt-2.5 sm:border-t-0 sm:pt-0">
        <button
          type="button"
          onClick={() => onEdit(session)}
          aria-label={`Edit ${session.subject} session on ${session.date}`}
          className="neu-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#2B3A4A]"
        >
          <Pencil className="h-3.5 w-3.5 text-[#5A6772]" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={() => onDelete(session)}
          aria-label={`Delete ${session.subject} session on ${session.date}`}
          className="neu-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#A6563E] hover:text-[#8E432C]"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete</span>
        </button>
      </div>
    </article>
  );
}
