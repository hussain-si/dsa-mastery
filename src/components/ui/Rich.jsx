import { Fragment } from 'react';
import { Link } from 'react-router-dom';

// Minimal, safe markdown subset for lesson content. Produces React elements
// (never raw HTML). Supported: paragraphs, "- " lists, "1. " lists,
// **bold**, `code`, *italic*, [text](/internal-or-https-link).

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*\s][^*]*\*)/g;

export function renderInline(text, keyPrefix = 'i') {
  if (text == null) return null;
  const parts = String(text).split(INLINE);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('[')) {
      const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        const [, label, href] = m;
        if (href.startsWith('/')) {
          return (
            <Link key={key} to={href}>
              {label}
            </Link>
          );
        }
        return (
          <a key={key} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        );
      }
    }
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

function parseBlocks(md) {
  const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let cur = null;
  const flush = () => {
    if (cur) blocks.push(cur);
    cur = null;
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flush();
      continue;
    }
    const ul = line.match(/^\s*[-•]\s+(.*)$/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ul) {
      if (!cur || cur.type !== 'ul') {
        flush();
        cur = { type: 'ul', items: [] };
      }
      cur.items.push(ul[1]);
    } else if (ol) {
      if (!cur || cur.type !== 'ol') {
        flush();
        cur = { type: 'ol', items: [] };
      }
      cur.items.push(ol[1]);
    } else if (cur && (cur.type === 'ul' || cur.type === 'ol') && /^\s{2,}/.test(raw)) {
      // continuation of a list item
      cur.items[cur.items.length - 1] += ' ' + line.trim();
    } else {
      if (!cur || cur.type !== 'p') {
        flush();
        cur = { type: 'p', text: line.trim() };
      } else {
        cur.text += ' ' + line.trim();
      }
    }
  }
  flush();
  return blocks;
}

export default function Rich({ md, className = '', inline = false }) {
  if (md == null || md === '') return null;
  if (inline) return <span className={className}>{renderInline(md)}</span>;
  const blocks = parseBlocks(md);
  return (
    <div className={`rich ${className}`}>
      {blocks.map((b, i) => {
        if (b.type === 'ul')
          return (
            <ul key={i}>
              {b.items.map((it, j) => (
                <li key={j}>{renderInline(it, `${i}-${j}`)}</li>
              ))}
            </ul>
          );
        if (b.type === 'ol')
          return (
            <ol key={i}>
              {b.items.map((it, j) => (
                <li key={j}>{renderInline(it, `${i}-${j}`)}</li>
              ))}
            </ol>
          );
        return <p key={i}>{renderInline(b.text, String(i))}</p>;
      })}
    </div>
  );
}
