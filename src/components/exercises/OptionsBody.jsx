import { useState } from 'react';
import CodeBlock from '../code/CodeBlock.jsx';
import StateView from '../lesson/StateView.jsx';
import { renderInline } from '../ui/Rich.jsx';

/** Used by choose-next-step, compare-approaches, optimize and concept-check exercises. */
export default function OptionsBody({ ex, locked, onCheck }) {
  const [sel, setSel] = useState(() => new Set());
  const [checked, setChecked] = useState(false);
  const multi = Boolean(ex.multi);

  const toggle = (i) => {
    if (locked) return;
    setChecked(false);
    setSel((s) => {
      const n = new Set(multi ? s : []);
      if (s.has(i) && multi) n.delete(i);
      else n.add(i);
      return n;
    });
  };

  const check = () => {
    setChecked(true);
    const correctIdx = ex.options.map((o, i) => (o.correct ? i : null)).filter((i) => i != null);
    const correct = correctIdx.length === sel.size && correctIdx.every((i) => sel.has(i));
    const answer = [...sel];
    if (!multi) {
      const o = ex.options[answer[0]];
      return onCheck({ correct, answer, message: o.feedback });
    }
    const parts = [];
    for (const i of answer) if (!ex.options[i].correct) parts.push(`**${String.fromCharCode(65 + i)}** should not be selected: ${ex.options[i].feedback}`);
    const missed = correctIdx.filter((i) => !sel.has(i));
    if (missed.length) parts.push(`You missed ${missed.length} correct option${missed.length > 1 ? 's' : ''}. Re-read the remaining choices.`);
    if (correct) for (const i of answer) parts.push(`**${String.fromCharCode(65 + i)}**: ${ex.options[i].feedback}`);
    onCheck({ correct, answer, message: parts.join('\n\n') });
  };

  return (
    <div className="stack-sm">
      {ex.code && <CodeBlock code={ex.code} lang={ex.lang || 'java'} copyable={false} />}
      {ex.state && (
        <div className="card card-tight" style={{ background: 'var(--surface-2)' }}>
          <StateView state={ex.state} />
        </div>
      )}
      {multi && <div className="xsmall muted">Select all that apply.</div>}
      <div className="options" role={multi ? 'group' : 'radiogroup'}>
        {ex.options.map((o, i) => {
          const isSel = sel.has(i);
          let cls = isSel ? 'selected' : '';
          if (locked && o.correct) cls = 'correct';
          else if (checked && isSel && !o.correct) cls = 'wrong';
          return (
            <button
              type="button"
              key={i}
              role={multi ? 'checkbox' : 'radio'}
              aria-checked={isSel}
              className={`option ${cls}`}
              onClick={() => toggle(i)}
              disabled={locked}
            >
              <span className="opt-key">{multi ? (isSel ? '✓' : '') : String.fromCharCode(65 + i)}</span>
              <span>{renderInline(o.text)}</span>
            </button>
          );
        })}
      </div>
      <div>
        <button type="button" className="btn btn-primary btn-sm" onClick={check} disabled={locked || sel.size === 0}>
          Check answer
        </button>
      </div>
    </div>
  );
}
