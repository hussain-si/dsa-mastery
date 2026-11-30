import { EXERCISE_BY_ID, MODULE_BY_ID, MODULES, PROBLEM_BY_ID, TOPIC_BY_ID } from '../../content/index.js';
import { lessonSummary, passedExerciseIds, attemptedProblemIds, sectionRequirement } from './progress.js';

/** Modules (other than the topic's own) that the topic depends on, directly or indirectly. */
export function prerequisiteModules(topicId) {
  const seen = new Set();
  const out = [];
  const visit = (id) => {
    const t = TOPIC_BY_ID[id];
    if (!t) return;
    for (const p of t.prerequisites) {
      if (seen.has(p)) continue;
      seen.add(p);
      visit(p);
      const pt = TOPIC_BY_ID[p];
      if (pt?.module && MODULE_BY_ID[pt.module] && pt.module !== TOPIC_BY_ID[topicId]?.module) out.push(MODULE_BY_ID[pt.module]);
    }
  };
  visit(topicId);
  return out;
}

export function firstIncompleteSection(mod, data) {
  const done = new Set(data.lessonProgress[mod.id]?.completedSections || []);
  return mod.sections.find((s) => !done.has(s.id)) || mod.sections[mod.sections.length - 1];
}

/**
 * Continue Learning target: the most recently opened unfinished lesson; if
 * none, the first unfinished module in roadmap order.
 */
export function continueTarget(data) {
  const rows = MODULES.map((m) => ({ m, s: lessonSummary(m, data) }));
  const opened = rows
    .filter((r) => r.s.started && !r.s.completedAt)
    .sort((a, b) => String(b.s.lastOpenedAt || '').localeCompare(String(a.s.lastOpenedAt || '')));
  const pick = opened[0] || rows.find((r) => !r.s.completedAt);
  if (!pick) return null;
  const { m, s } = pick;
  const last = s.lastSectionId && !s.completed.has(s.lastSectionId) ? s.lastSectionId : firstIncompleteSection(m, data).id;
  const section = m.sections.find((x) => x.id === last);
  return { mod: m, sectionId: last, sectionTitle: section?.title, started: s.started, summary: s };
}

/** Sections whose requirements are met but which the learner has not finished (for auto-completion). */
export function autoCompletableSections(mod, data) {
  const passed = passedExerciseIds(data);
  const attempted = attemptedProblemIds(data);
  const done = new Set(data.lessonProgress[mod.id]?.completedSections || []);
  return mod.sections.filter((s) => {
    if (done.has(s.id)) return false;
    const r = sectionRequirement(s, data, passed, attempted);
    return r.kind !== 'read' && r.met;
  });
}

const KIND_TEXT = {
  'section-complete': 'Completed section',
  'lesson-complete': 'Completed lesson',
  exercise: 'Answered exercise',
  'problem-solved': 'Solved problem',
  'problem-attempt': 'Attempted problem',
  revision: 'Revised',
  assessment: 'Took assessment',
  note: 'Wrote a note',
  explanation: 'Explained a concept',
  hint: 'Viewed a hint',
  'solution-viewed': 'Viewed a solution',
};

export function describeEvent(e) {
  const verb = KIND_TEXT[e.kind] || e.kind;
  let what = '';
  if (e.kind === 'section-complete') {
    const [lessonId, sectionId] = String(e.refId).split('#');
    const m = MODULE_BY_ID[lessonId];
    what = m ? `${m.title} · ${m.sections.find((s) => s.id === sectionId)?.title || sectionId}` : e.refId;
  } else if (e.kind === 'lesson-complete') what = MODULE_BY_ID[e.refId]?.title || e.refId;
  else if (e.kind === 'exercise') what = EXERCISE_BY_ID[e.refId]?.title || e.refId;
  else if (['problem-solved', 'problem-attempt', 'hint', 'solution-viewed'].includes(e.kind)) what = PROBLEM_BY_ID[e.refId]?.title || e.refId;
  else if (e.kind === 'revision') {
    const [type, id] = String(e.refId).split(':');
    what = type === 'problem' ? PROBLEM_BY_ID[id]?.title || id : TOPIC_BY_ID[id]?.title || id;
  } else if (e.kind === 'assessment' || e.kind === 'explanation') what = TOPIC_BY_ID[e.topicId]?.title || '';
  return { verb, what };
}
