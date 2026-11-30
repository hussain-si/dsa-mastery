import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import { ASSESSMENT_BY_TOPIC, MODULE_BY_ID, PROBLEM_BY_ID, javaStarter, jsStarter } from '../content/index.js';
import { lessonSummary } from '../data/selectors/progress.js';
import { computeMastery, MASTERY_STATUS } from '../data/selectors/mastery.js';
import { keywordCoverage } from '../lib/text.js';
import { formatRelative } from '../lib/dates.js';
import ProblemStatement from '../components/problems/ProblemStatement.jsx';
import CodeTask from '../components/problems/CodeTask.jsx';
import CodeBlock from '../components/code/CodeBlock.jsx';
import { Badge, Callout, EmptyState, ProgressBar, Rich } from '../components/ui/index.jsx';
import { renderInline } from '../components/ui/Rich.jsx';

const DIMENSIONS = [
  { id: 'concept', label: 'Concept understanding' },
  { id: 'pattern', label: 'Pattern recognition' },
  { id: 'implementation', label: 'Independent implementation' },
  { id: 'correctness', label: 'Correctness (tests)' },
  { id: 'complexity', label: 'Complexity analysis' },
  { id: 'edge', label: 'Edge cases' },
  { id: 'explain', label: 'Explaining why it works' },
];

const ADVICE = {
  concept: 'Re-read the concept and Java-operations sections, then redo the basic exercises without hints.',
  pattern: 'Go back to the Patterns section and the transfer table. For each practice problem, name the pattern before coding.',
  implementation: 'Solve two more intermediate problems from scratch without hints, then retake the assessment.',
  correctness: 'Trace your solution on each test, especially the first failing one. Most failures are off-by-one or missing edge cases.',
  complexity: 'For every problem you solve, write the time and space complexity before reading the solution, and justify each term.',
  edge: 'Before coding, list edge cases: empty input, one element, duplicates, negatives, no answer. Check the edge-case list in each walkthrough.',
  explain: 'Practise explaining a solution aloud: what you store, why it is correct, why it counts or finds everything exactly once, and its cost.',
};

