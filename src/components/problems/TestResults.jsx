import { formatArgs, formatValue } from '../../execution/compare.js';

/** Lists test cases; with `results`, shows pass/fail, actual output and errors. */
export default function TestResults({ tests, results, params }) {
  const byIndex = new Map((results || []).map((r) => [r.index, r]));
  const passed = results ? results.filter((r) => r.passed).length : null;
  return (
    <div className="card card-flush">
      <div className="row-between" style={{ padding: '6px 10px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
        <span className="small bold">Test cases</span>
        {passed != null && (
          <span className={`small bold ${passed === tests.length ? 'text-success' : 'text-danger'}`}>
            {passed}/{tests.length} passed
          </span>
        )}
      </div>
      {tests.map((t, i) => {
        const r = byIndex.get(i);
        const state = !r ? 'pending' : r.passed ? 'pass' : 'fail';
        return (
          <div className="test-row" key={i}>
            <span className={`test-icon ${state}`} aria-label={state}>
              {state === 'pass' ? '✓' : state === 'fail' ? '✗' : '○'}
            </span>
            <div className="stack-sm" style={{ gap: 2 }}>
              <div>
                <span className="muted">Input </span>
                <span className="mono">
                  {params?.length
                    ? t.args.map((a, j) => `${params[j] || `arg${j + 1}`} = ${formatValue(a)}`).join(', ')
                    : formatArgs(t.args)}
                </span>
              </div>
              <div>
                <span className="muted">Expected </span>
                <span className="mono">{formatValue(t.expected)}</span>
              </div>
              {r && !r.passed && r.actual != null && (
                <div>
                  <span className="muted">Got </span>
                  <span className="mono text-danger">{r.actual}</span>
                </div>
              )}
              {r?.error && <div className="mono text-danger xsmall">{r.error}</div>}
              {r?.logs?.length > 0 && <div className="mono xsmall faint">console: {r.logs.join(' | ')}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
