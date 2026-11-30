import { useEffect, useRef } from 'react';
import Editor, { loader } from '@monaco-editor/react';
// Monaco is bundled with the app (no CDN), so the editor loads offline and reliably.
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';
import 'monaco-editor/esm/vs/editor/editor.all';
import 'monaco-editor/esm/vs/basic-languages/java/java.contribution';
import 'monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import { registerJavaCompletions } from './javaCompletions.js';

self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });

function defineThemes(m) {
  registerJavaCompletions(m);
  m.editor.defineTheme('dsa-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: '0000ff' },
      { token: 'type.identifier', foreground: '267f99' },
      { token: 'string', foreground: 'a31515' },
      { token: 'string.escape', foreground: 'ee0000' },
      { token: 'number', foreground: '098658' },
      { token: 'comment', foreground: '008000', fontStyle: 'italic' },
      { token: 'annotation', foreground: '795e26' },
      { token: 'delimiter', foreground: '444444' },
      { token: 'operator', foreground: '444444' },
      { token: 'identifier', foreground: '001080' },
    ],
    colors: {
      'editor.background': '#f9fafb',
      'editor.lineHighlightBackground': '#eef3fa',
      'editorLineNumber.foreground': '#9aa3ad',
      'editorLineNumber.activeForeground': '#1f5f9e',
      'editorGutter.background': '#f9fafb',
      'editorBracketHighlight.foreground1': '#0431fa',
      'editorBracketHighlight.foreground2': '#319331',
      'editorBracketHighlight.foreground3': '#7b3814',
    },
  });
  m.editor.defineTheme('dsa-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: '569cd6' },
      { token: 'type.identifier', foreground: '4ec9b0' },
      { token: 'string', foreground: 'ce9178' },
      { token: 'string.escape', foreground: 'd7ba7d' },
      { token: 'number', foreground: 'b5cea8' },
      { token: 'comment', foreground: '6a9955', fontStyle: 'italic' },
      { token: 'annotation', foreground: 'dcdcaa' },
      { token: 'delimiter', foreground: 'd4d4d4' },
      { token: 'operator', foreground: 'd4d4d4' },
      { token: 'identifier', foreground: '9cdcfe' },
    ],
    colors: {
      'editor.background': '#12161b',
      'editor.lineHighlightBackground': '#1c2734',
      'editorLineNumber.foreground': '#56606c',
      'editorLineNumber.activeForeground': '#9cdcfe',
      'editorGutter.background': '#12161b',
    },
  });
}

export default function MonacoEditor({ value, onChange, language, height, theme, readOnly, fontSize, markers, onFail }) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const mounted = useRef(false);

  // Monaco is bundled locally, so it normally starts within a second. Only fall
  // back if it has genuinely failed to start after a long wait.
  useEffect(() => {
    const t = setTimeout(() => {
      if (!mounted.current) onFail?.();
    }, 60000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Show compile errors as red squiggles in the editor.
  useEffect(() => {
    const ed = editorRef.current;
    const m = monacoRef.current;
    if (!ed || !m) return;
    const model = ed.getModel();
    if (!model) return;
    m.editor.setModelMarkers(
      model,
      'java-compiler',
      (markers || []).map((e) => {
        const line = Math.min(Math.max(1, e.line), model.getLineCount());
        return {
          severity: m.MarkerSeverity.Error,
          message: e.message,
          startLineNumber: line,
          endLineNumber: line,
          startColumn: e.col || model.getLineFirstNonWhitespaceColumn(line) || 1,
          endColumn: model.getLineMaxColumn(line),
        };
      }),
    );
  }, [markers, value]);

  return (
    <Editor
      height={height}
      language={language}
      value={value}
      theme={theme === 'dark' ? 'dsa-dark' : 'dsa-light'}
      beforeMount={defineThemes}
      onMount={(ed, m) => {
        mounted.current = true;
        editorRef.current = ed;
        monacoRef.current = m;
      }}
      onChange={(v) => onChange?.(v ?? '')}
      loading={<div className="loading">Loading editor…</div>}
      options={{
        readOnly,
        fontFamily: "'JetBrains Mono', Consolas, 'Fira Code', monospace",
        fontSize: fontSize || 13,
        lineHeight: 20,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        tabSize: 4,
        insertSpaces: true,
        automaticLayout: true,
        renderLineHighlight: 'line',
        lineNumbersMinChars: 3,
        folding: true,
        padding: { top: 8, bottom: 8 },
        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
        overviewRulerLanes: 0,
        wordWrap: 'off',
        bracketPairColorization: { enabled: true },
        guides: { indentation: true, bracketPairs: true },
        autoClosingBrackets: 'always',
        autoClosingQuotes: 'always',
        autoIndent: 'full',
        quickSuggestions: { other: true, comments: false, strings: false },
        suggestOnTriggerCharacters: true,
        wordBasedSuggestions: 'currentDocument',
        snippetSuggestions: 'top',
        tabCompletion: 'on',
        acceptSuggestionOnEnter: 'on',
        parameterHints: { enabled: true },
        suggest: { showWords: true, preview: true, showSnippets: true, insertMode: 'replace' },
        fixedOverflowWidgets: true,
      }}
    />
  );
}
