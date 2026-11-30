import { Link, useParams } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { MODULES, PROBLEMS, PROBLEM_BY_ID } from '../content/index.js';
import { problemStats } from '../data/selectors/progress.js';
import SolutionExplorer from '../components/problems/SolutionExplorer.jsx';
import ProblemStatement from '../components/problems/ProblemStatement.jsx';
import { Badge, Callout, EmptyState, LevelBadge } from '../components/ui/index.jsx';

function Index() {
  const { data } = useData();
  const assessed = new Set(data.assessments.map((a) => a.topicId));
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Multiple Solution Explorer</h1>
          <p>
            Compare brute-force, intermediate and optimal approaches side by side: code, dry run, complexity, trade-offs and when to use each. Alternative
            approaches (including bit manipulation) are included only when the problem's constraints make them valid.
          </p>
        </div>
      </div>
      {MODULES.map((m) => {
        const list = PROBLEMS.filter((p) => p.topicId === m.topicId && (!p.assessmentOnly || assessed.has(p.topicId)));
        if (!list.length) return null;
        return (
          <section key={m.id} className="mb-4">
            <h2 className="mb-2" style={{ fontSize: 'var(--fs-lg)' }}>
              {m.title}
            </h2>
            <div className="grid grid-auto">
              {list.map((p) => {
                const s = problemStats(data, p.id);
                return (
                  <Link key={p.id} to={`/solutions/${p.id}`} className="topic-card">
                    <div className="row-between">
                      <span className="t-title">{p.title}</span>
                      <LevelBadge level={p.level} />
                    </div>
                    <span className="t-sum">{p.solutions.map((x) => x.name.split(':')[0].split('(')[0].trim()).join(' · ')}</span>
                    <span className="t-deps">
                      {p.solutions.length} approach{p.solutions.length === 1 ? '' : 'es'} · {p.solutions.map((x) => x.time).join(' → ')}
                      {s.solved ? ' · solved' : ''}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Detail({ p }) {
  const { data, actions } = useData();
  const stats = problemStats(data, p.id);
  const attempts = data.problemAttempts.filter((a) => a.problemId === p.id);
  const since = attempts[attempts.length - 1]?.createdAt || '';
  const viewed = data.activity.some((e) => e.kind === 'solution-viewed' && e.refId === p.id && e.createdAt > since);
  const unlocked = stats.solved || viewed;

  return (
    <div className="page" style={{ maxWidth: 1040 }}>
      <div className="xsmall muted">
        <Link to="/solutions">Solution Explorer</Link>
      </div>
      <div className="page-head mt-1">
        <div>
          <h1>{p.title}</h1>
          <div className="row mt-1">
            <LevelBadge level={p.level} />
            {p.patterns.map((x) => (
              <Badge key={x} tone="outline">
                {x}
              </Badge>
            ))}
          </div>
        </div>
        <Link to={`/practice/${p.id}`} className="btn btn-primary btn-sm">
          Solve it in the workspace
        </Link>
      </div>
      <details className="card card-tight mb-3" open={!unlocked}>
        <summary className="small bold">Problem statement</summary>
        <div className="mt-2">
          <ProblemStatement problem={p} />
        </div>
      </details>
      {unlocked ? (
        <SolutionExplorer problem={p} />
      ) : (
        <Callout tone="warning" title="You have not solved this problem yet">
          <p className="small">
            Viewing the solutions now means your next submission counts as “solved after viewing the solution”. Trying first, even for 15 minutes, is what
            builds independent problem solving.
          </p>
          <div className="row mt-2">
            <Link to={`/practice/${p.id}`} className="btn btn-sm btn-primary">
              Try it first
            </Link>
            <button type="button" className="btn btn-sm" onClick={() => actions.logActivity('solution-viewed', p.id, p.topicId)}>
              Show the solutions anyway
            </button>
          </div>
        </Callout>
      )}
    </div>
  );
}

export default function SolutionsPage() {
  const { problemId } = useParams();
  const { data } = useData();
  const p = problemId ? PROBLEM_BY_ID[problemId] : null;
  usePageTitle(p ? `${p.title} · Solutions` : 'Solution Explorer');
  if (!problemId) return <Index />;
  if (!p) return <div className="page"><EmptyState title="Problem not found">Choose a problem from the Solution Explorer.</EmptyState></div>;
  if (p.assessmentOnly && !data.assessments.some((a) => a.topicId === p.topicId)) {
    return (
      <div className="page">
        <EmptyState title="Reserved for an assessment" action={<Link className="btn" to={`/learn/${p.topicId}/assessment`}>Go to the assessment</Link>}>
          This problem is part of an unseen-problem assessment.
        </EmptyState>
      </div>
    );
  }
  return <Detail p={p} />;
}
