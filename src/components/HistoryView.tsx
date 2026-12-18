import { useMemo, useState } from 'react';
import { Calendar, Filter, RotateCcw, Search, Trash2, X } from 'lucide-react';
import type { DateRangePreset, HistoryFilters, StudySession } from '../types';
import { normalizeSubjectKey } from '../lib/constants';
import { addDays, formatDuration, getLocalDateString } from '../lib/dateUtils';
import { SessionItem } from './SessionItem';

interface HistoryViewProps {
  sessions: StudySession[];
  onEditSession: (session: StudySession) => void;
  onDeleteSession: (session: StudySession) => void;
  onClearAll: () => void;
}

const DEFAULT_FILTERS: HistoryFilters = {
  search: '',
  subject: 'ALL',
  datePreset: 'all',
  startDate: '',
  endDate: '',
};

const DATE_PRESETS: Array<{ id: DateRangePreset; label: string }> = [
  { id: 'all', label: 'All Time' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'custom', label: 'Custom Range' },
];

export function HistoryView({
  sessions,
  onEditSession,
  onDeleteSession,
  onClearAll,
}: HistoryViewProps) {
  const [filters, setFilters] = useState<HistoryFilters>(DEFAULT_FILTERS);
  const todayStr = getLocalDateString();

  const availableSubjects = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of sessions) {
      const k = normalizeSubjectKey(s.subject);
      if (!map.has(k)) map.set(k, s.subject);
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const subjectKey =
      filters.subject === 'ALL' ? null : normalizeSubjectKey(filters.subject);

    let minDate = '';
    let maxDate = '';
    if (filters.datePreset === '7d') {
      minDate = addDays(todayStr, -6);
      maxDate = todayStr;
    } else if (filters.datePreset === '30d') {
      minDate = addDays(todayStr, -29);
      maxDate = todayStr;
    } else if (filters.datePreset === 'custom') {
      minDate = filters.startDate;
      maxDate = filters.endDate;
    }

    return sessions.filter((s) => {
      if (subjectKey && normalizeSubjectKey(s.subject) !== subjectKey) return false;
      if (minDate && s.date < minDate) return false;
      if (maxDate && s.date > maxDate) return false;
      if (query) {
        const hay = `${s.subject} ${s.topic ?? ''} ${s.date}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [sessions, filters, todayStr]);

  const filteredMinutes = useMemo(
    () => filteredSessions.reduce((acc, s) => acc + s.minutes, 0),
    [filteredSessions]
  );

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.subject !== 'ALL' ||
    filters.datePreset !== 'all' ||
    filters.startDate !== '' ||
    filters.endDate !== '';

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="animate-fade-up space-y-5">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#2B3A4A] sm:text-3xl">
            Saved History
          </h1>
          <p className="mt-0.5 text-xs text-[#665F54] sm:text-sm">
            Newest sessions first · Saved automatically in your browser
          </p>
        </div>

        {sessions.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="neu-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#A6563E]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear all data
          </button>
        )}
      </div>

      {/* Filters Panel (F4) */}
      <section aria-label="Filter study history" className="neu-card space-y-4 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#827A6E]" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              placeholder="Search subject or topic (e.g. Algebra)..."
              aria-label="Search study sessions"
              className="neu-input w-full py-2.5 pr-9 pl-10 text-sm"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#827A6E] hover:text-[#2B3A4A]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Subject dropdown */}
          <div className="relative md:col-span-3">
            <Filter className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#827A6E]" />
            <select
              value={filters.subject}
              onChange={(e) => setFilters((prev) => ({ ...prev, subject: e.target.value }))}
              aria-label="Filter by subject"
              className="neu-input w-full cursor-pointer appearance-none py-2.5 pr-4 pl-10 text-sm font-medium"
            >
              <option value="ALL">All subjects</option>
              {availableSubjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>

          {/* Date preset dropdown */}
          <div className="relative md:col-span-3">
            <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#827A6E]" />
            <select
              value={filters.datePreset}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  datePreset: e.target.value as DateRangePreset,
                }))
              }
              aria-label="Filter by date range"
              className="neu-input w-full cursor-pointer appearance-none py-2.5 pr-4 pl-10 text-sm font-medium"
            >
              {DATE_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Custom date inputs */}
        {filters.datePreset === 'custom' && (
          <div className="grid gap-3 pt-1 sm:grid-cols-2">
            <div>
              <label
                htmlFor="filter-start-date"
                className="mb-1 block text-[11px] font-semibold tracking-wider text-[#5A6772] uppercase"
              >
                From date
              </label>
              <input
                id="filter-start-date"
                type="date"
                max={filters.endDate || todayStr}
                value={filters.startDate}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, startDate: e.target.value }))
                }
                className="neu-input w-full px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="filter-end-date"
                className="mb-1 block text-[11px] font-semibold tracking-wider text-[#5A6772] uppercase"
              >
                To date
              </label>
              <input
                id="filter-end-date"
                type="date"
                min={filters.startDate || undefined}
                max={todayStr}
                value={filters.endDate}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, endDate: e.target.value }))
                }
                className="neu-input w-full px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {/* Quick subject chips + summary bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCD4C6]/65 pt-3">
          <div className="text-xs font-medium text-[#5A6772]">
            Showing{' '}
            <span className="font-bold text-[#2B3A4A]">{filteredSessions.length}</span> of{' '}
            {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
            {filteredMinutes > 0 && (
              <>
                {' '}
                · <span className="font-bold text-[#C26D53]">{formatDuration(filteredMinutes)}</span>
              </>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#2B3A4A] hover:text-[#C26D53]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Session List */}
      {filteredSessions.length > 0 ? (
        <div className="space-y-3">
          {filteredSessions.map((session) => (
            <SessionItem
              key={session.id}
              session={session}
              todayStr={todayStr}
              onEdit={onEditSession}
              onDelete={onDeleteSession}
            />
          ))}
        </div>
      ) : (
        <div className="neu-card px-6 py-12 text-center">
          <p className="font-display text-xl font-semibold text-[#2B3A4A]">
            No matching sessions found
          </p>
          <p className="mt-1.5 text-sm text-[#665F54]">
            Try adjusting your search keywords, subject filter, or date range.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="neu-btn mt-5 inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#2B3A4A]"
            >
              <RotateCcw className="h-4 w-4 text-[#C26D53]" />
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
