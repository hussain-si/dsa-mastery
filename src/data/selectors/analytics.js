import { MODULES } from '../../content/index.js';
import { addDays, dayKey, WEEKDAYS } from '../../lib/dates.js';
import { computeMastery } from './mastery.js';
import { lessonSummary } from './progress.js';
import { isDue } from './revision.js';

// All analytics are computed from recorded activity. Nothing is estimated.

export function activeDaySet(data) {
  return new Set(data.activity.map((e) => dayKey(new Date(e.createdAt))));
}

export function currentStreak(data, today = new Date()) {
  const days = activeDaySet(data);
  let d = new Date(today);
  // A streak stays alive through today even before today's first activity.
  if (!days.has(dayKey(d))) d = addDays(d, -1);
  let n = 0;
  while (days.has(dayKey(d))) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function longestStreak(data) {
  const days = [...activeDaySet(data)].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const k of days) {
    if (prev && dayKey(addDays(new Date(prev + 'T00:00:00'), 1)) === k) run++;
    else run = 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

/** Activity counts for the last 7 days (oldest first). */
export function lastSevenDays(data, today = new Date()) {
  const counts = new Map();
  for (const e of data.activity) {
    const k = dayKey(new Date(e.createdAt));
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(today, -i);
    const k = dayKey(d);
    out.push({ key: k, label: WEEKDAYS[d.getDay()], count: counts.get(k) || 0 });
  }
  return out;
}

/** Active days per week for the last `weeks` weeks (oldest first). */
export function weeklyConsistency(data, weeks = 8, today = new Date()) {
  const days = activeDaySet(data);
  const out = [];
  for (let w = weeks - 1; w >= 0; w--) {
    let active = 0;
    for (let i = 0; i < 7; i++) {
      if (days.has(dayKey(addDays(today, -(w * 7 + i))))) active++;
    }
    const start = addDays(today, -(w * 7 + 6));
    out.push({ label: w === 0 ? 'This wk' : `${start.getMonth() + 1}/${start.getDate()}`, active });
  }
  return out;
}

/** 12-week heat grid: array of { key, count } for each day, oldest first, aligned to weeks. */
export function heatGrid(data, weeks = 16, today = new Date()) {
  const counts = new Map();
  for (const e of data.activity) {
    const k = dayKey(new Date(e.createdAt));
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const end = new Date(today);
  const start = addDays(end, -(weeks * 7 - 1) - end.getDay());
  const out = [];
  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    const k = dayKey(d);
    out.push({ key: k, count: counts.get(k) || 0 });
  }
  return out;
}

export function todayActivity(data, today = new Date()) {
  const k = dayKey(today);
  const todays = data.activity.filter((e) => dayKey(new Date(e.createdAt)) === k);
  return {
    sections: todays.filter((e) => e.kind === 'section-complete').length,
    problems: new Set(todays.filter((e) => e.kind === 'problem-solved' || e.kind === 'problem-attempt').map((e) => e.refId)).size,
    reviews: todays.filter((e) => e.kind === 'revision').length,
    exercises: todays.filter((e) => e.kind === 'exercise').length,
    total: todays.length,
  };
}

export function revisionCompletionRate(data, today = dayKey()) {
  const cutoff = dayKey(addDays(new Date(), -30));
  const done = data.revisionReviews.filter((r) => dayKey(new Date(r.reviewedAt)) >= cutoff).length;
  const overdue = Object.values(data.revisionItems).filter((i) => isDue(i, today)).length;
  if (done + overdue === 0) return null;
  return { done, overdue, rate: done / (done + overdue) };
}

export function overview(data) {
  const lessons = MODULES.map((m) => ({ mod: m, s: lessonSummary(m, data) }));
  const solvedSet = new Set();
  const indep = new Set();
  const hints = new Set();
  const afterSol = new Set();
  const attempted = new Set();
  for (const a of data.problemAttempts) {
    if (a.isAssessment) continue;
    attempted.add(a.problemId);
    if (a.status !== 'solved') continue;
    solvedSet.add(a.problemId);
    if (a.independent) indep.add(a.problemId);
    else if (!a.viewedSolution && a.hintsUsed > 0) hints.add(a.problemId);
    else if (a.viewedSolution) afterSol.add(a.problemId);
  }
  // A problem solved independently at least once counts only as independent.
  for (const id of indep) {
    hints.delete(id);
    afterSol.delete(id);
  }
  for (const id of hints) afterSol.delete(id);

  const mastery = MODULES.map((m) => computeMastery(m.topicId, data)).filter(Boolean);
  const exAttempts = data.exerciseAttempts.length;
  const exCorrect = data.exerciseAttempts.filter((a) => a.correct).length;
  const needsRevisionTopics = Object.values(data.revisionItems).filter(
    (i) => i.itemType === 'topic' && (i.rating === 'difficult' || i.rating === 'needs-practice' || i.rating === 'revise-later'),
  ).length;

  return {
    lessonsCompleted: lessons.filter((l) => l.s.completedAt).length,
    lessonsTotal: lessons.length,
    sectionsCompleted: lessons.reduce((n, l) => n + l.s.done, 0),
    sectionsTotal: lessons.reduce((n, l) => n + l.s.total, 0),
    problemsAttempted: attempted.size,
    problemsSolved: solvedSet.size,
    solvedIndependently: indep.size,
    solvedWithHints: hints.size,
    solvedAfterSolution: afterSol.size,
    topicsMastered: mastery.filter((m) => m.status === 'mastered').length,
    topicsNeedingRevision: needsRevisionTopics,
    exerciseAccuracy: exAttempts ? exCorrect / exAttempts : null,
    exerciseAttempts: exAttempts,
    mastery,
    lessons,
  };
}
