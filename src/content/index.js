// Content registry: the single place the app reads lesson, exercise, problem
// and assessment content from. Content files are plain data (no React), so
// they can also be imported by Node scripts (validation and seed generation).

import { STAGES, TOPICS, TOPIC_BY_ID, orderedTopics, dependents } from './roadmap.js';

import assessmentList from './assessments/index.js';

// Every file in ./modules and ./problems is picked up automatically, so adding
// a module is a matter of dropping in a new content file.
const moduleFiles = import.meta.glob('./modules/*.js', { eager: true });
const problemFiles = import.meta.glob('./problems/*.js', { eager: true });

export { STAGES, TOPICS, TOPIC_BY_ID, orderedTopics, dependents };

const topicOrder = orderedTopics().map((t) => t.id);
const rank = (topicId) => {
  const i = topicOrder.indexOf(topicId);
  return i === -1 ? 999 : i;
};

export const MODULES = Object.values(moduleFiles)
  .map((m) => m.default)
  .sort((a, b) => rank(a.topicId) - rank(b.topicId));
export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]));

const LEVEL_RANK = { basic: 0, intermediate: 1, advanced: 2 };
export const PROBLEMS = Object.values(problemFiles)
  .flatMap((m) => m.default)
  .sort((a, b) => rank(a.topicId) - rank(b.topicId) || LEVEL_RANK[a.level] - LEVEL_RANK[b.level]);
export const PROBLEM_BY_ID = Object.fromEntries(PROBLEMS.map((p) => [p.id, p]));

/** Exercises with their owning module attached. */
export const EXERCISES = MODULES.flatMap((m) => m.exercises.map((e) => ({ ...e, lessonId: m.id, topicId: m.topicId })));
export const EXERCISE_BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export const ASSESSMENTS = assessmentList;
export const ASSESSMENT_BY_TOPIC = Object.fromEntries(assessmentList.map((a) => [a.topicId, a]));

export const STEP_LABELS = {
  concept: 'Concept',
  why: 'Why it matters',
  java: 'Java operations',
  examples: 'Examples',
  dryrun: 'Dry run',
  guided: 'Guided exercises',
  pattern: 'Patterns',
  solutions: 'Multiple solutions',
  practice: 'Independent practice',
  summary: 'Summary',
};

export const EXERCISE_TYPE_LABELS = {
  predict: 'Predict the Output',
  fill: 'Fill in the Blanks',
  bug: 'Find the Bug',
  trace: 'Dry Run',
  choose: 'Choose the Next Step',
  implement: 'Implement the Logic',
  optimize: 'Optimize the Solution',
  compare: 'Compare Approaches',
  mcq: 'Concept Check',
};

export const LEVELS = ['basic', 'intermediate', 'advanced'];

export function moduleForTopic(topicId) {
  const t = TOPIC_BY_ID[topicId];
  return t?.module ? MODULE_BY_ID[t.module] : null;
}

/** Practice problems for a topic: problems owned by the topic plus those its module lists. Assessment-only problems excluded. */
export function problemsForTopic(topicId, { includeAssessment = false } = {}) {
  const mod = moduleForTopic(topicId);
  const listed = new Set(mod ? mod.sections.flatMap((s) => s.problems || []) : []);
  return PROBLEMS.filter((p) => (p.topicId === topicId || listed.has(p.id)) && (includeAssessment || !p.assessmentOnly));
}

export function sectionIds(mod) {
  return mod.sections.map((s) => s.id);
}

/** Java starter code generated from a signature unless a problem supplies its own. */
export function javaStarter(problem) {
  const ws = problem.workspace || {};
  if (ws.javaStarter) return ws.javaStarter;
  const sig = ws.javaSignature || 'public void solve()';
  return `import java.util.*;\n\nclass Solution {\n    ${sig} {\n        // Write your solution here\n        \n    }\n}\n`;
}

export function jsStarter(problem) {
  const js = problem.workspace?.js;
  if (!js) return '';
  if (js.starter) return js.starter;
  return `function ${js.fn}(${(js.params || []).join(', ')}) {\n  // Write the same logic in JavaScript to run the tests\n  \n}\n`;
}

export function searchContent(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out = [];
  for (const m of MODULES) {
    if (m.title.toLowerCase().includes(q)) out.push({ kind: 'lesson', id: m.id, title: m.title, to: `/learn/${m.id}` });
    for (const s of m.sections) {
      if (s.title.toLowerCase().includes(q)) out.push({ kind: 'section', id: `${m.id}#${s.id}`, title: `${m.title} · ${s.title}`, to: `/learn/${m.id}?section=${s.id}` });
    }
  }
  for (const p of PROBLEMS) {
    if (p.assessmentOnly) continue;
    if (p.title.toLowerCase().includes(q) || p.patterns.some((x) => x.includes(q))) out.push({ kind: 'problem', id: p.id, title: p.title, to: `/practice/${p.id}` });
  }
  return out.slice(0, 12);
}
