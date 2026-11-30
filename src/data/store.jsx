import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createLocalAdapter } from './adapters/localAdapter.js';
import { createSupabaseAdapter } from './adapters/supabaseAdapter.js';
import { emptyData } from './adapters/emptyData.js';
import { supabase, supabaseConfigured } from './supabaseClient.js';
import { nextSchedule } from './selectors/revision.js';
import { uuid } from '../lib/ids.js';
import { dayKey, nowIso } from '../lib/dates.js';
import { useToast } from '../components/ui/index.jsx';

const DataContext = createContext(null);

const evt = (kind, refId, topicId) => ({ id: uuid(), kind, refId: refId || null, topicId: topicId || null, createdAt: nowIso() });

export function DataProvider({ session, children }) {
  const { notify } = useToast();
  const [forceLocal, setForceLocal] = useState(false);
  const adapter = useMemo(
    () => (supabaseConfigured && !forceLocal ? createSupabaseAdapter(supabase) : createLocalAdapter()),
    [forceLocal],
  );
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const ref = useRef(null);
  const pending = useRef(Promise.resolve());

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setError(null);
    (async () => {
      try {
        await adapter.ensureProfile(session);
        const loaded = await adapter.load(session.profileId);
        if (cancelled) return;
        ref.current = loaded;
        setData(loaded);
        setStatus('ready');
      } catch (e) {
        if (cancelled) return;
        setError(e.message || String(e));
        setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [adapter, session, reloadKey]);

  /**
   * Applies an update to the in-memory data immediately (so the UI responds
   * instantly) and queues the matching persistence writes in order.
   */
  const commit = useCallback(
    (updater, writes) => {
      const prev = ref.current || emptyData();
      const next = updater(prev);
      if (next === prev) return prev;
      ref.current = next;
      setData(next);
      pending.current = pending.current.then(async () => {
        try {
          if (adapter.kind === 'local') {
            await adapter.write('all', null, session.profileId, next);
          } else {
            for (const [op, payload] of writes) await adapter.write(op, payload, session.profileId, next);
          }
        } catch (e) {
          notify(`Not saved: ${e.message}`, 'error', 8000);
        }
      });
      return next;
    },
    [adapter, session.profileId, notify],
  );

  const actions = useMemo(() => {
    const a = {
      /** Remembers the last opened section (for Continue Learning). Does not mark anything complete. */
      openLesson(lessonId, sectionId) {
        const writes = [];
        commit((d) => {
          const p = d.lessonProgress[lessonId] || { lessonId, completedSections: [] };
          const recent = p.lastOpenedAt && Date.now() - new Date(p.lastOpenedAt).getTime() < 5 * 60000;
          if (p.lastSectionId === sectionId && recent) return d;
          const np = { ...p, lastSectionId: sectionId, lastOpenedAt: nowIso() };
          writes.push(['lessonProgress', np]);
          return { ...d, lessonProgress: { ...d.lessonProgress, [lessonId]: np } };
        }, writes);
      },

      completeSection(lessonId, topicId, sectionId, allSectionIds) {
        const writes = [];
        commit((d) => {
          const p = d.lessonProgress[lessonId] || { lessonId, completedSections: [] };
          if (p.completedSections.includes(sectionId)) return d;
          const completedSections = [...p.completedSections, sectionId];
          const allDone = allSectionIds.every((s) => completedSections.includes(s));
          const np = {
            ...p,
            completedSections,
            completedAt: allDone ? p.completedAt || nowIso() : p.completedAt || null,
          };
          const events = [evt('section-complete', `${lessonId}#${sectionId}`, topicId)];
          if (allDone && !p.completedAt) events.push(evt('lesson-complete', lessonId, topicId));
          writes.push(['lessonProgress', np], ...events.map((e) => ['activity', e]));
          return { ...d, lessonProgress: { ...d.lessonProgress, [lessonId]: np }, activity: [...d.activity, ...events] };
        }, writes);
      },

      recordExerciseAttempt({ exerciseId, topicId, lessonId, correct, hintsUsed = 0, answer, context = 'lesson' }) {
        const attempt = { id: uuid(), exerciseId, topicId, lessonId, correct, hintsUsed, answer, context, createdAt: nowIso() };
        const e = evt('exercise', exerciseId, topicId);
        commit(
          (d) => ({ ...d, exerciseAttempts: [...d.exerciseAttempts, attempt], activity: [...d.activity, e] }),
          [
            ['exerciseAttempt', attempt],
            ['activity', e],
          ],
        );
        return attempt;
      },

      recordProblemAttempt(input) {
        const attempt = {
          id: uuid(),
          status: 'attempted',
          verified: false,
          hintsUsed: 0,
          viewedSolution: false,
          isRevision: false,
          isAssessment: false,
          ...input,
          independent: input.status === 'solved' && !input.viewedSolution && !(input.hintsUsed > 0),
          createdAt: nowIso(),
        };
        const e = evt(attempt.status === 'solved' ? 'problem-solved' : 'problem-attempt', attempt.problemId, attempt.topicId);
        commit(
          (d) => ({ ...d, problemAttempts: [...d.problemAttempts, attempt], activity: [...d.activity, e] }),
          [
            ['problemAttempt', attempt],
            ['activity', e],
          ],
        );
        return attempt;
      },

      saveCode(problemId, language, code) {
        const rec = { problemId, language, code, updatedAt: nowIso() };
        commit((d) => ({ ...d, savedCode: { ...d.savedCode, [`${problemId}:${language}`]: rec } }), [['savedCode', rec]]);
      },

      saveSnippet(snippet) {
        const rec = { createdAt: nowIso(), ...snippet, id: snippet.id || uuid(), updatedAt: nowIso() };
        commit(
          (d) => ({ ...d, snippets: [rec, ...d.snippets.filter((s) => s.id !== rec.id)] }),
          [['snippet', rec]],
        );
        return rec;
      },

      deleteSnippet(id) {
        commit((d) => ({ ...d, snippets: d.snippets.filter((s) => s.id !== id) }), [['snippetDelete', { id }]]);
      },

      saveNote(note) {
        const isNew = !note.id;
        const rec = { createdAt: nowIso(), topicId: null, problemId: null, ...note, id: note.id || uuid(), updatedAt: nowIso() };
        const writes = [['note', rec]];
        const events = [];
        if (isNew) {
          const e = evt('note', rec.id, rec.topicId);
          events.push(e);
          writes.push(['activity', e]);
        }
        commit(
          (d) => ({ ...d, notes: [rec, ...d.notes.filter((n) => n.id !== rec.id)], activity: [...d.activity, ...events] }),
          writes,
        );
        return rec;
      },

      deleteNote(id) {
        commit((d) => ({ ...d, notes: d.notes.filter((n) => n.id !== id) }), [['noteDelete', { id }]]);
      },

      toggleBookmark(itemType, itemId) {
        const writes = [];
        commit((d) => {
          const exists = d.bookmarks.some((b) => b.itemType === itemType && b.itemId === itemId);
          if (exists) {
            writes.push(['bookmarkRemove', { itemType, itemId }]);
            return { ...d, bookmarks: d.bookmarks.filter((b) => !(b.itemType === itemType && b.itemId === itemId)) };
          }
          const b = { itemType, itemId, createdAt: nowIso() };
          writes.push(['bookmarkAdd', b]);
          return { ...d, bookmarks: [b, ...d.bookmarks] };
        }, writes);
      },

      /**
       * Rates a topic or problem for revision and schedules the next review.
       * When `isReview` is true, the rating also counts as a completed review.
       */
      rateItem(itemType, itemId, rating, { isReview = false, solvedWithoutSolution = null, topicId = null } = {}) {
        const writes = [];
        commit((d) => {
          const key = `${itemType}:${itemId}`;
          const prev = d.revisionItems[key];
          const sched = nextSchedule(prev, rating, dayKey());
          const item = {
            id: prev?.id || uuid(),
            itemType,
            itemId,
            rating,
            reviewCount: (prev?.reviewCount || 0) + (isReview ? 1 : 0),
            lastReviewedAt: isReview ? nowIso() : prev?.lastReviewedAt || null,
            createdAt: prev?.createdAt || nowIso(),
            ...sched,
          };
          writes.push(['revisionItem', item]);
          let reviews = d.revisionReviews;
          let activity = d.activity;
          if (isReview) {
            const r = {
              id: uuid(),
              revisionItemId: item.id,
              itemType,
              itemId,
              rating,
              solvedWithoutSolution,
              dueDate: prev?.dueDate || null,
              reviewedAt: nowIso(),
            };
            const e = evt('revision', key, topicId);
            reviews = [...reviews, r];
            activity = [...activity, e];
            writes.push(['revisionReview', r], ['activity', e]);
          }
          return { ...d, revisionItems: { ...d.revisionItems, [key]: item }, revisionReviews: reviews, activity };
        }, writes);
      },

      removeRevisionItem(itemType, itemId) {
        const writes = [];
        commit((d) => {
          const key = `${itemType}:${itemId}`;
          const item = d.revisionItems[key];
          if (!item) return d;
          writes.push(['revisionItemDelete', { id: item.id }]);
          const rest = { ...d.revisionItems };
          delete rest[key];
          return { ...d, revisionItems: rest, revisionReviews: d.revisionReviews.filter((r) => r.revisionItemId !== item.id) };
        }, writes);
      },

      saveExplanation(topicId, text) {
        const writes = [];
        commit((d) => {
          const prev = d.topicProgress[topicId] || { topicId, masteryStatus: 'learning', criteria: {} };
          const tp = { ...prev, explanation: text, explanationUpdatedAt: nowIso(), updatedAt: nowIso() };
          const e = evt('explanation', topicId, topicId);
          writes.push(['topicProgress', tp], ['activity', e]);
          return { ...d, topicProgress: { ...d.topicProgress, [topicId]: tp }, activity: [...d.activity, e] };
        }, writes);
      },

      syncTopicStatus(topicId, masteryStatus, criteria) {
        const writes = [];
        commit((d) => {
          const prev = d.topicProgress[topicId];
          const same =
            prev && prev.masteryStatus === masteryStatus && JSON.stringify(prev.criteria || {}) === JSON.stringify(criteria);
          if (same) return d;
          const tp = { topicId, explanation: null, ...prev, masteryStatus, criteria, updatedAt: nowIso() };
          writes.push(['topicProgress', tp]);
          return { ...d, topicProgress: { ...d.topicProgress, [topicId]: tp } };
        }, writes);
      },

      saveAssessment({ topicId, scores, passed, details }) {
        const rec = { id: uuid(), topicId, scores, passed, details, createdAt: nowIso() };
        const e = evt('assessment', rec.id, topicId);
        commit(
          (d) => ({ ...d, assessments: [...d.assessments, rec], activity: [...d.activity, e] }),
          [
            ['assessment', rec],
            ['activity', e],
          ],
        );
        return rec;
      },

      /** Records learning events such as viewing a hint or a solution. */
      logActivity(kind, refId, topicId) {
        const e = evt(kind, refId, topicId);
        commit((d) => ({ ...d, activity: [...d.activity, e] }), [['activity', e]]);
      },

      resetAll() {
        commit(() => emptyData(), [['reset', null]]);
      },
    };
    return a;
  }, [commit]);

  const value = useMemo(
    () => ({
      data,
      status,
      error,
      backend: adapter.kind,
      backendLabel: adapter.label,
      session,
      actions,
      retry: () => setReloadKey((k) => k + 1),
      useLocalFallback: () => setForceLocal(true),
      forceLocal,
    }),
    [data, status, error, adapter, session, actions, forceLocal],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
