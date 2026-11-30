import { useEffect, useRef, useState } from 'react';
import CodeEditor from '../code/CodeEditor.jsx';
import TestResults from './TestResults.jsx';
import { Callout, Segmented } from '../ui/index.jsx';
import { getRunner, isUnsupportedFeature } from '../../execution/runners.js';
import { useData } from '../../data/store.jsx';
import { useSettings } from '../../data/settings.jsx';

function CompileErrors({ errors }) {
  return (
    <Callout tone="danger" title="Compilation failed">
      {errors.map((e, i) => (
        <div key={i} className="mono small" style={{ whiteSpace: 'pre-wrap' }}>
          {e.line ? `Line ${e.line}: ` : ''}
          {e.message}
        </div>
      ))}
    </Callout>
  );
}

/**
 * Java + JavaScript editors for one task. Both languages really run:
 * Java is compiled in the browser and executed in a sandboxed worker.
 */
export default function CodeTask({
  taskId,
  javaStarter,
  jsStarter,
  js,
  signature,
  persist = true,
  onResult,
  onLanguageChange,
  onUnsupported,
  height = 340,
  extraToolbar,
  allowJs = true,
}) {
  const { data, actions } = useData();
  const { settings } = useSettings();
  const saved = (lang) => (persist ? data.savedCode[`${taskId}:${lang}`]?.code : null);
  const [lang, setLang] = useState(() => (js && allowJs ? settings.preferredLanguage : 'java'));
  const [code, setCode] = useState(() => ({ java: saved('java') ?? javaStarter, javascript: saved('javascript') ?? jsStarter }));
  const [dirty, setDirty] = useState({ java: false, javascript: false });
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [customArgs, setCustomArgs] = useState('');
  const [customOut, setCustomOut] = useState(null);
  const saveTimer = useRef(null);
  const langCb = useRef(onLanguageChange);
  langCb.current = onLanguageChange;

  useEffect(() => langCb.current?.(lang), [lang]);

  // Autosave drafts a moment after typing stops.
  useEffect(() => {
    if (!persist || !dirty[lang]) return undefined;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      actions.saveCode(taskId, lang, code[lang]);
      setDirty((d) => ({ ...d, [lang]: false }));
    }, 1500);
    return () => clearTimeout(saveTimer.current);
  }, [code, lang, dirty, persist, taskId, actions]);

  const setLangCode = (v) => {
    setCode((c) => ({ ...c, [lang]: v }));
    setDirty((d) => ({ ...d, [lang]: true }));
  };

  const saveNow = () => {
    actions.saveCode(taskId, lang, code[lang]);
    setDirty((d) => ({ ...d, [lang]: false }));
  };

  const reset = () => {
    setCode((c) => ({ ...c, [lang]: lang === 'java' ? javaStarter : jsStarter }));
    setDirty((d) => ({ ...d, [lang]: true }));
    setResult(null);
  };

  const exec = (tests) =>
    getRunner(lang).runTests({ code: code[lang], fn: js.fn, signature, tests, compare: js.compare });

  const runTests = async () => {
    setRunning(true);
    setCustomOut(null);
    const r = await exec(js.tests);
    setRunning(false);
    setResult(r);
    if (r.compileErrors && isUnsupportedFeature(r.compileErrors[0]?.message)) onUnsupported?.(r.compileErrors[0].message);
    onResult?.(r, code[lang], lang);
  };

  const runCustom = async () => {
    let args;
    try {
      args = JSON.parse(`[${customArgs}]`);
    } catch (e) {
      setCustomOut({ error: `Could not read the input: ${e.message}. Example: [1, 2, 3], 5` });
      return;
    }
    setRunning(true);
    const r = await exec([{ args, expected: null }]);
    setRunning(false);
    if (r.compileErrors) setCustomOut({ compileErrors: r.compileErrors });
    else if (r.error && !r.results?.length) setCustomOut({ error: r.error });
    else {
      const t = r.results[0];
      setCustomOut({ value: t.error ? null : t.actual, error: t.error, logs: t.logs });
    }
  };

  const compileErrors = result?.compileErrors || customOut?.compileErrors || null;
  const markers = lang === 'java' && compileErrors ? compileErrors.filter((e) => e.line > 0) : [];

  return (
    <div className="stack-sm">
      <CodeEditor
        value={code[lang] ?? ''}
        onChange={setLangCode}
        language={lang}
        height={height}
        markers={markers}
        toolbar={
          <>
            {js && allowJs ? (
              <Segmented
                ariaLabel="Language"
                value={lang}
                onChange={(v) => {
                  setLang(v);
                  setResult(null);
                  setCustomOut(null);
                }}
                options={[
                  { value: 'java', label: 'Java' },
                  { value: 'javascript', label: 'JavaScript' },
                ]}
              />
            ) : (
              <span className="bold">Java</span>
            )}
            <span className="grow" />
            {persist && <span className="faint">{dirty[lang] ? 'Unsaved' : 'Saved'}</span>}
            {persist && (
              <button type="button" className="btn btn-sm" onClick={saveNow} disabled={!dirty[lang]}>
                Save
              </button>
            )}
            <button type="button" className="btn btn-sm btn-ghost" onClick={reset}>
              Reset
            </button>
            {extraToolbar}
          </>
        }
      />

      {js && (
        <>
          <div className="row">
            <button type="button" className="btn btn-primary btn-sm" onClick={runTests} disabled={running}>
              {running ? 'Running…' : 'Run tests'}
            </button>
            <input
              className="input input-code grow"
              style={{ minWidth: 160 }}
              value={customArgs}
              onChange={(e) => setCustomArgs(e.target.value)}
              placeholder={`Custom input, e.g. ${js.tests[0] ? js.tests[0].args.map((a) => JSON.stringify(a)).join(', ') : '[1,2], 3'}`}
              aria-label="Custom input"
              onKeyDown={(e) => e.key === 'Enter' && customArgs.trim() && runCustom()}
            />
            <button type="button" className="btn btn-sm" onClick={runCustom} disabled={running || !customArgs.trim()}>
              Run input
            </button>
          </div>
          {customOut && !customOut.compileErrors && (
            <pre className="console">
              {customOut.error ? (
                <span className="err">{customOut.error}</span>
              ) : (
                <>
                  <span className="dim">returned: </span>
                  {customOut.value}
                </>
              )}
              {customOut.logs?.length > 0 && `\n` + customOut.logs.join('\n')}
            </pre>
          )}
          {compileErrors && <CompileErrors errors={compileErrors} />}
          {result && !result.compileErrors && result.error && !result.results?.length && (
            <Callout tone="danger" title={result.timedOut ? 'Time limit exceeded' : 'Your code did not run'}>
              <span className="mono small">{result.error}</span>
            </Callout>
          )}
          <TestResults tests={js.tests} results={result?.compileErrors ? null : result?.results} params={js.params} />
        </>
      )}
    </div>
  );
}
