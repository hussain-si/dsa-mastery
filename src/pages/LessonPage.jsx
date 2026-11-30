import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { useSettings } from '../data/settings.jsx';
import { MODULE_BY_ID, STEP_LABELS, TOPIC_BY_ID, problemsForTopic, sectionIds, LEVELS } from '../content/index.js';
import { attemptedProblemIds, lessonSummary, passedExerciseIds, problemStats, sectionRequirement, topicPerformance } from '../data/selectors/progress.js';
import { computeMastery, MASTERY_STATUS } from '../data/selectors/mastery.js';
import { autoCompletableSections, prerequisiteModules } from '../data/selectors/recommend.js';
import Blocks from '../components/lesson/Blocks.jsx';
import { Badge, Callout, EmptyState, LevelBadge, ProgressBar, Rich } from '../components/ui/index.jsx';
import { RATING_BY_ID } from '../data/selectors/revision.js';
import { formatDay } from '../lib/dates.js';

function Outline({ mod, activeId, completed, reqs, onSelect, summary }) {
  return (
    <nav className="lesson-outline card card-tight" aria-label="Lesson outline">
      <div className="small bold mb-2">{mod.title}</div>
      <ProgressBar value={summary.done} max={summary.total} tone={summary.completedAt ? 'success' : ''} label="Lesson progress" />
      <div className="xsmall muted mt-1 mb-2">
        {summary.done}/{summary.total} sections complete
      </div>
      <select className="select outline-select" value={activeId} onChange={(e) => onSelect(e.target.value)} aria-label="Jump to section">
        {mod.sections.map((s, i) => (
          <option key={s.id} value={s.id}>
            {String.fromCharCode(65 + i)}. {s.title}
            {completed.has(s.id) ? ' ✓' : ''}
          </option>
        ))}
      </select>
      <ul className="outline-list">
        {mod.sections.map((s, i) => {
          const done = completed.has(s.id);
          const partial = !done && reqs[s.id]?.done > 0;
          return (
            <li key={s.id}>
              <button type="button" className={`outline-item ${s.id === activeId ? 'active' : ''}`} onClick={() => onSelect(s.id)} aria-current={s.id === activeId ? 'step' : undefined}>
                <span className="outline-step">{String.fromCharCode(65 + i)}</span>
                <span className="grow">{s.title}</span>
                <span className={`dot ${done ? 'done' : partial ? 'partial' : s.id === activeId ? 'current' : ''}`} aria-label={done ? 'complete' : 'not complete'} />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function AdaptivePanel({ perf, hintMode }) {
  if (perf.exercises < 4) {
    return (
      <div className="small muted">
        Answer at least 4 exercises and this panel adapts: hints and difficulty adjust to how you are doing ({perf.exercises}/4 so far).
      </div>
    );
  }
  const pct = Math.round(perf.accuracy * 100);
  if (perf.mode === 'strong') {
    return (
      <div className="small">
        <Badge tone="success">Strong</Badge> {pct}% first-try accuracy, few hints.
        {hintMode === 'adaptive' && ' Challenge mode is on: hints stay hidden until you make a mistake.'} Move on to the intermediate and advanced problems.
      </div>
    );
  }
  if (perf.mode === 'struggling') {
    return (
      <div className="small">
        <Badge tone="warning">Needs support</Badge> {pct}% first-try accuracy. Use <strong>Explain differently</strong> on the concept sections, re-run the
        dry run step by step, and redo the basic exercises before the problems. Hints are offered after your first mistake.
      </div>
    );
  }
  return (
    <div className="small">
      <Badge tone="info">On track</Badge> {pct}% first-try accuracy · {perf.avgHints.toFixed(1)} hints per exercise.
    </div>
  );
}

export default function LessonPage() {
  const { topicId } = useParams();
  const mod = MODULE_BY_ID[topicId];
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { data, actions } = useData();
  const { settings } = useSettings();
  usePageTitle(mod ? mod.title : 'Lesson not found');

  const sectionId = params.get('section') && mod?.sections.some((s) => s.id === params.get('section')) ? params.get('section') : mod?.sections[0].id;
  const [alt, setAlt] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (mod && sectionId) actions.openLesson(mod.id, sectionId);
    setAlt(false);
    window.scrollTo({ top: 0 });
  }, [mod, sectionId, actions]);

  // Exercise and practice sections complete themselves once their requirement is met.
  useEffect(() => {
    if (!mod) return;
    for (const s of autoCompletableSections(mod, data)) actions.completeSection(mod.id, mod.topicId, s.id, sectionIds(mod));
  }, [mod, data, actions]);

  const passed = useMemo(() => passedExerciseIds(data), [data]);
  const attempted = useMemo(() => attemptedProblemIds(data), [data]);

  if (!mod) {
    return (
      <div className="page">
        <EmptyState title="Lesson not found" action={<Link to="/learn" className="btn">All lessons</Link>}>
          There is no module called “{topicId}”.
        </EmptyState>
      </div>
    );
  }

  const summary = lessonSummary(mod, data);
  const idx = mod.sections.findIndex((s) => s.id === sectionId);
  const section = mod.sections[idx];
  const reqs = Object.fromEntries(mod.sections.map((s) => [s.id, sectionRequirement(s, data, passed, attempted)]));
  const req = reqs[section.id];
  const isDone = summary.completed.has(section.id);
  const mastery = computeMastery(mod.topicId, data);
  const perf = topicPerformance(data, mod.topicId);
  const prereqs = prerequisiteModules(mod.topicId).filter((p) => !lessonSummary(p, data).completedAt);
  const topic = TOPIC_BY_ID[mod.topicId];
  const bookmarked = data.bookmarks.some((b) => b.itemType === 'topic' && b.itemId === mod.topicId);
  const revItem = data.revisionItems[`topic:${mod.topicId}`];
  const problems = problemsForTopic(mod.topicId);

  const go = (id) => setParams({ section: id });
  const next = mod.sections[idx + 1];
  const prev = mod.sections[idx - 1];

  return (
    <div className="page wide">
      <div className="lesson-layout">
        <Outline mod={mod} activeId={section.id} completed={summary.completed} reqs={reqs} onSelect={go} summary={summary} />

        <main className="lesson-main">
          <header className="lesson-header">
            <div className="xsmall muted">
              <Link to="/learn">Learn</Link> / Stage {topic.stage}
            </div>
            <h1>{mod.title}</h1>
            <div className="lesson-meta">
              <span>{mod.subtitle}</span>
            </div>
            <div className="lesson-meta mt-2">
              <Badge tone={MASTERY_STATUS[mastery.status].tone}>{MASTERY_STATUS[mastery.status].label}</Badge>
              <span>~{mod.estimatedMinutes} min</span>
              <span>·</span>
              <span>{mod.exercises.length} exercises</span>
              <span>·</span>
              <span>{problems.length} problems</span>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => actions.toggleBookmark('topic', mod.topicId)} aria-pressed={bookmarked}>
                {bookmarked ? '★ Bookmarked' : '☆ Bookmark'}
              </button>
            </div>
          </header>

          {prereqs.length > 0 && idx === 0 && (
            <div className="mb-3">
              <Callout tone="warning" title="Recommended before this module">
                <span className="small">
                  This topic builds on {prereqs.map((p, i) => (
                    <span key={p.id}>
                      {i > 0 && ', '}
                      <Link to={`/learn/${p.id}`}>{p.title}</Link>
                    </span>
                  ))}
                  , which you have not completed yet. You can continue, but the examples assume you know it.
                </span>
              </Callout>
            </div>
          )}

          {idx === 0 && (
            <div className="card card-tight mb-3">
              <div className="small bold mb-1">By the end of this module you will be able to:</div>
              <ul className="small" style={{ marginBottom: 0 }}>
                {mod.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>
          )}

          <article className="section" aria-labelledby="section-title">
            <div className="row-between">
              <span className="section-kicker">
                {String.fromCharCode(65 + idx)}. {STEP_LABELS[section.step]}
              </span>
              {section.alt && (
                <button type="button" className="btn btn-sm" onClick={() => setAlt((a) => !a)} aria-pressed={alt}>
                  {alt ? 'Back to the main explanation' : 'Explain differently'}
                </button>
              )}
            </div>
            <h2 className="section-title" id="section-title">
              {section.title}
            </h2>

            {alt && section.alt ? (
              <div className="callout purple mb-3">
                <div className="callout-title">Another way to see it</div>
                <Blocks blocks={section.alt} mod={mod} />
              </div>
            ) : null}
            <Blocks blocks={section.blocks} mod={mod} />

            <div className="section-footer">
              <div className="small">
                {isDone ? (
                  <span className="text-success bold">✓ Section complete</span>
                ) : req.kind === 'exercises' ? (
                  <span className="muted">
                    Complete the exercises to finish this section: {req.done}/{req.total} correct
                  </span>
                ) : req.kind === 'problems' ? (
                  <span className="muted">
                    Submit attempts on {req.total} of the problems above: {req.done}/{req.total}
                  </span>
                ) : (
                  <button type="button" className="btn btn-success btn-sm" onClick={() => actions.completeSection(mod.id, mod.topicId, section.id, sectionIds(mod))}>
                    I understand this. Mark section complete
                  </button>
                )}
              </div>
              <div className="row">
                {prev && (
                  <button type="button" className="btn btn-sm" onClick={() => go(prev.id)}>
                    ← {prev.title}
                  </button>
                )}
                {next ? (
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => go(next.id)}>
                    {next.title} →
                  </button>
                ) : (
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate(`/learn/${mod.id}/assessment`)}>
                    Go to the assessment →
                  </button>
                )}
              </div>
            </div>
          </article>
        </main>

        <aside className="lesson-aside stack" aria-label="Lesson progress and tools">
          <div className="card card-tight">
            <div className="row-between mb-2">
              <span className="small bold">Mastery criteria</span>
              <span className="xsmall muted">{mastery.metCount}/8</span>
            </div>
            <ul className="criteria">
              {mastery.criteria.map((c) => (
                <li key={c.id} className={c.met ? 'met' : ''} title={c.detail}>
                  <span className="mark">✓</span>
                  <span>
                    {c.label}
                    <div className="xsmall faint">{c.detail}</div>
                  </span>
                </li>
              ))}
            </ul>
            <Link to={`/learn/${mod.id}/assessment`} className="btn btn-sm btn-block mt-2">
              {mastery.assessment ? 'Retake assessment' : 'Unseen-problem assessment'}
            </Link>
          </div>

          <div className="card card-tight">
            <div className="small bold mb-2">How you are doing</div>
            <AdaptivePanel perf={perf} hintMode={settings.hintMode} />
          </div>

          <div className="card card-tight">
            <div className="small bold mb-2">Problems by level</div>
            {LEVELS.map((lv) => {
              const list = problems.filter((p) => p.level === lv);
              if (!list.length) return null;
              return (
                <div key={lv} className="mb-2">
                  <LevelBadge level={lv} />
                  <ul className="list">
                    {list.map((p) => {
                      const st = problemStats(data, p.id);
                      return (
                        <li key={p.id} className="small">
                          <span className={`dot ${st.independent ? 'done' : st.attempts ? 'partial' : ''}`} />
                          <Link to={`/practice/${p.id}`} className="grow">
                            {p.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="card card-tight">
            <div className="small bold mb-1">Revision</div>
            {revItem ? (
              <div className="small">
                Rated <strong>{RATING_BY_ID[revItem.rating]?.label}</strong> · next review {formatDay(revItem.dueDate)}
              </div>
            ) : (
              <div className="small muted">Not scheduled. Rate yourself in the Summary section.</div>
            )}
          </div>

          <div className="card card-tight">
            <div className="small bold mb-1">Quick note</div>
            <textarea className="textarea" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={`A note about ${mod.title}…`} aria-label="Quick note" />
            <div className="row mt-1">
              <button
                type="button"
                className="btn btn-sm"
                disabled={!note.trim()}
                onClick={() => {
                  actions.saveNote({ title: `${mod.title}: ${section.title}`, body: note.trim(), topicId: mod.topicId });
                  setNote('');
                }}
              >
                Save note
              </button>
              <Link to="/notes" className="xsmall">
                All notes
              </Link>
            </div>
          </div>
          {summary.completedAt && (
            <Callout tone="tip" title="Lesson complete">
              <Rich md="Next: solve the intermediate and advanced problems without hints, then take the unseen-problem assessment." />
            </Callout>
          )}
        </aside>
      </div>
    </div>
  );
}
