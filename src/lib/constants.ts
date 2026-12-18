export const PRESET_SUBJECTS = [
  'Maths',
  'Science',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'History',
  'Computer Science',
] as const;

export const CONFIDENCE_LABELS: Record<1 | 2 | 3 | 4 | 5, { label: string; short: string; color: string }> = {
  1: { label: 'Struggling', short: 'Tough', color: '#B85440' },
  2: { label: 'Shaky', short: 'Shaky', color: '#C26D53' },
  3: { label: 'Okay', short: 'Okay', color: '#8A8173' },
  4: { label: 'Good', short: 'Good', color: '#6E9477' },
  5: { label: 'Confident', short: 'Solid', color: '#2B3A4A' },
};

/**
 * Harmonious earthy stationery palette grounded in
 * Terracotta (#C26D53), Sage Green (#84A98C), and Deep Slate Navy (#2B3A4A).
 */
export const SUBJECT_COLORS: Record<string, string> = {
  maths: '#2B3A4A',
  science: '#84A98C',
  physics: '#C26D53',
  chemistry: '#B58B61',
  biology: '#5F8467',
  english: '#4A6178',
  history: '#9B6B56',
  'computer science': '#3B5650',
};

const FALLBACK_COLORS = [
  '#C26D53',
  '#84A98C',
  '#2B3A4A',
  '#B58B61',
  '#5F8467',
  '#4A6178',
  '#9B6B56',
  '#7D8F7B',
];

export function normalizeSubjectKey(subject: string): string {
  return subject.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function getSubjectColor(subject: string): string {
  const key = normalizeSubjectKey(subject);
  if (SUBJECT_COLORS[key]) return SUBJECT_COLORS[key];
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_COLORS[hash % FALLBACK_COLORS.length];
}

export const DEFAULT_GOAL_HOURS = 10;
export const INACTIVITY_ALERT_DAYS = 3;
export const MAX_MINUTES_PER_SESSION = 1440;
export const MIN_GOAL_HOURS = 0.5;
export const MAX_GOAL_HOURS = 168;