function Question({ it, value, onChange, reveal }) {
  const sel = value || [];
  const toggle = (i) => {
    if (reveal) return;
    if (it.multi) onChange(sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i]);
    else onChange([i]);
  };
  return (
    <div className="exercise block">
      <div className="exercise-head">
        <span className="exercise-type">{DIMENSIONS.find((d) => d.id === it.dimension)?.label}</span>
        {it.multi && <span className="xsmall muted">Select all that apply</span>}
      </div>
      <div className="exercise-body">
        <Rich md={it.prompt} />
        {it.code && <CodeBlock code={it.code} copyable={false} />}
        <div className="options">
          {it.options.map((o, i) => {
            const isSel = sel.includes(i);
            let cls = isSel ? 'selected' : '';
            if (reveal) cls = o.correct ? 'correct' : isSel ? 'wrong' : '';
            return (
              <button type="button" key={i} className={`option ${cls}`} onClick={() => toggle(i)} disabled={reveal} aria-pressed={isSel}>
                <span className="opt-key">{String.fromCharCode(65 + i)}</span>
                <span>
                  {renderInline(o.text)}
                  {reveal && (isSel || o.correct) && <div className="xsmall muted mt-1">{renderInline(o.feedback)}</div>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const isCorrect = (it, sel = []) => {
  const correct = it.options.map((o, i) => (o.correct ? i : null)).filter((x) => x != null);
  return correct.length === sel.length && correct.every((i) => sel.includes(i));
};

export default function AssessmentPage() {
  const { topicId } = useParams();
  const a = ASSESSMENT_BY_TOPIC[topicId];
  const mod = MODULE_BY_ID[topicId];
  const { data, actions } = useData();
  usePageTitle(a ? a.title : 'Assessment');
  const [override, setOverride] = useState(false);
  const [step, setStep] = useState('questions');
  const [answers, setAnswers] = useState({});
  const [impl, setImpl] = useState({ verified: false, ratio: 0, selfChecked: false, language: 'java', code: '' });
  const [explanation, setExplanation] = useState('');
  const [result, setResult] = useState(null);

  if (!a || !mod) {
    return (
      <div className="page">
        <EmptyState title="No assessment for this topic yet" action={<Link className="btn" to="/learn">Back to lessons</Link>}>
          Assessments exist for topics with a full module.
        </EmptyState>
      </div>
    );
  }

  const problem = PROBLEM_BY_ID[a.implementation.problemId];
  const lesson = lessonSummary(mod, data);
  const history = data.assessments.filter((x) => x.topicId === topicId).reverse();
  const mastery = computeMastery(topicId, data);

  if (!lesson.completedAt && !override && !result) {
    return (
      <div className="page" style={{ maxWidth: 760 }}>
        <h1 className="mb-2">{a.title}</h1>
        <Callout tone="warning" title="Finish the lesson first">
          <p className="small">
            The assessment checks whether you can handle an unfamiliar problem after learning the topic. You have completed {lesson.done} of {lesson.total}{' '}
            sections of {mod.title}.
          </p>
          <div className="row mt-2">
            <Link to={`/learn/${mod.id}`} className="btn btn-primary btn-sm">
              Continue the lesson
            </Link>
            <button type="button" className="btn btn-sm" onClick={() => setOverride(true)}>
              Take it anyway (not recommended)
            </button>
          </div>
        </Callout>
        {history.length > 0 && <PastAttempts history={history} />}
      </div>
    );
  }

  const answeredAll = a.items.every((it) => (answers[it.id] || []).length > 0);

  const submit = () => {
    const scores = {};
    for (const d of ['concept', 'pattern', 'complexity', 'edge']) {
      const items = a.items.filter((it) => it.dimension === d);
      scores[d] = items.length ? items.filter((it) => isCorrect(it, answers[it.id])).length / items.length : 1;
    }
    scores.implementation = impl.verified || impl.selfChecked ? 1 : 0;
    scores.correctness = impl.verified || !impl.selfChecked ? impl.ratio : 1;
    const cov = keywordCoverage(explanation, a.explain.keyIdeas);
    scores.explain = cov.ratio;
    const overall = DIMENSIONS.reduce((s, d) => s + scores[d.id], 0) / DIMENSIONS.length;
    scores.overall = overall;
    const passed = overall >= a.passing && scores.implementation === 1;
    actions.recordProblemAttempt({
      problemId: problem.id,
      topicId,
      status: scores.implementation ? 'solved' : 'attempted',
      verified: impl.verified,
      language: impl.language,
      hintsUsed: 0,
      viewedSolution: false,
      isAssessment: true,
      code: impl.code,
    });
    const rec = actions.saveAssessment({
      topicId,
      scores,
      passed,
      details: { answers, implementation: { language: impl.language, verified: impl.verified, selfChecked: impl.selfChecked }, explanation, coverage: cov.results },
    });
    setResult({ ...rec, coverage: cov });
    setStep('result');
    window.scrollTo({ top: 0 });
  };

  return (
    <div className={step === 'implement' ? 'page wide' : 'page'} style={step === 'implement' ? undefined : { maxWidth: 980 }}>
      <div className="xsmall muted">
        <Link to={`/learn/${mod.id}`}>{mod.title}</Link> / Assessment
      </div>
      <div className="page-head mt-1">
        <div>
          <h1>{a.title}</h1>
          <p>{a.intro}</p>
        </div>
        <Badge tone={MASTERY_STATUS[mastery.status].tone}>{MASTERY_STATUS[mastery.status].label}</Badge>
      </div>

      {step !== 'result' && (
        <div className="row mb-3">
          {[
            ['questions', `1. Questions (${a.items.length})`],
            ['implement', '2. Unseen problem'],
            ['explain', '3. Explain your solution'],
          ].map(([id, label]) => (
            <button key={id} type="button" className={`btn btn-sm ${step === id ? 'btn-primary' : ''}`} onClick={() => setStep(id)}>
              {label}
            </button>
          ))}
        </div>
      )}

      {step === 'questions' && (
        <div>
          {a.items.map((it) => (
            <Question key={it.id} it={it} value={answers[it.id]} onChange={(v) => setAnswers((s) => ({ ...s, [it.id]: v }))} />
          ))}
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => setStep('implement')}>
              Next: the unseen problem
            </button>
            {!answeredAll && <span className="xsmall muted">Unanswered questions score zero.</span>}
          </div>
        </div>
      )}

      {step === 'implement' && (
        <div className="workspace assessment-workspace">
          <div className="card workspace-left">
            <h2 className="mb-2">{problem.title}</h2>
            <ProblemStatement problem={problem} />
            <Callout tone="neutral" title="No hints in the assessment">
              <span className="small">{a.implementation.note}</span>
            </Callout>
          </div>
          <div className="workspace-right stack-sm">
            <CodeTask
              taskId={problem.id}
              javaStarter={javaStarter(problem)}
              jsStarter={jsStarter(problem)}
              js={problem.workspace?.js}
              signature={problem.workspace?.javaSignature}
              height={480}
              onLanguageChange={(l) => setImpl((s) => ({ ...s, language: l }))}
              onUnsupported={() => setImpl((s) => ({ ...s, unsupported: true }))}
              onResult={(r, code, language) => {
                const passedN = (r.results || []).filter((x) => x.passed).length;
                const total = problem.workspace.js.tests.length;
                setImpl((s) => ({ ...s, language, verified: s.verified || r.ok, ratio: Math.max(s.ratio, passedN / total), code }));
              }}
            />
            <div className="card card-tight">
              {impl.verified ? (
                <div className="small text-success bold">All tests passed (verified).</div>
              ) : impl.unsupported ? (
                <label className="check small">
                  <input type="checkbox" checked={impl.selfChecked} onChange={(e) => setImpl((s) => ({ ...s, selfChecked: e.target.checked, language: 'java' }))} />
                  <span>My code uses a Java feature the in-browser runner does not support. I traced it by hand on every test case and it produces the expected outputs. (Self-checked)</span>
                </label>
              ) : (
                <div className="small muted">Run the tests. Passing all of them marks the unseen problem as solved.</div>
              )}
              <div className="row mt-2">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setStep('explain')}>
                  Next: explain your solution
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 'explain' && (
        <div className="card">
          <Rich md={a.explain.prompt} />
          <textarea className="textarea mt-2" rows={7} value={explanation} onChange={(e) => setExplanation(e.target.value)} aria-label="Your explanation" />
          <div className="row mt-3">
            <button type="button" className="btn btn-primary" onClick={submit}>
              Submit assessment
            </button>
            <span className="xsmall muted">
              Questions answered: {a.items.filter((it) => (answers[it.id] || []).length).length}/{a.items.length} · Implementation:{' '}
              {impl.verified ? 'tests passed' : impl.selfChecked ? 'self-checked' : 'not done'}
            </span>
          </div>
        </div>
      )}

      {step === 'result' && result && (
        <div className="stack">
          <Callout tone={result.passed ? 'tip' : 'warning'} title={result.passed ? 'Assessment passed' : 'Not passed yet'}>
            <span className="small">
              Overall {Math.round(result.scores.overall * 100)}% (pass mark {Math.round(a.passing * 100)}%, and the unseen problem must be solved).{' '}
              {result.passed
                ? 'The assessment criteria now count toward mastery. Keep revising so it sticks.'
                : 'Use the advice below, practise, and retake it. Mastery requires passing.'}
            </span>
          </Callout>
          <div className="card">
            <h3 className="mb-3">Scores by dimension</h3>
            <div className="stack">
              {DIMENSIONS.map((d) => {
                const v = result.scores[d.id];
                return (
                  <div key={d.id}>
                    <div className="row-between small">
                      <span>{d.label}</span>
                      <span className={`mono ${v >= 0.7 ? 'text-success' : 'text-danger'}`}>{Math.round(v * 100)}%</span>
                    </div>
                    <ProgressBar value={v * 100} tone={v >= 0.7 ? 'success' : ''} label={d.label} />
                    {v < 0.7 && <div className="xsmall muted mt-1">{ADVICE[d.id]}</div>}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="card">
            <h3 className="mb-2">Your explanation vs. key ideas</h3>
            <ul className="criteria">
              {result.coverage.results.map((r) => (
                <li key={r.idea} className={r.met ? 'met' : ''}>
                  <span className="mark">✓</span>
                  {r.idea}
                </li>
              ))}
            </ul>
            <div className="callout neutral mt-2">
              <div className="callout-title">Model explanation</div>
              <Rich md={a.explain.model} />
            </div>
          </div>
          <div>
            <h3 className="mb-2">Question review</h3>
            {a.items.map((it) => (
              <Question key={it.id} it={it} value={answers[it.id]} onChange={() => {}} reveal />
            ))}
          </div>
          <div className="row">
            <Link to={`/practice/${problem.id}`} className="btn">
              Open {problem.title} with solutions
            </Link>
            <Link to={`/learn/${mod.id}`} className="btn">
              Back to the lesson
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setAnswers({});
                setImpl({ verified: false, ratio: 0, selfChecked: false, language: 'java', code: '' });
                setExplanation('');
                setResult(null);
                setStep('questions');
              }}
            >
              Retake
            </button>
          </div>
        </div>
      )}

      {step !== 'result' && history.length > 0 && <PastAttempts history={history} />}
    </div>
  );
}

function PastAttempts({ history }) {
  return (
    <div className="card mt-4">
      <h3 className="mb-2">Previous attempts</h3>
      <ul className="list">
        {history.map((h) => (
          <li key={h.id} className="small">
            <Badge tone={h.passed ? 'success' : 'warning'}>{h.passed ? 'Passed' : 'Not passed'}</Badge>
            <span className="grow">Overall {Math.round((h.scores.overall ?? 0) * 100)}%</span>
            <span className="xsmall muted">{formatRelative(h.createdAt)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
