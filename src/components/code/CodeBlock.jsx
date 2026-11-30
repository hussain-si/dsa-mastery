import { useMemo, useState } from 'react';
import { highlightLines } from './highlight.js';

const LANG_LABEL = { java: 'Java', javascript: 'JavaScript', js: 'JavaScript', text: 'Text' };

/**
 * Read-only highlighted code. Supports highlighted lines (dry runs), clickable
 * lines (find-the-bug), per-line classes, inline render slots (fill-in-blanks)
 * and an optional output panel.
 */
export default function CodeBlock({
  code,
  lang = 'java',
  title,
  output,
  outputLabel = 'Output',
  highlight = [],
  lineClass,
  onLineClick,
  renderLine,
  showLineNumbers = true,
  copyable = true,
  actions,
  className = '',
}) {
  const lines = useMemo(() => highlightLines(code, lang), [code, lang]);
  const hl = useMemo(() => new Set(Array.isArray(highlight) ? highlight : [highlight]), [highlight]);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={`code-block ${className}`}>
      <div className="code-head">
        <span>
          <span className="lang">{LANG_LABEL[lang] || lang}</span>
          {title && <span> · {title}</span>}
        </span>
        <span className="row">
          {actions}
          {copyable && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={copy} aria-label="Copy code">
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </span>
      </div>
      <pre className="code-pre" aria-label={title || 'Code'}>
        {lines.map((toks, i) => {
          const n = i + 1;
          const extra = lineClass ? lineClass(n) : '';
          const cls = `code-line ${hl.has(n) ? 'hl' : ''} ${onLineClick ? 'clickable' : ''} ${extra || ''}`;
          const content = renderLine
            ? renderLine(n, toks)
            : toks.map((t, j) =>
                t.type === 'plain' ? (
                  <span key={j}>{t.text}</span>
                ) : (
                  <span key={j} className={`tok-${t.type}`}>
                    {t.text}
                  </span>
                ),
              );
          return (
            <div
              key={i}
              className={cls}
              onClick={onLineClick ? () => onLineClick(n) : undefined}
              role={onLineClick ? 'button' : undefined}
              tabIndex={onLineClick ? 0 : undefined}
              onKeyDown={
                onLineClick
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onLineClick(n);
                      }
                    }
                  : undefined
              }
            >
              {showLineNumbers && <span className="code-gutter">{n}</span>}
              <span className="code-text">{content}</span>
            </div>
          );
        })}
      </pre>
      {output != null && output !== '' && (
        <div className="code-output">
          <span className="code-output-label">{outputLabel}</span>
          {output}
        </div>
      )}
    </div>
  );
}
