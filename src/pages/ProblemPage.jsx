import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { PROBLEM_BY_ID, TOPIC_BY_ID, javaStarter, jsStarter, MODULE_BY_ID } from '../content/index.js';
import { problemStats, problemStatusLabel } from '../data/selectors/progress.js';
import { RATINGS, RATING_BY_ID } from '../data/selectors/revision.js';
import ProblemStatement, { Understand, Walkthrough } from '../components/problems/ProblemStatement.jsx';
import SolutionExplorer from '../components/problems/SolutionExplorer.jsx';
import CodeTask from '../components/problems/CodeTask.jsx';
import { Badge, Callout, EmptyState, LevelBadge, Modal, Rich, Tabs } from '../components/ui/index.jsx';
import { formatDay, formatRelative } from '../lib/dates.js';

/** Hints/solution views since the last submitted attempt decide how the next submission is classified. */
function useAttemptCycle(data, problemId) {
  return useMemo(() => {
    const attempts = data.problemAttempts.filter((a) => a.problemId === problemId);
    const last = attempts[attempts.length - 1];
    const since = last?.createdAt || '';
    const events = data.activity.filter((e) => e.refId === problemId && e.createdAt > since);
    return {
      last,
      hintsUsed: events.filter((e) => e.kind === 'hint').length,
      viewedSolution: events.some((e) => e.kind === 'solution-viewed'),
    };
  }, [data, problemId]);
}

