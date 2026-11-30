// Normalisation helpers used by exercise evaluation.

/** Normalise program output: unify line endings, trim each line and the whole text. */
export function normalizeOutput(s) {
  return String(s ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+$/g, '').replace(/^\s+/g, ''))
    .join('\n')
    .trim();
}

/**
 * Normalise a code fragment for comparison: remove whitespace outside string
 * literals and a trailing semicolon. `a + b` and `a+b` compare equal, but
 * `"a b"` keeps its inner space.
 */
export function normalizeCode(s) {
  const src = String(s ?? '').trim().replace(/;+\s*$/, '');
  let out = '';
  let quote = null;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      out += c;
      if (c === '\\' && i + 1 < src.length) {
        out += src[++i];
      } else if (c === quote) {
        quote = null;
      }
    } else if (c === '"' || c === "'") {
      quote = c;
      out += c;
    } else if (!/\s/.test(c)) {
      out += c;
    }
  }
  return out;
}

export function matchesAny(value, accepted, normalizer) {
  const v = normalizer(value);
  return accepted.some((a) => normalizer(a) === v);
}

/** Finds feedback for a known wrong answer, if the content author provided one. */
export function wrongFeedback(value, wrongMap, normalizer) {
  if (!wrongMap) return null;
  const v = normalizer(value);
  for (const [k, msg] of Object.entries(wrongMap)) {
    if (normalizer(k) === v) return msg;
  }
  return null;
}

/**
 * Keyword coverage check for "explain in your own words" answers. This is a
 * heuristic, not grading: it only reports which key ideas were mentioned.
 */
export function keywordCoverage(text, keyIdeas = []) {
  const t = ` ${String(text || '').toLowerCase().replace(/\s+/g, ' ')} `;
  const results = keyIdeas.map((k) => ({
    idea: k.idea,
    met: k.keywords.some((kw) => t.includes(kw.toLowerCase())),
  }));
  const met = results.filter((r) => r.met).length;
  return { results, met, total: keyIdeas.length, ratio: keyIdeas.length ? met / keyIdeas.length : 0 };
}

export function pluralize(n, word, plural) {
  return `${n} ${n === 1 ? word : plural || word + 's'}`;
}

export function pct(n, d) {
  if (!d) return 0;
  return Math.round((n / d) * 100);
}
