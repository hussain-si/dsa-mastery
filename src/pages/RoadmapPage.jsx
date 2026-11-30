import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { MODULE_BY_ID, STAGES, TOPICS, TOPIC_BY_ID } from '../content/index.js';
import { computeMastery, MASTERY_STATUS } from '../data/selectors/mastery.js';
import { continueTarget } from '../data/selectors/recommend.js';
import { Badge } from '../components/ui/index.jsx';

export function topicLink(t) {
  return t.module && MODULE_BY_ID[t.module] ? `/learn/${t.module}` : `/topics/${t.id}`;
}

function TopicCard({ t, data, isNext }) {
  const mod = t.module ? MODULE_BY_ID[t.module] : null;
  const m = mod ? computeMastery(t.id, data) : null;
  const status = m ? MASTERY_STATUS[m.status] : null;
  return (
    <Link to={topicLink(t)} className={`topic-card ${mod ? 'has-module' : ''} ${m?.status === 'mastered' ? 'mastered' : ''}`}>
      <div className="row-between">
        <span className="t-title">{t.title}</span>
        {isNext ? (
          <Badge tone="info">Next</Badge>
        ) : status ? (
          <Badge tone={status.tone}>{status.label}</Badge>
        ) : t.coveredIn ? (
          <Badge tone="outline">In {TOPIC_BY_ID[t.coveredIn.topic].title}</Badge>
        ) : (
          <Badge>Outline only</Badge>
        )}
      </div>
      <span className="t-sum">{t.summary}</span>
      {m && m.lesson.done > 0 && (
        <span className="xsmall muted">
          {m.lesson.done}/{m.lesson.total} sections · {m.metCount}/8 mastery criteria
        </span>
      )}
      <span className="t-deps">{t.prerequisites.length ? `Requires: ${t.prerequisites.map((p) => TOPIC_BY_ID[p].title).join(', ')}` : 'No prerequisites'}</span>
    </Link>
  );
}

export default function RoadmapPage() {
  usePageTitle('DSA Roadmap');
  const { data } = useData();
  const next = continueTarget(data);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>DSA Roadmap</h1>
          <p>Five stages from Java foundations to advanced DSA. Each topic lists what it requires, so you always learn the building blocks first.</p>
        </div>
        <div className="row xsmall muted">
          <span className="row">
            <span className="dot current" /> Full module
          </span>
          <span className="row">
            <span className="dot done" /> Mastered
          </span>
          <span className="row">
            <span className="dot" /> Outline only
          </span>
        </div>
      </div>
      {STAGES.map((s) => (
        <section className="stage" key={s.id} aria-labelledby={`stage-${s.id}`}>
          <div className="stage-head">
            <span className="stage-num">STAGE {s.id}</span>
            <h2 id={`stage-${s.id}`} style={{ fontSize: 'var(--fs-lg)' }}>
              {s.title}
            </h2>
            <span className="small muted">{s.summary}</span>
          </div>
          <div className="grid grid-auto">
            {TOPICS.filter((t) => t.stage === s.id).map((t) => (
              <TopicCard key={t.id} t={t} data={data} isNext={next?.mod.topicId === t.id} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
