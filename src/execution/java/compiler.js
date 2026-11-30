// Java (subset) → JavaScript compiler with static typing, so the generated
// code follows Java semantics: int overflow and division, long (BigInt),
// char arithmetic, boxing/unboxing with NullPointerException, string
// identity for ==, bounds-checked arrays, and Java's collection behaviour.
import { parseJava, JavaSyntaxError } from './parser.js';

export class CompileError extends Error {
  constructor(message, line, col) {
    super(message);
    this.line = line;
    this.col = col;
  }
}

// ------------------------------------------------------------------ types
const P = (n) => ({ k: 'p', n });
const T = {
  int: P('int'),
  long: P('long'),
  double: P('double'),
  float: P('float'),
  boolean: P('boolean'),
  char: P('char'),
  byte: P('byte'),
  short: P('short'),
  void: P('void'),
};
const NULLT = { k: 'null' };
const DYN = { k: '?' };
const C = (n, a = []) => ({ k: 'c', n, a });
const A = (e) => ({ k: 'a', e });
const STR = C('String');
const OBJ = C('Object');

const BOX = { int: 'Integer', long: 'Long', double: 'Double', float: 'Float', char: 'Character', boolean: 'Boolean', byte: 'Byte', short: 'Short' };
const UNBOX = Object.fromEntries(Object.entries(BOX).map(([k, v]) => [v, k]));
const isP = (t) => t.k === 'p';
const isNum = (t) => t.k === 'p' && t.n !== 'boolean' && t.n !== 'void';
const isBoxed = (t) => t.k === 'c' && UNBOX[t.n] !== undefined;
const unboxed = (t) => (isBoxed(t) ? P(UNBOX[t.n]) : t);
const isStr = (t) => t.k === 'c' && t.n === 'String';
const isDyn = (t) => t.k === '?' || t.k === 'v';
const isIntegral = (t) => ['int', 'long', 'char', 'byte', 'short'].includes(t.n) && t.k === 'p';
const boxedOf = (t) => (t.k === 'p' ? C(BOX[t.n]) : t);

function tstr(t) {
  if (!t) return '?';
  switch (t.k) {
    case 'p':
      return t.n;
    case 'c':
      return t.a && t.a.length ? `${t.n}<${t.a.map(tstr).join(',')}>` : t.n;
    case 'a':
      return `${tstr(t.e)}[]`;
    case 'null':
      return '<null>';
    case 'v':
      return t.n;
    default:
      return 'Object';
  }
}

function sameType(a, b) {
  if (a.k !== b.k) return false;
  if (a.k === 'p') return a.n === b.n;
  if (a.k === 'a') return sameType(a.e, b.e);
  if (a.k === 'c') return a.n === b.n;
  return a.k === b.k;
}

function numPromote(a, b) {
  a = unboxed(a);
  b = unboxed(b);
  if (!isNum(a) || !isNum(b)) return null;
  if (a.n === 'double' || b.n === 'double') return T.double;
  if (a.n === 'float' || b.n === 'float') return T.float;
  if (a.n === 'long' || b.n === 'long') return T.long;
  return T.int;
}
function unaryPromote(t) {
  t = unboxed(t);
  if (t.k === 'p' && ['byte', 'short', 'char'].includes(t.n)) return T.int;
  return t;
}

// array element codes used by the runtime for defaults and printing
function arrCode(t) {
  if (t.k === 'a') return '[' + arrCode(t.e);
  if (t.k === 'p') return { int: 'I', long: 'J', double: 'D', float: 'F', char: 'C', boolean: 'Z', byte: 'B', short: 'S' }[t.n];
  if (t.k === 'c') return `L${t.n === 'String' ? 'java.lang.String' : t.n};`;
  return 'Ljava.lang.Object;';
}

// ------------------------------------------------------------------ library knowledge
const FAMILY = {
  List: 'list', ArrayList: 'list', LinkedList: 'list', Vector: 'list', Stack: 'list', AbstractList: 'list', Collection: 'coll', Iterable: 'coll',
  Set: 'set', HashSet: 'set', LinkedHashSet: 'set', TreeSet: 'set', SortedSet: 'set', NavigableSet: 'set',
  Map: 'map', HashMap: 'map', LinkedHashMap: 'map', TreeMap: 'map', SortedMap: 'map', NavigableMap: 'map',
  Queue: 'queue', Deque: 'queue', ArrayDeque: 'queue', PriorityQueue: 'queue',
};
const CONCRETE = new Set(['ArrayList', 'LinkedList', 'Stack', 'Vector', 'ArrayDeque', 'PriorityQueue', 'HashMap', 'LinkedHashMap', 'TreeMap', 'HashSet', 'LinkedHashSet', 'TreeSet', 'StringBuilder', 'StringBuffer', 'Scanner']);
const FUNC = {
  Comparator: { m: 'compare', p: (a) => [a[0], a[0]], r: () => T.int },
  Function: { m: 'apply', p: (a) => [a[0]], r: (a) => a[1] },
  BiFunction: { m: 'apply', p: (a) => [a[0], a[1]], r: (a) => a[2] },
  UnaryOperator: { m: 'apply', p: (a) => [a[0]], r: (a) => a[0] },
  BinaryOperator: { m: 'apply', p: (a) => [a[0], a[0]], r: (a) => a[0] },
  Predicate: { m: 'test', p: (a) => [a[0]], r: () => T.boolean },
  BiPredicate: { m: 'test', p: (a) => [a[0], a[1]], r: () => T.boolean },
  Consumer: { m: 'accept', p: (a) => [a[0]], r: () => T.void },
  BiConsumer: { m: 'accept', p: (a) => [a[0], a[1]], r: () => T.void },
  Supplier: { m: 'get', p: () => [], r: (a) => a[0] },
  Runnable: { m: 'run', p: () => [], r: () => T.void },
  IntBinaryOperator: { m: 'applyAsInt', p: () => [T.int, T.int], r: () => T.int },
  IntUnaryOperator: { m: 'applyAsInt', p: () => [T.int], r: () => T.int },
  IntPredicate: { m: 'test', p: () => [T.int], r: () => T.boolean },
  IntFunction: { m: 'apply', p: () => [T.int], r: (a) => a[0] },
  IntConsumer: { m: 'accept', p: () => [T.int], r: () => T.void },
  ToIntFunction: { m: 'applyAsInt', p: (a) => [a[0]], r: () => T.int },
  ToLongFunction: { m: 'applyAsLong', p: (a) => [a[0]], r: () => T.long },
  ToDoubleFunction: { m: 'applyAsDouble', p: (a) => [a[0]], r: () => T.double },
};
const EXCEPTIONS = new Set([
  'Throwable', 'Exception', 'Error', 'RuntimeException', 'ArithmeticException', 'ArrayIndexOutOfBoundsException', 'StringIndexOutOfBoundsException',
  'IndexOutOfBoundsException', 'NullPointerException', 'ClassCastException', 'IllegalArgumentException', 'NumberFormatException', 'IllegalStateException',
  'UnsupportedOperationException', 'ConcurrentModificationException', 'NoSuchElementException', 'InputMismatchException', 'EmptyStackException',
  'NegativeArraySizeException', 'StackOverflowError', 'OutOfMemoryError', 'InterruptedException', 'IOException', 'CloneNotSupportedException',
]);
const REF_TYPES = new Set([
  'String', 'Object', 'Integer', 'Long', 'Double', 'Float', 'Short', 'Byte', 'Character', 'Boolean', 'Number', 'CharSequence', 'StringBuilder', 'StringBuffer',
  'Iterator', 'ListIterator', 'Entry', 'Comparable', 'Scanner', 'Math', 'System', 'Arrays', 'Collections', 'Objects',
  ...Object.keys(FAMILY), ...Object.keys(FUNC), ...EXCEPTIONS,
]);
const STATIC_HOLDERS = new Set(['Math', 'Integer', 'Long', 'Double', 'Float', 'Character', 'Boolean', 'String', 'Arrays', 'Collections', 'List', 'Set', 'Map', 'Objects', 'Comparator', 'System', 'Short', 'Byte']);

// generic parameter names for library classes
function elemOf(t) {
  if (t.k !== 'c') return DYN;
  if (FAMILY[t.n] === 'map') return DYN;
  return t.a[0] || DYN;
}
function keyOf(t) {
  return (t.k === 'c' && t.a[0]) || DYN;
}
function valOf(t) {
  return (t.k === 'c' && t.a[1]) || DYN;
}

const JS_RESERVED_SAFE = (n) => n.replace(/\$/g, '$$$$');

// ------------------------------------------------------------------ compiler
class Scope {
  constructor(parent = null) {
    this.parent = parent;
    this.vars = new Map();
  }
  get(name) {
    return this.vars.get(name) || (this.parent ? this.parent.get(name) : null);
  }
  declare(name, info, line) {
    if (this.vars.has(name) || (this.parent && this.parent.getLocalChain(name))) {
      throw new CompileError(`variable ${name} is already defined in method`, line);
    }
    this.vars.set(name, info);
  }
  getLocalChain(name) {
    if (this.method) return this.vars.get(name);
    return this.vars.get(name) || (this.parent ? this.parent.getLocalChain(name) : null);
  }
}

export class Compiler {
  constructor(src) {
    this.src = src;
    this.classes = new Map(); // name -> info
    this.out = [];
    this.tmp = 0;
  }

  err(msg, node) {
    throw new CompileError(msg, node?.line || 0, node?.col || 0);
  }

  // ---------------- class table
  collect(decl, outer = null) {
    if (this.classes.has(decl.name)) this.err(`duplicate class: ${decl.name}`, decl);
    const info = {
      name: decl.name,
      decl,
      kind: decl.kind,
      outer,
      js: `C_${decl.name}`,
      tparams: decl.typeParams || [],
      ext: decl.ext ? decl.ext.name : null,
      impls: decl.impls.map((t) => t.name.split('.').pop()),
      fields: new Map(),
      methods: new Map(),
      ctors: [],
    };
    this.classes.set(decl.name, info);
    for (const m of decl.members) if (m.kind === 'type') this.collect(m.decl, info);
  }

  resolveMembers(info) {
    const tp = new Set(info.tparams);
    for (const m of info.decl.members) {
      if (m.kind === 'field') {
        for (const d of m.decls) {
          const type = this.typeOf(m.type, tp, d.dims);
          if (info.fields.has(d.name)) this.err(`variable ${d.name} is already defined in class ${info.name}`, d);
          info.fields.set(d.name, { name: d.name, type, isStatic: m.isStatic, js: `f_${d.name}`, owner: info, decl: d, final: m.mods.has('final') });
        }
      } else if (m.kind === 'method') {
        const mtp = new Set([...tp, ...(m.typeParams || [])]);
        const params = m.params.map((p) => ({ name: p.name, type: this.typeOf(p.type, mtp, 0), varargs: p.varargs }));
        const ret = this.typeOf(m.ret, mtp, 0);
        const list = info.methods.get(m.name) || [];
        list.push({ name: m.name, params, ret, isStatic: m.isStatic, decl: m, owner: info, tparams: mtp, isAbstract: m.isAbstract });
        info.methods.set(m.name, list);
      } else if (m.kind === 'ctor') {
        const params = m.params.map((p) => ({ name: p.name, type: this.typeOf(p.type, tp, 0), varargs: p.varargs }));
        info.ctors.push({ params, decl: m, owner: info });
      }
    }
    // JS names: overloads get distinct names; Object-protocol methods keep stable names.
    for (const [name, list] of info.methods) {
      const byArity = new Map();
      for (const m of list) {
        const n = m.params.length;
        byArity.set(n, (byArity.get(n) || 0) + 1);
      }
      const used = new Map();
      for (const m of list) {
        const n = m.params.length;
        if (byArity.get(n) === 1) m.js = `m_${name}$${n}`;
        else {
          const isObjParam = name === 'equals' && n === 1 && m.params[0].type.k === 'c' && m.params[0].type.n === 'Object';
          const k = used.get(n) || 0;
          used.set(n, k + 1);
          m.js = isObjParam ? `m_${name}$${n}` : `m_${name}$${n}_${m.params.map((p) => tstr(p.type).replace(/\W/g, '_')).join('_')}`;
        }
      }
    }
    info.ctors.forEach((c, i) => {
      c.js = `$c${c.params.length}_${i}`;
    });
  }

  typeOf(ref, tparams = new Set(), extraDims = 0) {
    if (!ref) return DYN;
    let t;
    const name = ref.name.replace(/^java\.(util|lang|io)\.(function\.)?/, '');
    const short = name.includes('.') ? name.split('.').pop() : name;
    if (T[name]) t = T[name];
    else if (tparams.has(name)) t = { k: 'v', n: name };
    else if (name === 'var') t = DYN;
    else if (this.classes.has(short) || REF_TYPES.has(short)) {
      const args = (ref.args || []).map((a) => boxedOf(this.typeOf(a, tparams, 0)));
      t = C(short, args);
    } else this.err(`cannot find symbol\n  symbol: class ${ref.name}`, ref);
    for (let i = 0; i < (ref.dims || 0) + extraDims; i++) t = A(t);
    return t;
  }

  findField(info, name) {
    for (let c = info; c; c = c.ext ? this.classes.get(c.ext) : null) {
      if (c.fields.has(name)) return c.fields.get(name);
    }
    return null;
  }

  findMethods(info, name) {
    const out = [];
    const seen = new Set();
    const visit = (c) => {
      if (!c) return;
      for (const m of c.methods.get(name) || []) {
        const sig = m.params.map((p) => tstr(p.type)).join(',');
        if (!seen.has(sig)) {
          seen.add(sig);
          out.push(m);
        }
      }
      if (c.ext) visit(this.classes.get(c.ext));
      for (const i of c.impls) visit(this.classes.get(i));
    };
    visit(info);
    return out;
  }

  isSubclass(a, b) {
    for (let c = this.classes.get(a); c; c = c.ext ? this.classes.get(c.ext) : null) {
      if (c.name === b || c.impls.includes(b)) return true;
    }
    return false;
  }

  // ---------------- entry point
  compile() {
    let cu;
    try {
      cu = parseJava(this.src);
    } catch (e) {
      if (e instanceof JavaSyntaxError) throw new CompileError(e.message, e.line, e.col);
      throw e;
    }
    if (!cu.classes.length) this.err('no class found: write your code inside a class', { line: 1 });
    for (const d of cu.classes) this.collect(d);
    for (const info of this.classes.values()) {
      if (info.ext && !this.classes.has(info.ext) && !EXCEPTIONS.has(info.ext) && info.ext !== 'Object') {
        this.err(`extending ${info.ext} is not supported by the in-browser runner`, info.decl);
      }
    }
    for (const info of this.classes.values()) this.resolveMembers(info);

    // emit classes so that superclasses come first
    const order = [];
    const done = new Set();
    const visit = (info) => {
      if (done.has(info.name)) return;
      done.add(info.name);
      if (info.ext && this.classes.has(info.ext)) visit(this.classes.get(info.ext));
      order.push(info);
    };
    for (const info of this.classes.values()) visit(info);
    const lines = ['"use strict";'];
    for (const info of order) lines.push(this.emitClass(info));
    for (const info of order) lines.push(...this.emitStatics(info));
    lines.push(`return { ${order.map((i) => `${JSON.stringify(i.name)}: ${i.js}`).join(', ')} };`);
    const meta = {};
    for (const info of order) {
      meta[info.name] = {
        methods: [...info.methods.values()].flat().map((m) => ({ name: m.name, js: m.js, isStatic: m.isStatic, params: m.params.map((p) => p.type), ret: m.ret })),
        hasNoArgCtor: info.ctors.length === 0 || info.ctors.some((c) => c.params.length === 0),
        noArgCtor: info.ctors.length === 0 ? '$c0_d' : info.ctors.find((c) => c.params.length === 0)?.js,
        isInterface: info.kind === 'interface',
      };
    }
    return { js: lines.join('\n'), meta };
  }

