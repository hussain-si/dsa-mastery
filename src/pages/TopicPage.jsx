import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { MODULE_BY_ID, STAGES, TOPIC_BY_ID, dependents } from '../content/index.js';
import { OVERVIEWS, exampleProgram } from '../content/overviews.js';
import CodeBlock from '../components/code/CodeBlock.jsx';
import { Badge, Callout, EmptyState, Rich } from '../components/ui/index.jsx';
import { topicLink } from './RoadmapPage.jsx';

function OverviewTable({ head, rows }) {
  return (
    <div className="table-wrap mt-3">
      <table className="table">
        <thead>
          <tr>
            {head.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) => (
                <td key={j} className={j === 0 ? 'small mono' : 'small'}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function TopicPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const t = TOPIC_BY_ID[topicId];
  usePageTitle(t ? t.title : 'Topic not found');
  if (!t) return <div className="page"><EmptyState title="Topic not found">Check the roadmap for available topics.</EmptyState></div>;
  if (t.module && MODULE_BY_ID[t.module]) return <Navigate to={`/learn/${t.module}`} replace />;
  const stage = STAGES.find((s) => s.id === t.stage);
  const unlocks = dependents(t.id);
  const covered = t.coveredIn ? TOPIC_BY_ID[t.coveredIn.topic] : null;
  const o = OVERVIEWS[t.id];

  const openInPlayground = () =>
    navigate('/playground', { state: { code: exampleProgram(o.example), title: `${t.title}: ${o.example.title}` } });

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <div className="xsmall muted">
        <Link to="/roadmap">Roadmap</Link> / Stage {t.stage}: {stage.title}
      </div>
      <div className="row mt-1 mb-2" style={{ alignItems: 'center' }}>
        <h1>{t.title}</h1>
        <Badge>Overview</Badge>
      </div>
      <p className="muted">{t.summary}</p>

      {covered && (
        <Callout tone="info" title={`Practised inside ${covered.title}`}>
          <span className="small">{t.coveredIn.note} </span>
          <Link to={topicLink(covered)} className="small bold">
            Open {covered.title}
          </Link>
        </Callout>
      )}

      {o && (
        <>
          <section className="card mt-3" aria-labelledby="ov-def">
            <h3 id="ov-def" className="mb-1">
              What it is
            </h3>
            <Rich md={o.definition} />
            <h3 className="mt-3 mb-1">Key points</h3>
            <ul className="small">
              {o.points.map((p, i) => (
                <li key={i} style={{ marginBottom: 4 }}>
                  <Rich md={p} inline />
                </li>
              ))}
            </ul>
            {o.table && <OverviewTable head={o.table.head} rows={o.table.rows} />}
          </section>

          <section className="mt-3" aria-labelledby="ov-ex">
            <h3 id="ov-ex" className="mb-1">
              Example
            </h3>
            <CodeBlock
              code={o.example.code}
              lang="java"
              title={o.example.title}
              output={o.example.output}
              actions={
                <button type="button" className="btn btn-ghost btn-sm" onClick={openInPlayground}>
                  Run in Playground
                </button>
              }
            />
          </section>
        </>
      )}

      <div className="grid grid-2 mt-4">
        <div className="card">
          <h3 className="mb-2">What to learn in this topic</h3>
          <ul className="small">
            {(t.learn || []).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3 className="mb-2">Dependencies</h3>
          <div className="small bold">Learn first</div>
          {t.prerequisites.length ? (
            <ul className="small">
              {t.prerequisites.map((p) => (
                <li key={p}>
                  <Link to={topicLink(TOPIC_BY_ID[p])}>{TOPIC_BY_ID[p].title}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="small muted">Nothing. This is a starting point.</p>
          )}
          <div className="small bold mt-2">Unlocks</div>
          {unlocks.length ? (
            <ul className="small">
              {unlocks.map((u) => (
                <li key={u.id}>
                  <Link to={topicLink(u)}>{u.title}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="small muted">No later topics depend on this directly.</p>
          )}
        </div>
      </div>
    </div>
  );
}
