import { Link } from 'react-router-dom';
import CodeBlock from '../code/CodeBlock.jsx';
import DryRun from './DryRun.jsx';
import RevisionCards from './RevisionCards.jsx';
import ExplainBox from './ExplainBox.jsx';
import ExerciseCard from '../exercises/ExerciseCard.jsx';
import SolutionExplorer from '../problems/SolutionExplorer.jsx';
import ProblemList from '../problems/ProblemList.jsx';
import Visualizer from '../visualizers/index.jsx';
import { Callout, Rich } from '../ui/index.jsx';
import { EXERCISE_BY_ID, LEVELS, PROBLEM_BY_ID } from '../../content/index.js';

function Table({ columns, rows }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) => (
                <td key={j} className={j === 0 && columns[0] === '' ? 'bold small' : 'small'}>
                  <Rich md={String(cell)} inline />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Block({ block, mod }) {
  switch (block.type) {
    case 'text':
      return <Rich md={block.md} className="block" />;
    case 'heading':
      return <h3 className="block-title">{block.text}</h3>;
    case 'code':
      return (
        <div className="block">
          <CodeBlock code={block.code} lang={block.lang || 'java'} title={block.title} output={block.output} highlight={block.highlight} />
          {block.note && <Rich md={block.note} className="small muted" />}
        </div>
      );
    case 'callout':
      return (
        <div className="block">
          <Callout tone={block.tone} title={block.title} md={block.md} />
        </div>
      );
    case 'list': {
      const L = block.ordered ? 'ol' : 'ul';
      return (
        <L className="block">
          {block.items.map((it, i) => (
            <li key={i}>
              <Rich md={it} inline />
            </li>
          ))}
        </L>
      );
    }
    case 'steps':
      return (
        <ol className="steps block">
          {block.items.map((it, i) => (
            <li key={i}>
              <Rich md={it} />
            </li>
          ))}
        </ol>
      );
    case 'table':
      return (
        <div className="block">
          <Table columns={block.columns} rows={block.rows} />
        </div>
      );
    case 'operations':
      return (
        <div className="op-list block">
          {block.items.map((op, i) => (
            <div className="op-item" key={i}>
              <div className="row-between">
                <span className="op-name">{op.name}</span>
                {op.returns && <span className="op-returns">{op.returns}</span>}
              </div>
              <Rich md={op.md} className="small mt-1" />
              <CodeBlock code={op.code} output={op.output} />
            </div>
          ))}
        </div>
      );
    case 'dryrun':
      return (
        <div className="block">
          <DryRun title={block.title} code={block.code} steps={block.steps} input={block.input} lang={block.lang} />
        </div>
      );
    case 'example':
      return (
        <dl className="example-io block">
          <dt>Input</dt>
          <dd>{block.input}</dd>
          <dt>Output</dt>
          <dd>{block.output}</dd>
          {block.explain && (
            <>
              <dt>Why</dt>
              <dd className="prose">
                <Rich md={block.explain} inline />
              </dd>
            </>
          )}
        </dl>
      );
    case 'viz':
      return (
        <div className="block">
          <Visualizer name={block.name} props={block.props} />
        </div>
      );
    case 'exercise': {
      const ex = EXERCISE_BY_ID[block.id];
      return ex ? <ExerciseCard ex={ex} /> : <Callout tone="danger">Missing exercise {block.id}</Callout>;
    }
    case 'problem':
      return <ProblemList ids={[block.id]} />;
    case 'problems': {
      const byLevel = LEVELS.map((lv) => ({ lv, ids: block.ids.filter((id) => PROBLEM_BY_ID[id]?.level === lv) })).filter((g) => g.ids.length);
      return (
        <div className="block stack">
          {byLevel.map((g) => (
            <div key={g.lv}>
              <div className="divider-label">{g.lv} problems</div>
              <ProblemList ids={g.ids} />
            </div>
          ))}
        </div>
      );
    }
    case 'solutions': {
      const p = PROBLEM_BY_ID[block.problemId];
      if (!p) return null;
      return (
        <div className="block stack-sm">
          <div className="row-between">
            <span className="small">
              Problem: <Link to={`/practice/${p.id}`}>{p.title}</Link>. <Rich md={p.statement} inline />
            </span>
          </div>
          <SolutionExplorer problem={p} />
        </div>
      );
    }
    case 'transfer':
      return (
        <div className="block">
          {block.title && <h3 className="block-title">{block.title}</h3>}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>From → to</th>
                  <th>Stays the same</th>
                  <th>What changes</th>
                </tr>
              </thead>
              <tbody>
                {block.items.map((it, i) => (
                  <tr key={i}>
                    <td className="small bold">{it.problemId ? <Link to={`/practice/${it.problemId}`}>{it.title}</Link> : it.title}</td>
                    <td className="small">
                      <Rich md={it.same} inline />
                    </td>
                    <td className="small">
                      <Rich md={it.changes} inline />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case 'keypoints':
      return (
        <div className="callout tip block">
          <div className="callout-title">{block.title || 'Key points'}</div>
          <ul>
            {block.items.map((it, i) => (
              <li key={i}>
                <Rich md={it} inline />
              </li>
            ))}
          </ul>
        </div>
      );
    case 'mistakes':
      return (
        <div className="callout warning block">
          <div className="callout-title">{block.title || 'Common mistakes'}</div>
          <ul>
            {block.items.map((it, i) => (
              <li key={i}>
                <Rich md={it} inline />
              </li>
            ))}
          </ul>
        </div>
      );
    case 'compare':
      return (
        <div className="compare-grid block">
          {block.columns.map((c, i) => (
            <div className="card card-tight" key={i}>
              <h4 className="mb-2">{c.title}</h4>
              <Rich md={c.md} className="small" />
              {c.code && <CodeBlock code={c.code} output={c.output} />}
            </div>
          ))}
        </div>
      );
    case 'revision':
      return (
        <div className="block">
          <h3 className="block-title">Revision questions</h3>
          <RevisionCards mod={mod} />
        </div>
      );
    case 'explain':
      return (
        <div className="block mt-4">
          <ExplainBox topicId={mod.topicId} keyIdeas={mod.keyIdeas} model={mod.modelExplanation} />
        </div>
      );
    default:
      return <Callout tone="danger">Unknown block type: {block.type}</Callout>;
  }
}

export default function Blocks({ blocks, mod }) {
  return blocks.map((b, i) => <Block key={i} block={b} mod={mod} />);
}