  emitClass(info) {
    this.cls = info;
    const isEx = info.ext && EXCEPTIONS.has(info.ext);
    const base = info.ext && this.classes.has(info.ext) ? this.classes.get(info.ext).js : isEx ? `$rt.userExBase(${JSON.stringify(info.ext)})` : '$rt.JObject';
    const body = [];
    // JS constructor: default values only
    const instFields = [...info.fields.values()].filter((f) => !f.isStatic);
    body.push(`constructor() { super(); ${instFields.map((f) => `this.${f.js} = ${this.defaultValue(f.type)};`).join(' ')} }`);
    // field initializers + instance init blocks
    const initCode = [];
    for (const m of info.decl.members) {
      if (m.kind === 'field' && !m.isStatic) {
        for (const d of m.decls) {
          if (d.init) {
            const f = info.fields.get(d.name);
            this.beginMethod(false, null);
            const v = this.initValue(d.init, f.type);
            initCode.push(`$rt.ln = ${d.line}; this.${f.js} = ${v};`);
          }
        }
      } else if (m.kind === 'init' && !m.isStatic) {
        this.beginMethod(false, null);
        initCode.push(this.block(m.body));
      }
    }
    body.push(`$fi_${info.name}() { ${initCode.join('\n')} }`);
    // constructors
    const ctors = info.ctors.length ? info.ctors : [{ params: [], decl: null, js: '$c0_d', owner: info }];
    if (!info.ctors.length) info.ctors.push(ctors[0]);
    for (const c of ctors) body.push(this.emitCtor(info, c, isEx));
    // methods
    for (const list of info.methods.values()) {
      for (const m of list) {
        if (!m.decl.body) continue;
        body.push(this.emitMethod(info, m));
      }
    }
    return `const ${info.js} = class ${info.js} extends ${base} {\n${body.join('\n')}\n};\n${info.js}.jname = ${JSON.stringify(info.name)};\n${info.js}.$ifaces = new Set(${JSON.stringify(this.allIfaces(info))});`;
  }

  allIfaces(info) {
    const out = new Set();
    for (let c = info; c; c = c.ext ? this.classes.get(c.ext) : null) {
      out.add(c.name);
      for (const i of c.impls) out.add(i);
    }
    return [...out];
  }

  emitStatics(info) {
    this.cls = info;
    const out = [];
    for (const f of info.fields.values()) if (f.isStatic) out.push(`${info.js}.${f.js} = ${this.defaultValue(f.type)};`);
    for (const m of info.decl.members) {
      if (m.kind === 'field' && m.isStatic) {
        for (const d of m.decls) {
          if (!d.init) continue;
          const f = info.fields.get(d.name);
          this.beginMethod(true, null);
          out.push(`$rt.ln = ${d.line}; ${info.js}.${f.js} = ${this.initValue(d.init, f.type)};`);
        }
      } else if (m.kind === 'init' && m.isStatic) {
        this.beginMethod(true, null);
        out.push(`(() => ${this.block(m.body)})();`);
      }
    }
    return out;
  }

  initValue(init, type) {
    if (init.k === 'arrinit') return this.arrayInit(init, type);
    return this.convert(this.expr(init, type), type, 'assign', init);
  }

  defaultValue(t) {
    if (t.k === 'p') return { int: '0', long: '0n', double: '0', float: '0', char: "'\\u0000'", boolean: 'false', byte: '0', short: '0' }[t.n];
    return 'null';
  }

  beginMethod(isStatic, ret) {
    this.isStatic = isStatic;
    this.ret = ret;
    this.scope = new Scope();
    this.scope.method = true;
    this.labels = [];
  }

  emitParams(params) {
    for (const p of params) this.scope.declare(p.name, { type: p.type, js: `v_${p.name}` }, p.decl?.line);
    return params.map((p) => `v_${p.name}`).join(', ');
  }

  emitCtor(info, c, isEx) {
    this.beginMethod(false, T.void);
    const ps = this.emitParams(c.params);
    const stmts = c.decl ? c.decl.body.body : [];
    const parts = [];
    let first = stmts[0];
    let rest = stmts;
    const isCall = (s, n) => s && s.k === 'expr' && s.e.k === 'call' && s.e.obj === null && s.e.name === n;
    if (isCall(first, 'this')) {
      const target = this.pickCtor(info, first.e.args, first);
      parts.push(`this.${target.ctor.js}(${target.args});`);
      rest = stmts.slice(1);
    } else {
      if (isCall(first, 'super')) {
        if (isEx) parts.push(`this.$exInit(${first.e.args.map((a) => this.convert(this.expr(a), DYN, 'arg', a)).join(', ')});`);
        else if (info.ext && this.classes.has(info.ext)) {
          const target = this.pickCtor(this.classes.get(info.ext), first.e.args, first);
          parts.push(`super.${target.ctor.js}(${target.args});`);
        }
        rest = stmts.slice(1);
      } else if (info.ext && this.classes.has(info.ext)) {
        const sup = this.classes.get(info.ext);
        const c0 = sup.ctors.length ? sup.ctors.find((x) => x.params.length === 0) : { js: '$c0_d' };
        if (!c0) this.err(`constructor ${sup.name} in class ${sup.name} cannot be applied to given types`, c.decl || info.decl);
        parts.push(`super.${c0.js}();`);
      } else if (isEx) parts.push('this.$exInit();');
      parts.push(`this.$fi_${info.name}();`);
    }
    const body = rest.map((s) => this.stmt(s)).join('\n');
    return `${c.js}(${ps}) { ${parts.join(' ')}\n${body}\nreturn this; }`;
  }

  pickCtor(info, args, node) {
    const compiled = args.map((a) => this.expr(a));
    const ctors = info.ctors.length ? info.ctors : [{ params: [], js: '$c0_d' }];
    const best = this.pickOverload(ctors, compiled, node, `constructor ${info.name}`);
    return { ctor: best, args: this.convertArgs(best.params, compiled, args) };
  }

  emitMethod(info, m) {
    this.beginMethod(m.isStatic, m.ret);
    this.methodTparams = m.tparams;
    const ps = this.emitParams(m.params);
    const body = this.block(m.decl.body, true);
    if (m.ret.k !== 'p' || m.ret.n !== 'void') {
      if (this.canComplete(m.decl.body)) {
        const endLine = this.lastLine(m.decl.body);
        this.err('missing return statement', { line: endLine });
      }
    }
    return `${m.isStatic ? 'static ' : ''}${m.js}(${ps}) ${body}`;
  }

  lastLine(block) {
    let line = block.line;
    const walk = (n) => {
      if (n && typeof n === 'object') {
        if (typeof n.line === 'number' && n.line > line) line = n.line;
        for (const v of Object.values(n)) if (v && typeof v === 'object') walk(v);
      }
    };
    walk(block);
    return line + 1;
  }

  // ---------------- reachability (missing return / unreachable statement)
  canComplete(s) {
    switch (s.k) {
      case 'return':
      case 'throw':
        return false;
      case 'block': {
        for (let i = 0; i < s.body.length; i++) {
          if (!this.canComplete(s.body[i])) {
            if (i < s.body.length - 1) this.err('unreachable statement', s.body[i + 1]);
            return false;
          }
        }
        return true;
      }
      case 'if':
        return !s.els || this.canComplete(s.then) || this.canComplete(s.els);
      case 'while':
      case 'for': {
        const alwaysTrue = s.k === 'for' ? !s.cond || this.isConstTrue(s.cond) : this.isConstTrue(s.cond);
        this.canComplete(s.body);
        return !alwaysTrue || this.hasBreak(s.body, null, 0);
      }
      case 'do':
        return this.canComplete(s.body) || this.hasBreak(s.body, null, 0) || !this.isConstTrue(s.cond) || this.hasContinue(s.body);
      case 'label':
        return this.canComplete(s.body) || this.hasBreak(s.body, s.label, 0);
      case 'switch': {
        const hasDefault = s.cases.some((c) => c.labels === null);
        if (!hasDefault) return true;
        if (s.cases.some((c) => this.hasBreak({ k: 'block', body: c.body }, null, 0))) return true;
        const last = s.cases[s.cases.length - 1];
        if (s.cases.some((c) => c.arrow)) return s.cases.some((c) => this.canComplete({ k: 'block', body: c.body }));
        return this.canComplete({ k: 'block', body: last.body });
      }
      case 'try': {
        if (s.fin && !this.canComplete(s.fin)) return false;
        return this.canComplete(s.block) || s.catches.some((c) => this.canComplete(c.body));
      }
      default:
        return true;
    }
  }

  isConstTrue(e) {
    return e && e.k === 'lit' && e.value === true;
  }

  hasBreak(s, label, depth) {
    if (!s || typeof s !== 'object') return false;
    if (s.k === 'break') return label ? s.label === label : !s.label && depth === 0;
    if (['while', 'for', 'foreach', 'do'].includes(s.k)) return this.hasBreak(s.body, label, label ? depth : depth + 1);
    if (s.k === 'switch') return s.cases.some((c) => c.body.some((b) => this.hasBreak(b, label, label ? depth : depth + 1)));
    if (s.k === 'lambda') return false;
    for (const v of Object.values(s)) {
      if (Array.isArray(v)) {
        if (v.some((x) => this.hasBreak(x, label, depth))) return true;
      } else if (v && typeof v === 'object' && v.k && this.hasBreak(v, label, depth)) return true;
    }
    return false;
  }

  hasContinue(s) {
    return JSON.stringify(s).includes('"k":"continue"');
  }

  // ---------------- statements
  block(b, isMethodBody = false) {
    const saved = this.scope;
    if (!isMethodBody) this.scope = new Scope(saved);
    const code = b.body.map((s) => this.stmt(s)).join('\n');
    this.scope = saved;
    return `{\n${code}\n}`;
  }

  stmt(s) {
    const L = `$rt.ln = ${s.line};`;
    switch (s.k) {
      case 'block':
        return this.block(s);
      case 'empty':
        return ';';
      case 'local':
        return this.localDecl(s);
      case 'expr':
        return `${L} ${this.exprStmt(s.e)};`;
      case 'if': {
        const c = this.cond(s.cond);
        let code = `${L} if (${c}) ${this.substmt(s.then)}`;
        if (s.els) code += ` else ${this.substmt(s.els)}`;
        return code;
      }
      case 'while':
        return `while (($rt.ln = ${s.line}, ${this.cond(s.cond)})) ${this.substmt(s.body)}`;
      case 'do':
        return `do ${this.substmt(s.body)} while (($rt.ln = ${s.line}, ${this.cond(s.cond)}));`;
      case 'for': {
        const saved = this.scope;
        this.scope = new Scope(saved);
        const init = s.init
          .map((i) => (i.k === 'local' ? this.localDecl(i, true) : this.exprStmt(i.e)))
          .join(', ')
          .replace(/^let /, 'let ');
        const cond = s.cond ? `($rt.ln = ${s.line}, ${this.cond(s.cond)})` : '';
        const upd = s.update.map((u) => this.exprStmt(u)).join(', ');
        const body = this.substmt(s.body);
        this.scope = saved;
        return `for (${init}; ${cond}; ${upd}) ${body}`;
      }
      case 'foreach':
        return this.forEach(s);
      case 'return': {
        if (!s.e) {
          if (this.ret && !(this.ret.k === 'p' && this.ret.n === 'void') && !this.inLambda) this.err('missing return value', s);
          return `${L} return;`;
        }
        if (this.ret && this.ret.k === 'p' && this.ret.n === 'void' && !this.inLambda) this.err('incompatible types: unexpected return value', s);
        const target = this.ret || DYN;
        const v = s.e.k === 'arrinit' ? this.arrayInit(s.e, target) : this.convert(this.expr(s.e, target), target, 'assign', s.e);
        return `${L} return ${v};`;
      }
      case 'break':
        return `break${s.label ? ' l_' + s.label : ''};`;
      case 'continue':
        return `continue${s.label ? ' l_' + s.label : ''};`;
      case 'throw': {
        const e = this.expr(s.e);
        return `${L} throw ${e.c};`;
      }
      case 'label':
        return `l_${s.label}: ${['for', 'while', 'do', 'foreach', 'switch', 'block'].includes(s.body.k) ? this.stmt(s.body) : this.substmt(s.body)}`;
      case 'switch':
        return this.switchStmt(s);
      case 'try':
        return this.tryStmt(s);
      default:
        return this.err(`unsupported statement ${s.k}`, s);
    }
  }

  substmt(s) {
    if (s.k === 'block') return this.block(s);
    const saved = this.scope;
    this.scope = new Scope(saved);
    const code = `{ ${this.stmt(s)} }`;
    this.scope = saved;
    return code;
  }

  localDecl(s, noLet = false) {
    const parts = [];
    for (const d of s.decls) {
      let type;
      let code;
      if (s.type.name === 'var') {
        if (!d.init) this.err("cannot infer type for local variable (variable initializer is 'null' or missing)", d);
        const e = this.expr(d.init);
        type = e.t.k === 'null' ? DYN : e.t;
        code = e.c;
      } else {
        type = this.typeOf(s.type, this.methodTparams || new Set(), d.dims);
        code = d.init ? this.initValue(d.init, type) : this.defaultValue(type);
      }
      this.scope.declare(d.name, { type, js: `v_${d.name}` }, d.line);
      parts.push(`v_${d.name} = ${code}`);
    }
    return noLet ? `let ${parts.join(', ')}` : `$rt.ln = ${s.line}; let ${parts.join(', ')};`;
  }

  forEach(s) {
    const it = this.expr(s.iter);
    let elemT;
    let src;
    if (it.t.k === 'a') {
      elemT = it.t.e;
      src = `$rt.iter(${it.c})`;
    } else if (it.t.k === 'c' && (FAMILY[it.t.n] || it.t.n === 'Iterable')) {
      if (FAMILY[it.t.n] === 'map') this.err('for-each not applicable to expression type (a Map is not Iterable; use entrySet(), keySet() or values())', s);
      elemT = elemOf(it.t);
      src = `$rt.iter(${it.c})`;
    } else if (isDyn(it.t)) {
      elemT = DYN;
      src = `$rt.iter(${it.c})`;
    } else this.err(`for-each not applicable to expression type\n  required: array or java.lang.Iterable\n  found:    ${tstr(it.t)}`, s);
    const saved = this.scope;
    this.scope = new Scope(saved);
    const varT = s.type.name === 'var' ? elemT : this.typeOf(s.type, this.methodTparams || new Set());
    this.scope.declare(s.name, { type: varT, js: `v_${s.name}` }, s.line);
    const tmp = `$e${this.tmp++}`;
    const conv = this.convert({ c: tmp, t: elemT }, varT, 'assign', s);
    const body = this.substmt(s.body);
    this.scope = saved;
    return `for (const ${tmp} of ($rt.ln = ${s.line}, ${src})) { let v_${s.name} = ${conv}; ${body} }`;
  }

