import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { useSettings } from '../data/settings.jsx';
import { lastSevenDays, overview, todayActivity, currentStreak } from '../data/selectors/analytics.js';
import { continueTarget, describeEvent } from '../data/selectors/recommend.js';
import { computeMastery, MASTERY_STATUS } from '../data/selectors/mastery.js';
import { sortedDue } from '../data/selectors/revision.js';
import { Badge, EmptyState, ProgressBar, Stat } from '../components/ui/index.jsx';
import { formatRelative } from '../lib/dates.js';
import { STEP_LABELS } from '../content/index.js';

const QUIET = new Set(['hint', 'solution-viewed']);

function Target({ label, done, goal }) {
  return (
    <div>
      <div className="row-between small">
        <span>{label}</span>
        <span className={`mono ${done >= goal ? 'text-success' : 'muted'}`}>
          {Math.min(done, goal)}/{goal}
        </span>
      </div>
      <ProgressBar value={Math.min(done, goal)} max={goal} tone={done >= goal ? 'success' : ''} label={label} />
    </div>
  );
}

export default function DashboardPage() {
  usePageTitle('Dashboard');
  const { data, session } = useData();
  const { settings } = useSettings();
  const ov = overview(data);
  const target = continueTarget(data);
  const today = todayActivity(data);
  const week = lastSevenDays(data);
  const maxDay = Math.max(1, ...week.map((d) => d.count));
  const due = sortedDue(data.revisionItems);
  const streak = currentStreak(data);
  const recent = [...data.activity].filter((e) => !QUIET.has(e.kind)).reverse().slice(0, 8);
  const current = target ? computeMastery(target.mod.topicId, data) : null;
  const curSection = target?.mod.sections.find((s) => s.id === target.sectionId);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Welcome back, {session.displayName}</h1>
          <p>
            {ov.lessonsCompleted === 0 && data.activity.length === 0
              ? 'Start with the first module. Each lesson builds on the one before it.'
              : `${ov.sectionsCompleted} of ${ov.sectionsTotal} lesson sections completed · ${streak} day streak`}
          </p>
        </div>
        {target && (
          <Link className="btn btn-primary" to={`/learn/${target.mod.id}?section=${target.sectionId}`}>
            {target.started ? 'Continue learning' : 'Start learning'}: {target.mod.title}
          </Link>
        )}
      </div>

      <div className="grid grid-4 mb-3">
        <div className="card card-tight">
          <Stat label="Lessons completed" value={`${ov.lessonsCompleted}/${ov.lessonsTotal}`} note={`${ov.sectionsCompleted} sections done`} />
        </div>
        <div className="card card-tight">
          <Stat label="Problems solved" value={ov.problemsSolved} note={`${ov.problemsAttempted} attempted`} />
        </div>
        <div className="card card-tight">
          <Stat label="Solved independently" value={ov.solvedIndependently} note="No hints, no solution" />
        </div>
        <div className="card card-tight">
          <Stat label="Topics mastered" value={ov.topicsMastered} note={`${due.length} revision item${due.length === 1 ? '' : 's'} due`} />
        </div>
      </div>

      <div className="grid grid-3 mb-3">
        <div className="card">
          <div className="card-head">
            <h3>Current topic</h3>
            {current && <Badge tone={MASTERY_STATUS[current.status].tone}>{MASTERY_STATUS[current.status].label}</Badge>}
          </div>
          {target ? (
            <div className="stack-sm">
              <div className="bold">{target.mod.title}</div>
              <ProgressBar value={target.summary.done} max={target.summary.total} label="Lesson progress" />
              <div className="xsmall muted">
                {target.summary.done}/{target.summary.total} sections · mastery criteria {current?.metCount ?? 0}/8
              </div>
              {curSection && (
                <div className="small">
                  Next: <span className="muted">{STEP_LABELS[curSection.step]} · </span>
                  {curSection.title}
                </div>
              )}
            </div>
          ) : (
            <EmptyState title="All lessons complete">Take the topic assessments and keep revising.</EmptyState>
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Today's learning target</h3>
            <Link to="/settings" className="xsmall">
              Adjust
            </Link>
          </div>
          <div className="stack">
            <Target label="Lesson sections completed" done={today.sections} goal={settings.dailySections} />
            <Target label="Problems attempted" done={today.problems} goal={settings.dailyProblems} />
            {due.length + today.reviews > 0 ? (
              <Target label="Revision reviews" done={today.reviews} goal={Math.min(settings.dailyReviews, due.length + today.reviews)} />
            ) : (
              <div className="row-between small">
                <span>Revision reviews</span>
                <span className="muted">Nothing due today</span>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Revision due</h3>
            <Link to="/revision" className="xsmall">
              Open Revision Center
            </Link>
          </div>
          {due.length === 0 ? (
            <div className="small muted">Nothing is due. Items appear here after you rate a topic or problem for revision.</div>
          ) : (
            <ul className="list">
              {due.slice(0, 4).map((i) => (
                <li key={i.id} className="small">
                  <Badge>{i.itemType}</Badge>
                  <span className="grow">{describeEvent({ kind: 'revision', refId: `${i.itemType}:${i.itemId}` }).what}</span>
                  <span className="xsmall muted">{i.rating}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-head">
            <h3>Weekly progress</h3>
            <span className="xsmall muted">Learning events per day</span>
          </div>
          <div className="bars" role="img" aria-label="Activity in the last 7 days">
            {week.map((d) => (
              <div className="bar" key={d.key}>
                <span className="val">{d.count || ''}</span>
                <span className={`fill ${d.count ? '' : 'zero'}`} style={{ height: `${(d.count / maxDay) * 70}px` }} />
                <span className="lbl">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <h3>Recent activity</h3>
            <Link to="/analytics" className="xsmall">
              Analytics
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="small muted">No activity yet. Completing sections, answering exercises and submitting problems appears here.</div>
          ) : (
            <ul className="list">
              {recent.map((e) => {
                const d = describeEvent(e);
                return (
                  <li key={e.id} className="small">
                    <span className="muted nowrap">{d.verb}</span>
                    <span className="grow" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {d.what}
                    </span>
                    <span className="xsmall faint nowrap">{formatRelative(e.createdAt)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
