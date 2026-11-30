// Result comparison and value formatting shared by the browser worker and the
// Node content-validation script. Keep this file dependency-free.

function canonical(v) {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === 'object') {
    if (v instanceof Map) return { __map: [...v.entries()].map(([k, x]) => [canonical(k), canonical(x)]).sort(cmpJson) };
    if (v instanceof Set) return { __set: [...v].map(canonical).sort(cmpJson) };
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = canonical(v[k]);
    return out;
  }
  if (typeof v === 'number' && Number.isNaN(v)) return '__NaN';
  if (v === undefined) return '__undefined';
  return v;
}

function cmpJson(a, b) {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  return x < y ? -1 : x > y ? 1 : 0;
}

export function deepEqual(a, b) {
  return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
}

/**
 * Compare modes:
 * - exact: deep equality
 * - unordered: arrays equal ignoring element order
 * - groups: array of arrays; order of groups and order inside groups ignored
 * - float: numbers within 1e-6
 */
export function compareResult(actual, expected, mode = 'exact') {
  if (mode === 'float') {
    return typeof actual === 'number' && Math.abs(actual - expected) < 1e-6;
  }
  if (mode === 'unordered') {
    if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
    return deepEqual([...actual].map(canonical).sort(cmpJson), [...expected].map(canonical).sort(cmpJson));
  }
  if (mode === 'groups') {
    if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
    const norm = (g) => g.map((x) => (Array.isArray(x) ? [...x].map(canonical).sort(cmpJson) : canonical(x))).sort(cmpJson);
    try {
      return deepEqual(norm(actual), norm(expected));
    } catch {
      return false;
    }
  }
  return deepEqual(actual, expected);
}

export function formatValue(v, depth = 0) {
  if (depth > 4) return '…';
  if (v === undefined) return 'undefined';
  if (v === null) return 'null';
  if (typeof v === 'string') return JSON.stringify(v);
  if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint') return String(v);
  if (Array.isArray(v)) return `[${v.map((x) => formatValue(x, depth + 1)).join(', ')}]`;
  if (v instanceof Map) return `{${[...v.entries()].map(([k, x]) => `${formatValue(k)}=${formatValue(x, depth + 1)}`).join(', ')}}`;
  if (v instanceof Set) return `Set[${[...v].map((x) => formatValue(x, depth + 1)).join(', ')}]`;
  if (typeof v === 'function') return '[function]';
  if (typeof v === 'object') {
    return `{${Object.entries(v)
      .map(([k, x]) => `${k}: ${formatValue(x, depth + 1)}`)
      .join(', ')}}`;
  }
  return String(v);
}

export function formatArgs(args) {
  return (args || []).map((a) => formatValue(a)).join(', ');
}

function clone(v) {
  if (typeof structuredClone === 'function') return structuredClone(v);
  return JSON.parse(JSON.stringify(v));
}

/**
 * Compiles `code` and runs `fn` against each test. Used inside the worker and
 * by the Node validator. Returns { ok, results, compileError }.
 */
export function runTestsSync({ code, fn, tests, compare = 'exact', onLog }) {
  let target;
  const logs = [];
  const fakeConsole = {
    log: (...xs) => {
      const line = xs.map((x) => (typeof x === 'string' ? x : formatValue(x))).join(' ');
      logs.push(line);
      onLog?.(line);
    },
  };
  fakeConsole.info = fakeConsole.log;
  fakeConsole.warn = fakeConsole.log;
  fakeConsole.error = fakeConsole.log;
  try {
    // eslint-disable-next-line no-new-func
    const factory = new Function('console', `"use strict";\n${code}\n;return typeof ${fn} === 'function' ? ${fn} : undefined;`);
    target = factory(fakeConsole);
  } catch (e) {
    return { ok: false, compileError: `${e.name}: ${e.message}`, results: [], logs };
  }
  if (typeof target !== 'function') {
    return { ok: false, compileError: `Function "${fn}" was not found. Keep the given function name.`, results: [], logs };
  }
  const results = tests.map((t, i) => {
    const start = logs.length;
    try {
      const actual = target(...clone(t.args));
      const passed = compareResult(actual, t.expected, t.compare || compare);
      return {
        index: i,
        name: t.name,
        passed,
        args: formatArgs(t.args),
        expected: formatValue(t.expected),
        actual: formatValue(actual),
        logs: logs.slice(start),
      };
    } catch (e) {
      return {
        index: i,
        name: t.name,
        passed: false,
        args: formatArgs(t.args),
        expected: formatValue(t.expected),
        error: `${e.name}: ${e.message}`,
        logs: logs.slice(start),
      };
    }
  });
  return { ok: results.every((r) => r.passed), results, logs };
}
