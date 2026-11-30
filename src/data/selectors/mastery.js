import { ASSESSMENT_BY_TOPIC, moduleForTopic, problemsForTopic } from '../../content/index.js';
import { keywordCoverage } from '../../lib/text.js';
import { lessonSummary, passedExerciseIds } from './progress.js';

export const MASTERY_STATUS = {
  'not-started': { label: 'Not started', tone: 'neutral' },
  learning: { label: 'Learning', tone: 'info' },
  practicing: { label: 'Practising', tone: 'warning' },
  'assessment-ready': { label: 'Ready for assessment', tone: 'purple' },
  mastered: { label: 'Mastered', tone: 'success' },
};

const THRESHOLD = 0.7;

export function latestAssessment(data, topicId) {
  const list = data.assessments.filter((a) => a.topicId === topicId);
  return list[list.length - 1] || null;
}

/**
 * Mastery is evidence-based. A topic is "mastered" only when every criterion
 * is met; opening lessons or viewing solutions never satisfies a criterion.
 */
export function computeMastery(topicId, data) {
  const mod = moduleForTopic(topicId);
  if (!mod) return null;
  const passed = passedExerciseIds(data);
  const lesson = lessonSummary(mod, data);
  const tp = data.topicProgress[topicId];
  const coverage = keywordCoverage(tp?.explanation || '', mod.keyIdeas || []);

  const basicEx = mod.exercises.filter((e) => e.level === 'basic');
  const basicPassed = basicEx.filter((e) => passed.has(e.id)).length;

  const problems = problemsForTopic(topicId);
  const solvedIndependently = (level) =>
    problems.some(
      (p) => p.level === level && data.problemAttempts.some((a) => a.problemId === p.id && a.status === 'solved' && a.independent),
    );
  const indepBasic = solvedIndependently('basic');
  const indepInter = solvedIndependently('intermediate');

  const assessment = latestAssessment(data, topicId);
  const sc = assessment?.scores || {};
  const hasAssessment = Boolean(ASSESSMENT_BY_TOPIC[topicId]);

  const criteria = [
    {
      id: 'explain',
      label: 'Explain the concept in your own words',
      met: coverage.ratio >= 0.6 && (tp?.explanation || '').trim().length >= 60,
      detail: tp?.explanation ? `${coverage.met}/${coverage.total} key ideas mentioned` : 'Write an explanation in the Summary section',
    },
    {
      id: 'basics',
      label: 'Implement the basic operations',
      met: basicEx.length > 0 && basicPassed === basicEx.length,
      detail: `${basicPassed}/${basicEx.length} basic exercises correct`,
    },
    {
      id: 'independent',
      label: 'Solve basic and intermediate problems independently',
      met: indepBasic && indepInter,
      detail: `Basic: ${indepBasic ? 'yes' : 'no'} · Intermediate: ${indepInter ? 'yes' : 'no'} (no hints, no solution)`,
    },
    {
      id: 'pattern',
      label: 'Recognise when the pattern applies',
      met: (sc.pattern ?? 0) >= THRESHOLD,
      detail: assessment ? `Assessment: ${Math.round((sc.pattern ?? 0) * 100)}%` : 'Measured in the final assessment',
    },
    {
      id: 'unfamiliar',
      label: 'Solve an unfamiliar problem',
      met: (sc.implementation ?? 0) >= 1,
      detail: assessment ? (sc.implementation >= 1 ? 'Unseen problem solved' : 'Unseen problem not solved') : 'Measured in the final assessment',
    },
    {
      id: 'why',
      label: 'Explain why your solution works',
      met: (sc.explain ?? 0) >= 0.6,
      detail: assessment ? `Assessment: ${Math.round((sc.explain ?? 0) * 100)}% key ideas` : 'Measured in the final assessment',
    },
    {
      id: 'edge',
      label: 'Handle edge cases',
      met: (sc.edge ?? 0) >= THRESHOLD,
      detail: assessment ? `Assessment: ${Math.round((sc.edge ?? 0) * 100)}%` : 'Measured in the final assessment',
    },
    {
      id: 'complexity',
      label: 'Analyse time and space complexity',
      met: (sc.complexity ?? 0) >= THRESHOLD,
      detail: assessment ? `Assessment: ${Math.round((sc.complexity ?? 0) * 100)}%` : 'Measured in the final assessment',
    },
  ];

  const met = Object.fromEntries(criteria.map((c) => [c.id, c.met]));
  const anyActivity =
    lesson.done > 0 ||
    data.exerciseAttempts.some((a) => a.topicId === topicId) ||
    data.problemAttempts.some((a) => a.topicId === topicId);

  let status = 'not-started';
  if (criteria.every((c) => c.met)) status = 'mastered';
  else if (lesson.completedAt && met.explain && met.basics && met.independent) status = 'assessment-ready';
  else if (lesson.completedAt) status = 'practicing';
  else if (anyActivity) status = 'learning';

  return {
    topicId,
    status,
    criteria,
    met,
    metCount: criteria.filter((c) => c.met).length,
    lesson,
    assessment,
    hasAssessment,
    coverage,
  };
}
