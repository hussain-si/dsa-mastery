import { useMemo, useState } from 'react';
import { useData } from '../../data/store.jsx';
import { useSettings } from '../../data/settings.jsx';
import { exerciseHistory, topicPerformance } from '../../data/selectors/progress.js';
import { EXERCISE_TYPE_LABELS } from '../../content/index.js';
import { Badge, LevelBadge, Rich } from '../ui/index.jsx';
import PredictBody from './PredictBody.jsx';
import FillBody from './FillBody.jsx';
import BugBody from './BugBody.jsx';
import TraceBody from './TraceBody.jsx';
import OptionsBody from './OptionsBody.jsx';
import ImplementBody from './ImplementBody.jsx';

const BODIES = {
  predict: PredictBody,
  fill: FillBody,
  bug: BugBody,
  trace: TraceBody,
  choose: OptionsBody,
  compare: OptionsBody,
  optimize: OptionsBody,
  mcq: OptionsBody,
  implement: ImplementBody,
};

/**
 * Wraps every exercise type with: attempt recording, progressive hints,
 * explanatory feedback (never a bare "wrong"), and adaptive support.
 */
export default function ExerciseCard({ ex, context = 'lesson', compact = false }) {
  const { data, actions } = useData();
  const { settings } = useSettings();
  const history = exerciseHistory(data, ex.id);
  const perf = useMemo(() => topicPerformance(data, ex.topicId), [data, ex.topicId]);

  const [hintsShown, setHintsShown] = useState(0);
  const [result, setResult] = useState(null); // { correct, message }
  const [wrongCount, setWrongCount] = useState(0);
  const [showExplain, setShowExplain] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [solvedNow, setSolvedNow] = useState(false);

  const Body = BODIES[ex.type];
  const hints = ex.hints || [];

  // Adaptive hint policy.
  const mode = settings.hintMode === 'adaptive' ? perf.mode : settings.hintMode;
  const hintsAvailable = hints.length > 0 && (mode === 'always' || mode === 'normal' || mode === 'struggling' || wrongCount > 0);
  const struggling = wrongCount >= 2 || (mode === 'struggling' && wrongCount >= 1);

  const onCheck = ({ correct, answer, message }) => {
    actions.recordExerciseAttempt({
      exerciseId: ex.id,
      topicId: ex.topicId,
      lessonId: ex.lessonId,
      correct,
      hintsUsed: hintsShown + (showExplain ? 1 : 0),
      answer,
      context,
    });
    setResult({ correct, message });
    if (correct) setSolvedNow(true);
    else setWrongCount((n) => n + 1);
  };

  const tryAgain = () => {
    setResult(null);
    setSolvedNow(false);
    setResetKey((k) => k + 1);
  };

  if (!Body) {
    return <div className="callout danger">Unknown exercise type: {ex.type}</div>;
  }

  const passedBefore = history.passed && !solvedNow;

  return (
    <div className="exercise block" id={`ex-${ex.id}`}>
      <div className="exercise-head">
        <span className="exercise-type">{EXERCISE_TYPE_LABELS[ex.type] || ex.type}</span>
        <span className="exercise-title grow">{ex.title}</span>
        {ex.level && <LevelBadge level={ex.level} />}
        {history.passed && <Badge tone="success">{history.firstTry ? 'Solved first try' : 'Solved'}</Badge>}
        {!history.passed && history.attempts > 0 && <Badge tone="warning">{history.attempts} tries</Badge>}
      </div>
      <div className="exercise-body">
        {ex.prompt && <Rich md={ex.prompt} />}
        <Body key={resetKey} ex={ex} locked={Boolean(result?.correct)} onCheck={onCheck} compact={compact} />

        {result && (
          <div className={`feedback ${result.correct ? 'correct' : 'wrong'}`} role="status">
            <div className="feedback-title">{result.correct ? 'Correct' : 'Not quite'}</div>
            {result.message && <Rich md={result.message} />}
            {result.correct && ex.explain && (
              <div className="mt-2">
                <Rich md={`**Why:** ${ex.explain}`} />
              </div>
            )}
          </div>
        )}

        {!result?.correct && struggling && (
          <div className="callout neutral mt-3">
            <div className="callout-title">Stuck? That is normal.</div>
            <Rich
              md={
                ex.remedy ||
                'Slow down and trace the code one line at a time on paper, writing every variable after each line. If the idea itself is unclear, re-read the section above (use **Explain differently** where available), then come back.'
              }
            />
            {!showExplain && ex.explain && (
              <button type="button" className="btn btn-sm mt-2" onClick={() => setShowExplain(true)}>
                Show the explanation (counts as a hint)
              </button>
            )}
          </div>
        )}
        {showExplain && !result?.correct && (
          <div className="feedback info">
            <div className="feedback-title">Explanation</div>
            <Rich md={ex.explain} />
          </div>
        )}

        {hintsShown > 0 && (
          <div className="hints">
            {hints.slice(0, hintsShown).map((h, i) => (
              <div className="hint" key={i}>
                <div className="hint-label">Hint {i + 1}</div>
                <Rich md={h} />
              </div>
            ))}
          </div>
        )}

        <div className="exercise-actions">
          {result && !result.correct && (
            <button type="button" className="btn btn-sm" onClick={tryAgain}>
              Try again
            </button>
          )}
          {(result?.correct || passedBefore) && (
            <button type="button" className="btn btn-sm" onClick={tryAgain}>
              Practise again
            </button>
          )}
          {hintsAvailable && hintsShown < hints.length && !result?.correct && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setHintsShown((n) => n + 1)}>
              {hintsShown === 0 ? 'Show a hint' : 'Next hint'} ({hintsShown}/{hints.length})
            </button>
          )}
          {!hintsAvailable && hints.length > 0 && !result?.correct && (
            <span className="xsmall faint">
              {mode === 'strong' ? 'Challenge mode: hints unlock after a wrong attempt.' : 'Hints unlock after your first attempt.'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
