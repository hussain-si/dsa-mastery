import { useState } from 'react';
import CodeBlock from '../code/CodeBlock.jsx';

const norm = (v) => String(v ?? '').replace(/\s+/g, '').replace(/^"(.*)"$/, '$1').toLowerCase();

export default function TraceBody({ ex, locked, onCheck }) {
  const inputCols = ex.columns.filter((c) => !c.given);
  const [vals, setVals] = useState(() => ex.rows.map(() => ({})));
  const [marks, setMarks] = useState(null);

  const set = (r, key, v) => {
    const next = vals.map((row, i) => (i === r ? { ...row, [key]: v } : row));
    setVals(next);
    setMarks(null);
  };

  const check = () => {
    const m = ex.rows.map((row, r) => Object.fromEntries(inputCols.map((c) => [c.key, norm(vals[r][c.key]) === norm(row[c.key])])));
    setMarks(m);
    const wrongCells = [];
    m.forEach((row, r) => inputCols.forEach((c) => !row[c.key] && wrongCells.push({ r, c })));
    if (!wrongCells.length) return onCheck({ correct: true, answer: vals });
    const total = ex.rows.length * inputCols.length;
    const cols = [...new Set(wrongCells.map((w) => w.c.key))];
    const firstRow = Math.min(...wrongCells.map((w) => w.r)) + 1;
    const lines = [`${total - wrongCells.length} of ${total} cells are correct. The first mistake is in **row ${firstRow}**: everything after it depends on that step.`];
    for (const k of cols) if (ex.cellFeedback?.[k]) lines.push(`\`${ex.columns.find((c) => c.key === k).label}\`: ${ex.cellFeedback[k]}`);
    onCheck({ correct: false, answer: vals, message: lines.join('\n\n') });
  };

  return (
    <div className="stack-sm">
      {ex.code && <CodeBlock code={ex.code} lang={ex.lang || 'java'} copyable={false} />}
      <div className="table-wrap">
        <table className="table dr-table">
          <thead>
            <tr>
              <th>#</th>
              {ex.columns.map((c) => (
                <th key={c.key} className="mono" style={{ textTransform: 'none' }}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ex.rows.map((row, r) => (
              <tr key={r}>
                <td className="mono faint">{r + 1}</td>
                {ex.columns.map((c) =>
                  c.given ? (
                    <td key={c.key} className="mono">
                      {row[c.key]}
                    </td>
                  ) : (
                    <td key={c.key}>
                      <input
                        aria-label={`Row ${r + 1} ${c.label}`}
                        className={marks ? (marks[r][c.key] ? 'correct' : 'wrong') : ''}
                        value={vals[r][c.key] || ''}
                        onChange={(e) => set(r, c.key, e.target.value)}
                        disabled={locked}
                        spellCheck={false}
                      />
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div>
        <button type="button" className="btn btn-primary btn-sm" onClick={check} disabled={locked}>
          Check trace
        </button>
      </div>
    </div>
  );
}