function RatePrompt({ problem, isReview, solvedWithoutSolution, onDone }) {
  const { actions } = useData();
  return (
    <div className="card card-tight">
      <div className="small bold mb-1">How did this feel? (schedules your revision)</div>
      <div className="row">
        {RATINGS.map((r) => (
          <button
            key={r.id}
            type="button"
            className="btn btn-sm"
            title={r.help}
            onClick={() => {
              actions.rateItem('problem', problem.id, r.id, { isReview, solvedWithoutSolution, topicId: problem.topicId });
              onDone(r.id);
            }}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ProblemPage() {
  const { problemId } = useParams();
  const [params] = useSearchParams();
  const revisionMode = params.get('mode') === 'revision';
  const p = PROBLEM_BY_ID[problemId];
  const { data, actions } = useData();
  usePageTitle(p ? p.title : 'Problem not found');
  const cycle = useAttemptCycle(data, problemId);
  const [tab, setTab] = useState('problem');
  const [confirmReveal, setConfirmReveal] = useState(null);
  const [selfCheck, setSelfCheck] = useState(false);
  const [checks, setChecks] = useState({});
  const [justRecorded, setJustRecorded] = useState(null);
  const [rated, setRated] = useState(null);
  const [lang, setLang] = useState('java');
  const [unsupported, setUnsupported] = useState(false);
  const [startedAt] = useState(() => Date.now());

  if (!p) {
    return (
      <div className="page">
        <EmptyState title="Problem not found" action={<Link to="/practice" className="btn">All problems</Link>}>
          There is no problem called “{problemId}”.
        </EmptyState>
      </div>
    );
  }

  const topic = TOPIC_BY_ID[p.topicId];
  const stats = problemStats(data, p.id);
  const status = problemStatusLabel(stats);
  const assessmentTaken = data.assessments.some((a) => a.topicId === p.topicId);
  const bookmarked = data.bookmarks.some((b) => b.itemType === 'problem' && b.itemId === p.id);
  const revItem = data.revisionItems[`problem:${p.id}`];
  const solvedThisCycle = cycle.last?.status === 'solved' && !revisionMode;
  const canSeeSolutions = cycle.viewedSolution || solvedThisCycle || justRecorded?.status === 'solved';

  if (p.assessmentOnly && !assessmentTaken) {
    return (
      <div className="page" style={{ maxWidth: 720 }}>
        <Callout tone="purple" title="Reserved for the unseen-problem assessment">
          <span className="small">
            “{p.title}” is kept hidden so the {topic.title} assessment really tests an unfamiliar problem. It becomes available here after you take the
            assessment.{' '}
          </span>
          <Link to={`/learn/${p.topicId}/assessment`} className="small bold">
            Go to the assessment
          </Link>
        </Callout>
      </div>
    );
  }

  const classify = (viewed, hints) => (viewed ? 'Solved after viewing the solution' : hints > 0 ? `Solved with ${hints} hint${hints > 1 ? 's' : ''}` : 'Solved independently');

  const record = (input) => {
    const a = actions.recordProblemAttempt({
      problemId: p.id,
      topicId: p.topicId,
      hintsUsed: cycle.hintsUsed,
      viewedSolution: cycle.viewedSolution,
      isRevision: revisionMode,
      durationSec: Math.round((Date.now() - startedAt) / 1000),
      ...input,
    });
    setJustRecorded(a);
    setRated(null);
  };

  const showHint = () => actions.logActivity('hint', p.id, p.topicId);

  const openGated = (target) => {
    if (canSeeSolutions) setTab(target);
    else setConfirmReveal(target);
  };

  const hintsVisible = p.hints.slice(0, cycle.hintsUsed);

  const checklist = [
    { id: 'tests', label: 'I traced my code by hand on every test case below and it produces the expected output.' },
    { id: 'edges', label: `I handled the edge cases: ${p.edgeCases.slice(0, 3).join('; ')}.` },
    { id: 'complexity', label: 'I can state the time and space complexity of my solution.' },
  ];

  return (
    <div className="page wide">
      <div className="page-head">
        <div>
          <div className="xsmall muted">
            <Link to="/practice">Practice</Link> / {MODULE_BY_ID[p.topicId] ? <Link to={`/learn/${p.topicId}`}>{topic.title}</Link> : topic.title}
          </div>
          <h1 className="mt-1">{p.title}</h1>
          <div className="row mt-1">
            <LevelBadge level={p.level} />
            <Badge tone={status.tone}>{status.label}</Badge>
            {p.patterns.map((x) => (
              <Badge key={x} tone="outline">
                {x}
              </Badge>
            ))}
            {revisionMode && <Badge tone="purple">Revision attempt: solve without the solution</Badge>}
          </div>
        </div>
        <div className="row">
          <button type="button" className="btn btn-sm" onClick={() => actions.toggleBookmark('problem', p.id)} aria-pressed={bookmarked}>
            {bookmarked ? '★ Bookmarked' : '☆ Bookmark'}
          </button>
          <Link to={`/solutions/${p.id}`} className="btn btn-sm">
            Compare approaches
          </Link>
        </div>
      </div>

      <div className="workspace">
        <div className="workspace-left card">
          <Tabs
            ariaLabel="Problem sections"
            active={tab}
            onChange={(t) => (t === 'walkthrough' || t === 'solutions' ? openGated(t) : setTab(t))}
            tabs={[
              { id: 'problem', label: 'Problem' },
              { id: 'walkthrough', label: canSeeSolutions ? 'Walkthrough' : 'Walkthrough 🔒' },
              { id: 'solutions', label: canSeeSolutions ? `Solutions (${p.solutions.length})` : `Solutions 🔒` },
              { id: 'history', label: 'History', count: stats.attempts || undefined },
            ]}
          />
          {tab === 'problem' && (
            <div className="stack">
              <ProblemStatement problem={p} />
              <div>
                <h3 className="mb-2">Before you code: understand the problem</h3>
                <Understand problem={p} />
              </div>
              <div>
                <div className="row-between">
                  <h3>Hints</h3>
                  <span className="xsmall muted">
                    {cycle.hintsUsed}/{p.hints.length} used{cycle.hintsUsed > 0 ? ' (this attempt will count as "with hints")' : ''}
                  </span>
                </div>
                <div className="hints">
                  {hintsVisible.map((h, i) => (
                    <div className="hint" key={i}>
                      <div className="hint-label">Hint {i + 1}</div>
                      <Rich md={h} />
                    </div>
                  ))}
                </div>
                {cycle.hintsUsed < p.hints.length && (
                  <button type="button" className="btn btn-sm mt-2" onClick={showHint}>
                    {cycle.hintsUsed === 0 ? 'Reveal first hint' : 'Reveal next hint'}
                  </button>
                )}
                <p className="xsmall faint mt-2">Try for at least 10–15 minutes before using a hint. Hints are revealed one at a time, from a nudge to the key idea.</p>
              </div>
            </div>
          )}
          {tab === 'walkthrough' && canSeeSolutions && <Walkthrough problem={p} />}
          {tab === 'solutions' && canSeeSolutions && <SolutionExplorer problem={p} />}
          {tab === 'history' && (
            <div className="stack-sm">
              {stats.attempts === 0 ? (
                <div className="small muted">No submitted attempts yet.</div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>When</th>
                        <th>Result</th>
                        <th>Language</th>
                        <th>Hints</th>
                        <th>Solution viewed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.problemAttempts
                        .filter((a) => a.problemId === p.id)
                        .reverse()
                        .map((a) => (
                          <tr key={a.id}>
                            <td className="small">{formatRelative(a.createdAt)}</td>
                            <td className="small">
                              {a.status === 'solved' ? (a.independent ? 'Solved independently' : 'Solved') : 'Not solved'}
                              {a.isRevision && ' · revision'}
                              {a.isAssessment && ' · assessment'}
                            </td>
                            <td className="small">
                              {a.language}
                              {a.status === 'solved' && (a.verified ? ' (tests passed)' : ' (self-checked)')}
                            </td>
                            <td className="mono">{a.hintsUsed}</td>
                            <td className="small">{a.viewedSolution ? 'yes' : 'no'}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
              {revItem && (
                <div className="small">
                  Revision: rated <strong>{RATING_BY_ID[revItem.rating]?.label}</strong>, next review {formatDay(revItem.dueDate)}.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="workspace-right stack-sm">
          <CodeTask
            taskId={p.id}
            javaStarter={javaStarter(p)}
            jsStarter={jsStarter(p)}
            js={p.workspace?.js}
            signature={p.workspace?.javaSignature}
            height={380}
            onLanguageChange={setLang}
            onUnsupported={() => setUnsupported(true)}
            onResult={(r, code, language) => {
              if (r.ok && !(justRecorded?.status === 'solved')) {
                record({ status: 'solved', verified: true, language, code });
              }
            }}
          />

          <div className="card card-tight">
            <div className="row-between">
              <span className="small">
                This attempt: <strong>{cycle.hintsUsed}</strong> hint{cycle.hintsUsed === 1 ? '' : 's'} · solution viewed:{' '}
                <strong>{cycle.viewedSolution ? 'yes' : 'no'}</strong>
              </span>
              <span className="xsmall muted">Counts as: {classify(cycle.viewedSolution, cycle.hintsUsed)}</span>
            </div>
            {!justRecorded && (
              <div className="row mt-2">
                <span className="xsmall muted grow">Passing every test records a verified solve automatically.</span>
                {unsupported && lang === 'java' && (
                  <button type="button" className="btn btn-sm" onClick={() => setSelfCheck(true)} title="Your code uses a Java feature the in-browser runner does not support">
                    Submit with self-check
                  </button>
                )}
                <button type="button" className="btn btn-sm" onClick={() => record({ status: 'attempted', language: lang })}>
                  I could not solve it
                </button>
              </div>
            )}
          </div>

          {justRecorded && (
            <div className="stack-sm">
              <Callout tone={justRecorded.status === 'solved' ? 'tip' : 'warning'} title={justRecorded.status === 'solved' ? classify(justRecorded.viewedSolution, justRecorded.hintsUsed) : 'Attempt recorded'}>
                <span className="small">
                  {justRecorded.status === 'solved'
                    ? justRecorded.verified
                      ? `All tests passed (${justRecorded.language === 'java' ? 'Java' : 'JavaScript'}). `
                      : 'Recorded as a self-checked Java solution. '
                    : 'Not solving a problem yet is part of learning. Read the walkthrough, then retry tomorrow without looking. '}
                  The walkthrough and solutions are now unlocked. Compare your approach with them.
                </span>
              </Callout>
              {!rated ? (
                <RatePrompt problem={p} isReview={revisionMode} solvedWithoutSolution={justRecorded.status === 'solved' && !justRecorded.viewedSolution} onDone={setRated} />
              ) : (
                <div className="small text-success">
                  Rated {RATING_BY_ID[rated].label}. Next review {formatDay(data.revisionItems[`problem:${p.id}`]?.dueDate)}.{' '}
                  <Link to="/revision">Revision Center</Link>
                </div>
              )}
              <button type="button" className="btn btn-sm" onClick={() => { setJustRecorded(null); setChecks({}); }}>
                Start another attempt
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(confirmReveal)}
        title="View the solution before solving?"
        onClose={() => setConfirmReveal(null)}
        actions={
          <>
            <button type="button" className="btn" onClick={() => setConfirmReveal(null)}>
              Keep trying
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                actions.logActivity('solution-viewed', p.id, p.topicId);
                setTab(confirmReveal);
                setConfirmReveal(null);
              }}
            >
              Show it
            </button>
          </>
        }
      >
        <p className="small">
          If you open the walkthrough or solutions now, your next submission for this problem will count as <strong>solved after viewing the solution</strong>,
          not as independent. Hints are a smaller step if you only need a nudge.
        </p>
      </Modal>

      <Modal
        open={selfCheck}
        title="Self-check your Java solution"
        onClose={() => setSelfCheck(false)}
        actions={
          <>
            <button type="button" className="btn" onClick={() => setSelfCheck(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!checklist.every((c) => checks[c.id])}
              onClick={() => {
                record({ status: 'solved', verified: false, language: 'java', code: data.savedCode[`${p.id}:java`]?.code });
                setSelfCheck(false);
              }}
            >
              Record as solved
            </button>
          </>
        }
      >
        <p className="small muted">
          Your code uses a Java feature the in-browser runner does not support, so the tests could not run automatically. Verify it yourself; it only affects your own progress.
        </p>
        <div className="stack-sm mt-2">
          {checklist.map((c) => (
            <label className="check small" key={c.id}>
              <input type="checkbox" checked={Boolean(checks[c.id])} onChange={(e) => setChecks((s) => ({ ...s, [c.id]: e.target.checked }))} />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </Modal>
    </div>
  );
}
