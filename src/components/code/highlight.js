// Small tokenizer-based highlighter for Java (and JavaScript) snippets.
// Lesson snippets are short, so a regex scanner is plenty and avoids a
// heavyweight dependency. The Monaco editor handles editable code.

const JAVA_KEYWORDS = new Set(
  `abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record yield true false null`.split(
    /\s+/,
  ),
);

const JS_KEYWORDS = new Set(
  `async await break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new of return super switch this throw try typeof var void while with yield true false null undefined`.split(
    /\s+/,
  ),
);

const PRIMITIVES = new Set(['int', 'long', 'double', 'float', 'char', 'boolean', 'byte', 'short', 'void']);

const TOKEN_RE = new RegExp(
  [
    '(\\/\\/[^\\n]*)', // 1 line comment
    '(\\/\\*[\\s\\S]*?\\*\\/)', // 2 block comment
    '("(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`)', // 3 string/char/template
    '(@[A-Za-z_]\\w*)', // 4 annotation
    '(\\b0[xX][0-9a-fA-F_]+[lL]?\\b|\\b0[bB][01_]+[lL]?\\b|\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?[lLfFdD]?\\b)', // 5 number
    '([A-Za-z_$][\\w$]*)', // 6 identifier
    '(\\s+)', // 7 whitespace
    '([^\\sA-Za-z_$\\d])', // 8 punctuation/operator
  ].join('|'),
  'g',
);

export function tokenize(code, lang = 'java') {
  const keywords = lang === 'javascript' || lang === 'js' ? JS_KEYWORDS : JAVA_KEYWORDS;
  const tokens = [];
  const src = String(code ?? '');
  let m;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(src)) !== null) {
    const [text, lc, bc, str, ann, num, ident] = m;
    let type = 'plain';
    if (lc || bc) type = 'comment';
    else if (str) type = 'string';
    else if (ann) type = 'annotation';
    else if (num) type = 'number';
    else if (ident) {
      if (keywords.has(ident)) type = PRIMITIVES.has(ident) ? 'keyword' : 'keyword';
      else {
        const rest = src.slice(TOKEN_RE.lastIndex);
        if (/^\s*\(/.test(rest)) type = 'method';
        else if (/^[A-Z]/.test(ident)) type = 'type';
      }
    } else if (m[8]) type = text === ';' || text === ',' ? 'delimiter' : 'operator';
    tokens.push({ type, text });
  }
  return tokens;
}

/** Splits highlighted tokens into lines: returns Array<Array<{type,text}>> */
export function highlightLines(code, lang = 'java') {
  if (lang === 'text' || lang === 'plain') {
    return String(code ?? '').split('\n').map((l) => [{ type: 'plain', text: l }]);
  }
  const tokens = tokenize(code, lang);
  const lines = [[]];
  for (const t of tokens) {
    const parts = t.text.split('\n');
    parts.forEach((p, i) => {
      if (i > 0) lines.push([]);
      if (p) lines[lines.length - 1].push({ type: t.type, text: p });
    });
  }
  return lines;
}