  switchStmt(s) {
    const e = this.expr(s.e);
    const st = unboxed(e.t);
    let disc = e.c;
    if (isBoxed(e.t)) disc = `$rt.ub(${e.c})`;
    if (isStr(st)) disc = `$rt.S($rt.ub(${e.c}))`;
    const saved = this.scope;
    this.scope = new Scope(saved);
    const cases = s.cases.map((c) => {
      const labels = c.labels === null ? ['default:'] : c.labels.map((l) => `case ${this.convert(this.expr(l, st), st, 'assign', l)}:`);
      let body = c.body.map((b) => this.stmt(b)).join('\n');
      if (c.arrow) body = `{ ${body} break; }`;
      return `${labels.join(' ')} ${body}`;
    });
    this.scope = saved;
    return `switch (($rt.ln = ${s.line}, ${disc})) {\n${cases.join('\n')}\n}`;
  }

  tryStmt(s) {
    let code = `try ${this.block(s.block)}`;
    if (s.catches.length) {
      const v = `$x${this.tmp++}`;
      const branches = s.catches.map((c) => {
        const tests = c.types.map((t) => this.catchTest(v, t));
        const saved = this.scope;
        this.scope = new Scope(saved);
        const ct = c.types.length === 1 ? this.typeOf(c.types[0]) : C('Exception');
        this.scope.declare(c.name, { type: ct, js: `v_${c.name}` }, c.line);
        const body = this.block(c.body);
        this.scope = saved;
        return `if (${tests.join(' || ')}) { let v_${c.name} = ${v}; ${body} }`;
      });
      code += ` catch (${v}_raw) { const ${v} = $rt.wrapError(${v}_raw); if (${v} instanceof $rt.ExitSignal) throw ${v}; ${branches.join(' else ')} else throw ${v}; }`;
    }
    if (s.fin) code += ` finally ${this.block(s.fin)}`;
    return code;
  }

  catchTest(v, t) {
    const name = t.name.split('.').pop();
    if (this.classes.has(name)) return `(${v} instanceof ${this.classes.get(name).js})`;
    if (!EXCEPTIONS.has(name)) this.err(`cannot find symbol\n  symbol: class ${name}`, t);
    if (name === 'Throwable') return 'true';
    return `$rt.isSubclassEx(${v}.cls, ${JSON.stringify(name)})`;
  }

  cond(e) {
    const r = this.expr(e, T.boolean);
    const t = unboxed(r.t);
    if (!(t.k === 'p' && t.n === 'boolean') && !isDyn(t)) this.err(`incompatible types: ${tstr(r.t)} cannot be converted to boolean`, e);
    return isBoxed(r.t) ? `$rt.ub(${r.c})` : r.c;
  }

  // expression statements: avoid temporaries for ++/--/compound when the value is unused
  exprStmt(e) {
    if (e.k === 'postfix' || (e.k === 'unary' && (e.op === '++' || e.op === '--'))) {
      return this.incDec(e.e, e.op, false, e);
    }
    if (!['assign', 'call', 'new', 'postfix', 'unary', 'lambda'].includes(e.k) || (e.k === 'unary' && !['++', '--'].includes(e.op))) {
      if (e.k !== 'paren') this.err('not a statement', e);
    }
    return this.expr(e).c;
  }

  // ---------------- expressions
  expr(e, expected = null) {
    switch (e.k) {
      case 'lit':
        return this.literal(e);
      case 'paren': {
        const r = this.expr(e.e, expected);
        return { c: `(${r.c})`, t: r.t, cst: r.cst };
      }
      case 'name':
        return this.nameExpr(e);
      case 'this':
        if (this.isStatic) this.err('non-static variable this cannot be referenced from a static context', e);
        return { c: 'this', t: C(this.cls.name) };
      case 'field':
        return this.fieldExpr(e);
      case 'index':
        return this.indexExpr(e);
      case 'call':
        return this.callExpr(e, expected);
      case 'new':
        return this.newExpr(e, expected);
      case 'newarr':
        return this.newArrExpr(e);
      case 'arrinit':
        if (!expected || expected.k !== 'a') this.err('illegal initializer for array', e);
        return { c: this.arrayInit(e, expected), t: expected };
      case 'unary':
        return this.unaryExpr(e);
      case 'postfix':
        return { c: this.incDec(e.e, e.op, true, e, true), t: this.lvalueType(e.e) };
      case 'bin':
        return this.binary(e);
      case 'assign':
        return this.assign(e);
      case 'cond':
        return this.ternary(e, expected);
      case 'cast':
        return this.castExpr(e);
      case 'instanceof':
        return this.instanceOf(e);
      case 'lambda':
        return this.lambda(e, expected);
      case 'mref':
        return this.methodRef(e, expected);
      case 'super':
        this.err("'super' can only be used to call a method or constructor", e);
        break;
      case 'typeexpr':
        this.err('unexpected type', e);
        break;
      default:
        this.err(`unsupported expression ${e.k}`, e);
    }
    return null;
  }

  literal(e) {
    switch (e.type) {
      case 'int':
        return { c: String(e.value), t: T.int, cst: e.value };
      case 'long':
        return { c: `${e.value}n`, t: T.long, cst: e.value };
      case 'double':
      case 'float':
        return { c: Number.isFinite(e.value) ? (Object.is(e.value, -0) ? '-0' : String(e.value)) : String(e.value), t: T[e.type], cst: e.value };
      case 'boolean':
        return { c: String(e.value), t: T.boolean, cst: e.value };
      case 'char':
        return { c: JSON.stringify(e.value), t: T.char, cst: e.value };
      case 'String':
        return { c: JSON.stringify(e.value), t: STR, cst: e.value };
      case 'null':
        return { c: 'null', t: NULLT };
      default:
        return this.err('bad literal', e);
    }
  }

  nameExpr(e) {
    const v = this.scope.get(e.id);
    if (v) return { c: v.js, t: v.type };
    const f = this.findField(this.cls, e.id) || this.outerField(e.id);
    if (f) {
      if (f.isStatic) return { c: `${f.owner.js}.${f.js}`, t: f.type };
      if (this.isStatic) this.err(`non-static variable ${e.id} cannot be referenced from a static context`, e);
      return { c: `this.${f.js}`, t: f.type };
    }
    this.err(`cannot find symbol\n  symbol:   variable ${e.id}`, e);
    return null;
  }

  outerField(name) {
    for (let c = this.cls.outer; c; c = c.outer) {
      const f = this.findField(c, name);
      if (f && f.isStatic) return f;
    }
    return null;
  }

  // Resolve a name used as a qualifier: variable/field, user class, or library class.
  qualifier(e) {
    if (e.k === 'name') {
      if (this.scope.get(e.id) || this.findField(this.cls, e.id) || this.outerField(e.id)) return { kind: 'value', v: this.nameExpr(e) };
      if (this.classes.has(e.id)) return { kind: 'class', user: this.classes.get(e.id) };
      if (STATIC_HOLDERS.has(e.id) || REF_TYPES.has(e.id)) return { kind: 'lib', name: e.id };
      this.err(`cannot find symbol\n  symbol:   variable ${e.id}`, e);
    }
    if (e.k === 'field' && e.obj.k === 'name' && e.obj.id === 'System' && (e.name === 'out' || e.name === 'err')) return { kind: 'lib', name: 'PrintStream', stream: e.name };
    if (e.k === 'field' && e.obj.k === 'name' && e.obj.id === 'Map' && e.name === 'Entry') return { kind: 'lib', name: 'Entry' };
    if (e.k === 'super') return { kind: 'super' };
    return { kind: 'value', v: this.expr(e) };
  }

  fieldExpr(e) {
    const q = this.qualifier(e.obj);
    if (q.kind === 'class') {
      const f = this.findField(q.user, e.name);
      if (!f) this.err(`cannot find symbol\n  symbol:   variable ${e.name}\n  location: class ${q.user.name}`, e);
      if (!f.isStatic) this.err(`non-static variable ${e.name} cannot be referenced from a static context`, e);
      return { c: `${f.owner.js}.${f.js}`, t: f.type };
    }
    if (q.kind === 'lib') return this.staticField(q.name, e);
    if (q.kind === 'super') {
      const f = this.findField(this.classes.get(this.cls.ext), e.name);
      return { c: `this.${f.js}`, t: f.type };
    }
    const o = q.v;
    if (o.t.k === 'a') {
      if (e.name === 'length') return { c: `${o.c}.length`, t: T.int };
      this.err(`cannot find symbol\n  symbol:   variable ${e.name}`, e);
    }
    if (o.t.k === 'c' && this.classes.has(o.t.n)) {
      const f = this.findField(this.classes.get(o.t.n), e.name);
      if (!f) this.err(`cannot find symbol\n  symbol:   variable ${e.name}\n  location: class ${o.t.n}`, e);
      if (f.isStatic) return { c: `${f.owner.js}.${f.js}`, t: f.type };
      return { c: `${o.c}.${f.js}`, t: this.subst(f.type, this.classes.get(o.t.n), o.t) };
    }
    if (isDyn(o.t)) return { c: `${o.c}.f_${e.name}`, t: DYN };
    this.err(`cannot find symbol\n  symbol:   variable ${e.name}\n  location: ${tstr(o.t)}`, e);
    return null;
  }

  // substitute class type parameters using the receiver's type arguments
  subst(t, info, recv) {
    if (!info.tparams.length || !recv.a || !recv.a.length) return t;
    const map = new Map(info.tparams.map((n, i) => [n, recv.a[i] || DYN]));
    const go = (x) => {
      if (x.k === 'v') return map.get(x.n) || x;
      if (x.k === 'a') return A(go(x.e));
      if (x.k === 'c' && x.a.length) return C(x.n, x.a.map(go));
      return x;
    };
    return go(t);
  }

  staticField(cls, e) {
    const F = {
      Integer: { MAX_VALUE: T.int, MIN_VALUE: T.int },
      Long: { MAX_VALUE: T.long, MIN_VALUE: T.long },
      Double: { MAX_VALUE: T.double, MIN_VALUE: T.double, POSITIVE_INFINITY: T.double, NEGATIVE_INFINITY: T.double, NaN: T.double },
      Character: { MIN_VALUE: T.char, MAX_VALUE: T.char },
      Boolean: { TRUE: C('Boolean'), FALSE: C('Boolean') },
      Math: { PI: T.double, E: T.double },
      Short: { MAX_VALUE: T.short, MIN_VALUE: T.short },
      Byte: { MAX_VALUE: T.byte, MIN_VALUE: T.byte },
      String: { CASE_INSENSITIVE_ORDER: C('Comparator', [STR]) },
    };
    const t = F[cls]?.[e.name];
    if (cls === 'System' && e.name === 'in') return { c: 'null', t: C('InputStream') };
    if (!t) this.err(`cannot find symbol\n  symbol:   variable ${e.name}\n  location: class ${cls}`, e);
    if (cls === 'Math') return { c: e.name === 'PI' ? 'Math.PI' : 'Math.E', t };
    if (cls === 'Short') return { c: e.name === 'MAX_VALUE' ? '32767' : '-32768', t };
    if (cls === 'Byte') return { c: e.name === 'MAX_VALUE' ? '127' : '-128', t };
    return { c: `$rt.${cls}.${e.name}`, t, cst: cls === 'Integer' ? (e.name === 'MAX_VALUE' ? 2147483647 : -2147483648) : undefined };
  }

  indexExpr(e) {
    const a = this.expr(e.arr);
    if (a.t.k !== 'a' && !isDyn(a.t)) this.err(`array required, but ${tstr(a.t)} found`, e);
    const i = this.intIndex(e.idx);
    return { c: `$rt.ag(${a.c}, ${i})`, t: a.t.k === 'a' ? a.t.e : DYN };
  }

  intIndex(idx) {
    const r = this.expr(idx);
    const t = unaryPromote(r.t);
    if (!(t.k === 'p' && t.n === 'int') && !isDyn(t)) {
      if (t.k === 'p' && t.n === 'long') this.err('incompatible types: possible lossy conversion from long to int', idx);
      this.err(`incompatible types: ${tstr(r.t)} cannot be converted to int`, idx);
    }
    return this.convert(r, T.int, 'assign', idx);
  }

  newArrExpr(e) {
    let base = this.typeOf({ ...e.elem, dims: 0 }, this.methodTparams || new Set());
    const total = e.dims.length + e.extra;
    let t = base;
    for (let i = 0; i < total; i++) t = A(t);
    if (e.init) return { c: this.arrayInit(e.init, t), t };
    const dims = e.dims.map((d) => this.intIndex(d));
    // code describes element types at each level: '[[I' → levels
    let code = arrCode(t);
    // runtime.newArr(code, dims) expects code where code.slice(level+1) is the element code at that level
    return { c: `$rt.newArr(${JSON.stringify(code)}, [${dims.join(', ')}])`, t, base };
  }

  arrayInit(init, t) {
    if (t.k !== 'a') this.err('illegal initializer for ' + tstr(t), init);
    const elems = init.elems.map((x) => (x.k === 'arrinit' ? this.arrayInit(x, t.e) : this.convert(this.expr(x, t.e), t.e, 'assign', x)));
    return `$rt.arr(${JSON.stringify(arrCode(t.e))}, [${elems.join(', ')}])`;
  }

