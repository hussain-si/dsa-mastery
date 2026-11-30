import { useState } from 'react';
import CodeBlock from '../code/CodeBlock.jsx';
import DryRun from '../lesson/DryRun.jsx';
import { Callout, Rich, Tabs } from '../ui/index.jsx';

function Approach({ s }) {
  return (
    <div className="stack">
      <Rich md={s.idea} />
      <CodeBlock code={s.code} title={s.name} />
      {s.steps?.length > 0 && (
        <div>
          <div className="block-title" style={{ marginTop: 0 }}>
            Step by step
          </div>
          <ol className="steps">
            {s.steps.map((st, i) => (
              <li key={i}>
                <Rich md={st} />
              </li>
            ))}
          </ol>
        </div>
      )}
      {s.dryrun && (
        <div>
          <div className="block-title" style={{ marginTop: 0 }}>
            Dry run
          </div>
          <DryRun code={s.dryrun.code} steps={s.dryrun.steps} title={s.dryrun.title || 'Dry run'} input={s.dryrun.input} />
        </div>
      )}
      <div className="grid grid-2">
        <div className="card card-tight">
          <div className="stat-label">Time</div>
          <div className="mono bold">{s.time}</div>
          {s.timeWhy && <Rich md={s.timeWhy} className="small muted mt-1" />}
        </div>
        <div className="card card-tight">
          <div className="stat-label">Space</div>
          <div className="mono bold">{s.space}</div>
          {s.spaceWhy && <Rich md={s.spaceWhy} className="small muted mt-1" />}
        </div>
      </div>
      <div className="grid grid-2">
        <div>
          <div className="small bold text-success">Advantages</div>
          <ul className="small">
            {(s.pros || []).map((p, i) => (
              <li key={i}>
                <Rich md={p} inline />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="small bold text-danger">Limitations</div>
          <ul className="small">
            {(s.cons || []).map((p, i) => (
              <li key={i}>
                <Rich md={p} inline />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Callout tone="tip" title="When to use this approach">
        <Rich md={s.when} />
      </Callout>
    </div>
  );
}

export default function SolutionExplorer({ problem, initial }) {
  const sols = problem.solutions || [];
  const [active, setActive] = useState(initial || sols[sols.length - 1]?.id || sols[0]?.id);
  const current = sols.find((s) => s.id === active) || sols[0];

  if (!sols.length) return null;

  return (
    <div className="stack">
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Approach</th>
              <th>Time</th>
              <th>Space</th>
              <th>Best when</th>
            </tr>
          </thead>
          <tbody>
            {sols.map((s, i) => (
              <tr key={s.id} className="clickable" onClick={() => setActive(s.id)} aria-selected={s.id === active}>
                <td className="mono">{i + 1}</td>
                <td className={s.id === active ? 'bold text-accent' : ''}>{s.name}</td>
                <td className="mono nowrap">{s.time}</td>
                <td className="mono">{s.space}</td>
                <td className="small muted">
                  <Rich md={s.when} inline />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {problem.noAlternatives && <Callout tone="neutral" title="Why only one approach?" md={problem.noAlternatives} />}
      {sols.length > 1 && (
        <Tabs
          ariaLabel="Approaches"
          active={current.id}
          onChange={setActive}
          tabs={sols.map((s, i) => ({ id: s.id, label: `${i + 1}. ${s.name}` }))}
        />
      )}
      <Approach s={current} />
      {problem.whyItWorks && (
        <Callout tone="info" title="Why the optimal solution works">
          <Rich md={problem.whyItWorks} />
        </Callout>
      )}
    </div>
  );
}
