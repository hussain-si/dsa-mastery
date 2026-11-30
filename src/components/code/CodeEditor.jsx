import { Component, lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSettings } from '../../data/settings.jsx';
import { highlightLines } from './highlight.js';

const MonacoEditor = lazy(() => import('./MonacoEditor.jsx'));

/**
 * Plain editor with syntax colours: a transparent textarea layered over a
 * highlighted <pre>. Used when "Plain" is chosen in Settings, or as a fallback
 * if the full editor cannot start.
 */
function PlainEditor({ value, onChange, height, readOnly, fontSize, language }) {
  const preRef = useRef(null);
  const taRef = useRef(null);
  const lines = useMemo(() => highlightLines(value || '', language === 'javascript' ? 'javascript' : 'java'), [value, language]);

  const syncScroll = () => {
    if (preRef.current && taRef.current) {
      preRef.current.scrollTop = taRef.current.scrollTop;
      preRef.current.scrollLeft = taRef.current.scrollLeft;
    }
  };
  useLayoutEffect(syncScroll, [value]);

  const onKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const el = e.target;
    const { selectionStart: s, selectionEnd: en } = el;
    onChange?.(value.slice(0, s) + '    ' + value.slice(en));
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = s + 4;
    });
  };

  return (
    <div className="hl-editor" style={{ height, fontSize }}>
      <pre ref={preRef} className="hl-layer" aria-hidden="true">
        {lines.map((toks, i) => (
          <div key={i}>
            {toks.length === 0
              ? '​'
              : toks.map((t, j) =>
                  t.type === 'plain' ? <span key={j}>{t.text}</span> : <span key={j} className={`tok-${t.type}`}>{t.text}</span>,
                )}
          </div>
        ))}
      </pre>
      <textarea
        ref={taRef}
        className="hl-input editor-fallback"
        value={value}
        spellCheck={false}
        readOnly={readOnly}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={onKeyDown}
        onScroll={syncScroll}
        aria-label="Code editor"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
      />
    </div>
  );
}

class EditorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Editable code area: the full editor (colours, suggestions, error squiggles)
 * bundled with the app and loaded on demand. If it cannot load, a coloured
 * plain editor is used instead, so code is always highlighted.
 */
export default function CodeEditor({ value, onChange, language = 'java', height = 320, readOnly = false, toolbar, markers }) {
  const { settings, resolvedCodeTheme } = useSettings();
  const [failed, setFailed] = useState(false);
  const fontSize = settings.editorFontSize || 13;
  const plain = <PlainEditor value={value} onChange={onChange} height={height} readOnly={readOnly} fontSize={fontSize} language={language} />;
  const usePlain = settings.editor === 'plain' || failed;

  return (
    <div className="editor-frame">
      {toolbar && <div className="editor-bar">{toolbar}</div>}
      {usePlain ? (
        plain
      ) : (
        <EditorBoundary fallback={plain}>
          <Suspense fallback={<div className="loading" style={{ height }}>Loading editor…</div>}>
            <MonacoEditor
              value={value}
              onChange={onChange}
              language={language}
              height={height}
              theme={resolvedCodeTheme}
              readOnly={readOnly}
              fontSize={fontSize}
              markers={markers}
              onFail={() => setFailed(true)}
            />
          </Suspense>
        </EditorBoundary>
      )}
    </div>
  );
}
