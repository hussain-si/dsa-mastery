import { useState } from 'react';
import CodeBlock from '../code/CodeBlock.jsx';
import { normalizeOutput, wrongFeedback } from '../../lib/text.js';

function lineReport(given, expected) {
  const g = normalizeOutput(given).split('\n');
  const e = normalizeOutput(expected).split('\n');
  if (g.length !== e.length) {
    return `The program prints **${e.length} line${e.length === 1 ? '' : 's'}**, and your answer has ${g.length}. Count the \`println\` calls that actually run.`;
  }
  const right = [];
  const wrong = [];
  e.forEach((line, i) => (g[i] === line ? right : wrong).push(i + 1));
  if (!right.length) return 'None of the lines match yet. Trace the code from the top and write each variable down after every statement.';
  return `Line${right.length > 1 ? 's' : ''} ${right.join(', ')} ${right.length > 1 ? 'are' : 'is'} correct. Line${wrong.length > 1 ? 's' : ''} ${wrong.join(', ')} ${wrong.length > 1 ? 'are' : 'is'} not. Re-trace the statement${wrong.length > 1 ? 's' : ''} that print${wrong.length > 1 ? '' : 's'} ${wrong.length > 1 ? 'them' : 'it'}.`;
}

export default function PredictBody({ ex, locked, onCheck }) {
  const [value, setValue] = useState('');
  const expectedLines = normalizeOutput(ex.answer).split('\n').length;

  const check = () => {
    const accepted = [ex.answer, ...(ex.accept || [])];
    const correct = accepted.some((a) => normalizeOutput(a) === normalizeOutput(value));
    if (correct) return onCheck({ correct: true, answer: value });
    const known = wrongFeedback(value, ex.wrong, normalizeOutput);
    onCheck({ correct: false, answer: value, message: known || lineReport(value, ex.answer) });
  };

  return (
    <div className="stack-sm">
      <CodeBlock code={ex.code} lang={ex.lang || 'java'} copyable={false} />
      <label className="label" htmlFor={`in-${ex.id}`}>
        What is printed? <span className="faint">(one line per println{expectedLines > 1 ? `, ${expectedLines} lines` : ''})</span>
      </label>
      <textarea
        id={`in-${ex.id}`}
        className="textarea input-code"
        rows={Math.max(2, expectedLines)}
        style={{ minHeight: 0 }}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={locked}
        spellCheck={false}
        placeholder="Type the exact output"
      />
      <div>
        <button type="button" className="btn btn-primary btn-sm" onClick={check} disabled={locked || !value.trim()}>
          Check answer
        </button>
      </div>
    </div>
  );
}
