import { useState } from 'react';
import { useData } from '../../data/store.jsx';
import { keywordCoverage } from '../../lib/text.js';
import { Rich } from '../ui/index.jsx';

/**
 * "Explain it in your own words". The keyword check only reports which key
 * ideas were mentioned; it is not a grade. The model explanation is shown
 * after saving so the learner can compare.
 */
export default function ExplainBox({ topicId, keyIdeas, model, title = 'Explain it in your own words' }) {
  const { data, actions } = useData();
  const saved = data.topicProgress[topicId]?.explanation || '';
  const [text, setText] = useState(saved);
  const [showModel, setShowModel] = useState(false);
  const cov = keywordCoverage(saved, keyIdeas);

  return (
    <div className="card">
      <div className="card-head">
        <h3>{title}</h3>
        {saved && (
          <span className={`badge ${cov.ratio >= 0.6 ? 'badge-success' : 'badge-warning'}`}>
            {cov.met}/{cov.total} key ideas
          </span>
        )}
      </div>
      <p className="small muted">
        Write 3–6 sentences as if teaching a friend: what it is, why it is useful, how it works, and its cost. Explaining is one of the mastery criteria.
      </p>
      <textarea className="textarea" rows={5} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your explanation" />
      <div className="row mt-2">
        <button type="button" className="btn btn-primary btn-sm" disabled={text.trim().length < 20 || text === saved} onClick={() => actions.saveExplanation(topicId, text.trim())}>
          Save explanation
        </button>
        <span className="xsmall faint">{text.trim().split(/\s+/).filter(Boolean).length} words</span>
      </div>
      {saved && (
        <div className="mt-3">
          <div className="small bold">Key ideas check</div>
          <ul className="criteria mt-1">
            {cov.results.map((r) => (
              <li key={r.idea} className={r.met ? 'met' : ''}>
                <span className="mark">✓</span>
                <span>{r.idea}</span>
              </li>
            ))}
          </ul>
          <div className="xsmall faint">This only checks whether you mentioned each idea, not whether your wording is right. Compare with the model below.</div>
          {model && (
            <>
              <button type="button" className="btn btn-sm mt-2" onClick={() => setShowModel((s) => !s)}>
                {showModel ? 'Hide' : 'Compare with'} a model explanation
              </button>
              {showModel && (
                <div className="callout neutral mt-2">
                  <Rich md={model} />
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