  // ---------------- conversions
  convert(r, to, kind, node) {
    const from = r.t;
    if (!to || to.k === 'p' && to.n === 'void') return r.c;
    if (from.k === 'p' && from.n === 'void') this.err("'void' type not allowed here", node);
    if (sameType(from, to) && !(from.k === 'c' && from.n !== to.n)) return r.c;
    if (isDyn(to)) {
      if (from.k === 'p' && (from.n === 'double' || from.n === 'float')) return `$rt.boxD(${r.c})`;
      return r.c;
    }
    if (isDyn(from)) {
      if (to.k === 'p') {
        if (to.n === 'double' || to.n === 'float') return `$rt.ubD(${r.c})`;
        return `$rt.ub(${r.c})`;
      }
      return r.c;
    }
    if (to.k === 'p') {
      let c = r.c;
      let f = from;
      if (from.k === 'null') this.err(`incompatible types: <null> cannot be converted to ${to.n}`, node);
      if (isBoxed(f)) {
        c = f.n === 'Double' || f.n === 'Float' ? `$rt.ubD(${c})` : `$rt.ub(${c})`;
        f = unboxed(f);
      } else if (f.k !== 'p') {
        if (kind === 'cast' && (f.n === 'Object' || f.n === 'Number' || f.n === 'Comparable')) return to.n === 'double' ? `$rt.ubD(${c})` : `$rt.ub(${c})`;
        this.err(`incompatible types: ${tstr(from)} cannot be converted to ${to.n}`, node);
      }
      return this.primConv({ c, t: f, cst: r.cst }, to.n, kind, node);
    }
    // to a reference type
    if (from.k === 'p') {
      if (isStr(to)) this.err(`incompatible types: ${from.n} cannot be converted to String`, node);
      if (to.k === 'a') this.err(`incompatible types: ${from.n} cannot be converted to ${tstr(to)}`, node);
      const target = UNBOX[to.n];
      if (target && target !== from.n) {
        // boxing only allows the matching type (plus constant narrowing for Character/Short/Byte)
        if (['Character', 'Short', 'Byte'].includes(to.n) && r.cst !== undefined && from.n === 'int') return this.primConv(r, target, 'assign', node);
        if (kind === 'cast' || (target === 'long' && isIntegral(from)) || (target === 'double' && isNum(from))) {
          const prim = this.primConv(r, target, 'cast', node);
          return target === 'double' || target === 'float' ? `$rt.boxD(${prim})` : prim;
        }
        this.err(`incompatible types: ${from.n} cannot be converted to ${to.n}`, node);
      }
      if (from.n === 'double' || from.n === 'float') return `$rt.boxD(${r.c})`;
      return r.c;
    }
    if (from.k === 'null') return r.c;
    if (to.k === 'c' && FUNC[to.n] && from.k === 'c' && this.classes.has(from.n)) {
      const m = this.findMethods(this.classes.get(from.n), FUNC[to.n].m)[0];
      if (m) return `((...a) => (${r.c}).${m.js}(...a))`;
    }
    if (kind !== 'cast') {
      // a few clear mismatches that javac rejects
      const fs = from.k === 'c' ? from.n : null;
      const ts = to.k === 'c' ? to.n : null;
      if ((isStr(from) && ts && ts !== 'String' && ts !== 'Object' && ts !== 'CharSequence' && ts !== 'Comparable') || (isStr(to) && fs && fs !== 'String' && fs !== 'Object')) {
        this.err(`incompatible types: ${tstr(from)} cannot be converted to ${tstr(to)}`, node);
      }
      if (from.k === 'a' && to.k === 'c' && to.n !== 'Object') this.err(`incompatible types: ${tstr(from)} cannot be converted to ${tstr(to)}`, node);
      if (to.k === 'a' && from.k === 'c' && from.n !== 'Object') this.err(`incompatible types: ${tstr(from)} cannot be converted to ${tstr(to)}`, node);
      if (to.k === 'a' && from.k === 'a' && from.e.k === 'p' && to.e.k === 'p' && from.e.n !== to.e.n) this.err(`incompatible types: ${tstr(from)} cannot be converted to ${tstr(to)}`, node);
      if (isBoxed(to) && isBoxed(from) && to.n !== from.n) this.err(`incompatible types: ${tstr(from)} cannot be converted to ${tstr(to)}`, node);
    }
    if (kind === 'cast' && to.k === 'c' && (to.n === 'Double' || to.n === 'Float') && isDyn(from)) return `$rt.boxD($rt.ubD(${r.c}))`;
    return r.c;
  }

  primConv(r, to, kind, node) {
    const f = r.t.n;
    if (f === to) return r.c;
    if (f === 'boolean' || to === 'boolean') this.err(`incompatible types: ${f} cannot be converted to ${to}`, node);
    const rank = { byte: 1, short: 2, char: 2, int: 3, long: 4, float: 5, double: 6 };
    const widening = rank[to] > rank[f] && !(to === 'char') && !(f === 'char' && to === 'short') && !(f === 'byte' && to === 'char');
    if (!widening && kind !== 'cast') {
      const fitsConst = r.cst !== undefined && f === 'int' && ['char', 'byte', 'short'].includes(to) && this.fits(r.cst, to);
      if (!fitsConst) this.err(`incompatible types: possible lossy conversion from ${f} to ${to}`, node);
    }
    const cst = r.cst;
    const c = r.c;
    const asInt = () => {
      if (f === 'char') return cst !== undefined ? String(cst.charCodeAt(0)) : `${c}.charCodeAt(0)`;
      if (f === 'long') return `$rt.l2i(${c})`;
      if (f === 'double' || f === 'float') return `$rt.d2i(${c})`;
      return c; // int, short, byte
    };
    switch (to) {
      case 'int':
        return asInt();
      case 'short':
        return `(${asInt()} << 16 >> 16)`;
      case 'byte':
        return `(${asInt()} << 24 >> 24)`;
      case 'char':
        if (cst !== undefined && typeof cst === 'number' && Number.isInteger(cst)) return JSON.stringify(String.fromCharCode(cst & 0xffff));
        return `$rt.i2c(${asInt()})`;
      case 'long':
        if (f === 'double' || f === 'float') return `$rt.d2l(${c})`;
        if (cst !== undefined && f !== 'char') return `${cst}n`;
        return `BigInt(${asInt()})`;
      case 'double':
        if (f === 'long') return `Number(${c})`;
        if (f === 'char') return asInt();
        return c;
      case 'float':
        if (f === 'long') return `Math.fround(Number(${c}))`;
        if (f === 'char') return asInt();
        return `Math.fround(${c})`;
      default:
        return c;
    }
  }

  fits(v, t) {
    if (t === 'char') return v >= 0 && v <= 65535;
    if (t === 'byte') return v >= -128 && v <= 127;
    if (t === 'short') return v >= -32768 && v <= 32767;
    return true;
  }

  // Java string conversion of a typed expression (for concatenation and printing)
  jstr(r) {
    const t = r.t;
    if (t.k === 'p') {
      if (t.n === 'double') return `$rt.dstr(${r.c})`;
      if (t.n === 'float') return `$rt.fstr(${r.c})`;
      return r.c;
    }
    if (isStr(t) || t.k === 'null') return r.c;
    if (t.k === 'c' && ['Integer', 'Long', 'Short', 'Byte', 'Character', 'Boolean'].includes(t.n)) return r.c;
    return `$rt.str(${r.c})`;
  }

  dstrConst(d) {
    if (Number.isInteger(d) && Math.abs(d) < 1e7) return `${d}.0`;
    return null;
  }

  // ---------------- operators
  binary(e) {
    const op = e.op;
    if (op === '&&' || op === '||') return { c: `(${this.cond(e.l)} ${op} ${this.cond(e.r)})`, t: T.boolean };
    const l = this.expr(e.l);
    const r = this.expr(e.r);
    if (op === '+' && (isStr(l.t) || isStr(r.t))) {
      if (l.t.k === 'p' && l.t.n === 'void') this.err("'void' type not allowed here", e.l);
      if (r.t.k === 'p' && r.t.n === 'void') this.err("'void' type not allowed here", e.r);
      if (l.cst !== undefined && r.cst !== undefined && typeof l.cst !== 'bigint' && typeof r.cst !== 'bigint' && !(l.t.n === 'double' || r.t.n === 'double')) {
        const v = String(l.cst) + String(r.cst);
        return { c: JSON.stringify(v), t: STR, cst: v };
      }
      return { c: `$rt.cat(${this.jstr(l)}, ${this.jstr(r)})`, t: STR };
    }
    if (isDyn(l.t) || isDyn(r.t)) return { c: `$rt.dyn(${JSON.stringify(op)}, ${l.c}, ${r.c})`, t: ['==', '!=', '<', '>', '<=', '>='].includes(op) ? T.boolean : DYN };
    if (op === '==' || op === '!=') return this.equality(l, r, op, e);
    const lt = unboxed(l.t);
    const rt = unboxed(r.t);
    if (['&', '|', '^'].includes(op) && lt.n === 'boolean' && rt.n === 'boolean') {
      const a = this.convert(l, T.boolean, 'assign', e.l);
      const b = this.convert(r, T.boolean, 'assign', e.r);
      return { c: op === '^' ? `(${a} !== ${b})` : `(!!(${a} ${op} ${b}))`, t: T.boolean };
    }
    if (['<<', '>>', '>>>'].includes(op)) {
      const pt = unaryPromote(l.t);
      const st = unaryPromote(r.t);
      if (!isIntegral(pt) || !isIntegral(st)) this.err(`bad operand types for binary operator '${op}'`, e);
      const a = this.convert(l, pt, 'assign', e.l);
      const b = st.n === 'long' ? `$rt.l2i(${this.convert(r, T.long, 'assign', e.r)})` : this.convert(r, T.int, 'assign', e.r);
      if (pt.n === 'long') return { c: `$rt.${op === '<<' ? 'lshl' : op === '>>' ? 'lshr' : 'lushr'}(${a}, ${b})`, t: T.long };
      return { c: op === '>>>' ? `((${a} >>> ${b}) | 0)` : `(${a} ${op} ${b})`, t: T.int };
    }
    const pt = numPromote(l.t, r.t);
    if (!pt) this.err(`bad operand types for binary operator '${op}'\n  first type:  ${tstr(l.t)}\n  second type: ${tstr(r.t)}`, e);
    const a = this.convert(l, pt, 'assign', e.l);
    const b = this.convert(r, pt, 'assign', e.r);
    if (['<', '>', '<=', '>='].includes(op)) return { c: `(${a} ${op} ${b})`, t: T.boolean };
    if (['&', '|', '^'].includes(op)) {
      if (pt.n === 'double' || pt.n === 'float') this.err(`bad operand types for binary operator '${op}'`, e);
      return { c: `(${a} ${op} ${b})`, t: pt };
    }
    return { c: this.arith(op, a, b, pt), t: pt, cst: this.foldArith(op, l, r, pt) };
  }

  foldArith(op, l, r, pt) {
    if (l.cst === undefined || r.cst === undefined || pt.n !== 'int') return undefined;
    if (typeof l.cst !== 'number' || typeof r.cst !== 'number') return undefined;
    switch (op) {
      case '+':
        return (l.cst + r.cst) | 0;
      case '-':
        return (l.cst - r.cst) | 0;
      case '*':
        return Math.imul(l.cst, r.cst);
      default:
        return undefined;
    }
  }

  arith(op, a, b, pt) {
    switch (pt.n) {
      case 'int':
        switch (op) {
          case '+':
            return `((${a} + ${b}) | 0)`;
          case '-':
            return `((${a} - ${b}) | 0)`;
          case '*':
            return `Math.imul(${a}, ${b})`;
          case '/':
            return `$rt.idiv(${a}, ${b})`;
          case '%':
            return `$rt.imod(${a}, ${b})`;
          default:
        }
        break;
      case 'long':
        switch (op) {
          case '+':
          case '-':
          case '*':
            return `BigInt.asIntN(64, ${a} ${op} ${b})`;
          case '/':
            return `$rt.ldiv(${a}, ${b})`;
          case '%':
            return `$rt.lmod(${a}, ${b})`;
          default:
        }
        break;
      case 'float':
        return `Math.fround(${a} ${op} ${b})`;
      default:
        return `(${a} ${op} ${b})`;
    }
    return this.err(`bad operator ${op}`, null);
  }

  equality(l, r, op, e) {
    const neg = op === '!=';
    const wrap = (c) => ({ c: neg ? `(!${c})` : c, t: T.boolean });
    if (l.t.k === 'null' || r.t.k === 'null') {
      const other = l.t.k === 'null' ? r : l;
      if (other.t.k === 'p') this.err(`bad operand types for binary operator '${op}'`, e);
      return { c: `(${l.c} ${neg ? '!==' : '==='} ${r.c})`, t: T.boolean };
    }
    const lu = unboxed(l.t);
    const ru = unboxed(r.t);
    if (isBoxed(l.t) && isBoxed(r.t)) return wrap(`$rt.boxEq(${l.c}, ${r.c})`);
    if ((l.t.k === 'p' || r.t.k === 'p') && isNum(lu) && isNum(ru)) {
      const pt = numPromote(l.t, r.t);
      return { c: `(${this.convert(l, pt, 'assign', e.l)} ${neg ? '!==' : '==='} ${this.convert(r, pt, 'assign', e.r)})`, t: T.boolean };
    }
    if (lu.k === 'p' && lu.n === 'boolean' && ru.k === 'p' && ru.n === 'boolean') {
      return { c: `(${this.convert(l, T.boolean, 'assign', e.l)} ${neg ? '!==' : '==='} ${this.convert(r, T.boolean, 'assign', e.r)})`, t: T.boolean };
    }
    if (l.t.k === 'p' || r.t.k === 'p') this.err(`bad operand types for binary operator '${op}'\n  first type:  ${tstr(l.t)}\n  second type: ${tstr(r.t)}`, e);
    if (isStr(l.t) !== isStr(r.t) && (isStr(l.t) ? r.t : l.t).k === 'c' && !['Object', 'CharSequence', 'Comparable'].includes((isStr(l.t) ? r.t : l.t).n)) {
      this.err(`incomparable types: ${tstr(l.t)} and ${tstr(r.t)}`, e);
    }
    return { c: `(${l.c} ${neg ? '!==' : '==='} ${r.c})`, t: T.boolean };
  }

  unaryExpr(e) {
    if (e.op === '++' || e.op === '--') return { c: this.incDec(e.e, e.op, true, e, false), t: this.lvalueType(e.e) };
    if (e.op === '!') return { c: `(!${this.cond(e.e)})`, t: T.boolean };
    const r = this.expr(e.e);
    if (isDyn(r.t)) return { c: `$rt.dyn(${JSON.stringify('u' + e.op)}, ${r.c})`, t: DYN };
    const pt = unaryPromote(r.t);
    if (!isNum(pt)) this.err(`bad operand type ${tstr(r.t)} for unary operator '${e.op}'`, e);
    const c = this.convert(r, pt, 'assign', e.e);
    if (e.op === '+') return { c, t: pt };
    if (e.op === '-') {
      if (pt.n === 'int') return { c: `(-${c} | 0)`, t: pt };
      if (pt.n === 'long') return { c: `BigInt.asIntN(64, -${c})`, t: pt };
      return { c: `(-${c})`, t: pt };
    }
    if (e.op === '~') {
      if (!isIntegral(pt)) this.err(`bad operand type ${tstr(r.t)} for unary operator '~'`, e);
      return { c: `(~${c})`, t: pt };
    }
    return this.err('bad unary', e);
  }

  lvalueType(target) {
    return this.lvalue(target).t;
  }

  // Lvalue description: { t, get, set(v), complex: {obj, key, kind} }
  lvalue(target) {
    if (target.k === 'paren') return this.lvalue(target.e);
    if (target.k === 'name') {
      const v = this.scope.get(target.id);
      if (v) return { t: v.type, simple: v.js };
      const r = this.nameExpr(target);
      const f = this.findField(this.cls, target.id) || this.outerField(target.id);
      if (f && f.final && !this.inCtorOrInit) {
        // allow assignment in initializers/constructors only
      }
      return { t: r.t, simple: r.c };
    }
    if (target.k === 'field') {
      const q = this.qualifier(target.obj);
      if (q.kind === 'class' || q.kind === 'lib' || q.kind === 'super') {
        const r = this.fieldExpr(target);
        return { t: r.t, simple: r.c };
      }
      if (q.v.t.k === 'a') this.err('cannot assign a value to final variable length', target);
      const r = this.fieldExpr(target);
      if (q.v.c === 'this') return { t: r.t, simple: r.c };
      const key = r.c.slice(r.c.lastIndexOf('.') + 1);
      return { t: r.t, obj: q.v.c, key: JSON.stringify(key), kind: 'field' };
    }
    if (target.k === 'index') {
      const a = this.expr(target.arr);
      if (a.t.k !== 'a' && !isDyn(a.t)) this.err(`array required, but ${tstr(a.t)} found`, target);
      return { t: a.t.k === 'a' ? a.t.e : DYN, obj: a.c, key: this.intIndex(target.idx), kind: 'array' };
    }
    this.err('unexpected type\n  required: variable\n  found:    value', target);
    return null;
  }

