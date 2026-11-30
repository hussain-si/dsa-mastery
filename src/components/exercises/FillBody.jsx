import { Fragment, useState } from 'react';
import { highlightLines } from '../code/highlight.js';
import { normalizeCode, wrongFeedback } from '../../lib/text.js';

function Highlighted({ text, lang }) {
  const [toks] = highlightLines(text, lang);
  return (toks || []).map((t, i) =>
    t.type === 'plain' ? <span key={i}>{t.text}</span> : <span key={i} className={`tok-${t.type}`}>{t.text}</span>,
  );
}

export default function FillBody({ ex, locked, onCheck }) {
  const [values, setValues] = useState(() => ex.blanks.map(() => ''));
  const [marks, setMarks] = useState(() => ex.blanks.map(() => null));
  const lines = ex.code.split('\n');

  const check = () => {
    const res = ex.blanks.map((b, i) => b.accept.some((a) => normalizeCode(a) === normalizeCode(values[i])));
    setMarks(res);
    const correct = res.every(Boolean);
    if (correct) return onCheck({ correct: true, answer: values });
    const msgs = [];
    res.forEach((ok, i) => {
      if (ok) return;
      const b = ex.blanks[i];
      const known = wrongFeedback(values[i], b.wrong, normalizeCode);
      const label = ex.blanks.length > 1 ? `Blank ${i + 1}: ` : '';
      if (!values[i].trim()) msgs.push(`${label}still empty.`);
      else msgs.push(label + (known || b.hint || `\`${values[i]}\` is not right here. Think about what this position must produce for the code to work.`));
    });
    const okCount = res.filter(Boolean).length;
    if (okCount) msgs.unshift(`${okCount} of ${res.length} blanks correct.`);
    onCheck({ correct: false, answer: values, message: msgs.join('\n\n') });
  };

  return (
    <div className="stack-sm">
      <div className="code-block">
        <div className="code-head">
          <span className="lang">{ex.lang === 'javascript' ? 'JavaScript' : 'Java'}</span>
          <span className="xsmall">Fill in the highlighted blanks</span>
        </div>
        <pre className="code-pre">
          {lines.map((line, n) => {
            const parts = line.split(/\[\[(\d+)\]\]/);
            return (
              <div className="code-line" key={n}>
                <span className="code-gutter">{n + 1}</span>
                <span className="code-text">
                  {parts.map((p, i) => {
                    if (i % 2 === 0) return <Highlighted key={i} text={p} lang={ex.lang || 'java'} />;
                    const idx = Number(p);
                    const b = ex.blanks[idx];
                    const width = Math.max(8, (b.placeholder || '').length, values[idx].length + 2);
                    return (
                      <Fragment key={i}>
                        <input
                          className={`blank-input ${marks[idx] === true ? 'correct' : marks[idx] === false ? 'wrong' : ''}`}
                          style={{ width: `${width}ch` }}
                          value={values[idx]}
                          placeholder={b.placeholder || `blank ${idx + 1}`}
                          aria-label={`Blank ${idx + 1}`}
                          disabled={locked}
                          spellCheck={false}
                          onChange={(e) => {
                            const v = [...values];
                            v[idx] = e.target.value;
                            setValues(v);
                            const m = [...marks];
                            m[idx] = null;
                            setMarks(m);
                          }}
                          onKeyDown={(e) => e.key === 'Enter' && check()}
                        />
                      </Fragment>
                    );
                  })}
                </span>
              </div>
            );
          })}
        </pre>
      </div>
      <div>
        <button type="button" className="btn btn-primary btn-sm" onClick={check} disabled={locked || values.every((v) => !v.trim())}>
          Check blanks
        </button>
        <span className="xsmall faint" style={{ marginLeft: 8 }}>
          Spacing does not matter; spelling and symbols do.
        </span>
      </div>
    </div>
  );
}
