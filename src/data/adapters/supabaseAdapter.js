import { emptyData } from './emptyData.js';

// Supabase persistence. Each store operation maps to one table write.
// Column names are snake_case in Postgres and camelCase in the app.

const USER_TABLES = [
  'revision_reviews',
  'revision_items',
  'exercise_attempts',
  'problem_attempts',
  'saved_solutions',
  'playground_snippets',
  'notes',
  'bookmarks',
  'lesson_progress',
  'topic_progress',
  'mastery_assessments',
  'activity_events',
];

const map = {
  lessonProgress: {
    toRow: (p, pid) => ({
      profile_id: pid,
      lesson_id: p.lessonId,
      completed_sections: p.completedSections || [],
      last_section_id: p.lastSectionId || null,
      last_opened_at: p.lastOpenedAt || null,
      completed_at: p.completedAt || null,
    }),
    fromRow: (r) => ({
      lessonId: r.lesson_id,
      completedSections: r.completed_sections || [],
      lastSectionId: r.last_section_id,
      lastOpenedAt: r.last_opened_at,
      completedAt: r.completed_at,
    }),
  },
  exerciseAttempt: {
    toRow: (a, pid) => ({
      id: a.id,
      profile_id: pid,
      exercise_id: a.exerciseId,
      topic_id: a.topicId,
      lesson_id: a.lessonId || null,
      is_correct: a.correct,
      hints_used: a.hintsUsed || 0,
      answer: a.answer ?? null,
      context: a.context || 'lesson',
      created_at: a.createdAt,
    }),
    fromRow: (r) => ({
      id: r.id,
      exerciseId: r.exercise_id,
      topicId: r.topic_id,
      lessonId: r.lesson_id,
      correct: r.is_correct,
      hintsUsed: r.hints_used,
      answer: r.answer,
      context: r.context,
      createdAt: r.created_at,
    }),
  },
  problemAttempt: {
    toRow: (a, pid) => ({
      id: a.id,
      profile_id: pid,
      problem_id: a.problemId,
      topic_id: a.topicId,
      status: a.status,
      verified: a.verified,
      language: a.language,
      hints_used: a.hintsUsed || 0,
      viewed_solution: a.viewedSolution,
      solved_independently: a.independent,
      is_revision: a.isRevision || false,
      is_assessment: a.isAssessment || false,
      duration_seconds: a.durationSec || null,
      code: a.code || null,
      created_at: a.createdAt,
    }),
    fromRow: (r) => ({
      id: r.id,
      problemId: r.problem_id,
      topicId: r.topic_id,
      status: r.status,
      verified: r.verified,
      language: r.language,
      hintsUsed: r.hints_used,
      viewedSolution: r.viewed_solution,
      independent: r.solved_independently,
      isRevision: r.is_revision,
      isAssessment: r.is_assessment,
      durationSec: r.duration_seconds,
      code: r.code,
      createdAt: r.created_at,
    }),
  },
  savedCode: {
    toRow: (s, pid) => ({ profile_id: pid, problem_id: s.problemId, language: s.language, code: s.code, updated_at: s.updatedAt }),
    fromRow: (r) => ({ problemId: r.problem_id, language: r.language, code: r.code, updatedAt: r.updated_at }),
  },
  snippet: {
    toRow: (s, pid) => ({
      id: s.id,
      profile_id: pid,
      title: s.title,
      language: s.language,
      code: s.code,
      created_at: s.createdAt,
      updated_at: s.updatedAt,
    }),
    fromRow: (r) => ({ id: r.id, title: r.title, language: r.language, code: r.code, createdAt: r.created_at, updatedAt: r.updated_at }),
  },
  note: {
    toRow: (n, pid) => ({
      id: n.id,
      profile_id: pid,
      title: n.title,
      body: n.body,
      topic_id: n.topicId || null,
      problem_id: n.problemId || null,
      created_at: n.createdAt,
      updated_at: n.updatedAt,
    }),
    fromRow: (r) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      topicId: r.topic_id,
      problemId: r.problem_id,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
  },
  bookmark: {
    toRow: (b, pid) => ({ profile_id: pid, item_type: b.itemType, item_id: b.itemId, created_at: b.createdAt }),
    fromRow: (r) => ({ itemType: r.item_type, itemId: r.item_id, createdAt: r.created_at }),
  },
  revisionItem: {
    toRow: (i, pid) => ({
      id: i.id,
      profile_id: pid,
      item_type: i.itemType,
      item_id: i.itemId,
      rating: i.rating,
      interval_days: i.intervalDays,
      due_date: i.dueDate,
      review_count: i.reviewCount,
      lapses: i.lapses,
      last_reviewed_at: i.lastReviewedAt || null,
      created_at: i.createdAt,
    }),
    fromRow: (r) => ({
      id: r.id,
      itemType: r.item_type,
      itemId: r.item_id,
      rating: r.rating,
      intervalDays: r.interval_days,
      dueDate: r.due_date,
      reviewCount: r.review_count,
      lapses: r.lapses,
      lastReviewedAt: r.last_reviewed_at,
      createdAt: r.created_at,
    }),
  },
  revisionReview: {
    toRow: (v, pid) => ({
      id: v.id,
      profile_id: pid,
      revision_item_id: v.revisionItemId,
      item_type: v.itemType,
      item_id: v.itemId,
      rating: v.rating,
      solved_without_solution: v.solvedWithoutSolution ?? null,
      due_date: v.dueDate || null,
      reviewed_at: v.reviewedAt,
    }),
    fromRow: (r) => ({
      id: r.id,
      revisionItemId: r.revision_item_id,
      itemType: r.item_type,
      itemId: r.item_id,
      rating: r.rating,
      solvedWithoutSolution: r.solved_without_solution,
      dueDate: r.due_date,
      reviewedAt: r.reviewed_at,
    }),
  },
  topicProgress: {
    toRow: (t, pid) => ({
      profile_id: pid,
      topic_id: t.topicId,
      mastery_status: t.masteryStatus || 'not-started',
      criteria: t.criteria || {},
      explanation: t.explanation || null,
      explanation_updated_at: t.explanationUpdatedAt || null,
    }),
    fromRow: (r) => ({
      topicId: r.topic_id,
      masteryStatus: r.mastery_status,
      criteria: r.criteria,
      explanation: r.explanation,
      explanationUpdatedAt: r.explanation_updated_at,
      updatedAt: r.updated_at,
    }),
  },
  assessment: {
    toRow: (a, pid) => ({
      id: a.id,
      profile_id: pid,
      topic_id: a.topicId,
      scores: a.scores,
      passed: a.passed,
      details: a.details || {},
      created_at: a.createdAt,
    }),
    fromRow: (r) => ({ id: r.id, topicId: r.topic_id, scores: r.scores, passed: r.passed, details: r.details, createdAt: r.created_at }),
  },
  activity: {
    toRow: (e, pid) => ({ id: e.id, profile_id: pid, kind: e.kind, ref_id: e.refId || null, topic_id: e.topicId || null, created_at: e.createdAt }),
    fromRow: (r) => ({ id: r.id, kind: r.kind, refId: r.ref_id, topicId: r.topic_id, createdAt: r.created_at }),
  },
};

