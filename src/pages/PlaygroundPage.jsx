import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePageTitle } from '../components/layout/AppShell.jsx';
import { useData } from '../data/store.jsx';
import CodeEditor from '../components/code/CodeEditor.jsx';
import { ConfirmButton, EmptyState, Segmented } from '../components/ui/index.jsx';
import { getRunner } from '../execution/runners.js';
import { formatRelative } from '../lib/dates.js';

const STARTERS = {
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<Character, Integer> freq = new HashMap<>();
        for (char c : "playground".toCharArray()) {
            freq.put(c, freq.getOrDefault(c, 0) + 1);
        }
        System.out.println(freq);

        // Read input from the "Input (stdin)" box:
        // Scanner sc = new Scanner(System.in);
        // int n = sc.nextInt();
    }
}
`,
  javascript: `// console.log output appears below.
const freq = new Map();
for (const c of "playground") freq.set(c, (freq.get(c) || 0) + 1);
console.log(freq);

// Bitwise operators on JS numbers behave like Java ints (32-bit):
console.log(5 & 3, 5 | 3, 5 ^ 3, ~5, -16 >> 2, -16 >>> 28);
`,
};

export default function PlaygroundPage() {
  usePageTitle('Code Playground');
  const { data, actions } = useData();
  // A topic page can open an example here (Run in Playground).
  const incoming = useLocation().state;
  const [lang, setLang] = useState('java');
  const [code, setCode] = useState(() => (incoming?.code ? { ...STARTERS, java: incoming.code } : STARTERS));
  const [stdin, setStdin] = useState('');
  const [title, setTitle] = useState(() => incoming?.title || 'Untitled snippet');
  const [currentId, setCurrentId] = useState({ java: null, javascript: null });
  const [out, setOut] = useState(null);
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    const r = await getRunner(lang).runScript({ code: code[lang], stdin });
    setRunning(false);
    setOut({ ...r, lang });
  };

  const save = () => {
    const rec = actions.saveSnippet({ id: currentId[lang] || undefined, title: title.trim() || 'Untitled snippet', language: lang, code: code[lang] });
    setCurrentId((c) => ({ ...c, [lang]: rec.id }));
  };

  const load = (s) => {
    setLang(s.language);
    setCode((c) => ({ ...c, [s.language]: s.code }));
    setTitle(s.title);
    setCurrentId((c) => ({ ...c, [s.language]: s.id }));
    setOut(null);
  };

  const newSnippet = () => {
    setCode((c) => ({ ...c, [lang]: STARTERS[lang] }));
    setTitle('Untitled snippet');
    setCurrentId((c) => ({ ...c, [lang]: null }));
    setOut(null);
  };

  const markers = out && out.lang === 'java' && out.compileErrors ? out.compileErrors.filter((e) => e.line > 0) : [];
  const outputText = out ? (out.lang === 'java' ? out.output : (out.logs || []).join('\n')) : '';

  return (
    <div className="page wide">
      <div className="page-head">
        <div>
          <h1>Code Playground</h1>
          <p>A scratchpad for experiments. Run Java programs with a main method, or JavaScript, and see the output below.</p>
        </div>
      </div>
      <div className="workspace" style={{ gridTemplateColumns: 'minmax(0, 2.2fr) minmax(0, 1fr)' }}>
        <div className="stack-sm">
          <CodeEditor
            value={code[lang]}
            onChange={(v) => setCode((c) => ({ ...c, [lang]: v }))}
            language={lang}
            height={440}
            markers={markers}
            toolbar={
              <>
                <Segmented
                  ariaLabel="Language"
                  value={lang}
                  onChange={(v) => {
                    setLang(v);
                    setOut(null);
                  }}
                  options={[
                    { value: 'java', label: 'Java' },
                    { value: 'javascript', label: 'JavaScript' },
                  ]}
                />
                <input className="input" style={{ width: 200, height: 26, fontSize: 12 }} value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Snippet title" />
                <span className="grow" />
                <button type="button" className="btn btn-sm" onClick={save}>
                  {currentId[lang] ? 'Save' : 'Save as snippet'}
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={newSnippet}>
                  New
                </button>
              </>
            }
          />
          <div className="row">
            <button type="button" className="btn btn-primary btn-sm" onClick={run} disabled={running}>
              {running ? 'Running…' : 'Run'}
            </button>
            <span className="xsmall faint">{lang === 'java' ? 'Runs the main method. Time limit 5 s.' : 'Runs the script. Time limit 5 s.'}</span>
          </div>
          {lang === 'java' && (
            <div>
              <label className="label" htmlFor="pg-stdin">
                Input (stdin) <span className="faint">for Scanner(System.in)</span>
              </label>
              <textarea id="pg-stdin" className="textarea input-code" rows={3} style={{ minHeight: 0 }} value={stdin} onChange={(e) => setStdin(e.target.value)} placeholder={'e.g.\n5\n1 2 3 4 5'} />
            </div>
          )}
          <div>
            <div className="label">Output</div>
            <pre className="console" aria-live="polite">
              {!out && <span className="dim">Output appears here.</span>}
              {out?.compileErrors &&
                out.compileErrors.map((e, i) => (
                  <div key={i} className="err">
                    Compilation failed: {e.line ? `line ${e.line}: ` : ''}
                    {e.message}
                  </div>
                ))}
              {outputText}
              {out && !out.compileErrors && out.ok && !outputText && <span className="dim">(no output)</span>}
              {out?.error && <div className="err">{out.error}</div>}
              {out?.exitCode !== undefined && <div className="dim">Process exited with code {out.exitCode}</div>}
            </pre>
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <h3>Saved snippets</h3>
            <span className="xsmall muted">{data.snippets.length}</span>
          </div>
          {data.snippets.length === 0 ? (
            <EmptyState title="No snippets yet">Save experiments you want to keep.</EmptyState>
          ) : (
            <ul className="list">
              {data.snippets.map((s) => (
                <li key={s.id}>
                  <button type="button" className="btn btn-ghost btn-sm grow" style={{ justifyContent: 'flex-start' }} onClick={() => load(s)}>
                    <span className="badge">{s.language === 'java' ? 'Java' : 'JS'}</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text)' }}>{s.title}</span>
                  </button>
                  <span className="xsmall faint nowrap">{formatRelative(s.updatedAt)}</span>
                  <ConfirmButton
                    className="btn btn-ghost btn-sm"
                    aria-label={`Delete ${s.title}`}
                    confirmTitle="Delete snippet?"
                    confirmText={`“${s.title}” will be deleted permanently.`}
                    confirmLabel="Delete"
                    onConfirm={() => actions.deleteSnippet(s.id)}
                  >
                    ×
                  </ConfirmButton>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
