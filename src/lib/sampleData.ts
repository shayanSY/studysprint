import type { StudySession } from '../types';
import { addDays, getLocalDateString } from './dateUtils';

/**
 * Generates realistic fictional sample sessions anchored to today so that
 * dashboard charts, weakest subject, weekly progress (~4.0h / 10h goal),
 * and smart alerts (e.g., Science inactive for 4 days!) light up immediately.
 */
export function generateSampleSessions(todayStr: string = getLocalDateString()): StudySession[] {
  const now = Date.now();
  const makeId = (idx: number) => `sample-${now}-${idx}`;

  const raw: Array<Omit<StudySession, 'id' | 'createdAt' | 'updatedAt'>> = [
    {
      date: todayStr,
      subject: 'Maths',
      topic: 'Algebra & Quadratic Equations',
      minutes: 45,
      confidence: 3,
    },
    {
      date: addDays(todayStr, -1),
      subject: 'Physics',
      topic: 'Kinematics Graphs',
      minutes: 50,
      confidence: 4,
    },
    {
      date: addDays(todayStr, -1),
      subject: 'English',
      topic: 'Essay Structure Practice',
      minutes: 35,
      confidence: 5,
    },
    {
      date: addDays(todayStr, -2),
      subject: 'Maths',
      topic: 'Trigonometric Identities',
      minutes: 55,
      confidence: 4,
    },
    {
      date: addDays(todayStr, -3),
      subject: 'Chemistry',
      topic: 'Periodic Trends & Bonding',
      minutes: 40,
      confidence: 2,
    },
    {
      date: addDays(todayStr, -4),
      subject: 'Science',
      topic: 'Cell Structure Revision',
      minutes: 30,
      confidence: 2,
    },
    {
      date: addDays(todayStr, -5),
      subject: 'Physics',
      topic: 'Newton’s Laws Problems',
      minutes: 45,
      confidence: 3,
    },
  ];

  return raw.map((item, idx) => ({
    ...item,
    id: makeId(idx),
    createdAt: now - idx * 1000 * 60 * 15,
    updatedAt: now - idx * 1000 * 60 * 15,
  }));
}
