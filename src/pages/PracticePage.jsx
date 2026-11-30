import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { MODULES, PROBLEMS, LEVELS } from '../content/index.js';
import { problemStats } from '../data/selectors/progress.js';
import ProblemList from '../components/problems/ProblemList.jsx';
import { Callout } from '../components/ui/index.jsx';

const STATUS = [
  { id: 'all', label: 'All' },
  { id: 'todo', label: 'Not attempted' },
  { id: 'unsolved', label: 'Attempted, not solved' },
  { id: 'not-independent', label: 'Solved with help' },
  { id: 'independent', label: 'Solved independently' },
];

export default function PracticePage() {
  usePageTitle('Practice Problems');
  const { data } = useData();
  const [topic, setTopic] = useState('all');
  const [level, setLevel] = useState('all');
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');

  const assessed = new Set(data.assessments.map((a) => a.topicId));
  const visible = PROBLEMS.filter((p) => !p.assessmentOnly || assessed.has(p.topicId));
  const hiddenCount = PROBLEMS.length - visible.length;

  const list = useMemo(
    () =>
      visible.filter((p) => {
        if (topic !== 'all' && p.topicId !== topic) return false;
        if (level !== 'all' && p.level !== level) return false;
        if (q && !`${p.title} ${p.patterns.join(' ')}`.toLowerCase().includes(q.toLowerCase())) return false;
        if (status === 'all') return true;
        const s = problemStats(data, p.id);
        if (status === 'todo') return s.attempts === 0;
        if (status === 'unsolved') return s.attempts > 0 && !s.solved;
        if (status === 'not-independent') return s.solved && !s.independent;
        if (status === 'independent') return s.independent;
        return true;
      }),
    [visible, topic, level, status, q, data],
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Practice Problems</h1>
          <p>Solve each problem before looking at hints. Progress counts as independent only without hints and without viewing a solution.</p>
        </div>
      </div>
      <div className="card card-tight mb-3">
        <div className="row">
          <select className="select" style={{ width: 'auto' }} value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Topic">
            <option value="all">All topics</option>
            {MODULES.map((m) => (
              <option key={m.topicId} value={m.topicId}>
                {m.title}
              </option>
            ))}
          </select>
          <select className="select" style={{ width: 'auto' }} value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
            <option value="all">All levels</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l[0].toUpperCase() + l.slice(1)}
              </option>
            ))}
          </select>
          <select className="select" style={{ width: 'auto' }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            {STATUS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <input className="input grow" style={{ minWidth: 180 }} placeholder="Filter by title or pattern" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter" />
          <span className="xsmall muted">{list.length} shown</span>
        </div>
      </div>
      <ProblemList problems={list} showTopic emptyText="No problems match these filters." />
      {hiddenCount > 0 && (
        <div className="mt-3">
          <Callout tone="neutral">
            <span className="small">
              {hiddenCount} unseen problem{hiddenCount === 1 ? ' is' : 's are'} reserved for topic assessments and stay hidden until you take them. See{' '}
              <Link to="/learn">Learn Concepts</Link>.
            </span>
          </Callout>
        </div>
      )}
    </div>
  );
}
