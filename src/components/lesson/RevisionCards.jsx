import { useState } from 'react';
import { useData } from '../../data/store.jsx';
import { RATINGS } from '../../data/selectors/revision.js';
import { Rich } from '../ui/index.jsx';
import { formatDay } from '../../lib/dates.js';

/**
 * Active-recall flashcards. Each card is answered in your head first, then
 * revealed and self-rated. The topic rating at the end schedules revision.
 */
export default function RevisionCards({ mod, isReview = false, onRated }) {
  const { data, actions } = useData();
  const [shown, setShown] = useState({});
  const [self, setSelf] = useState({});
  const item = data.revisionItems[`topic:${mod.topicId}`];
  const answered = Object.keys(self).length;
  const missed = Object.values(self).filter((v) => v === 'missed').length;
  const partial = Object.values(self).filter((v) => v === 'partial').length;

  const suggestion =
    answered < mod.revision.length ? null : missed >= 2 ? 'difficult' : missed === 1 || partial >= 2 ? 'needs-practice' : partial === 1 ? 'understood' : 'easy';

  return (
    <div className="stack">
      <div className="small muted">Answer each question in your head (or on paper) before revealing the answer. Then rate yourself honestly.</div>
      {mod.revision.map((c, i) => (
        <div className="flashcard" key={i}>
          <div className="flashcard-q">
            {i + 1}. <Rich md={c.q} inline />
          </div>
          {shown[i] ? (
            <>
              <div className="flashcard-a">
                <Rich md={c.a} />
              </div>
              <div className="row mt-2">
                <span className="xsmall muted">Did you know it?</span>
                {[
                  ['got', 'Yes'],
                  ['partial', 'Partly'],
                  ['missed', 'No'],
                ].map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    className={`btn btn-sm ${self[i] === k ? 'btn-primary' : ''}`}
                    onClick={() => setSelf((s) => ({ ...s, [i]: k }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button type="button" className="btn btn-sm mt-2" onClick={() => setShown((s) => ({ ...s, [i]: true }))}>
              Reveal answer
            </button>
          )}
        </div>
      ))}
      <div className="card card-tight">
        <div className="row-between">
          <span className="small bold">Schedule revision for {mod.title}</span>
          {item && <span className="xsmall muted">Next review: {formatDay(item.dueDate)}</span>}
        </div>
        {suggestion && (
          <div className="small muted mt-1">
            Based on your self-check ({answered - missed - partial} yes, {partial} partly, {missed} no), a fair rating is{' '}
            <strong>{RATINGS.find((r) => r.id === suggestion).label}</strong>.
          </div>
        )}
        <div className="row mt-2">
          {RATINGS.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`btn btn-sm ${suggestion === r.id ? 'btn-primary' : ''}`}
              title={r.help}
              onClick={() => {
                actions.rateItem('topic', mod.topicId, r.id, { isReview, topicId: mod.topicId });
                onRated?.(r.id);
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
