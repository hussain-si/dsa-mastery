import { useState } from 'react';
import CodeBlock from '../code/CodeBlock.jsx';
import Rich, { renderInline } from '../ui/Rich.jsx';

export default function BugBody({ ex, locked, onCheck }) {
  const [line, setLine] = useState(null);
  const [lineOk, setLineOk] = useState(false);
  const [fix, setFix] = useState(null);

  const pickLine = (n) => {
    if (locked || lineOk) return;
    setLine(n);
    if (n === ex.bugLine) {
      setLineOk(true);
    } else {
      onCheck({
        correct: false,
        answer: { line: n },
        message:
          ex.lineFeedback?.[n] ? `Line ${n}: ${ex.lineFeedback[n]} Keep looking.` : `Line ${n} is not the problem. Look for a line that can fail at runtime or compute the wrong value.`,
      });
    }
  };

  const checkFix = () => {
    const f = ex.fixes[fix];
    onCheck({ correct: Boolean(f.correct), answer: { line, fix }, message: f.feedback });
  };

  return (
    <div className="stack-sm">
      <div className="xsmall muted">{lineOk ? `Line ${ex.bugLine} is the bug. Now choose the fix.` : 'Step 1: click the line that contains the bug.'}</div>
      <CodeBlock
        code={ex.code}
        lang={ex.lang || 'java'}
        copyable={false}
        onLineClick={lineOk || locked ? undefined : pickLine}
        lineClass={(n) => (lineOk && n === ex.bugLine ? 'bad' : n === line && !lineOk ? 'selected' : '')}
      />
      {lineOk && (
        <>
          <div className="small bold">Step 2: which change fixes it?</div>
          <div className="options" role="radiogroup">
            {ex.fixes.map((f, i) => (
              <button
                type="button"
                key={i}
                role="radio"
                aria-checked={fix === i}
                className={`option ${fix === i ? 'selected' : ''} ${locked && f.correct ? 'correct' : ''}`}
                onClick={() => !locked && setFix(i)}
                disabled={locked}
              >
                <span className="opt-key">{String.fromCharCode(65 + i)}</span>
                <span>{renderInline(f.text)}</span>
              </button>
            ))}
          </div>
          <div>
            <button type="button" className="btn btn-primary btn-sm" onClick={checkFix} disabled={locked || fix == null}>
              Check fix
            </button>
          </div>
        </>
      )}
      {ex.bugPrompt && <Rich md={ex.bugPrompt} />}
    </div>
  );
}
