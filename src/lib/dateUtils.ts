const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function getLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(dateStr: string): Date | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = DATE_REGEX.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

export function isValidCalendarDate(dateStr: string): boolean {
  return parseLocalDate(dateStr) !== null;
}

export function addDays(dateStr: string, offset: number): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  parsed.setDate(parsed.getDate() + offset);
  return getLocalDateString(parsed);
}

/**
 * Returns (toStr - fromStr) in whole calendar days.
 */
export function daysBetween(fromStr: string, toStr: string): number {
  const from = parseLocalDate(fromStr);
  const to = parseLocalDate(toStr);
  if (!from || !to) return 0;
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

/**
 * "This week" means the last 7 days, including today and the 6 days before it.
 */
export function getLast7DaysRange(todayStr: string = getLocalDateString()): {
  start: string;
  end: string;
  dates: string[];
} {
  const dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    dates.push(addDays(todayStr, -i));
  }
  return {
    start: dates[0],
    end: todayStr,
    dates,
  };
}

export function formatShortDate(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatReadableDate(dateStr: string, todayStr: string = getLocalDateString()): string {
  if (dateStr === todayStr) return 'Today';
  if (dateStr === addDays(todayStr, -1)) return 'Yesterday';
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDayLabel(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  return parsed.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatHours(hours: number): string {
  const rounded = Math.round(hours * 10) / 10;
  const label = rounded === 1 ? 'hour' : 'hours';
  const num = Number.isInteger(rounded) ? rounded.toString() : rounded.toFixed(1);
  return `${num} ${label}`;
}

export function formatHoursCompact(hours: number): string {
  const rounded = Math.round(hours * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}h`;
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  if (safe < 60) return `${safe} min`;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
