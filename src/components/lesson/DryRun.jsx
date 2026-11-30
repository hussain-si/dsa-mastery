import { useEffect, useState } from 'react';
import CodeBlock from '../code/CodeBlock.jsx';
import StateView from './StateView.jsx';
import { Rich } from '../ui/index.jsx';

/**
 * Step-through execution trace. Each step highlights a code line and shows
 * the state after that line runs, with a short explanation.
 */
export default function DryRun({ title, code, steps, input, lang = 'java' }) {
  const [i, setI] = useState(0);
  const step = steps[i] || {};
  const prev = steps[i - 1];

  useEffect(() => setI(0), [code]);

  const onKey = (e) => {
    if (e.key === 'ArrowRight') setI((x) => Math.min(steps.length - 1, x + 1));
    if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1));
  };

  return (
    <div className="dryrun" onKeyDown={onKey}>
      <div className="dryrun-head">
        <span className="small">
          <span className="bold">{title || 'Dry run'}</span>
          {input && <span className="muted"> · {input}</span>}
        </span>
        <span className="row">
          <button type="button" className="btn btn-sm" onClick={() => setI(0)} disabled={i === 0}>
            Reset
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setI(i - 1)} disabled={i === 0} aria-label="Previous step">
            ← Prev
          </button>
          <span className="xsmall muted" aria-live="polite" style={{ minWidth: 70, textAlign: 'center' }}>
            Step {i + 1} / {steps.length}
          </span>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => setI(i + 1)}
            disabled={i >= steps.length - 1}
            aria-label="Next step"
          >
            Next →
          </button>
        </span>
      </div>
      <div className="dryrun-body">
        <CodeBlock code={code} lang={lang} highlight={step.line ? [step.line] : []} copyable={false} title={`line ${step.line ?? '–'}`} />
        <div className="dryrun-state">
          <StateView state={step} prevVars={prev?.vars} />
          {step.output != null && (
            <div>
              <div className="xsmall muted mb-2">output</div>
              <pre className="console" style={{ margin: 0 }}>
                {step.output}
              </pre>
            </div>
          )}
        </div>
      </div>
      <div className="dryrun-note">
        <Rich md={step.note} />
      </div>
    </div>
  );
}
