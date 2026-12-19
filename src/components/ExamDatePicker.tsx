import { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  addDays,
  daysBetween,
  getLocalDateString,
  isValidCalendarDate,
  parseLocalDate,
} from '../lib/dateUtils';

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];
const MONTH_SHORT = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec',
];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function buildValidatedDate(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2000 || year > 2100) {
    return null;
  }
  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return isValidCalendarDate(iso) ? iso : null;
}

function matchMonthIndex(token: string): number {
  const lower = token.toLowerCase();
  const fullIdx = MONTH_NAMES.indexOf(lower);
  if (fullIdx !== -1) return fullIdx + 1;
  const shortIdx = MONTH_SHORT.indexOf(lower.slice(0, 3));
  return shortIdx !== -1 ? shortIdx + 1 : -1;
}

/**
 * Smart date auto-detector: supports YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY,
 * "Dec 28", "28 Dec", "Dec 28, 2026", "today", and "tomorrow".
 */
export function autoDetectDate(input: string, todayStr: string): string | null {
  const raw = input.trim().replace(/,/g, ' ').replace(/\s+/g, ' ');
  if (!raw) return null;

  const lower = raw.toLowerCase();
  if (lower === 'today') return todayStr;
  if (lower === 'tomorrow') return addDays(todayStr, 1);

  const today = parseLocalDate(todayStr) ?? new Date();
  const currentYear = today.getFullYear();

  // 1. YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(raw);
  if (isoMatch) {
    return buildValidatedDate(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  // 2. DD/MM/YYYY or DD-MM-YYYY (defaults to day-first if ambiguous)
  const dmyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(raw);
  if (dmyMatch) {
    const first = Number(dmyMatch[1]);
    const second = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    if (first > 12 && second <= 12) return buildValidatedDate(year, second, first);
    if (second > 12 && first <= 12) return buildValidatedDate(year, first, second);
    return buildValidatedDate(year, second, first);
  }

  // 3. "Dec 28" / "December 28 2027"
  const mdyMatch = /^([a-zA-Z]+)\s+(\d{1,2})(?:\s+(\d{4}))?$/.exec(raw);
  if (mdyMatch) {
    const month = matchMonthIndex(mdyMatch[1]);
    const day = Number(mdyMatch[2]);
    if (month !== -1) {
      let year = mdyMatch[3] ? Number(mdyMatch[3]) : currentYear;
      const candidate = buildValidatedDate(year, month, day);
      if (candidate && !mdyMatch[3] && candidate < todayStr) {
        year += 1;
        return buildValidatedDate(year, month, day);
      }
      return candidate;
    }
  }

  // 4. "28 Dec" / "28 December 2027"
  const dmyWordMatch = /^(\d{1,2})\s+([a-zA-Z]+)(?:\s+(\d{4}))?$/.exec(raw);
  if (dmyWordMatch) {
    const day = Number(dmyWordMatch[1]);
    const month = matchMonthIndex(dmyWordMatch[2]);
    if (month !== -1) {
      let year = dmyWordMatch[3] ? Number(dmyWordMatch[3]) : currentYear;
      const candidate = buildValidatedDate(year, month, day);
      if (candidate && !dmyWordMatch[3] && candidate < todayStr) {
        year += 1;
        return buildValidatedDate(year, month, day);
      }
      return candidate;
    }
  }

  return null;
}

interface ExamDatePickerProps {
  value: string; // YYYY-MM-DD or ''
  onChange: (isoDate: string) => void;
  minDate?: string;
}

export function ExamDatePicker({
  value,
  onChange,
  minDate = getLocalDateString(),
}: ExamDatePickerProps) {
  const todayStr = getLocalDateString();
  const [textValue, setTextValue] = useState(value);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const initialAnchor = parseLocalDate(value) ?? parseLocalDate(todayStr) ?? new Date();
  const [viewYear, setViewYear] = useState(initialAnchor.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialAnchor.getMonth()); // 0-11

  useEffect(() => {
    if (value && isValidCalendarDate(value)) {
      const parsed = parseLocalDate(value);
      if (parsed) {
        setViewYear(parsed.getFullYear());
        setViewMonth(parsed.getMonth());
      }
      setTextValue((prev) => (autoDetectDate(prev, todayStr) === value ? prev : value));
    } else if (!value) {
      setTextValue('');
    }
  }, [value, todayStr]);

  const handleTextChange = (raw: string) => {
    setTextValue(raw);
    const detected = autoDetectDate(raw, todayStr);
    onChange(detected ?? '');
  };

  const selectDate = (iso: string) => {
    onChange(iso);
    setTextValue(iso);
    setCalendarOpen(false);
  };

  const monthCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: Array<{ iso: string | null; day: number | null }> = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ iso: null, day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ iso, day: d });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const detectedObj = value ? parseLocalDate(value) : null;
  const daysAway = value ? daysBetween(todayStr, value) : null;

  return (
    <div className="space-y-2.5">
      {/* Option 1: Auto-detect text input + Option 2: Open Calendar button */}
      <div className="flex items-stretch gap-2">
        <input
          id="exam-date"
          type="text"
          inputMode="text"
          value={textValue}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Type e.g. Dec 28 or 28/12/2026"
          className="neu-input min-w-0 flex-1 px-3.5 py-2.5 text-sm font-medium"
        />
        <button
          type="button"
          onClick={() => setCalendarOpen((prev) => !prev)}
          aria-expanded={calendarOpen}
          className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
            calendarOpen ? 'neu-pill-active' : 'neu-btn text-[#2B3A4A]'
          }`}
        >
          <Calendar className="h-4 w-4 text-[#C26D53]" />
          <span>Calendar</span>
        </button>
      </div>

      {/* Live auto-detect confirmation or hint */}
      {detectedObj && daysAway !== null ? (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4C7055]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>
            Detected:{' '}
            {detectedObj.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
            {' · '}
            {daysAway === 0
              ? 'Today'
              : daysAway === 1
                ? 'Tomorrow'
                : daysAway > 1
                  ? `${daysAway} days left`
                  : `${Math.abs(daysAway)}d ago`}
          </span>
        </div>
      ) : textValue.trim().length > 0 ? (
        <p className="text-[11px] font-medium text-[#A6563E]">
          Couldn’t detect that date — try “Dec 28”, “28/12/2026”, “2026-12-28”, or tap Calendar.
        </p>
      ) : null}

      {/* Quick future picks */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { label: '+3 days', days: 3 },
          { label: '+1 week', days: 7 },
          { label: '+2 weeks', days: 14 },
          { label: '+1 month', days: 30 },
        ].map((preset) => {
          const target = addDays(todayStr, preset.days);
          const active = value === target;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => selectDate(target)}
              className={`cursor-pointer rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                active ? 'neu-pill-active' : 'neu-btn text-[#5A6772]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Inline Tactile Neumorphic Calendar Grid */}
      {calendarOpen && (
        <div
          className="neu-inset animate-fade-up p-3.5"
          role="application"
          aria-label="Exam date calendar"
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#2B3A4A]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-display text-sm font-semibold text-[#2B3A4A]">
              {monthTitle}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#2B3A4A]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold tracking-wider text-[#665F54] uppercase">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {monthCells.map((cell, idx) => {
              if (!cell.iso || cell.day === null) {
                return <div key={`empty-${idx}`} />;
              }
              const isPast = Boolean(minDate && cell.iso < minDate);
              const isSelected = cell.iso === value;
              const isToday = cell.iso === todayStr;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isPast}
                  onClick={() => selectDate(cell.iso!)}
                  className={`flex h-9 w-full items-center justify-center rounded-xl text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-[#2B3A4A] text-[#F7F4EE] shadow-[2px_2px_6px_rgba(43,58,74,0.3)]'
                      : isPast
                        ? 'cursor-not-allowed text-[#ABA396]'
                        : isToday
                          ? 'cursor-pointer bg-[#E9CFC6] text-[#A6563E] ring-1 ring-[#C26D53]/50'
                          : 'cursor-pointer text-[#2B3A4A] hover:bg-[#E2DBD0]'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
