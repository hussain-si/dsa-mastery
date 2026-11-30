import { addDays, dayKey, daysBetween } from '../../lib/dates.js';

export const RATINGS = [
  { id: 'easy', label: 'Easy', tone: 'success', help: 'Recalled quickly and confidently.' },
  { id: 'understood', label: 'Understood', tone: 'info', help: 'Solved it, with some thinking.' },
  { id: 'needs-practice', label: 'Needs Practice', tone: 'warning', help: 'Got there slowly or with mistakes.' },
  { id: 'difficult', label: 'Difficult', tone: 'danger', help: 'Could not solve it without help.' },
  { id: 'revise-later', label: 'Revise Later', tone: 'purple', help: 'Not reviewed properly yet; bring it back soon.' },
];

export const RATING_BY_ID = Object.fromEntries(RATINGS.map((r) => [r.id, r]));

const WEIGHT = { difficult: 4, 'needs-practice': 3, 'revise-later': 2, understood: 1, easy: 0 };

/**
 * Simple spaced-revision schedule (Leitner-style):
 * - Difficult: tomorrow. Needs Practice: in 2 days. Revise Later: in 3 days.
 * - Understood: double the previous interval (minimum 4 days).
 * - Easy: 2.5x the previous interval (minimum 7 days).
 * Intervals are capped at 60 days. A Difficult rating counts as a lapse.
 */
export function nextSchedule(prev, rating, today = dayKey()) {
  const prevInterval = prev?.intervalDays || 0;
  let interval;
  switch (rating) {
    case 'easy':
      interval = Math.max(7, Math.round(prevInterval * 2.5));
      break;
    case 'understood':
      interval = Math.max(4, Math.round(prevInterval * 2));
      break;
    case 'needs-practice':
      interval = 2;
      break;
    case 'difficult':
      interval = 1;
      break;
    case 'revise-later':
    default:
      interval = 3;
  }
  interval = Math.min(interval, 60);
  const base = new Date(today + 'T00:00:00');
  return {
    intervalDays: interval,
    dueDate: dayKey(addDays(base, interval)),
    lapses: (prev?.lapses || 0) + (rating === 'difficult' ? 1 : 0),
  };
}

export function isDue(item, today = dayKey()) {
  return item.dueDate <= today;
}

export function priority(item, today = dayKey()) {
  const overdue = Math.max(0, daysBetween(item.dueDate, today));
  return (WEIGHT[item.rating] ?? 1) * 10 + Math.min(overdue, 14) * 2 + (item.lapses || 0) * 3;
}

export function sortedDue(revisionItems, today = dayKey()) {
  return Object.values(revisionItems)
    .filter((i) => isDue(i, today))
    .sort((a, b) => priority(b, today) - priority(a, today));
}

export function upcoming(revisionItems, today = dayKey()) {
  return Object.values(revisionItems)
    .filter((i) => !isDue(i, today))
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1));
}