  // f(x) for x of type t applying `op` with operand `rhs` (or +1/-1 for inc/dec)
  opFn(t, op, rhs, node) {
    const x = { c: '$o', t };
    if (isStr(t) && op === '+') return `$rt.cat($o, ${this.jstr(rhs)})`;
    const base = unboxed(t);
    if (!isNum(base) && !(base.n === 'boolean' && ['&', '|', '^'].includes(op))) {
      if (isDyn(t)) return `$rt.dyn(${JSON.stringify(op)}, $o, ${rhs.c})`;
      this.err(`bad operand types for binary operator '${op}'`, node);
    }
    let resultCode;
    let resultT;
    if (['<<', '>>', '>>>'].includes(op)) {
      const pt = unaryPromote(t);
      const b = unaryPromote(rhs.t).n === 'long' ? `$rt.l2i(${this.convert(rhs, T.long, 'assign', node)})` : this.convert(rhs, T.int, 'assign', node);
      const a = this.convert(x, pt, 'assign', node);
      resultT = pt;
      resultCode = pt.n === 'long' ? `$rt.${op === '<<' ? 'lshl' : op === '>>' ? 'lshr' : 'lushr'}(${a}, ${b})` : op === '>>>' ? `((${a} >>> ${b}) | 0)` : `(${a} ${op} ${b})`;
    } else if (base.n === 'boolean') {
      const a = this.convert(x, T.boolean, 'assign', node);
      const b = this.convert(rhs, T.boolean, 'assign', node);
      resultT = T.boolean;
      resultCode = op === '^' ? `(${a} !== ${b})` : `(!!(${a} ${op} ${b}))`;
    } else {
      const pt = numPromote(t, rhs.t);
      if (!pt) this.err(`bad operand types for binary operator '${op}'`, node);
      const a = this.convert(x, pt, 'assign', node);
      const b = this.convert(rhs, pt, 'assign', node);
      resultT = pt;
      resultCode = ['&', '|', '^'].includes(op) ? `(${a} ${op} ${b})` : this.arith(op, a, b, pt);
    }
    // implicit narrowing back to the variable's type (compound assignment semantics)
    const back = isBoxed(t) ? unboxed(t) : t;
    const conv = resultT.n === back.n ? resultCode : this.primConv({ c: resultCode, t: resultT }, back.n, 'cast', node);
    return isBoxed(t) && (t.n === 'Double' || t.n === 'Float') ? `$rt.boxD(${conv})` : conv;
  }

  incDec(target, op, valueUsed, node, postfix = false) {
    const lv = this.lvalue(target);
    if (!isNum(unboxed(lv.t)) && !isDyn(lv.t)) this.err(`bad operand type ${tstr(lv.t)} for unary operator '${op}'`, node);
    const one = { c: '1', t: T.int, cst: 1 };
    const fn = `($o) => ${this.opFn(lv.t, op === '++' ? '+' : '-', one, node)}`;
    return this.applyUpdate(lv, fn, valueUsed, postfix);
  }

  applyUpdate(lv, fn, valueUsed, postfix) {
    if (lv.simple) {
      if (!valueUsed) return `${lv.simple} = (${fn})(${lv.simple})`;
      if (postfix) return `((o) => (${lv.simple} = (${fn})(o), o))(${lv.simple})`;
      return `(${lv.simple} = (${fn})(${lv.simple}))`;
    }
    if (lv.kind === 'array') return `$rt.${postfix ? 'apost' : 'aup'}(${lv.obj}, ${lv.key}, ${fn})`;
    return `$rt.${postfix ? 'fpost' : 'fup'}(${lv.obj}, ${lv.key}, ${fn})`;
  }

  assign(e) {
    const lv = this.lvalue(e.target);
    if (e.op === '=') {
      const v = e.value.k === 'arrinit' ? this.arrayInit(e.value, lv.t) : this.convert(this.expr(e.value, lv.t), lv.t, 'assign', e.value);
      if (lv.simple) return { c: `(${lv.simple} = ${v})`, t: lv.t };
      if (lv.kind === 'array') return { c: `$rt.as(${lv.obj}, ${lv.key}, ${v})`, t: lv.t };
      return { c: `((${lv.obj})[${lv.key}] = ${v})`, t: lv.t };
    }
    const op = e.op.slice(0, -1);
    const rhs = this.expr(e.value);
    const fn = `($o) => ${this.opFn(lv.t, op, rhs, e)}`;
    return { c: this.applyUpdate(lv, fn, true, false), t: lv.t };
  }

  ternary(e, expected) {
    const c = this.cond(e.c);
    const a = this.expr(e.a, expected);
    const b = this.expr(e.b, expected);
    let t;
    if (sameType(a.t, b.t) && !(a.t.k === 'c' && a.t.n !== b.t.n)) t = a.t;
    else if (a.t.k === 'null') t = b.t.k === 'p' ? boxedOf(b.t) : b.t;
    else if (b.t.k === 'null') t = a.t.k === 'p' ? boxedOf(a.t) : a.t;
    else if (isNum(unboxed(a.t)) && isNum(unboxed(b.t)) && (a.t.k === 'p' || b.t.k === 'p' || (isBoxed(a.t) && isBoxed(b.t)))) {
      if (unboxed(a.t).n === 'char' && b.cst !== undefined && typeof b.cst === 'number') t = T.char;
      else if (unboxed(b.t).n === 'char' && a.cst !== undefined && typeof a.cst === 'number') t = T.char;
      else t = numPromote(a.t, b.t);
    } else if (unboxed(a.t).n === 'boolean' && unboxed(b.t).n === 'boolean') t = T.boolean;
    else t = expected && !isDyn(expected) ? expected : a.t.k === 'p' ? boxedOf(a.t) : a.t;
    return { c: `(${c} ? ${this.convert(a, t, 'cast', e.a)} : ${this.convert(b, t, 'cast', e.b)})`, t };
  }

  castExpr(e) {
    const t = this.typeOf(e.type, this.methodTparams || new Set());
    const r = this.expr(e.e, t);
    if (t.k === 'p' && r.t.k === 'p') {
      if ((t.n === 'boolean') !== (r.t.n === 'boolean')) this.err(`incompatible types: ${r.t.n} cannot be converted to ${t.n}`, e);
      return { c: this.primConv(r, t.n, 'cast', e), t, cst: this.castConst(r, t) };
    }
    return { c: this.convert(r, t, 'cast', e), t };
  }

  castConst(r, t) {
    if (r.cst === undefined) return undefined;
    if (t.n === 'char' && typeof r.cst === 'number') return String.fromCharCode(r.cst & 0xffff);
    if (t.n === 'int' && typeof r.cst === 'string') return r.cst.charCodeAt(0);
    return undefined;
  }

  instanceOf(e) {
    const r = this.expr(e.e);
    const name = e.type.name.split('.').pop();
    let test;
    if (this.classes.has(name)) {
      const info = this.classes.get(name);
      test = info.kind === 'interface' ? `($rt.ifaceOf(${r.c}, ${JSON.stringify(name)}))` : `(${r.c} instanceof ${info.js})`;
    } else test = `$rt.libInstanceOf(${r.c}, ${JSON.stringify(name)})`;
    if (e.bind) {
      const t = this.typeOf(e.type);
      this.scope.declare(e.bind, { type: t, js: `v_${e.bind}` }, e.line);
      this.hoisted = this.hoisted || [];
      return { c: `((v_${e.bind} = ${r.c}), ${test})`, t: T.boolean, bindDecl: e.bind };
    }
    return { c: test, t: T.boolean };
  }

  // ---------------- lambdas and method references
  funcSpec(expected) {
    if (!expected || expected.k !== 'c' || !FUNC[expected.n]) return null;
    const f = FUNC[expected.n];
    const a = expected.a.map((x) => x || DYN);
    return { params: f.p(a).map((x) => x || DYN), ret: f.r(a) || DYN, method: f.m };
  }

  lambda(e, expected) {
    const spec = this.funcSpec(expected);
    if (expected && !spec && !isDyn(expected)) this.err(`incompatible types: ${tstr(expected)} is not a functional interface`, e);
    if (spec && spec.params.length !== e.params.length) this.err('incompatible types: incompatible parameter types in lambda expression', e);
    const savedScope = this.scope;
    const savedRet = this.ret;
    const savedIn = this.inLambda;
    try {
      this.scope = new Scope(savedScope);
      this.inLambda = true;
      const names = e.params.map((p, i) => {
        const t = p.type ? this.typeOf(p.type, this.methodTparams || new Set()) : spec ? spec.params[i] : DYN;
        if (savedScope.get(p.name)) this.err(`variable ${p.name} is already defined in method`, e);
        this.scope.vars.set(p.name, { type: t, js: `v_${p.name}` });
        return `v_${p.name}`;
      });
      const ret = spec ? spec.ret : DYN;
      this.ret = ret;
      let body;
      if (e.body.k === 'block') body = this.block(e.body);
      else {
        const r = this.expr(e.body, ret);
        body = ret.k === 'p' && ret.n === 'void' ? `{ ${r.c}; }` : `(${this.convert(r, ret, 'assign', e.body)})`;
      }
      return { c: `((${names.join(', ')}) => ${body})`, t: expected && !isDyn(expected) ? expected : C('Function') };
    } finally {
      this.scope = savedScope;
      this.ret = savedRet;
      this.inLambda = savedIn;
    }
  }

  methodRef(e, expected) {
    const spec = this.funcSpec(expected);
    if (!spec) this.err('method reference needs a functional interface type here; use a lambda instead', e);
    const n = spec.params.length;
    const params = Array.from({ length: n }, (_, i) => ({ name: `$p${i}`, type: null }));
    const pname = (i) => ({ k: 'name', id: `$p${i}`, line: e.line });
    const mk = (body) => this.lambda({ k: 'lambda', params, body, line: e.line }, expected);
    const t = e.target;
    if (e.name === 'new') {
      if (t.k === 'typeexpr') return mk({ k: 'newarr', elem: { ...t.type, dims: 0 }, dims: [pname(0)], extra: t.type.dims - 1, init: null, line: e.line });
      return mk({ k: 'new', type: { name: t.id, args: [], dims: 0 }, args: params.map((_, i) => pname(i)), line: e.line });
    }
    const isClassName = t.k === 'name' && !this.scope.get(t.id) && !this.findField(this.cls, t.id) && (this.classes.has(t.id) || STATIC_HOLDERS.has(t.id) || REF_TYPES.has(t.id));
    if (isClassName) {
      // try static Class::method(p0, p1, …), then instance p0.method(p1, …)
      const staticCall = { k: 'call', obj: t, name: e.name, args: params.map((_, i) => pname(i)), line: e.line };
      try {
        return mk(staticCall);
      } catch (err) {
        if (!(err instanceof CompileError) || n === 0) throw err;
        const inst = { k: 'call', obj: pname(0), name: e.name, args: params.slice(1).map((_, i) => pname(i + 1)), line: e.line };
        const savedSpecParams = spec.params;
        // first parameter is the receiver; give it the class type when unknown
        if (isDyn(savedSpecParams[0])) {
          const recvT = this.classes.has(t.id) ? C(t.id) : C(t.id);
          const exp2 = { ...expected, a: expected.a.slice() };
          if (exp2.a.length) exp2.a[0] = recvT;
          return this.lambda({ k: 'lambda', params, body: inst, line: e.line }, exp2);
        }
        return mk(inst);
      }
    }
    // bound receiver: expr::method
    return mk({ k: 'call', obj: t, name: e.name, args: params.map((_, i) => pname(i)), line: e.line });
  }

  // ---------------- object creation
  newExpr(e, expected) {
    const name = e.type.name.split('.').pop();
    if (this.classes.has(name)) {
      const info = this.classes.get(name);
      if (info.kind === 'interface') this.err(`${name} is abstract; cannot be instantiated`, e);
      const argsT = (e.type.args || []).map((a) => boxedOf(this.typeOf(a, this.methodTparams || new Set())));
      const t = C(name, argsT.length ? argsT : expected && expected.k === 'c' && expected.n === name ? expected.a : []);
      const { ctor, args } = this.pickCtor(info, e.args, e);
      return { c: `new ${info.js}().${ctor.js}(${args})`, t };
    }
    if (EXCEPTIONS.has(name)) {
      const args = e.args.map((a) => this.expr(a));
      let msg = 'null';
      let cause = 'null';
      if (args[0]) {
        if (isStr(args[0].t) || args[0].t.k === 'null') msg = `(${args[0].c} === null ? null : $rt.S(${args[0].c}))`;
        else {
          cause = args[0].c;
          msg = `$rt.str(${args[0].c})`;
        }
      }
      if (args[1]) cause = args[1].c;
      return { c: `new $rt.JavaException(${JSON.stringify(name)}, ${msg}, ${cause})`, t: C(name) };
    }
    if (name === 'String') {
      const args = e.args.map((a) => this.expr(a));
      if (!args.length) return { c: 'new String("")', t: STR };
      if (args[0].t.k === 'a') {
        if (args.length === 3) return { c: `$rt.String.valueOfChars(${args[0].c}, ${args[1].c}, ${args[2].c})`, t: STR };
        return { c: `new String(${args[0].c}.join(''))`, t: STR };
      }
      return { c: `new String($rt.S(${args[0].c}))`, t: STR };
    }
    if (['Integer', 'Long', 'Double', 'Character', 'Boolean'].includes(name)) {
      const r = this.expr(e.args[0]);
      return { c: this.convert(r, C(name), 'cast', e), t: C(name) };
    }
    if (name === 'Object') return { c: 'new $rt.JObject()', t: OBJ };
    if (!CONCRETE.has(name)) {
      if (REF_TYPES.has(name)) this.err(`${name} is abstract; cannot be instantiated`, e);
      this.err(`cannot find symbol\n  symbol: class ${name}`, e);
    }
    let targs = (e.type.args || []).map((a) => boxedOf(this.typeOf(a, this.methodTparams || new Set())));
    if (!targs.length && expected && expected.k === 'c' && expected.a.length) targs = expected.a;
    const t = C(name, targs);
    const elemT = FAMILY[name] === 'map' ? null : targs[0];
    const args = e.args.map((a) => {
      const exp = elemT ? C('Comparator', [elemT]) : FAMILY[name] === 'map' && targs[0] ? C('Comparator', [targs[0]]) : null;
      const r = this.expr(a, a.k === 'lambda' || a.k === 'mref' ? exp : null);
      return r.c;
    });
    if (name === 'Scanner') return { c: 'new $rt.C.Scanner()', t };
    if (name === 'StringBuilder' || name === 'StringBuffer') {
      const r = e.args[0] ? this.expr(e.args[0]) : null;
      return { c: `new $rt.C.StringBuilder(${r ? (isStr(r.t) ? r.c : unboxed(r.t).n === 'int' ? r.c : this.jstr(r)) : ''})`, t: C('StringBuilder') };
    }
    return { c: `new $rt.C.${name}(${args.join(', ')})`, t };
  }

  // ---------------- method calls
  pickOverload(cands, args, node, label) {
    let best = null;
    let bestScore = Infinity;
    for (const m of cands) {
      const ps = m.params;
      const varargs = ps.length && ps[ps.length - 1].varargs;
      if (!varargs && ps.length !== args.length) continue;
      if (varargs && args.length < ps.length - 1) continue;
      let score = 0;
      for (let i = 0; i < args.length; i++) {
        const pt = i >= ps.length - 1 && varargs ? (args.length === ps.length && args[i].t.k === 'a' ? ps[ps.length - 1].type : ps[ps.length - 1].type.e) : ps[i].type;
        const s = this.assignScore(args[i].t, pt, args[i]);
        if (s === Infinity) {
          score = Infinity;
          break;
        }
        score += s;
      }
      if (varargs) score += 10;
      if (score < bestScore) {
        bestScore = score;
        best = m;
      }
    }
    if (!best) {
      const have = args.map((a) => tstr(a.t)).join(',');
      if (cands.length === 1) {
        this.err(`${label} cannot be applied to given types;\n  required: ${cands[0].params.map((p) => tstr(p.type)).join(',') || 'no arguments'}\n  found:    ${have || 'no arguments'}`, node);
      }
      this.err(`no suitable method found for ${label.replace(/^method /, '')}(${have})`, node);
    }
    return best;
  }

