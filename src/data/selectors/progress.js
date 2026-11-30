// Derived progress. Everything here is computed from recorded activity:
// opening a page never counts as progress.

export function passedExerciseIds(data) {
  const s = new Set();
  for (const a of data.exerciseAttempts) if (a.correct) s.add(a.exerciseId);
  return s;
}

export function exerciseHistory(data, exerciseId) {
  const attempts = data.exerciseAttempts.filter((a) => a.exerciseId === exerciseId);
  const firstCorrectIdx = attempts.findIndex((a) => a.correct);
  return {
    attempts: attempts.length,
    passed: firstCorrectIdx !== -1,
    firstTry: attempts.length > 0 && attempts[0].correct,
    wrongBeforePass: firstCorrectIdx === -1 ? attempts.length : firstCorrectIdx,
  };
}

/** Problem ids that have at least one submitted attempt (solved or gave up). */
export function attemptedProblemIds(data) {
  return new Set(data.problemAttempts.map((a) => a.problemId));
}

export function problemStats(data, problemId) {
  const list = data.problemAttempts.filter((a) => a.problemId === problemId);
  const solved = list.filter((a) => a.status === 'solved');
  return {
    attempts: list.length,
    solved: solved.length > 0,
    independent: solved.some((a) => a.independent),
    withHints: solved.some((a) => !a.viewedSolution && a.hintsUsed > 0),
    afterSolution: solved.some((a) => a.viewedSolution),
    verified: solved.some((a) => a.verified),
    revisionSolvedClean: list.some((a) => a.isRevision && a.status === 'solved' && !a.viewedSolution),
    last: list[list.length - 1] || null,
  };
}

export function problemStatusLabel(stats) {
  if (!stats.attempts) return { label: 'Not attempted', tone: 'neutral' };
  if (stats.independent) return { label: 'Solved independently', tone: 'success' };
  if (stats.withHints) return { label: 'Solved with hints', tone: 'info' };
  if (stats.afterSolution) return { label: 'Solved after solution', tone: 'warning' };
  return { label: 'Attempted', tone: 'warning' };
}

/**
 * A section is complete only when the learner has explicitly finished it:
 * - reading sections: "Mark as understood"
 * - exercise sections: every required exercise answered correctly
 * - practice sections: enough listed problems submitted
 */
export function sectionRequirement(section, data, passed, attempted) {
  if (section.exercises?.length) {
    const done = section.exercises.filter((id) => passed.has(id)).length;
    return { kind: 'exercises', done, total: section.exercises.length, met: done === section.exercises.length };
  }
  if (section.problems?.length) {
    const need = section.requireAttempts || Math.min(2, section.problems.length);
    const done = section.problems.filter((id) => attempted.has(id)).length;
    return { kind: 'problems', done: Math.min(done, need), total: need, met: done >= need };
  }
  return { kind: 'read', done: 0, total: 1, met: false };
}

export function lessonSummary(mod, data) {
  const lp = data.lessonProgress[mod.id];
  const completed = new Set(lp?.completedSections || []);
  const total = mod.sections.length;
  const done = mod.sections.filter((s) => completed.has(s.id)).length;
  return {
    done,
    total,
    pct: total ? Math.round((done / total) * 100) : 0,
    completed,
    completedAt: lp?.completedAt || null,
    lastSectionId: lp?.lastSectionId || null,
    lastOpenedAt: lp?.lastOpenedAt || null,
    started: Boolean(lp),
  };
}

/**
 * Adaptive signal for a topic based on first-try accuracy and hint usage.
 * Needs at least 4 distinct exercises before it changes from "normal".
 */
export function topicPerformance(data, topicId) {
  const byEx = new Map();
  for (const a of data.exerciseAttempts) {
    if (a.topicId !== topicId) continue;
    if (!byEx.has(a.exerciseId)) byEx.set(a.exerciseId, []);
    byEx.get(a.exerciseId).push(a);
  }
  const exercises = byEx.size;
  let firstTry = 0;
  let hints = 0;
  for (const list of byEx.values()) {
    if (list[0].correct) firstTry++;
    hints += Math.max(...list.map((a) => a.hintsUsed || 0));
  }
  const accuracy = exercises ? firstTry / exercises : 0;
  const avgHints = exercises ? hints / exercises : 0;
  let mode = 'normal';
  if (exercises >= 4 && accuracy >= 0.8 && avgHints < 0.5) mode = 'strong';
  else if (exercises >= 4 && accuracy < 0.5) mode = 'struggling';
  return { exercises, accuracy, avgHints, mode };
}
