// Public API of the in-browser Java runner: compile Java source, then either
// run main() or call a method against test cases.
import { compileJava } from './compiler.js';
import rt, { wrapError, ExitSignal, JDouble, S, JArrayList, JStringBuilder } from './runtime.js';
import { compareResult, formatValue } from '../compare.js';

export function buildProgram(source) {
  const res = compileJava(source);
  if (!res.ok) return res;
  try {
    rt.reset();
    // eslint-disable-next-line no-new-func
    const factory = new Function('$rt', res.js);
    const classes = factory(rt);
    return { ok: true, classes, meta: res.meta };
  } catch (e) {
    const w = wrapError(e);
    if (w.internal) return { ok: false, errors: [{ line: 0, col: 0, message: w.jmsg }], internal: true };
    return { ok: false, runtimeInit: true, errors: [{ line: rt.ln, col: 0, message: `java.lang.ExceptionInInitializerError: ${w.toString()}` }] };
  }
}

// ---------------------------------------------------------------- types from signatures
export function parseSignature(sig) {
  const m = String(sig || '').match(/^\s*(?:public\s+|static\s+|private\s+|final\s+)*(.+?)\s+(\w+)\s*\((.*)\)\s*$/);
  if (!m) return null;
  const params = [];
  let depth = 0;
  let cur = '';
  for (const ch of m[3]) {
    if (ch === '<') depth++;
    if (ch === '>') depth--;
    if (ch === ',' && depth === 0) {
      params.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) params.push(cur.trim());
  return { ret: m[1].trim(), name: m[2], params: params.map((p) => p.replace(/\s+\w+$/, '').trim()) };
}

function parseType(t) {
  t = t.trim();
  let dims = 0;
  while (t.endsWith('[]')) {
    dims++;
    t = t.slice(0, -2).trim();
  }
  const g = t.match(/^(\w+)\s*<(.*)>$/);
  return g ? { base: g[1], args: splitArgs(g[2]).map(parseType), dims } : { base: t, args: [], dims };
}
function splitArgs(s) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '<') depth++;
    if (ch === '>') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
const CODE = { int: 'I', long: 'J', double: 'D', float: 'F', char: 'C', boolean: 'Z', byte: 'B', short: 'S' };
function elemCode(pt, dims) {
  const inner = CODE[pt.base] || `L${pt.base === 'String' ? 'java.lang.String' : pt.base};`;
  return '['.repeat(dims) + inner;
}

// plain test data → Java runtime value
export function toJava(value, typeStr) {
  const pt = typeof typeStr === 'string' ? parseType(typeStr) : typeStr;
  const conv = (v, dims) => {
    if (v === null || v === undefined) return null;
    if (dims > 0) return rt.arr(elemCode(pt, dims - 1), v.map((x) => conv(x, dims - 1)));
    switch (pt.base) {
      case 'int':
      case 'Integer':
      case 'short':
      case 'byte':
        return Number(v) | 0;
      case 'long':
      case 'Long':
        return BigInt(v);
      case 'double':
      case 'float':
        return Number(v);
      case 'Double':
        return new JDouble(Number(v));
      case 'char':
      case 'Character':
        return String(v)[0];
      case 'boolean':
      case 'Boolean':
        return Boolean(v);
      case 'String':
        return String(v);
      case 'List':
      case 'ArrayList': {
        const l = new JArrayList();
        l.a = v.map((x) => toJava(x, pt.args[0] || { base: 'Object', args: [], dims: 0 }));
        return l;
      }
      default:
        return v;
    }
  };
  return conv(value, pt.dims);
}

// Java runtime value → plain JS data (for comparison and display)
export function fromJava(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'bigint') return Number(v);
  if (v instanceof String) return v.valueOf();
  if (v instanceof JDouble) return v.v;
  if (Array.isArray(v)) return v.map(fromJava);
  if (v instanceof JStringBuilder) return v.s;
  if (rt.isCollection(v)) return [...rt.iter(v)].map(fromJava);
  if (rt.isMap(v)) {
    const o = {};
    for (const e of v._entries()) o[String(fromJava(e.k))] = fromJava(e.v);
    return o;
  }
  return v;
}

