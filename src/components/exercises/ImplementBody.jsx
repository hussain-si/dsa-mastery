import { useState } from 'react';
import CodeTask from '../problems/CodeTask.jsx';

/** Implement-the-logic exercise: runs the learner's Java (or JavaScript) against the tests. */
export default function ImplementBody({ ex, locked, onCheck }) {
  const [unsupported, setUnsupported] = useState(false);
  const jsStarter = ex.js.starter || `function ${ex.js.fn}(${(ex.js.params || []).join(', ')}) {\n  \n}\n`;
  const javaStarter = ex.javaStarter || `class Solution {\n    ${ex.javaSignature || 'public void solve()'} {\n        \n    }\n}\n`;
  return (
    <div className="stack-sm">
      <CodeTask
        taskId={ex.id}
        persist={false}
        javaStarter={javaStarter}
        jsStarter={jsStarter}
        js={ex.js}
        signature={ex.javaSignature}
        height={240}
        onUnsupported={() => setUnsupported(true)}
        onResult={(r, _code, language) => {
          if (locked) return;
          if (r.ok) {
            onCheck({ correct: true, answer: { language, verified: true } });
            return;
          }
          const failed = (r.results || []).filter((x) => !x.passed).length;
          onCheck({
            correct: false,
            answer: { language },
            message: r.compileErrors
              ? `Compilation failed: ${r.compileErrors[0].line ? `line ${r.compileErrors[0].line}: ` : ''}${r.compileErrors[0].message}`
              : r.error || `${failed} test${failed === 1 ? '' : 's'} failed. Compare "Got" with "Expected" for the first failing case and trace your code on that input.`,
          });
        }}
      />
      {unsupported && !locked && (
        <div className="row">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onCheck({ correct: true, answer: { language: 'java', selfChecked: true }, message: 'Recorded as a **self-checked** answer. Compare with the explanation below.' })}
          >
            My code uses an unsupported feature; I traced it and it passes
          </button>
        </div>
      )}
    </div>
  );
}