  assignScore(from, to, r) {
    if (isDyn(to) || isDyn(from)) return 3;
    if (from.k === 'null') return to.k === 'p' ? Infinity : 1;
    if (from.k === 'p' && to.k === 'p') {
      if (from.n === to.n) return 0;
      const rank = { byte: 1, short: 2, char: 2, int: 3, long: 4, float: 5, double: 6 };
      if (from.n === 'boolean' || to.n === 'boolean') return Infinity;
      if (rank[to.n] === undefined || rank[from.n] === undefined) return Infinity;
      if (rank[to.n] > rank[from.n] && to.n !== 'char') return 1 + rank[to.n] - rank[from.n];
      if (r && r.cst !== undefined && from.n === 'int' && ['char', 'byte', 'short'].includes(to.n)) return Infinity;
      return Infinity;
    }
    if (from.k === 'p') {
      if (isBoxed(to)) return BOX[from.n] === to.n ? 5 : Infinity;
      if (to.k === 'c' && ['Object', 'Number', 'Comparable'].includes(to.n)) return 6;
      return Infinity;
    }
    if (to.k === 'p') {
      if (isBoxed(from)) return UNBOX[from.n] === to.n ? 5 : this.assignScore(unboxed(from), to) + 5;
      return Infinity;
    }
    if (from.k === 'a' || to.k === 'a') {
      if (from.k === 'a' && to.k === 'a') return from.e.k === 'p' || to.e.k === 'p' ? (sameType(from.e, to.e) ? 0 : Infinity) : 1;
      return to.k === 'c' && to.n === 'Object' ? 4 : Infinity;
    }
    if (from.n === to.n) return 0;
    if (to.n === 'Object') return 4;
    if (this.classes.has(from.n) && this.isSubclass(from.n, to.n)) return 1;
    if (isStr(from) || isStr(to)) return to.n === 'CharSequence' || to.n === 'Comparable' ? 2 : Infinity;
    if (isBoxed(from) && isBoxed(to)) return Infinity;
    if (FAMILY[from.n] && FAMILY[to.n]) return 2;
    if (FUNC[to.n]) return 2;
    return 3;
  }

  convertArgs(params, compiled, argNodes) {
    const out = [];
    const varargs = params.length && params[params.length - 1].varargs;
    for (let i = 0; i < compiled.length; i++) {
      if (varargs && i >= params.length - 1 && !(compiled.length === params.length && compiled[i].t.k === 'a')) {
        const vt = params[params.length - 1].type;
        const rest = compiled.slice(i).map((r, j) => this.convert(r, vt.e, 'assign', argNodes[i + j]));
        out.push(`$rt.arr(${JSON.stringify(arrCode(vt.e))}, [${rest.join(', ')}])`);
        return out.join(', ');
      }
      out.push(this.convert(compiled[i], params[i].type, 'assign', argNodes[i]));
    }
    if (varargs && compiled.length === params.length - 1) out.push(`$rt.arr(${JSON.stringify(arrCode(params[params.length - 1].type.e))}, [])`);
    return out.join(', ');
  }

  // compile args with expected types (for lambdas / diamonds)
  compileArgs(args, expectedTypes = []) {
    return args.map((a, i) => this.expr(a, expectedTypes[i] || null));
  }

  callExpr(e, expected) {
    if (e.obj === null) {
      if (e.name === 'this' || e.name === 'super') this.err(`call to ${e.name} must be first statement in constructor`, e);
      return this.userCall(this.cls, null, e, true);
    }
    const q = this.qualifier(e.obj);
    if (q.kind === 'class') return this.userCall(q.user, null, e, false, true);
    if (q.kind === 'super') {
      const sup = this.classes.get(this.cls.ext);
      if (!sup) {
        if (['toString', 'hashCode', 'equals'].includes(e.name)) return this.objectMethod({ c: 'this', t: C(this.cls.name) }, e, true);
        this.err(`cannot find symbol: method ${e.name}`, e);
      }
      return this.userCall(sup, 'super', e, false);
    }
    if (q.kind === 'lib') return this.libStatic(q.name, e, expected, q.stream);
    const recv = q.v;
    if (recv.t.k === 'c' && this.classes.has(recv.t.n)) return this.userCall(this.classes.get(recv.t.n), recv, e, false);
    return this.libInstance(recv, e, expected);
  }

  userCall(info, recv, e, implicitThis, staticOnly = false) {
    let cands = this.findMethods(info, e.name);
    let owner = info;
    if (!cands.length && implicitThis) {
      for (let c = info.outer; c && !cands.length; c = c.outer) {
        cands = this.findMethods(c, e.name).filter((m) => m.isStatic);
        owner = c;
      }
    }
    if (!cands.length) {
      if (recv && recv !== 'super' && ['equals', 'hashCode', 'toString', 'compareTo', 'getMessage', 'printStackTrace'].includes(e.name)) return this.objectMethod(recv, e);
      if (implicitThis && ['equals', 'hashCode', 'toString'].includes(e.name)) return this.objectMethod({ c: 'this', t: C(info.name) }, e);
      this.err(`cannot find symbol\n  symbol:   method ${e.name}(${e.args.map(() => '…').join(',')})\n  location: class ${info.name}`, e);
    }
    const sameArity = cands.filter((m) => m.params.length === e.args.length || (m.params.length && m.params[m.params.length - 1].varargs));
    const expectedTypes = sameArity.length === 1 ? sameArity[0].params.map((p) => p.type) : [];
    const args = this.compileArgs(e.args, expectedTypes);
    const m = this.pickOverload(cands, args, e, `method ${e.name} in class ${info.name}`);
    const argCode = this.convertArgs(m.params, args, e.args);
    let retT = m.ret;
    if (recv && recv !== 'super' && recv.t && recv.t.k === 'c') retT = this.subst(retT, m.owner, recv.t);
    if (m.isStatic) return { c: `${m.owner.js}.${m.js}(${argCode})`, t: retT };
    if (staticOnly) this.err(`non-static method ${e.name}(${m.params.map((p) => tstr(p.type)).join(',')}) cannot be referenced from a static context`, e);
    if (recv === 'super') return { c: `super.${m.js}(${argCode})`, t: retT };
    if (!recv) {
      if (this.isStatic) this.err(`non-static method ${e.name}(${m.params.map((p) => tstr(p.type)).join(',')}) cannot be referenced from a static context`, e);
      if (owner !== info) this.err(`non-static method ${e.name} cannot be referenced from a static context`, e);
      return { c: `this.${m.js}(${argCode})`, t: retT };
    }
    return { c: `${recv.c}.${m.js}(${argCode})`, t: retT };
  }

  objectMethod(recv, e, isSuper = false) {
    const args = e.args.map((a) => this.expr(a));
    switch (e.name) {
      case 'equals':
        return { c: isSuper ? `(this === ${args[0].c})` : `$rt.equals(${recv.c}, ${args[0].c})`, t: T.boolean };
      case 'hashCode':
        return { c: isSuper ? `$rt.identityHash(this)` : `$rt.hashCode(${recv.c})`, t: T.int };
      case 'toString':
        return { c: isSuper ? `(this.constructor.jname + '@' + $rt.identityHash(this).toString(16))` : `$rt.str(${recv.c})`, t: STR };
      case 'compareTo':
        return { c: `$rt.compare(${recv.c}, ${args[0].c})`, t: T.int };
      case 'getMessage':
        return { c: `${recv.c}.getMessage()`, t: STR };
      case 'printStackTrace':
        return { c: `${recv.c}.printStackTrace()`, t: T.void };
      default:
        return this.err(`cannot find symbol: method ${e.name}`, e);
    }
  }

  // ---------------- library static methods
  libStatic(cls, e, expected, stream) {
    const n = e.name;
    const argN = e.args.length;
    const A0 = () => this.expr(e.args[0]);
    const all = (exp = []) => this.compileArgs(e.args, exp);
    const conv = (r, t, i) => this.convert(r, t, 'assign', e.args[i]);
    const bad = () => this.err(`cannot find symbol\n  symbol:   method ${n}(${e.args.map(() => '…').join(',')})\n  location: class ${cls}`, e);
    switch (cls) {
      case 'PrintStream': {
        if (n === 'println' || n === 'print') {
          if (argN > 1) bad();
          let s = "''";
          if (argN === 1) {
            const r = A0();
            if (r.t.k === 'p' && r.t.n === 'void') this.err("'void' type not allowed here", e.args[0]);
            s = r.t.k === 'a' && r.t.e.k === 'p' && r.t.e.n === 'char' ? `${r.c}.join('')` : this.jstr(r);
          }
          const fn = stream === 'err' ? 'err' : 'print';
          return { c: n === 'println' ? `$rt.${fn}(${s} + '\\n')` : `$rt.${fn}(String(${s}))`, t: T.void };
        }
        if (n === 'printf' || n === 'format') {
          const args = all();
          const rest = args.slice(1).map((r, i) => conv(r, DYN, i + 1));
          return { c: `$rt.print($rt.format(${args[0].c}, [${rest.join(', ')}]))`, t: T.void };
        }
        if (n === 'flush') return { c: 'undefined', t: T.void };
        return bad();
      }
      case 'Math':
        return this.mathCall(e, all);
      case 'Integer':
      case 'Long':
      case 'Short':
      case 'Byte':
        return this.integerCall(cls === 'Short' || cls === 'Byte' ? 'Integer' : cls, e, all, bad);
      case 'Double':
      case 'Float': {
        const args = all();
        const ret = { parseDouble: T.double, parseFloat: T.double, valueOf: C('Double'), compare: T.int, isNaN: T.boolean, isInfinite: T.boolean, toString: STR, max: T.double, min: T.double, sum: T.double }[n];
        if (!ret) bad();
        const fname = n === 'parseFloat' ? 'parseDouble' : n;
        const cargs = args.map((r, i) => (isStr(r.t) ? r.c : conv(r, T.double, i)));
        if (n === 'valueOf' && !isStr(args[0].t)) return { c: `$rt.boxD(${cargs[0]})`, t: ret };
        return { c: `$rt.Double.${fname}(${cargs.join(', ')})`, t: ret };
      }
      case 'Character': {
        const args = all();
        const ret = {
          isDigit: T.boolean, isLetter: T.boolean, isLetterOrDigit: T.boolean, isAlphabetic: T.boolean, isUpperCase: T.boolean, isLowerCase: T.boolean,
          isWhitespace: T.boolean, isSpaceChar: T.boolean, toLowerCase: T.char, toUpperCase: T.char, getNumericValue: T.int, digit: T.int, valueOf: C('Character'),
          toString: STR, compare: T.int, forDigit: T.char, toChars: A(T.char),
        }[n];
        if (!ret) bad();
        const cargs = args.map((r, i) => {
          if (n === 'forDigit' || n === 'toChars' || (n === 'digit' && i === 1)) return conv(r, T.int, i);
          const u = unboxed(r.t);
          if (u.k === 'p' && u.n === 'int' && n !== 'getNumericValue') return `$rt.i2c(${conv(r, T.int, i)})`;
          return conv(r, T.char, i);
        });
        return { c: `$rt.Character.${n}(${cargs.join(', ')})`, t: ret };
      }
      case 'Boolean': {
        const args = all();
        const ret = { parseBoolean: T.boolean, valueOf: C('Boolean'), toString: STR, compare: T.int, logicalAnd: T.boolean, logicalOr: T.boolean, logicalXor: T.boolean }[n];
        if (!ret) bad();
        return { c: `$rt.Boolean.${n}(${args.map((r) => r.c).join(', ')})`, t: ret };
      }
      case 'String': {
        const args = all();
        if (n === 'valueOf' || n === 'copyValueOf') {
          const r = args[0];
          if (r.t.k === 'a') return { c: args.length === 3 ? `$rt.String.valueOfChars(${r.c}, ${args[1].c}, ${args[2].c})` : `$rt.String.valueOf(${r.c})`, t: STR };
          return { c: `new String(${this.jstr(r)})`, t: STR };
        }
        if (n === 'join') return { c: `$rt.String.join(${args.map((r) => r.c).join(', ')})`, t: STR };
        if (n === 'format') return { c: `$rt.String.format(${args[0].c}, ${args.slice(1).map((r, i) => conv(r, DYN, i + 1)).join(', ')})`, t: STR };
        return bad();
      }
      case 'Arrays':
        return this.arraysCall(e, expected, all, bad);
      case 'Collections':
        return this.collectionsCall(e, expected, bad);
      case 'List':
      case 'Set': {
        if (n !== 'of' && n !== 'copyOf') bad();
        const elemExp = expected && expected.k === 'c' && expected.a[0] ? expected.a[0] : null;
        const args = this.compileArgs(e.args, e.args.map(() => elemExp));
        if (n === 'copyOf') return { c: `$rt.${cls}.copyOf(${args[0].c})`, t: C(cls, [elemOf(args[0].t)]) };
        const et = elemExp || (args[0] ? boxedOf(args[0].t) : DYN);
        return { c: `$rt.${cls}.of(${args.map((r, i) => conv(r, et, i)).join(', ')})`, t: C(cls, [et]) };
      }
      case 'Map': {
        const args = all();
        if (n === 'of') {
          const kt = expected && expected.k === 'c' && expected.a[0] ? expected.a[0] : args[0] ? boxedOf(args[0].t) : DYN;
          const vt = expected && expected.k === 'c' && expected.a[1] ? expected.a[1] : args[1] ? boxedOf(args[1].t) : DYN;
          return { c: `$rt.Map.of(${args.map((r, i) => conv(r, i % 2 ? vt : kt, i)).join(', ')})`, t: C('Map', [kt, vt]) };
        }
        if (n === 'entry') return { c: `$rt.Map.entry(${args.map((r, i) => conv(r, DYN, i)).join(', ')})`, t: C('Entry', [boxedOf(args[0].t), boxedOf(args[1].t)]) };
        if (n === 'copyOf') return { c: `$rt.Map.copyOf(${args[0].c})`, t: args[0].t };
        return bad();
      }
      case 'Objects': {
        const args = all();
        const ret = { equals: T.boolean, hash: T.int, hashCode: T.int, isNull: T.boolean, nonNull: T.boolean, requireNonNull: args[0]?.t, toString: STR }[n];
        if (!ret) bad();
        return { c: `$rt.Objects.${n}(${args.map((r, i) => conv(r, DYN, i)).join(', ')})`, t: ret };
      }
      case 'Comparator':
        return this.comparatorStatic(e, expected, bad);
      case 'System': {
        if (n === 'arraycopy') {
          const args = all();
          return { c: `$rt.arraycopy(${args.map((r, i) => (i % 2 ? conv(r, T.int, i) : r.c)).join(', ')})`, t: T.void };
        }
        if (n === 'currentTimeMillis') return { c: 'BigInt(Date.now())', t: T.long };
        if (n === 'nanoTime') return { c: 'BigInt(Math.round(performance.now() * 1e6))', t: T.long };
        if (n === 'exit') return { c: `$rt.exit(${A0().c})`, t: T.void };
        if (n === 'lineSeparator') return { c: "'\\n'", t: STR };
        return bad();
      }
      default:
        return bad();
    }
  }

