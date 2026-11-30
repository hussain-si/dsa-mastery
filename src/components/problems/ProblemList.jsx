import { Link } from 'react-router-dom';
import { useData } from '../../data/store.jsx';
import { problemStats, problemStatusLabel } from '../../data/selectors/progress.js';
import { PROBLEM_BY_ID, TOPIC_BY_ID } from '../../content/index.js';
import { Badge, LevelBadge, EmptyState } from '../ui/index.jsx';

export default function ProblemList({ ids, problems, showTopic = false, emptyText = 'No problems match.' }) {
  const { data } = useData();
  const list = problems || ids.map((id) => PROBLEM_BY_ID[id]).filter(Boolean);
  if (!list.length) return <EmptyState title="Nothing here">{emptyText}</EmptyState>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Problem</th>
            {showTopic && <th>Topic</th>}
            <th>Level</th>
            <th>Pattern</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {list.map((p) => {
            const st = problemStatusLabel(problemStats(data, p.id));
            return (
              <tr key={p.id}>
                <td>
                  <Link to={`/practice/${p.id}`} className="bold">
                    {p.title}
                  </Link>
                  <div className="xsmall faint">{p.solutions.length} approach{p.solutions.length === 1 ? '' : 'es'}</div>
                </td>
                {showTopic && <td className="small">{TOPIC_BY_ID[p.topicId]?.title}</td>}
                <td>
                  <LevelBadge level={p.level} />
                </td>
                <td className="small muted">{p.patterns.slice(0, 2).join(', ')}</td>
                <td>
                  <Badge tone={st.tone}>{st.label}</Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
