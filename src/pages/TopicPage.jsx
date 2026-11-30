import { Link, Navigate, useParams } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { MODULE_BY_ID, STAGES, TOPIC_BY_ID, dependents } from '../content/index.js';
import { Callout, EmptyState } from '../components/ui/index.jsx';
import { topicLink } from './RoadmapPage.jsx';

export default function TopicPage() {
  const { topicId } = useParams();
  const t = TOPIC_BY_ID[topicId];
  usePageTitle(t ? t.title : 'Topic not found');
  if (!t) return <div className="page"><EmptyState title="Topic not found">Check the roadmap for available topics.</EmptyState></div>;
  if (t.module && MODULE_BY_ID[t.module]) return <Navigate to={`/learn/${t.module}`} replace />;
  const stage = STAGES.find((s) => s.id === t.stage);
  const unlocks = dependents(t.id);
  const covered = t.coveredIn ? TOPIC_BY_ID[t.coveredIn.topic] : null;

  return (
    <div className="page" style={{ maxWidth: 860 }}>
      <div className="xsmall muted">
        <Link to="/roadmap">Roadmap</Link> / Stage {t.stage}: {stage.title}
      </div>
      <h1 className="mt-1 mb-2">{t.title}</h1>
      <p className="muted">{t.summary}</p>

      {covered ? (
        <Callout tone="info" title={`Taught inside ${covered.title}`}>
          <span className="small">{t.coveredIn.note} </span>
          <Link to={topicLink(covered)} className="small bold">
            Open {covered.title}
          </Link>
        </Callout>
      ) : (
        <Callout tone="neutral" title="Outline only">
          <span className="small">
            A full interactive module for this topic has not been written yet. The roadmap shows where it fits and what to learn first. New modules are
            added as content files (see <code>docs/CONTENT_GUIDE.md</code>).
          </span>
        </Callout>
      )}

      <div className="grid grid-2 mt-4">
        <div className="card">
          <h3 className="mb-2">What this topic covers</h3>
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