  mathCall(e, all) {
    const n = e.name;
    const args = all();
    const conv = (r, t, i) => this.convert(r, t, 'assign', e.args[i]);
    const promote = () => {
      let t = unaryPromote(args[0].t);
      for (const r of args.slice(1)) t = numPromote(t, r.t) || t;
      return t;
    };
    switch (n) {
      case 'max':
      case 'min': {
        const t = promote();
        const a = args.map((r, i) => conv(r, t, i));
        if (t.n === 'double' || t.n === 'float') return { c: `$rt.Math.${n}D(${a.join(', ')})`, t };
        return { c: `$rt.Math.${n}(${a.join(', ')})`, t };
      }
      case 'abs': {
        const t = promote();
        const a = conv(args[0], t, 0);
        if (t.n === 'long') return { c: `$rt.Math.absL(${a})`, t };
        if (t.n === 'int') return { c: `$rt.Math.abs(${a})`, t };
        return { c: `Math.abs(${a})`, t };
      }
      case 'pow':
      case 'sqrt':
      case 'cbrt':
      case 'log':
      case 'log10':
      case 'exp':
      case 'floor':
      case 'ceil':
      case 'hypot':
      case 'sin':
      case 'cos':
      case 'tan':
      case 'atan':
      case 'atan2':
      case 'asin':
      case 'acos':
      case 'rint':
      case 'toRadians':
      case 'toDegrees': {
        const a = args.map((r, i) => conv(r, T.double, i));
        if (n === 'toRadians') return { c: `(${a[0]} * Math.PI / 180)`, t: T.double };
        if (n === 'toDegrees') return { c: `(${a[0]} * 180 / Math.PI)`, t: T.double };
        if (n === 'rint') return { c: `$rt.rint(${a[0]})`, t: T.double };
        return { c: `Math.${n}(${a.join(', ')})`, t: T.double };
      }
      case 'random':
        return { c: 'Math.random()', t: T.double };
      case 'signum':
        return { c: `$rt.Math.signum(${conv(args[0], T.double, 0)})`, t: T.double };
      case 'round': {
        const t = unaryPromote(args[0].t);
        if (t.n === 'float') return { c: `$rt.Math.roundF(${conv(args[0], T.float, 0)})`, t: T.int };
        return { c: `$rt.Math.round(${conv(args[0], T.double, 0)})`, t: T.long };
      }
      case 'floorDiv':
      case 'floorMod':
      case 'addExact':
      case 'subtractExact':
      case 'multiplyExact': {
        const t = promote();
        const a = args.map((r, i) => conv(r, t, i));
        return { c: `$rt.Math.${n}${t.n === 'long' ? 'L' : ''}(${a.join(', ')})`, t };
      }
      case 'toIntExact':
        return { c: `$rt.Math.toIntExact(${conv(args[0], T.long, 0)})`, t: T.int };
      default:
        return this.err(`cannot find symbol\n  symbol:   method ${n}\n  location: class Math`, e);
    }
  }

  integerCall(cls, e, all, bad) {
    const n = e.name;
    const args = all();
    const P0 = cls === 'Long' ? T.long : T.int;
    const conv = (r, t, i) => this.convert(r, t, 'assign', e.args[i]);
    const intLike = (i) => conv(args[i], P0, i);
    switch (n) {
      case 'parseInt':
      case 'parseLong':
        return { c: `$rt.${cls}.${n}(${args.map((r, i) => (i ? conv(r, T.int, i) : r.c)).join(', ')})`, t: P0 };
      case 'valueOf':
        if (isStr(args[0].t)) return { c: `$rt.${cls}.valueOf(${args.map((r) => r.c).join(', ')})`, t: C(cls) };
        return { c: intLike(0), t: C(cls) };
      case 'toString':
      case 'toBinaryString':
      case 'toHexString':
      case 'toOctalString':
        return { c: `$rt.${cls}.${n}(${intLike(0)}${args[1] ? ', ' + conv(args[1], T.int, 1) : ''})`, t: STR };
      case 'bitCount':
      case 'numberOfTrailingZeros':
      case 'numberOfLeadingZeros':
      case 'signum':
        return { c: `$rt.${cls}.${n}(${intLike(0)})`, t: T.int };
      case 'highestOneBit':
      case 'lowestOneBit':
      case 'reverse':
        return { c: `$rt.${cls}.${n}(${intLike(0)})`, t: P0 };
      case 'compare':
        return { c: `$rt.${cls}.compare(${intLike(0)}, ${intLike(1)})`, t: T.int };
      case 'max':
      case 'min':
      case 'sum':
        return { c: `$rt.${cls}.${n}(${intLike(0)}, ${intLike(1)})`, t: P0 };
      case 'hashCode':
        return { c: `$rt.hashCode(${intLike(0)})`, t: T.int };
      default:
        return bad();
    }
  }

  arraysCall(e, expected, all, bad) {
    const n = e.name;
    if (n === 'sort' && e.args.length >= 2) {
      const arrR = this.expr(e.args[0]);
      const et = arrR.t.k === 'a' ? arrR.t.e : DYN;
      if (e.args.length === 2) {
        const cmp = this.expr(e.args[1], C('Comparator', [boxedOf(et)]));
        if (et.k === 'p') this.err('no suitable method found for sort(' + tstr(arrR.t) + ',Comparator): primitive arrays cannot be sorted with a comparator', e);
        return { c: `$rt.Arrays.sort(${arrR.c}, ${cmp.c})`, t: T.void };
      }
      const rest = e.args.slice(1).map((a, i) => (i < 2 ? this.convert(this.expr(a), T.int, 'assign', a) : this.expr(a, C('Comparator', [boxedOf(et)])).c));
      return { c: `$rt.Arrays.sort(${arrR.c}, ${rest.join(', ')})`, t: T.void };
    }
    if (n === 'asList') {
      const elemExp = expected && expected.k === 'c' && expected.a[0] ? expected.a[0] : null;
      const args = this.compileArgs(e.args, e.args.map(() => elemExp));
      if (args.length === 1 && args[0].t.k === 'a' && args[0].t.e.k !== 'p') return { c: `$rt.Arrays.asList(${args[0].c})`, t: C('List', [args[0].t.e]) };
      const et = elemExp || (args[0] ? boxedOf(args[0].t) : DYN);
      return { c: `$rt.Arrays.asList(${args.map((r, i) => this.convert(r, et, 'assign', e.args[i])).join(', ')})`, t: C('List', [et]) };
    }
    const args = all();
    const a0 = args[0];
    const et = a0 && a0.t.k === 'a' ? a0.t.e : DYN;
    const conv = (r, t, i) => this.convert(r, t, 'assign', e.args[i]);
    switch (n) {
      case 'toString':
        return { c: `$rt.Arrays.toString(${a0.c})`, t: STR };
      case 'deepToString':
        return { c: `$rt.Arrays.deepToString(${a0.c})`, t: STR };
      case 'sort':
        return { c: `$rt.Arrays.sort(${a0.c})`, t: T.void };
      case 'fill':
        if (args.length === 2) return { c: `$rt.Arrays.fill(${a0.c}, ${conv(args[1], et, 1)})`, t: T.void };
        return { c: `$rt.Arrays.fill(${a0.c}, ${conv(args[1], T.int, 1)}, ${conv(args[2], T.int, 2)}, ${conv(args[3], et, 3)})`, t: T.void };
      case 'copyOf':
        return { c: `$rt.Arrays.copyOf(${a0.c}, ${conv(args[1], T.int, 1)})`, t: a0.t };
      case 'copyOfRange':
        return { c: `$rt.Arrays.copyOfRange(${a0.c}, ${conv(args[1], T.int, 1)}, ${conv(args[2], T.int, 2)})`, t: a0.t };
      case 'equals':
      case 'deepEquals':
        return { c: `$rt.Arrays.${n}(${a0.c}, ${args[1].c})`, t: T.boolean };
      case 'hashCode':
        return { c: `$rt.Arrays.hashCode(${a0.c})`, t: T.int };
      case 'binarySearch':
        if (args.length === 2) return { c: `$rt.Arrays.binarySearch(${a0.c}, ${conv(args[1], et, 1)})`, t: T.int };
        if (args.length === 4) return { c: `$rt.Arrays.binarySearch(${a0.c}, ${conv(args[1], T.int, 1)}, ${conv(args[2], T.int, 2)}, ${conv(args[3], et, 3)})`, t: T.int };
        return bad();
      case 'stream':
        this.err('streams are not supported by the in-browser runner; use a loop instead', e);
        break;
      default:
        return bad();
    }
    return null;
  }

  collectionsCall(e, expected, bad) {
    const n = e.name;
    if (n === 'sort' || n === 'max' || n === 'min') {
      const list = this.expr(e.args[0]);
      const et = elemOf(list.t);
      const cmp = e.args[1] ? this.expr(e.args[1], C('Comparator', [et])) : null;
      const ret = n === 'sort' ? T.void : et;
      return { c: `$rt.Collections.${n}(${list.c}${cmp ? ', ' + cmp.c : ''})`, t: ret };
    }
    if (n === 'reverseOrder') {
      const exp = expected && expected.k === 'c' && expected.n === 'Comparator' ? expected : C('Comparator', [DYN]);
      const cmp = e.args[0] ? this.expr(e.args[0], exp) : null;
      return { c: `$rt.Collections.reverseOrder(${cmp ? cmp.c : ''})`, t: exp };
    }
    const args = this.compileArgs(e.args);
    const conv = (r, t, i) => this.convert(r, t, 'assign', e.args[i]);
    switch (n) {
      case 'reverse':
      case 'shuffle':
        return { c: `$rt.Collections.${n}(${args[0].c})`, t: T.void };
      case 'swap':
        return { c: `$rt.Collections.swap(${args[0].c}, ${conv(args[1], T.int, 1)}, ${conv(args[2], T.int, 2)})`, t: T.void };
      case 'frequency':
        return { c: `$rt.Collections.frequency(${args[0].c}, ${conv(args[1], DYN, 1)})`, t: T.int };
      case 'emptyList':
      case 'emptySet':
      case 'emptyMap':
        return { c: `$rt.Collections.${n}()`, t: expected && expected.k === 'c' ? expected : C(n.slice(5)) };
      case 'singletonList':
        return { c: `$rt.Collections.singletonList(${conv(args[0], DYN, 0)})`, t: C('List', [boxedOf(args[0].t)]) };
      case 'nCopies':
        return { c: `$rt.Collections.nCopies(${conv(args[0], T.int, 0)}, ${conv(args[1], DYN, 1)})`, t: C('List', [boxedOf(args[1].t)]) };
      case 'unmodifiableList':
      case 'unmodifiableSet':
      case 'unmodifiableMap':
        return { c: `$rt.Collections.${n}(${args[0].c})`, t: args[0].t };
      case 'addAll': {
        const et = elemOf(args[0].t);
        return { c: `$rt.Collections.addAll(${args[0].c}, ${args.slice(1).map((r, i) => conv(r, et, i + 1)).join(', ')})`, t: T.boolean };
      }
      default:
        return bad();
    }
  }

  comparatorStatic(e, expected, bad) {
    const n = e.name;
    const target = expected && expected.k === 'c' && expected.n === 'Comparator' ? expected.a[0] || DYN : DYN;
    const keyFn = (retT) => C(retT === 'int' ? 'ToIntFunction' : retT === 'long' ? 'ToLongFunction' : retT === 'double' ? 'ToDoubleFunction' : 'Function', [target, DYN]);
    const t = C('Comparator', [target]);
    switch (n) {
      case 'naturalOrder':
      case 'reverseOrder':
        return { c: `$rt.Comparator.${n}()`, t };
      case 'comparingInt':
        return { c: `$rt.Comparator.comparingInt(${this.expr(e.args[0], keyFn('int')).c})`, t };
      case 'comparingLong':
        return { c: `$rt.Comparator.comparingLong(${this.expr(e.args[0], keyFn('long')).c})`, t };
      case 'comparingDouble':
        return { c: `$rt.Comparator.comparingDouble(${this.expr(e.args[0], keyFn('double')).c})`, t };
      case 'comparing': {
        const k = this.expr(e.args[0], keyFn('obj'));
        const c2 = e.args[1] ? this.expr(e.args[1], C('Comparator', [DYN])) : null;
        return { c: `$rt.Comparator.comparing(${k.c}${c2 ? ', ' + c2.c : ''})`, t };
      }
      default:
        return bad();
    }
  }

  // ---------------- library instance methods
  libInstance(recv, e, expected) {
    const t = recv.t;
    const n = e.name;
    const bad = () => this.err(`cannot find symbol\n  symbol:   method ${n}(${e.args.map(() => '…').join(',')})\n  location: ${t.k === 'a' ? 'array ' + tstr(t) : 'class ' + tstr(t)}`, e);
    if (t.k === 'p') this.err(`${t.n} cannot be dereferenced`, e);
    if (t.k === 'null') this.err('<null> cannot be dereferenced', e);
    if (isDyn(t)) {
      const args = this.compileArgs(e.args);
      return { c: `$rt.dcall(${recv.c}, ${JSON.stringify(n)}, [${args.map((r) => this.convert(r, DYN, 'assign', null)).join(', ')}])`, t: DYN };
    }
    if (t.k === 'a') {
      if (n === 'clone') return { c: `$rt.cloneArr(${recv.c})`, t };
      if (['equals', 'hashCode', 'toString'].includes(n)) return this.objectMethod(recv, e);
      return bad();
    }
    if (isStr(t)) return this.stringMethod(recv, e, bad);
    const name = t.n;
    if (name === 'StringBuilder' || name === 'StringBuffer') return this.sbMethod(recv, e, bad);
    if (name === 'Scanner') {
      const ret = { nextInt: T.int, nextLong: T.long, nextDouble: T.double, next: STR, nextLine: STR, hasNext: T.boolean, hasNextInt: T.boolean, hasNextLine: T.boolean, nextBoolean: T.boolean, close: T.void }[n];
      if (!ret) bad();
      return { c: `${recv.c}.${n}()`, t: ret };
    }
    if (isBoxed(t)) return this.boxedMethod(recv, e, bad);
    if (FUNC[name]) return this.funcMethod(recv, e, bad);
    if (name === 'Iterator' || name === 'ListIterator') {
      const ret = { hasNext: T.boolean, next: t.a[0] || DYN, remove: T.void }[n];
      if (!ret) bad();
      return { c: `${recv.c}.${n}()`, t: ret };
    }
    if (name === 'Entry') {
      const ret = { getKey: keyOf(t), getValue: valOf(t), setValue: valOf(t) }[n];
      if (!ret) {
        if (['equals', 'hashCode', 'toString'].includes(n)) return this.objectMethod(recv, e);
        bad();
      }
      const args = e.args.map((a) => this.convert(this.expr(a, valOf(t)), valOf(t), 'assign', a));
      return { c: `${recv.c}.${n}(${args.join(', ')})`, t: ret };
    }
    if (EXCEPTIONS.has(name)) {
      if (n === 'getMessage' || n === 'getLocalizedMessage') return { c: `${recv.c}.getMessage()`, t: STR };
      if (n === 'printStackTrace') return { c: `${recv.c}.printStackTrace()`, t: T.void };
      if (n === 'toString') return { c: `${recv.c}.toString()`, t: STR };
      return bad();
    }
    const fam = FAMILY[name];
    if (fam) return this.collectionMethod(recv, e, fam, expected, bad);
    if (['equals', 'hashCode', 'toString', 'compareTo'].includes(n)) return this.objectMethod(recv, e);
    return bad();
  }