function check({ error }, what) {
  if (error) {
    const hint =
      error.code === '23503'
        ? ' (foreign key: content ids are missing in the database; run supabase/seed.sql again after changing content)'
        : error.code === '42501'
          ? ' (blocked by Row Level Security; run supabase/schema.sql to create the policies)'
          : error.code === '42P01'
            ? ' (table missing; run supabase/schema.sql)'
            : '';
    throw new Error(`${what}: ${error.message}${hint}`);
  }
}

export function createSupabaseAdapter(client) {
  const sb = client;
  return {
    kind: 'supabase',
    label: 'Supabase',

    async ensureProfile(profile) {
      check(
        await sb.from('profiles').upsert({ id: profile.profileId, display_name: profile.displayName }, { onConflict: 'id' }),
        'Saving profile',
      );
    },

    async load(profileId) {
      const q = (table) => sb.from(table).select('*').eq('profile_id', profileId);
      const [lp, ea, pa, ss, sn, no, bm, ri, rr, tp, ma, ae] = await Promise.all([
        q('lesson_progress'),
        q('exercise_attempts').order('created_at'),
        q('problem_attempts').order('created_at'),
        q('saved_solutions'),
        q('playground_snippets').order('updated_at', { ascending: false }),
        q('notes').order('updated_at', { ascending: false }),
        q('bookmarks'),
        q('revision_items'),
        q('revision_reviews').order('reviewed_at'),
        q('topic_progress'),
        q('mastery_assessments').order('created_at'),
        q('activity_events').order('created_at'),
      ]);
      [lp, ea, pa, ss, sn, no, bm, ri, rr, tp, ma, ae].forEach((r) => check(r, 'Loading progress'));

      const data = emptyData();
      for (const r of lp.data) data.lessonProgress[r.lesson_id] = map.lessonProgress.fromRow(r);
      data.exerciseAttempts = ea.data.map(map.exerciseAttempt.fromRow);
      data.problemAttempts = pa.data.map(map.problemAttempt.fromRow);
      for (const r of ss.data) data.savedCode[`${r.problem_id}:${r.language}`] = map.savedCode.fromRow(r);
      data.snippets = sn.data.map(map.snippet.fromRow);
      data.notes = no.data.map(map.note.fromRow);
      data.bookmarks = bm.data.map(map.bookmark.fromRow);
      for (const r of ri.data) data.revisionItems[`${r.item_type}:${r.item_id}`] = map.revisionItem.fromRow(r);
      data.revisionReviews = rr.data.map(map.revisionReview.fromRow);
      for (const r of tp.data) data.topicProgress[r.topic_id] = map.topicProgress.fromRow(r);
      data.assessments = ma.data.map(map.assessment.fromRow);
      data.activity = ae.data.map(map.activity.fromRow);
      return data;
    },

    async write(op, payload, profileId) {
      const pid = profileId;
      switch (op) {
        case 'lessonProgress':
          return check(
            await sb.from('lesson_progress').upsert(map.lessonProgress.toRow(payload, pid), { onConflict: 'profile_id,lesson_id' }),
            'Saving lesson progress',
          );
        case 'exerciseAttempt':
          return check(await sb.from('exercise_attempts').insert(map.exerciseAttempt.toRow(payload, pid)), 'Saving exercise attempt');
        case 'problemAttempt':
          return check(await sb.from('problem_attempts').insert(map.problemAttempt.toRow(payload, pid)), 'Saving problem attempt');
        case 'savedCode':
          return check(
            await sb.from('saved_solutions').upsert(map.savedCode.toRow(payload, pid), { onConflict: 'profile_id,problem_id,language' }),
            'Saving code',
          );
        case 'snippet':
          return check(await sb.from('playground_snippets').upsert(map.snippet.toRow(payload, pid), { onConflict: 'id' }), 'Saving snippet');
        case 'snippetDelete':
          return check(await sb.from('playground_snippets').delete().eq('profile_id', pid).eq('id', payload.id), 'Deleting snippet');
        case 'note':
          return check(await sb.from('notes').upsert(map.note.toRow(payload, pid), { onConflict: 'id' }), 'Saving note');
        case 'noteDelete':
          return check(await sb.from('notes').delete().eq('profile_id', pid).eq('id', payload.id), 'Deleting note');
        case 'bookmarkAdd':
          return check(
            await sb.from('bookmarks').upsert(map.bookmark.toRow(payload, pid), { onConflict: 'profile_id,item_type,item_id' }),
            'Saving bookmark',
          );
        case 'bookmarkRemove':
          return check(
            await sb.from('bookmarks').delete().eq('profile_id', pid).eq('item_type', payload.itemType).eq('item_id', payload.itemId),
            'Removing bookmark',
          );
        case 'revisionItem':
          return check(
            await sb.from('revision_items').upsert(map.revisionItem.toRow(payload, pid), { onConflict: 'profile_id,item_type,item_id' }),
            'Saving revision schedule',
          );
        case 'revisionItemDelete':
          return check(await sb.from('revision_items').delete().eq('profile_id', pid).eq('id', payload.id), 'Removing revision item');
        case 'revisionReview':
          return check(await sb.from('revision_reviews').insert(map.revisionReview.toRow(payload, pid)), 'Saving revision review');
        case 'topicProgress':
          return check(
            await sb.from('topic_progress').upsert(map.topicProgress.toRow(payload, pid), { onConflict: 'profile_id,topic_id' }),
            'Saving topic progress',
          );
        case 'assessment':
          return check(await sb.from('mastery_assessments').insert(map.assessment.toRow(payload, pid)), 'Saving assessment');
        case 'activity':
          return check(await sb.from('activity_events').insert(map.activity.toRow(payload, pid)), 'Saving activity');
        case 'reset':
          for (const t of USER_TABLES) {
            check(await sb.from(t).delete().eq('profile_id', pid), `Clearing ${t}`);
          }
          return undefined;
        default:
          throw new Error(`Unknown operation ${op}`);
      }
    },
  };
}
