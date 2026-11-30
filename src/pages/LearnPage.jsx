import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { MODULES, STEP_LABELS, TOPIC_BY_ID, problemsForTopic } from '../content/index.js';
import { computeMastery, MASTERY_STATUS } from '../data/selectors/mastery.js';
import { prerequisiteModules } from '../data/selectors/recommend.js';
import { lessonSummary } from '../data/selectors/progress.js';
import { Badge, ProgressBar } from '../components/ui/index.jsx';

export default function LearnPage() {
  usePageTitle('Learn Concepts');
  const { data } = useData();
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Learn Concepts</h1>
          <p>
            Every module follows the same path: concept → why it matters → Java operations → examples → dry run → guided exercises → multiple solutions →
            independent practice → summary.
          </p>
        </div>
      </div>
      <div className="grid grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))' }}>
        {MODULES.map((m, i) => {
          const s = lessonSummary(m, data);
          const ms = computeMastery(m.topicId, data);
          const st = MASTERY_STATUS[ms.status];
          const pre = prerequisiteModules(m.topicId).filter((p) => !lessonSummary(p, data).completedAt);
          const t = TOPIC_BY_ID[m.topicId];
          const steps = [...new Set(m.sections.map((x) => x.step))];
          return (
            <div className="card stack-sm" key={m.id}>
              <div className="row-between">
                <span className="xsmall muted">
                  Module {i + 1} · Stage {t.stage} · ~{m.estimatedMinutes} min
                </span>
                <Badge tone={st.tone}>{st.label}</Badge>
              </div>
              <h3>
                <Link to={`/learn/${m.id}`}>{m.title}</Link>
              </h3>
              <p className="small muted" style={{ minHeight: 40 }}>
                {m.subtitle}
              </p>
              <ProgressBar value={s.done} max={s.total} tone={s.completedAt ? 'success' : ''} label={`${m.title} progress`} />
              <div className="row-between xsmall muted">
                <span>
                  {s.done}/{s.total} sections · {m.exercises.length} exercises · {problemsForTopic(m.topicId).length} problems
                </span>
                <span>{ms.metCount}/8 mastery</span>
              </div>
              <div className="xsmall faint">{steps.map((x) => STEP_LABELS[x]).join(' · ')}</div>
              {pre.length > 0 && !s.started && (
                <div className="xsmall text-warning">Recommended first: {pre.map((p) => p.title).join(', ')}</div>
              )}
              <div className="row mt-1">
                <Link className="btn btn-sm btn-primary" to={`/learn/${m.id}`}>
                  {s.completedAt ? 'Review lesson' : s.started ? 'Continue' : 'Start'}
                </Link>
                <Link className="btn btn-sm" to={`/learn/${m.id}/assessment`}>
                  Assessment
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