  stringMethod(recv, e, bad) {
    const n = e.name;
    const args = this.compileArgs(e.args);
    const conv = (r, t, i) => this.convert(r, t, 'assign', e.args[i]);
    const R = {
      length: T.int, charAt: T.char, substring: STR, indexOf: T.int, lastIndexOf: T.int, contains: T.boolean, startsWith: T.boolean, endsWith: T.boolean,
      equals: T.boolean, equalsIgnoreCase: T.boolean, compareTo: T.int, compareToIgnoreCase: T.int, isEmpty: T.boolean, isBlank: T.boolean,
      toCharArray: A(T.char), toLowerCase: STR, toUpperCase: STR, trim: STR, strip: STR, split: A(STR), replace: STR, replaceAll: STR,
      replaceFirst: STR, matches: T.boolean, concat: STR, repeat: STR, hashCode: T.int, intern: STR, toString: STR, chars: DYN,
    };
    if (!(n in R)) bad();
    const cargs = args.map((r, i) => {
      if (n === 'charAt' || n === 'substring' || n === 'repeat' || ((n === 'indexOf' || n === 'lastIndexOf' || n === 'startsWith') && i === 1) || (n === 'split' && i === 1)) return conv(r, T.int, i);
      if ((n === 'indexOf' || n === 'lastIndexOf') && i === 0 && unaryPromote(r.t).n === 'int' && r.t.k === 'p' && r.t.n !== 'char') return `$rt.i2c(${conv(r, T.int, i)})`;
      if (n === 'replace' && r.t.k === 'p') return conv(r, T.char, i);
      if (n === 'equals') return conv(r, DYN, i);
      if (r.t.k === 'p' && r.t.n === 'char') return r.c;
      if (isStr(r.t) || r.t.k === 'null' || (r.t.k === 'c' && ['CharSequence', 'StringBuilder'].includes(r.t.n))) return r.t.n === 'StringBuilder' ? `${r.c}.toString()` : r.c;
      this.err(`incompatible types: ${tstr(r.t)} cannot be converted to String`, e.args[i]);
      return r.c;
    });
    return { c: `$rt.strOps.${n}(${[recv.c, ...cargs].join(', ')})`, t: R[n] };
  }

  sbMethod(recv, e, bad) {
    const n = e.name;
    const args = this.compileArgs(e.args);
    const conv = (r, t, i) => this.convert(r, t, 'assign', e.args[i]);
    const SB = C('StringBuilder');
    switch (n) {
      case 'append': {
        if (args.length === 3) return { c: `${recv.c}.append(${this.jstr(args[0])}, ${conv(args[1], T.int, 1)}, ${conv(args[2], T.int, 2)})`, t: SB };
        const r = args[0];
        const s = r.t.k === 'a' && r.t.e.k === 'p' && r.t.e.n === 'char' ? `${r.c}.join('')` : this.jstr(r);
        return { c: `${recv.c}.append(${s})`, t: SB };
      }
      case 'insert': {
        const r = args[1];
        const s = r.t.k === 'a' && r.t.e.n === 'char' ? `${r.c}.join('')` : this.jstr(r);
        return { c: `${recv.c}.insert(${conv(args[0], T.int, 0)}, ${s})`, t: SB };
      }
      case 'reverse':
        return { c: `${recv.c}.reverse()`, t: SB };
      case 'charAt':
        return { c: `${recv.c}.charAt(${conv(args[0], T.int, 0)})`, t: T.char };
      case 'setCharAt':
        return { c: `${recv.c}.setCharAt(${conv(args[0], T.int, 0)}, ${conv(args[1], T.char, 1)})`, t: T.void };
      case 'deleteCharAt':
        return { c: `${recv.c}.deleteCharAt(${conv(args[0], T.int, 0)})`, t: SB };
      case 'delete':
        return { c: `${recv.c}.delete(${conv(args[0], T.int, 0)}, ${conv(args[1], T.int, 1)})`, t: SB };
      case 'replace':
        return { c: `${recv.c}.replace(${conv(args[0], T.int, 0)}, ${conv(args[1], T.int, 1)}, ${args[2].c})`, t: SB };
      case 'length':
        return { c: `${recv.c}.length()`, t: T.int };
      case 'setLength':
        return { c: `${recv.c}.setLength(${conv(args[0], T.int, 0)})`, t: T.void };
      case 'isEmpty':
        return { c: `${recv.c}.isEmpty()`, t: T.boolean };
      case 'indexOf':
      case 'lastIndexOf':
        return { c: `${recv.c}.${n}(${args.map((r, i) => (i ? conv(r, T.int, i) : r.c)).join(', ')})`, t: T.int };
      case 'substring':
        return { c: `${recv.c}.substring(${args.map((r, i) => conv(r, T.int, i)).join(', ')})`, t: STR };
      case 'toString':
        return { c: `${recv.c}.toString()`, t: STR };
      case 'compareTo':
        return { c: `${recv.c}.compareTo(${args[0].c})`, t: T.int };
      case 'equals':
        return { c: `(${recv.c} === ${args[0].c})`, t: T.boolean };
      case 'hashCode':
        return { c: `$rt.identityHash(${recv.c})`, t: T.int };
      case 'chars':
        this.err('streams are not supported by the in-browser runner; use a loop instead', e);
        break;
      default:
        return bad();
    }
    return null;
  }

  boxedMethod(recv, e, bad) {
    const n = e.name;
    const u = unboxed(recv.t);
    const args = this.compileArgs(e.args);
    const v = this.convert(recv, u, 'assign', e);
    switch (n) {
      case 'intValue':
        return { c: this.primConv({ c: v, t: u }, 'int', 'cast', e), t: T.int };
      case 'longValue':
        return { c: this.primConv({ c: v, t: u }, 'long', 'cast', e), t: T.long };
      case 'doubleValue':
        return { c: this.primConv({ c: v, t: u }, 'double', 'cast', e), t: T.double };
      case 'charValue':
      case 'booleanValue':
        return { c: v, t: u };
      case 'equals':
        return { c: `$rt.equals(${recv.c}, ${this.convert(args[0], DYN, 'assign', e.args[0])})`, t: T.boolean };
      case 'compareTo':
        return { c: `$rt.compare(${recv.c}, ${this.convert(args[0], DYN, 'assign', e.args[0])})`, t: T.int };
      case 'hashCode':
        return { c: `$rt.hashCode(${recv.c})`, t: T.int };
      case 'toString':
        return { c: `$rt.str(${recv.c})`, t: STR };
      case 'isNaN':
        return { c: `Number.isNaN(${v})`, t: T.boolean };
      default:
        return bad();
    }
  }

  funcMethod(recv, e, bad) {
    const t = recv.t;
    const spec = this.funcSpec(t);
    const n = e.name;
    if (n === spec.method) {
      const args = this.compileArgs(e.args, spec.params);
      return { c: `(${recv.c})(${args.map((r, i) => this.convert(r, spec.params[i], 'assign', e.args[i])).join(', ')})`, t: spec.ret };
    }
    if (t.n === 'Comparator') {
      if (n === 'reversed') return { c: `$rt.Comparator.reversed(${recv.c})`, t };
      if (n === 'thenComparing' || n === 'thenComparingInt') {
        const a0 = e.args[0];
        const isCmp = a0.k === 'lambda' && a0.params.length === 2;
        const exp = isCmp ? t : C(n === 'thenComparingInt' ? 'ToIntFunction' : 'Function', [t.a[0] || DYN, DYN]);
        const k = this.expr(a0, exp);
        if (n === 'thenComparingInt') return { c: `$rt.Comparator.thenComparingInt(${recv.c}, ${k.c})`, t };
        return { c: `$rt.Comparator.thenComparing(${recv.c}, ${k.c})`, t };
      }
    }
    if (n === 'andThen' || n === 'negate' || n === 'and' || n === 'or') this.err(`${t.n}.${n} is not supported by the in-browser runner`, e);
    return bad();
  }

  collectionMethod(recv, e, fam, expected, bad) {
    const t = recv.t;
    const n = e.name;
    const argN = e.args.length;
    const E = fam === 'map' ? DYN : elemOf(t);
    const K = keyOf(t);
    const V = valOf(t);
    const conv = (r, ty, i) => this.convert(r, ty, 'assign', e.args[i]);
    const call = (method, args, ret) => ({ c: `${recv.c}.${method}(${args.join(', ')})`, t: ret });
    if (n === 'stream' || n === 'parallelStream') this.err('streams are not supported by the in-browser runner; use a loop instead', e);
    if (['equals', 'hashCode', 'toString'].includes(n)) {
      const args = this.compileArgs(e.args);
      if (n === 'equals') return { c: `$rt.equals(${recv.c}, ${args[0].c})`, t: T.boolean };
      return call(n, [], n === 'hashCode' ? T.int : STR);
    }
    if (fam === 'map') {
      const lam = {
        computeIfAbsent: [K, C('Function', [K, V])],
        computeIfPresent: [K, C('BiFunction', [K, V, V])],
        compute: [K, C('BiFunction', [K, V, V])],
        merge: [K, V, C('BiFunction', [V, V, V])],
        forEach: [C('BiConsumer', [K, V])],
        replaceAll: [C('BiFunction', [K, V, V])],
        put: [K, V],
        putIfAbsent: [K, V],
        getOrDefault: [K, V],
        replace: [K, V],
        remove: [K, V],
        get: [K],
        containsKey: [K],
        containsValue: [V],
      }[n];
      const args = this.compileArgs(e.args, lam || []);
      const ca = args.map((r, i) => conv(r, (lam && lam[i]) || DYN, i));
      const R = {
        get: V, put: V, remove: argN === 2 ? T.boolean : V, getOrDefault: V, putIfAbsent: V, merge: V, compute: V, computeIfAbsent: V, computeIfPresent: V,
        replace: V, containsKey: T.boolean, containsValue: T.boolean, isEmpty: T.boolean, size: T.int, clear: T.void, putAll: T.void, forEach: T.void,
        replaceAll: T.void, keySet: C('Set', [K]), navigableKeySet: C('Set', [K]), descendingKeySet: C('Set', [K]), values: C('Collection', [V]),
        entrySet: C('Set', [C('Entry', [K, V])]), firstKey: K, lastKey: K, floorKey: K, ceilingKey: K, lowerKey: K, higherKey: K,
        firstEntry: C('Entry', [K, V]), lastEntry: C('Entry', [K, V]), floorEntry: C('Entry', [K, V]), ceilingEntry: C('Entry', [K, V]),
        lowerEntry: C('Entry', [K, V]), higherEntry: C('Entry', [K, V]), pollFirstEntry: C('Entry', [K, V]), pollLastEntry: C('Entry', [K, V]),
        headMap: C('TreeMap', [K, V]), tailMap: C('TreeMap', [K, V]), subMap: C('TreeMap', [K, V]), descendingMap: C('TreeMap', [K, V]),
      };
      if (!(n in R)) bad();
      if (n === 'remove' && argN === 2) return { c: `($rt.equals(${recv.c}.get(${ca[0]}), ${ca[1]}) ? (${recv.c}.remove(${ca[0]}), true) : false)`, t: T.boolean };
      return call(n, ca, R[n]);
    }
    // list / set / queue / collection
    const lam = {
      forEach: [C('Consumer', [E])],
      removeIf: [C('Predicate', [E])],
      sort: [C('Comparator', [E])],
      replaceAll: [C('UnaryOperator', [E])],
    }[n];
    const elemArgs = new Set(['add', 'offer', 'push', 'addFirst', 'addLast', 'offerFirst', 'offerLast', 'contains', 'indexOf', 'lastIndexOf', 'floor', 'ceiling', 'higher', 'lower', 'headSet', 'tailSet', 'subSet', 'search']);
    const args = this.compileArgs(e.args, lam || e.args.map(() => (elemArgs.has(n) ? E : null)));
    const isIndexArg = (i) => (fam === 'list' || t.n === 'LinkedList' || t.n === 'Stack') && (['get', 'removeAt', 'subList'].includes(n) || (n === 'set' && i === 0) || (n === 'add' && argN === 2 && i === 0) || (n === 'addAll' && argN === 2 && i === 0));
    const ca = args.map((r, i) => {
      if (isIndexArg(i)) return conv(r, T.int, i);
      if (lam) return conv(r, lam[i], i);
      if (elemArgs.has(n) || n === 'set' || n === 'remove') return conv(r, n === 'remove' ? DYN : E, i);
      return r.c;
    });
    if (n === 'remove') {
      if (argN === 0) return call('removeHead', [], E);
      const r0 = args[0];
      const u = r0.t;
      if ((fam === 'list' || t.n === 'LinkedList' || t.n === 'Stack') && u.k === 'p' && ['int', 'short', 'byte', 'char'].includes(u.n)) {
        return call('removeAt', [conv(r0, T.int, 0)], E);
      }
      return call('remove', [conv(r0, DYN, 0)], T.boolean);
    }
    if (n === 'add' && argN === 2) return call('addAt', [ca[0], conv(args[1], E, 1)], T.void);
    if (n === 'addAll' && argN === 2) return call('addAllAt', ca, T.boolean);
    if (n === 'toArray') return call('toArray', [], argN && args[0].t.k === 'a' ? args[0].t : A(OBJ));
    const R = {
      add: T.boolean, get: E, set: E, size: T.int, isEmpty: T.boolean, contains: T.boolean, indexOf: T.int, lastIndexOf: T.int, clear: T.void,
      addAll: T.boolean, removeAll: T.boolean, retainAll: T.boolean, containsAll: T.boolean, removeIf: T.boolean, forEach: T.void, sort: T.void,
      replaceAll: T.void, subList: C('List', [E]), iterator: C('Iterator', [E]), listIterator: C('Iterator', [E]), descendingIterator: C('Iterator', [E]),
      getFirst: E, getLast: E, removeFirst: E, removeLast: E, addFirst: T.void, addLast: T.void, reversed: C('List', [E]),
      offer: T.boolean, offerFirst: T.boolean, offerLast: T.boolean, poll: E, pollFirst: E, pollLast: E, peek: E, peekFirst: E, peekLast: E,
      element: E, pop: E, push: t.n === 'Stack' ? E : T.void, empty: T.boolean, search: T.int,
      first: E, last: E, floor: E, ceiling: E, higher: E, lower: E, headSet: C('TreeSet', [E]), tailSet: C('TreeSet', [E]), subSet: C('TreeSet', [E]),
      descendingSet: C('TreeSet', [E]),
    };
    if (!(n in R)) bad();
    return call(n, ca, R[n]);
  }
}

export function compileJava(src) {
  try {
    const c = new Compiler(src);
    const { js, meta } = c.compile();
    return { ok: true, js, meta };
  } catch (e) {
    if (e instanceof CompileError) return { ok: false, errors: [{ line: e.line, col: e.col, message: e.message }] };
    return { ok: false, errors: [{ line: 0, col: 0, message: `internal compiler error: ${e.message}` }], internal: true };
  }
}

export { tstr, T as TYPES, C as classType, A as arrayType, DYN };
