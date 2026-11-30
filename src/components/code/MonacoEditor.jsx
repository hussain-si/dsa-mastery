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
      'editor.background': '#1e1e1e',
      'editor.lineHighlightBackground': '#2a2d2e',
      'editorLineNumber.foreground': '#858585',
      'editorLineNumber.activeForeground': '#c6c6c6',
      'editorGutter.background': '#1e1e1e',
    },
  });
  // Darcula: the IntelliJ IDEA dark colour scheme.
  m.editor.defineTheme('dsa-darcula', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'a9b7c6' },
      { token: 'keyword', foreground: 'cc7832' },
      { token: 'type.identifier', foreground: 'a9b7c6' },
      { token: 'identifier', foreground: 'a9b7c6' },
      { token: 'string', foreground: '6a8759' },
      { token: 'string.escape', foreground: 'cc7832' },
      { token: 'number', foreground: '6897bb' },
      { token: 'comment', foreground: '808080', fontStyle: 'italic' },
      { token: 'comment.doc', foreground: '629755', fontStyle: 'italic' },
      { token: 'annotation', foreground: 'bbb529' },
      { token: 'delimiter', foreground: 'cc7832' },
      { token: 'delimiter.parenthesis', foreground: 'a9b7c6' },
      { token: 'delimiter.square', foreground: 'a9b7c6' },
      { token: 'delimiter.curly', foreground: 'a9b7c6' },
      { token: 'delimiter.angle', foreground: 'a9b7c6' },
      { token: 'operator', foreground: 'a9b7c6' },
    ],
    colors: {
      'editor.background': '#2b2b2b',
      'editor.foreground': '#a9b7c6',
      'editor.lineHighlightBackground': '#323232',
      'editor.lineHighlightBorder': '#323232',
      'editor.selectionBackground': '#214283',
      'editor.inactiveSelectionBackground': '#21428399',
      'editor.selectionHighlightBackground': '#32593d',
      'editor.wordHighlightBackground': '#344134',
      'editor.wordHighlightStrongBackground': '#40332b',
      'editor.findMatchBackground': '#32593d',
      'editor.findMatchHighlightBackground': '#32593d99',
      'editorCursor.foreground': '#bbbbbb',
      'editorLineNumber.foreground': '#606366',
      'editorLineNumber.activeForeground': '#a4a3a3',
      'editorGutter.background': '#313335',
      'editorIndentGuide.background1': '#373737',
      'editorIndentGuide.activeBackground1': '#505050',
      'editorWhitespace.foreground': '#404040',
      'editorBracketMatch.background': '#3b514d',
      'editorBracketMatch.border': '#3b514d',
      'editorError.foreground': '#bc3f3c',
      'editorWarning.foreground': '#be9117',
      'editorWidget.background': '#3c3f41',
      'editorWidget.border': '#5b5b5b',
      'editorSuggestWidget.background': '#3c3f41',
      'editorSuggestWidget.border': '#5b5b5b',
      'editorSuggestWidget.foreground': '#bbbbbb',
      'editorSuggestWidget.selectedBackground': '#0d293e',
      'editorSuggestWidget.highlightForeground': '#cc7832',
      'editorHoverWidget.background': '#3c3f41',
      'editorHoverWidget.border': '#5b5b5b',
      'scrollbarSlider.background': '#4e4e4e80',
      'scrollbarSlider.hoverBackground': '#5a5a5aa0',
      // IntelliJ does not colour bracket pairs: keep them in the plain text colour.
      'editorBracketHighlight.foreground1': '#a9b7c6',
      'editorBracketPairGuide.background1': '#3a3a3a',
      'editorBracketPairGuide.activeBackground1': '#555555',
      'editorBracketHighlight.foreground2': '#a9b7c6',
      'editorBracketPairGuide.background2': '#3a3a3a',
      'editorBracketPairGuide.activeBackground2': '#555555',
      'editorBracketHighlight.foreground3': '#a9b7c6',
      'editorBracketPairGuide.background3': '#3a3a3a',
      'editorBracketPairGuide.activeBackground3': '#555555',
      'editorBracketHighlight.foreground4': '#a9b7c6',
      'editorBracketPairGuide.background4': '#3a3a3a',
      'editorBracketPairGuide.activeBackground4': '#555555',
      'editorBracketHighlight.foreground5': '#a9b7c6',
      'editorBracketPairGuide.background5': '#3a3a3a',
      'editorBracketPairGuide.activeBackground5': '#555555',
      'editorBracketHighlight.foreground6': '#a9b7c6',
      'editorBracketPairGuide.background6': '#3a3a3a',
      'editorBracketPairGuide.activeBackground6': '#555555',
      'editorBracketHighlight.unexpectedBracket.foreground': '#bc3f3c',
    },
  });
}

const MONACO_THEME = { light: 'dsa-light', dark: 'dsa-dark', darcula: 'dsa-darcula' };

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
      theme={MONACO_THEME[theme] || 'dsa-light'}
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
        bracketPairColorization: { enabled: theme !== 'darcula' }, // IntelliJ does not colour brackets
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
