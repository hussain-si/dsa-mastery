import { Rich } from '../ui/index.jsx';

export function Examples({ examples }) {
  return examples.map((ex, i) => (
    <div key={i}>
      <div className="small bold mt-2">Example {i + 1}</div>
      <dl className="example-io">
        <dt>Input</dt>
        <dd>{ex.input}</dd>
        <dt>Output</dt>
        <dd>{ex.output}</dd>
        {ex.explain && (
          <>
            <dt>Why</dt>
            <dd className="prose">
              <Rich md={ex.explain} inline />
            </dd>
          </>
        )}
      </dl>
    </div>
  ));
}

export default function ProblemStatement({ problem }) {
  return (
    <div className="stack-sm">
      <Rich md={problem.statement} />
      <Examples examples={problem.examples} />
      <div className="small bold mt-2">Constraints</div>
      <ul className="small">
        {problem.constraints.map((c, i) => (
          <li key={i}>
            <Rich md={c} inline />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The "understand the problem" checklist: asking / input / output. */
export function Understand({ problem }) {
  const u = problem.understand;
  if (!u) return null;
  return (
    <div className="table-wrap">
      <table className="table">
        <tbody>
          <tr>
            <th style={{ width: 150 }}>What is it asking?</th>
            <td>
              <Rich md={u.asking} inline />
            </td>
          </tr>
          <tr>
            <th>Input</th>
            <td>
              <Rich md={u.input} inline />
            </td>
          </tr>
          <tr>
            <th>Expected output</th>
            <td>
              <Rich md={u.output} inline />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Teaching walkthrough: thinking process, mistakes, edge cases, variations. */
export function Walkthrough({ problem }) {
  return (
    <div className="stack">
      <div>
        <h3 className="mb-2">How to think about it</h3>
        <ol className="steps">
          {problem.thinking.map((t, i) => (
            <li key={i}>
              <Rich md={t} />
            </li>
          ))}
        </ol>
      </div>
      <div className="grid grid-2">
        <div className="card card-tight">
          <h4 className="mb-2">Common mistakes</h4>
          <ul className="small">
            {problem.mistakes.map((m, i) => (
              <li key={i}>
                <Rich md={m} inline />
              </li>
            ))}
          </ul>
        </div>
        <div className="card card-tight">
          <h4 className="mb-2">Edge cases to test</h4>
          <ul className="small">
            {problem.edgeCases.map((m, i) => (
              <li key={i}>
                <Rich md={m} inline />
              </li>
            ))}
          </ul>
        </div>
      </div>
      {problem.transfer && (
        <div className="callout purple">
          <div className="callout-title">Pattern: {problem.transfer.pattern}</div>
          <div className="small">
            <strong>Stays the same:</strong> <Rich md={problem.transfer.same} inline />
          </div>
          <div className="small">
            <strong>Changes here:</strong> <Rich md={problem.transfer.changes} inline />
          </div>
        </div>
      )}
      {problem.variations?.length > 0 && (
        <div>
          <h4 className="mb-2">Variations that use the same pattern</h4>
          <ul className="list">
            {problem.variations.map((v, i) => (
              <li key={i} style={{ display: 'block' }}>
                <span className="bold">
                  {v.problemId ? <Rich md={`[${v.title}](/practice/${v.problemId})`} inline /> : v.title}
                </span>
                <span className="muted small">: {v.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