function exceptionText(w) {
  if (w instanceof ExitSignal) return null;
  const line = w.jline || rt.ln;
  return `${w.toString()}${line ? ` (line ${line})` : ''}`;
}

function locate(prog, name, arity) {
  const entries = Object.entries(prog.meta);
  const prefer = (list) => list.find(([cls]) => cls === 'Solution') || list[0];
  const hits = entries.filter(([, m]) => !m.isInterface && m.methods.some((x) => x.name === name && x.params.length === arity));
  if (!hits.length) return null;
  const [cls, m] = prefer(hits);
  return { cls, info: m, method: m.methods.find((x) => x.name === name && x.params.length === arity) };
}

/**
 * Compile `source` and call the method described by `signature` once per test.
 * Returns the same shape as the JavaScript runner.
 */
export function runJavaTests({ source, signature, tests, compare = 'exact' }) {
  const sig = parseSignature(signature);
  const prog = buildProgram(source);
  if (!prog.ok) return { ok: false, compileErrors: prog.errors, results: [], logs: [] };
  if (!sig) return { ok: false, compileErrors: [{ line: 0, message: 'invalid method signature' }], results: [] };
  const target = locate(prog, sig.name, sig.params.length);
  if (!target) {
    return {
      ok: false,
      compileErrors: [{ line: 0, message: `method ${sig.name}(${sig.params.join(', ')}) not found. Keep the method name and parameters from the starter code.` }],
      results: [],
    };
  }
  const Cls = prog.classes[target.cls];
  const results = tests.map((t, i) => {
    rt.reset(t.stdin || '');
    try {
      let recv = Cls;
      if (!target.method.isStatic) {
        if (!target.info.noArgCtor) throw rt.ex('InstantiationException', `${target.cls} needs a no-argument constructor`);
        recv = new Cls()[target.info.noArgCtor]();
      }
      const args = t.args.map((a, k) => toJava(JSON.parse(JSON.stringify(a)), sig.params[k]));
      const raw = recv[target.method.js](...args);
      const actual = fromJava(raw);
      const logs = rt.takeOutput();
      const passed = compareResult(actual, t.expected, t.compare || compare);
      return {
        index: i,
        passed,
        args: t.args.map((a) => formatValue(a)).join(', '),
        expected: formatValue(t.expected),
        actual: formatValue(actual),
        logs: logs ? logs.replace(/\n$/, '').split('\n') : [],
      };
    } catch (e) {
      const w = wrapError(e);
      const logs = rt.takeOutput();
      return {
        index: i,
        passed: false,
        args: t.args.map((a) => formatValue(a)).join(', '),
        expected: formatValue(t.expected),
        error: w.internal ? w.jmsg : `Exception in test: ${exceptionText(w)}`,
        logs: logs ? logs.replace(/\n$/, '').split('\n') : [],
      };
    }
  });
  return { ok: results.every((r) => r.passed), results, logs: [] };
}

/** Compile `source` and run its `public static void main(String[] args)`. */
export function runJavaMain({ source, stdin = '' }) {
  const prog = buildProgram(source);
  if (!prog.ok) return { ok: false, compileErrors: prog.errors, output: '' };
  const entry = Object.entries(prog.meta).find(([, m]) => m.methods.some((x) => x.name === 'main' && x.isStatic && x.params.length === 1));
  if (!entry) return { ok: false, compileErrors: [{ line: 0, message: 'no main method found: add  public static void main(String[] args) { … }' }], output: '' };
  const [cls, m] = entry;
  const main = m.methods.find((x) => x.name === 'main' && x.isStatic && x.params.length === 1);
  rt.reset(stdin);
  try {
    prog.classes[cls][main.js](rt.arr('Ljava.lang.String;', []));
    return { ok: true, output: rt.takeOutput() };
  } catch (e) {
    const w = wrapError(e);
    const out = rt.takeOutput();
    if (w instanceof ExitSignal) return { ok: true, output: out, exitCode: w.code };
    return { ok: false, output: out, error: w.internal ? w.jmsg : `Exception in thread "main" ${exceptionText(w)}`, line: rt.ln };
  }
}

export { S };
