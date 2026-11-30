import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { MODULES, MODULE_BY_ID, PROBLEMS, PROBLEM_BY_ID, TOPIC_BY_ID } from '../content/index.js';
import { RATINGS, RATING_BY_ID, sortedDue, upcoming } from '../data/selectors/revision.js';
import { problemStats } from '../data/selectors/progress.js';
import { revisionCompletionRate } from '../data/selectors/analytics.js';
import RevisionCards from '../components/lesson/RevisionCards.jsx';
import { Badge, EmptyState, Modal, Stat } from '../components/ui/index.jsx';
import { formatDay } from '../lib/dates.js';

const titleOf = (i) => (i.itemType === 'problem' ? PROBLEM_BY_ID[i.itemId]?.title : TOPIC_BY_ID[i.itemId]?.title) || i.itemId;

function RatingSelect({ item }) {
  const { actions } = useData();
  return (
    <select
      className="select"
      style={{ width: 'auto', height: 26, fontSize: 12, padding: '0 6px' }}
      value={item.rating}
      aria-label={`Rating for ${titleOf(item)}`}
      onChange={(e) => actions.rateItem(item.itemType, item.itemId, e.target.value)}
    >
      {RATINGS.map((r) => (
        <option key={r.id} value={r.id}>
          {r.label}
        </option>
      ))}
    </select>
  );
}

function Row({ item, onReviewTopic, due }) {
  const { actions } = useData();
  const r = RATING_BY_ID[item.rating];
  return (
    <tr>
      <td>
        <Badge>{item.itemType}</Badge>
      </td>
      <td>
        <Link to={item.itemType === 'problem' ? `/practice/${item.itemId}` : `/learn/${item.itemId}`} className="bold">
          {titleOf(item)}
        </Link>
        {item.lapses > 0 && <div className="xsmall text-danger">{item.lapses} time{item.lapses > 1 ? 's' : ''} rated difficult</div>}
      </td>
      <td>
        <Badge tone={r?.tone}>{r?.label}</Badge>
      </td>
      <td className="small">{formatDay(item.dueDate)}</td>
      <td className="small mono">{item.reviewCount}</td>
      <td>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          {due &&
            (item.itemType === 'problem' ? (
              <Link className="btn btn-sm btn-primary" to={`/practice/${item.itemId}?mode=revision`}>
                Solve again
              </Link>
            ) : MODULE_BY_ID[item.itemId] ? (
              <button type="button" className="btn btn-sm btn-primary" onClick={() => onReviewTopic(item.itemId)}>
                Review
              </button>
            ) : null)}
          <RatingSelect item={item} />
          <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${titleOf(item)} from revision`} onClick={() => actions.removeRevisionItem(item.itemType, item.itemId)}>
            ×
          </button>
        </div>
      </td>
    </tr>
  );
}

function ItemTable({ items, due, onReviewTopic }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Item</th>
            <th>Rating</th>
            <th>Due</th>
            <th>Reviews</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <Row key={i.id} item={i} due={due} onReviewTopic={onReviewTopic} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function RevisionPage() {
  usePageTitle('Revision Center');
  const { data, actions } = useData();
  const [reviewTopic, setReviewTopic] = useState(null);
  const due = sortedDue(data.revisionItems);
  const later = upcoming(data.revisionItems);
  const rate = revisionCompletionRate(data);
  const revisionSolves = data.problemAttempts.filter((a) => a.isRevision);
  const cleanSolves = revisionSolves.filter((a) => a.status === 'solved' && !a.viewedSolution).length;

  // Problems the learner struggled with that are not scheduled yet.
  const struggled = PROBLEMS.filter((p) => {
    if (data.revisionItems[`problem:${p.id}`]) return false;
    const s = problemStats(data, p.id);
    return s.attempts > 0 && (!s.solved || !s.independent);
  });
  const unscheduledTopics = MODULES.filter((m) => !data.revisionItems[`topic:${m.topicId}`] && data.lessonProgress[m.id]?.completedAt);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Revision Center</h1>
          <p>
            Spaced revision: Difficult comes back tomorrow, Needs Practice in 2 days, Revise Later in 3, Understood doubles the interval (min 4 days), Easy
            multiplies it by 2.5 (min 7 days). Items you struggle with are shown first.
          </p>
        </div>
      </div>

      <div className="grid grid-4 mb-3">
        <div className="card card-tight">
          <Stat label="Due now" value={due.length} />
        </div>
        <div className="card card-tight">
          <Stat label="Scheduled later" value={later.length} />
        </div>
        <div className="card card-tight">
          <Stat label="Completion (30 days)" value={rate ? `${Math.round(rate.rate * 100)}%` : '–'} note={rate ? `${rate.done} done · ${rate.overdue} overdue` : 'No reviews yet'} />
        </div>
        <div className="card card-tight">
          <Stat label="Re-solved without solution" value={`${cleanSolves}/${revisionSolves.length}`} note="Revision attempts on problems" />
        </div>
      </div>

      <h2 className="mb-2" style={{ fontSize: 'var(--fs-lg)' }}>
        Due now
      </h2>
      {due.length ? (
        <ItemTable items={due} due onReviewTopic={setReviewTopic} />
      ) : (
        <EmptyState title="Nothing due">Rate topics (in each lesson's Summary) and problems (after you submit) to schedule revision.</EmptyState>
      )}

      {struggled.length > 0 && (
        <div className="card mt-4">
          <div className="card-head">
            <h3>Struggled with, not scheduled</h3>
            <span className="xsmall muted">Attempted but not solved independently</span>
          </div>
          <ul className="list">
            {struggled.map((p) => (
              <li key={p.id} className="small">
                <Link to={`/practice/${p.id}`} className="grow">
                  {p.title}
                </Link>
                <button type="button" className="btn btn-sm" onClick={() => actions.rateItem('problem', p.id, 'needs-practice')}>
                  Add as Needs Practice
                </button>
                <button type="button" className="btn btn-sm" onClick={() => actions.rateItem('problem', p.id, 'difficult')}>
                  Add as Difficult
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {unscheduledTopics.length > 0 && (
        <div className="card mt-3">
          <div className="card-head">
            <h3>Completed topics without a revision schedule</h3>
          </div>
          <ul className="list">
            {unscheduledTopics.map((m) => (
              <li key={m.id} className="small">
                <span className="grow">{m.title}</span>
                <button type="button" className="btn btn-sm" onClick={() => setReviewTopic(m.topicId)}>
                  Review and rate now
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {later.length > 0 && (
        <>
          <h2 className="mt-6 mb-2" style={{ fontSize: 'var(--fs-lg)' }}>
            Upcoming
          </h2>
          <ItemTable items={later} due={false} onReviewTopic={setReviewTopic} />
        </>
      )}

      <Modal open={Boolean(reviewTopic)} title={reviewTopic ? `Review: ${TOPIC_BY_ID[reviewTopic]?.title}` : ''} onClose={() => setReviewTopic(null)}>
        {reviewTopic && MODULE_BY_ID[reviewTopic] && (
          <RevisionCards mod={MODULE_BY_ID[reviewTopic]} isReview onRated={() => setReviewTopic(null)} />
        )}
      </Modal>
    </div>
  );
}
