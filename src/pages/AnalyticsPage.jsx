import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { currentStreak, heatGrid, longestStreak, overview, revisionCompletionRate, weeklyConsistency } from '../data/selectors/analytics.js';
import { MASTERY_STATUS } from '../data/selectors/mastery.js';
import { passedExerciseIds, problemStats } from '../data/selectors/progress.js';
import { problemsForTopic } from '../content/index.js';
import { Badge, ProgressBar, Stat } from '../components/ui/index.jsx';

export default function AnalyticsPage() {
  usePageTitle('Progress Analytics');
  const { data } = useData();
  const ov = overview(data);
  const weeks = weeklyConsistency(data, 8);
  const heat = heatGrid(data, 16);
  const rate = revisionCompletionRate(data);
  const passed = passedExerciseIds(data);
  const thisWeek = weeks[weeks.length - 1].active;

  const tiles = [
    ['Lessons completed', `${ov.lessonsCompleted}/${ov.lessonsTotal}`, `${ov.sectionsCompleted}/${ov.sectionsTotal} sections`],
    ['Problems attempted', ov.problemsAttempted, 'Distinct problems submitted'],
    ['Problems solved', ov.problemsSolved, 'Any method'],
    ['Solved independently', ov.solvedIndependently, 'No hints, no solution'],
    ['Solved with hints', ov.solvedWithHints, 'No solution viewed'],
    ['Solved after solution', ov.solvedAfterSolution, 'Solution viewed first'],
    ['Topics mastered', ov.topicsMastered, 'All 8 criteria met'],
    ['Topics needing revision', ov.topicsNeedingRevision, 'Rated below Understood'],
    ['Learning streak', `${currentStreak(data)} d`, `Longest ${longestStreak(data)} d`],
    ['Weekly consistency', `${thisWeek}/7`, 'Active days this week'],
    ['Revision completion', rate ? `${Math.round(rate.rate * 100)}%` : '–', rate ? `${rate.done} done, ${rate.overdue} overdue (30 d)` : 'No reviews yet'],
    ['Exercise accuracy', ov.exerciseAccuracy == null ? '–' : `${Math.round(ov.exerciseAccuracy * 100)}%`, `${ov.exerciseAttempts} answers checked`],
  ];

  const empty = data.activity.length === 0;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Progress Analytics</h1>
          <p>Every number here comes from recorded activity: completed sections, checked answers, submitted problems and reviews. Opening a page never counts.</p>
        </div>
      </div>
      {empty && (
        <div className="callout neutral mb-3">
          <span className="small">No activity recorded yet. Start a lesson from the <Link to="/learn">Learn</Link> page; your numbers fill in as you work.</span>
        </div>
      )}
      <div className="grid grid-4 mb-3">
        {tiles.map(([l, v, n]) => (
          <div className="card card-tight" key={l}>
            <Stat label={l} value={v} note={n} />
          </div>
        ))}
      </div>

      <div className="grid grid-2 mb-3">
        <div className="card">
          <div className="card-head">
            <h3>Weekly consistency</h3>
            <span className="xsmall muted">Active days per week (max 7)</span>
          </div>
          <div className="bars" role="img" aria-label="Active days per week for the last 8 weeks">
            {weeks.map((w, i) => (
              <div className="bar" key={i}>
                <span className="val">{w.active}</span>
                <span className={`fill ${w.active ? '' : 'zero'}`} style={{ height: `${(w.active / 7) * 70}px` }} />
                <span className="lbl">{w.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <h3>Activity, last 16 weeks</h3>
            <span className="xsmall muted">Darker = more learning events</span>
          </div>
          <div className="heat" role="img" aria-label="Daily activity heat map">
            {heat.map((d) => (
              <span key={d.key} title={`${d.key}: ${d.count} event${d.count === 1 ? '' : 's'}`} className={d.count === 0 ? '' : d.count < 4 ? 'l1' : d.count < 10 ? 'l2' : 'l3'} />
            ))}
          </div>
        </div>
      </div>

      <div className="card card-flush">
        <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 'var(--fs-md)' }}>Topic progress</h3>
        </div>
        <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Topic</th>
                <th>Lesson</th>
                <th>Exercises</th>
                <th>Problems solved</th>
                <th>Independent</th>
                <th>Mastery</th>
              </tr>
            </thead>
            <tbody>
              {ov.lessons.map(({ mod, s }) => {
                const m = ov.mastery.find((x) => x.topicId === mod.topicId);
                const probs = problemsForTopic(mod.topicId);
                const st = probs.map((p) => problemStats(data, p.id));
                const exPassed = mod.exercises.filter((e) => passed.has(e.id)).length;
                return (
                  <tr key={mod.id}>
                    <td>
                      <Link to={`/learn/${mod.id}`} className="bold">
                        {mod.title}
                      </Link>
                    </td>
                    <td style={{ minWidth: 120 }}>
                      <ProgressBar value={s.done} max={s.total} tone={s.completedAt ? 'success' : ''} label={`${mod.title} lesson`} />
                      <span className="xsmall muted">
                        {s.done}/{s.total}
                      </span>
                    </td>
                    <td className="mono small">
                      {exPassed}/{mod.exercises.length}
                    </td>
                    <td className="mono small">
                      {st.filter((x) => x.solved).length}/{probs.length}
                    </td>
                    <td className="mono small">{st.filter((x) => x.independent).length}</td>
                    <td>
                      <Badge tone={MASTERY_STATUS[m.status].tone}>{MASTERY_STATUS[m.status].label}</Badge>
                      <span className="xsmall muted"> {m.metCount}/8</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
