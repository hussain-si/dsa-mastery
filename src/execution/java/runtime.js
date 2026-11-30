// Runtime library for compiled Java programs. Values:
//   int/short/byte -> number, long -> BigInt, double/float -> number,
//   char -> 1-character string, boolean -> boolean, String -> string
//   (or a String object when Java would create a new instance), boxed
//   Double -> JDouble, arrays -> JS arrays tagged with an element code.

// ---------------------------------------------------------------- exceptions
const EX_PARENT = {
  Throwable: null,
  Exception: 'Throwable',
  Error: 'Throwable',
  RuntimeException: 'Exception',
  ArithmeticException: 'RuntimeException',
  ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException',
  StringIndexOutOfBoundsException: 'IndexOutOfBoundsException',
  IndexOutOfBoundsException: 'RuntimeException',
  NullPointerException: 'RuntimeException',
  ClassCastException: 'RuntimeException',
  IllegalArgumentException: 'RuntimeException',
  NumberFormatException: 'IllegalArgumentException',
  IllegalStateException: 'RuntimeException',
  UnsupportedOperationException: 'RuntimeException',
  ConcurrentModificationException: 'RuntimeException',
  NoSuchElementException: 'RuntimeException',
  InputMismatchException: 'NoSuchElementException',
  EmptyStackException: 'RuntimeException',
  NegativeArraySizeException: 'RuntimeException',
  StackOverflowError: 'Error',
  OutOfMemoryError: 'Error',
  InterruptedException: 'Exception',
  IOException: 'Exception',
  CloneNotSupportedException: 'Exception',
};
const EX_PKG = {
  ConcurrentModificationException: 'java.util',
  NoSuchElementException: 'java.util',
  InputMismatchException: 'java.util',
  EmptyStackException: 'java.util',
  IOException: 'java.io',
};

export class JavaException extends Error {
  constructor(cls, msg = null, cause = null) {
    super(msg == null ? cls : `${cls}: ${msg}`);
    this.cls = cls;
    this.jmsg = msg;
    this.cause = cause;
    this.jline = null;
  }
  fullName() {
    return EX_PARENT[this.cls] !== undefined || this.cls in EX_PARENT ? `${EX_PKG[this.cls] || 'java.lang'}.${this.cls}` : this.cls;
  }
  getMessage() {
    return this.jmsg;
  }
  toString() {
    return this.jmsg == null ? this.fullName() : `${this.fullName()}: ${this.jmsg}`;
  }
  printStackTrace() {
    rt.err(this.toString() + '\n');
  }
}

export class ExitSignal {
  constructor(code) {
    this.code = code;
  }
}

export function isSubclassEx(cls, target) {
  let c = cls;
  while (c) {
    if (c === target) return true;
    c = EX_PARENT[c] !== undefined ? EX_PARENT[c] : rt.userExParent?.[c] || null;
  }
  return false;
}

const ex = (cls, msg) => new JavaException(cls, msg);

// Convert any thrown JS value into a JavaException (or pass through exit).
export function wrapError(e) {
  if (e instanceof JavaException || e instanceof ExitSignal) return e;
  if (e && e.$javaObj) return e; // user-defined throwable instance
  if (e instanceof RangeError && /call stack/i.test(e.message)) return ex('StackOverflowError', null);
  if (e instanceof TypeError && /null|undefined/.test(e.message)) return ex('NullPointerException', null);
  if (e instanceof RangeError && /Invalid array length/.test(e.message)) return ex('OutOfMemoryError', 'Java heap space');
  const w = ex('InternalError', `the in-browser runner failed: ${e && e.message}`);
  w.internal = true;
  return w;
}

// ---------------------------------------------------------------- identity
let idCounter = 0x1b6d3586;
const ids = new WeakMap();
export function identityHash(o) {
  if (!ids.has(o)) {
    idCounter = (Math.imul(idCounter, 1103515245) + 12345) | 0;
    ids.set(o, (idCounter >>> 1) & 0x7fffffff);
  }
  return ids.get(o);
}

// ---------------------------------------------------------------- doubles
export class JDouble {
  constructor(v) {
    this.v = v;
  }
  valueOf() {
    return this.v;
  }
  toString() {
    return dstr(this.v);
  }
}

export function dstr(d) {
  if (Number.isNaN(d)) return 'NaN';
  if (d === Infinity) return 'Infinity';
  if (d === -Infinity) return '-Infinity';
  if (d === 0) return Object.is(d, -0) ? '-0.0' : '0.0';
  const a = Math.abs(d);
  if (a >= 1e-3 && a < 1e7) {
    const s = String(d);
    if (s.includes('e')) return Number(d).toFixed(10).replace(/0+$/, '').replace(/\.$/, '.0');
    return s.includes('.') ? s : s + '.0';
  }
  const [mant, exp] = d.toExponential().split('e');
  const m = mant.includes('.') ? mant : mant + '.0';
  return `${m}E${Number(exp)}`;
}

export function fstr(f) {
  if (!Number.isFinite(f) || f === 0) return dstr(f);
  for (let p = 1; p <= 9; p++) {
    const v = Number(f.toPrecision(p));
    if (Math.fround(v) === f) return dstr(v);
  }
  return dstr(f);
}

// ---------------------------------------------------------------- strings
export const S = (x) => (x instanceof String ? x.valueOf() : x);
const isStr = (x) => typeof x === 'string' || x instanceof String;

export function stringHash(s) {
  s = S(s);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}

export function strCompare(a, b) {
  a = S(a);
  b = S(b);
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const d = a.charCodeAt(i) - b.charCodeAt(i);
    if (d !== 0) return d;
  }
  return a.length - b.length;
}

// ---------------------------------------------------------------- generic object protocol
function doubleHash(d) {
  if (d === 0 && !Object.is(d, -0)) return 0;
  const buf = new DataView(new ArrayBuffer(8));
  buf.setFloat64(0, Number.isNaN(d) ? NaN : d);
  return (buf.getInt32(0) ^ buf.getInt32(4)) | 0;
}

export function hashCode(x) {
  if (x === null || x === undefined) return 0;
  switch (typeof x) {
    case 'number':
      return Number.isInteger(x) ? x | 0 : doubleHash(x);
    case 'bigint': {
      const v = BigInt.asUintN(64, x);
      return Number(BigInt.asIntN(32, v ^ (v >> 32n)));
    }
    case 'string':
      return stringHash(x);
    case 'boolean':
      return x ? 1231 : 1237;
    case 'function':
      return identityHash(x);
    default:
  }
  if (x instanceof String) return stringHash(x);
  if (x instanceof JDouble) return doubleHash(x.v);
  if (typeof x.m_hashCode$0 === 'function') return x.m_hashCode$0() | 0;
  if (typeof x.hashCode === 'function' && !(Array.isArray(x))) return x.hashCode() | 0;
  return identityHash(x);
}

export function equals(a, b) {
  if (a === b) return a !== undefined;
  if (a === null || b === null || a === undefined || b === undefined) return false;
  if (isStr(a)) return isStr(b) && S(a) === S(b);
  if (a instanceof JDouble) return b instanceof JDouble && (a.v === b.v ? !(a.v === 0 && Object.is(a.v, -0) !== Object.is(b.v, -0)) : Number.isNaN(a.v) && Number.isNaN(b.v));
  if (typeof a === 'object') {
    if (typeof a.m_equals$1 === 'function') return !!a.m_equals$1(b);
    if (typeof a.equals === 'function' && !Array.isArray(a)) return !!a.equals(b);
  }
  return false;
}

export function compare(a, b) {
  if (a === null || b === null || a === undefined || b === undefined) throw ex('NullPointerException', null);
  const ta = typeof a;
  if (ta === 'number' && typeof b === 'number') return a < b ? -1 : a > b ? 1 : 0;
  if (ta === 'bigint') return a < b ? -1 : a > b ? 1 : 0;
  if (isStr(a)) return strCompare(a, b);
  if (ta === 'boolean') return a === b ? 0 : a ? 1 : -1;
  if (a instanceof JDouble) return doubleCompare(a.v, b.v);
  if (typeof a.m_compareTo$1 === 'function') return a.m_compareTo$1(b);
  throw ex('ClassCastException', `class ${className(a)} cannot be cast to class java.lang.Comparable`);
}

export function doubleCompare(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  const na = Number.isNaN(a);
  const nb = Number.isNaN(b);
  if (na || nb) return na === nb ? 0 : na ? 1 : -1;
  if (a === 0 && b === 0) {
    const za = Object.is(a, -0);
    const zb = Object.is(b, -0);
    return za === zb ? 0 : za ? -1 : 1;
  }
  return 0;
}

export function className(x) {
  if (Array.isArray(x)) return x.$t ? `[${x.$t}` : '[Ljava.lang.Object;';
  if (x && x.$cls) return x.$cls;
  if (x && x.constructor && x.constructor.jname) return x.constructor.jname;
  return 'java.lang.Object';
}

// String.valueOf(Object)
export function str(x) {
  if (x === null || x === undefined) return 'null';
  switch (typeof x) {
    case 'string':
      return x;
    case 'number':
      return Number.isInteger(x) && !Object.is(x, -0) ? String(x) : dstr(x);
    case 'bigint':
    case 'boolean':
      return String(x);
    case 'function':
      return `Main$$Lambda@${identityHash(x).toString(16)}`;
    default:
  }
  if (x instanceof String) return x.valueOf();
  if (x instanceof JDouble) return dstr(x.v);
  if (Array.isArray(x)) return `${x.$t ? '[' + x.$t : '[Ljava.lang.Object;'}@${identityHash(x).toString(16)}`;
  if (typeof x.m_toString$0 === 'function') return str(x.m_toString$0());
  if (x instanceof JavaException) return x.toString();
  if (x.$javaObj) return `${x.constructor.jname}@${hashCode(x).toString(16)}`;
  if (typeof x.toString === 'function') return x.toString();
  return String(x);
}

// ---------------------------------------------------------------- arithmetic
export function idiv(a, b) {
  if (b === 0) throw ex('ArithmeticException', '/ by zero');
  return (a / b) | 0;
}
export function imod(a, b) {
  if (b === 0) throw ex('ArithmeticException', '/ by zero');
  return a % b | 0;
}
export function ldiv(a, b) {
  if (b === 0n) throw ex('ArithmeticException', '/ by zero');
  return BigInt.asIntN(64, a / b);
}
export function lmod(a, b) {
  if (b === 0n) throw ex('ArithmeticException', '/ by zero');
  return a % b;
}
export function d2i(d) {
  if (Number.isNaN(d)) return 0;
  if (d >= 2147483647) return 2147483647;
  if (d <= -2147483648) return -2147483648;
  return Math.trunc(d) | 0;
}
export function d2l(d) {
  if (Number.isNaN(d)) return 0n;
  if (d >= 9223372036854775807) return 9223372036854775807n;
  if (d <= -9223372036854775808) return -9223372036854775808n;
  return BigInt(Math.trunc(d));
}
export const l2i = (v) => Number(BigInt.asIntN(32, v));
export const i2c = (n) => String.fromCharCode(n & 0xffff);
export const lshl = (a, n) => BigInt.asIntN(64, a << BigInt(n & 63));
export const lshr = (a, n) => a >> BigInt(n & 63);
export const lushr = (a, n) => BigInt.asIntN(64, BigInt.asUintN(64, a) >> BigInt(n & 63));

export function ub(x) {
  if (x === null || x === undefined) throw ex('NullPointerException', 'Cannot unbox a null value');
  return x;
}
export function ubD(x) {
  if (x === null || x === undefined) throw ex('NullPointerException', 'Cannot unbox a null value');
  return x instanceof JDouble ? x.v : Number(x);
}
export const boxD = (x) => new JDouble(x);

// Integer cache semantics for == between boxed values
export function boxEq(a, b) {
  if (a === null || b === null) return a === b;
  if (a instanceof JDouble || b instanceof JDouble) return a === b;
  if (typeof a === 'number') return a === b && a >= -128 && a <= 127;
  if (typeof a === 'bigint') return a === b && a >= -128n && a <= 127n;
  if (typeof a === 'string') return a === b && a.charCodeAt(0) <= 127;
  return a === b;
}

export function cat(a, b) {
  // eslint-disable-next-line no-new-wrappers
  return new String(a + b);
}

// ---------------------------------------------------------------- arrays
const DEFAULTS = { I: 0, J: 0n, D: 0, F: 0, C: '\u0000', Z: false, B: 0, S: 0 };

function tag(a, code) {
  Object.defineProperty(a, '$t', { value: code, enumerable: false });
  return a;
}

export function newArr(code, dims) {
  // code: element code of the innermost dimension list e.g. ['[I', 'I'] handled by compiler
  const build = (level) => {
    const n = dims[level];
    if (n < 0) throw ex('NegativeArraySizeException', String(n));
    const elemCode = code.slice(level + 1);
    const a = new Array(n);
    if (level === dims.length - 1) {
      const d = elemCode.length === 1 ? DEFAULTS[elemCode] : null;
      a.fill(d === undefined ? null : d);
    } else for (let i = 0; i < n; i++) a[i] = build(level + 1);
    return tag(a, elemCode);
  };
  return build(0);
}

export function arr(code, elems) {
  return tag(elems, code);
}

export function ck(a, i) {
  if (a === null || a === undefined) throw ex('NullPointerException', 'Cannot load from a null array');
  if (i < 0 || i >= a.length) throw ex('ArrayIndexOutOfBoundsException', `Index ${i} out of bounds for length ${a.length}`);
  return i;
}

function aStr(a) {
  if (a === null) return 'null';
  const code = a.$t || 'L';
  if (code === 'D') return `[${a.map(dstr).join(', ')}]`;
  if (code === 'F') return `[${a.map(fstr).join(', ')}]`;
  return `[${a.map((x) => str(x)).join(', ')}]`;
}

function deepStr(a) {
  if (a === null) return 'null';
  return `[${a.map((x) => (Array.isArray(x) ? deepStr(x) : x instanceof JDouble ? dstr(x.v) : a.$t === 'D' ? dstr(x) : str(x))).join(', ')}]`;
}

function cloneArr(a) {
  return tag(a.slice(), a.$t);
}

// ---------------------------------------------------------------- iteration
export function iter(x) {
  if (x === null || x === undefined) throw ex('NullPointerException', 'Cannot iterate over null');
  if (Array.isArray(x)) return x;
  if (typeof x.iterator === 'function') {
    const it = x.iterator();
    return {
      [Symbol.iterator]() {
        return { next: () => (it.hasNext() ? { value: it.next(), done: false } : { value: undefined, done: true }) };
      },
    };
  }
  throw ex('ClassCastException', 'value is not Iterable');
}

// ---------------------------------------------------------------- collections
function checkIndex(i, n) {
  if (i < 0 || i >= n) throw ex('IndexOutOfBoundsException', `Index ${i} out of bounds for length ${n}`);
}

class JCollection {
  isEmpty() {
    return this.size() === 0;
  }
  contains(o) {
    for (const x of iter(this)) if (equals(x, o)) return true;
    return false;
  }
  containsAll(c) {
    for (const x of iter(c)) if (!this.contains(x)) return false;
    return true;
  }
  addAll(c) {
    let changed = false;
    for (const x of [...iter(c)]) if (this.add(x)) changed = true;
    return changed;
  }
  removeAll(c) {
    return this.removeIf((x) => c.contains(x));
  }
  retainAll(c) {
    return this.removeIf((x) => !c.contains(x));
  }
  removeIf(pred) {
    const it = this.iterator();
    let changed = false;
    while (it.hasNext()) {
      if (pred(it.next())) {
        it.remove();
        changed = true;
      }
    }
    return changed;
  }
  forEach(fn) {
    for (const x of iter(this)) fn(x);
  }
  toArray() {
    return tag([...iter(this)], 'Ljava.lang.Object;');
  }
  toString() {
    const parts = [];
    for (const x of iter(this)) parts.push(x === this ? '(this Collection)' : str(x));
    return `[${parts.join(', ')}]`;
  }
  stream() {
    throw ex('UnsupportedOperationException', 'streams are not supported by the in-browser runner; use loops');
  }
  [Symbol.iterator]() {
    return iter(this)[Symbol.iterator]();
  }
}

export class JArrayList extends JCollection {
  constructor(arg) {
    super();
    this.a = [];
    this.modCount = 0;
    if (arg !== undefined && arg !== null && typeof arg === 'object') this.a = [...iter(arg)];
    else if (typeof arg === 'number' && arg < 0) throw ex('IllegalArgumentException', `Illegal Capacity: ${arg}`);
  }
  _mut() {
    if (this.immutable) throw ex('UnsupportedOperationException', null);
    this.modCount++;
  }
  size() {
    return this.a.length;
  }
  get(i) {
    checkIndex(i, this.a.length);
    return this.a[i];
  }
  set(i, v) {
    if (this.immutable) throw ex('UnsupportedOperationException', null);
    checkIndex(i, this.a.length);
    const old = this.a[i];
    this.a[i] = v;
    return old;
  }
  add(v) {
    this._mut();
    this.a.push(v);
    return true;
  }
  addAt(i, v) {
    if (i < 0 || i > this.a.length) throw ex('IndexOutOfBoundsException', `Index: ${i}, Size: ${this.a.length}`);
    this._mut();
    this.a.splice(i, 0, v);
  }
  addAllAt(i, c) {
    this._mut();
    const items = [...iter(c)];
    this.a.splice(i, 0, ...items);
    return items.length > 0;
  }
  removeAt(i) {
    checkIndex(i, this.a.length);
    this._mut();
    return this.a.splice(i, 1)[0];
  }
  remove(o) {
    const i = this.indexOf(o);
    if (i < 0) return false;
    this._mut();
    this.a.splice(i, 1);
    return true;
  }
  indexOf(o) {
    return this.a.findIndex((x) => equals(o, x) || (o === null && x === null));
  }
  lastIndexOf(o) {
    for (let i = this.a.length - 1; i >= 0; i--) if (equals(o, this.a[i]) || (o === null && this.a[i] === null)) return i;
    return -1;
  }
  contains(o) {
    return this.indexOf(o) >= 0;
  }
  clear() {
    this._mut();
    this.a = [];
  }
  sort(cmp) {
    this._mut();
    this.a.sort(cmp ? (x, y) => cmp(x, y) : compare);
  }
  replaceAll(fn) {
    for (let i = 0; i < this.a.length; i++) this.a[i] = fn(this.a[i]);
  }
  subList(from, to) {
    if (from < 0 || to > this.a.length || from > to) throw ex('IndexOutOfBoundsException', `fromIndex: ${from}, toIndex: ${to}, size: ${this.a.length}`);
    const l = new JArrayList();
    l.a = this.a.slice(from, to);
    return l;
  }
  getFirst() {
    if (!this.a.length) throw ex('NoSuchElementException', null);
    return this.a[0];
  }
  getLast() {
    if (!this.a.length) throw ex('NoSuchElementException', null);
    return this.a[this.a.length - 1];
  }
  removeFirst() {
    if (!this.a.length) throw ex('NoSuchElementException', null);
    this._mut();
    return this.a.shift();
  }
  removeLast() {
    if (!this.a.length) throw ex('NoSuchElementException', null);
    this._mut();
    return this.a.pop();
  }
  addFirst(v) {
    this._mut();
    this.a.unshift(v);
  }
  addLast(v) {
    this._mut();
    this.a.push(v);
  }
  reversed() {
    const l = new JArrayList();
    l.a = this.a.slice().reverse();
    return l;
  }
  toArray() {
    return tag(this.a.slice(), 'Ljava.lang.Object;');
  }
  iterator() {
    const list = this;
    let cursor = 0;
    let lastRet = -1;
    let expected = list.modCount;
    return {
      hasNext: () => cursor !== list.a.length,
      next() {
        if (list.modCount !== expected) throw ex('ConcurrentModificationException', null);
        if (cursor >= list.a.length) throw ex('NoSuchElementException', null);
        lastRet = cursor;
        return list.a[cursor++];
      },
      remove() {
        if (lastRet < 0) throw ex('IllegalStateException', null);
        if (list.modCount !== expected) throw ex('ConcurrentModificationException', null);
        list.a.splice(lastRet, 1);
        list.modCount++;
        cursor = lastRet;
        lastRet = -1;
        expected = list.modCount;
      },
    };
  }
  listIterator() {
    return this.iterator();
  }
  equals(o) {
    if (o === this) return true;
    if (!(o instanceof JArrayList)) return false;
    if (o.a.length !== this.a.length) return false;
    return this.a.every((x, i) => (x === null ? o.a[i] === null : equals(x, o.a[i])));
  }
  hashCode() {
    let h = 1;
    for (const x of this.a) h = (Math.imul(31, h) + hashCode(x)) | 0;
    return h;
  }
  toString() {
    return `[${this.a.map((x) => (x === this ? '(this Collection)' : str(x))).join(', ')}]`;
  }
}
JArrayList.jname = 'java.util.ArrayList';

// LinkedList: list + deque operations
export class JLinkedList extends JArrayList {
  offer(v) {
    return this.add(v);
  }
  offerLast(v) {
    return this.add(v);
  }
  offerFirst(v) {
    this.addFirst(v);
    return true;
  }
  push(v) {
    this.addFirst(v);
  }
  pop() {
    return this.removeFirst();
  }
  poll() {
    return this.a.length ? this.removeFirst() : null;
  }
  pollFirst() {
    return this.poll();
  }
  pollLast() {
    return this.a.length ? this.removeLast() : null;
  }
  peek() {
    return this.a.length ? this.a[0] : null;
  }
  peekFirst() {
    return this.peek();
  }
  peekLast() {
    return this.a.length ? this.a[this.a.length - 1] : null;
  }
  element() {
    return this.getFirst();
  }
  removeHead() {
    return this.removeFirst();
  }
  descendingIterator() {
    const items = this.a.slice().reverse();
    let i = 0;
    return { hasNext: () => i < items.length, next: () => items[i++], remove() {} };
  }
}
JLinkedList.jname = 'java.util.LinkedList';

export class JStack extends JArrayList {
  push(v) {
    this.add(v);
    return v;
  }
  pop() {
    if (!this.a.length) throw ex('EmptyStackException', null);
    this._mut();
    return this.a.pop();
  }
  peek() {
    if (!this.a.length) throw ex('EmptyStackException', null);
    return this.a[this.a.length - 1];
  }
  empty() {
    return this.a.length === 0;
  }
  search(o) {
    const i = this.lastIndexOf(o);
    return i >= 0 ? this.a.length - i : -1;
  }
}
JStack.jname = 'java.util.Stack';

export class JArrayDeque extends JCollection {
  constructor(arg) {
    super();
    this.a = [];
    this.modCount = 0;
    if (arg && typeof arg === 'object') for (const x of iter(arg)) this.addLast(x);
  }
  _nn(v) {
    if (v === null || v === undefined) throw ex('NullPointerException', null);
  }
  size() {
    return this.a.length;
  }
  addFirst(v) {
    this._nn(v);
    this.modCount++;
    this.a.unshift(v);
  }
  addLast(v) {
    this._nn(v);
    this.modCount++;
    this.a.push(v);
  }
  add(v) {
    this.addLast(v);
    return true;
  }
  offer(v) {
    this.addLast(v);
    return true;
  }
  offerFirst(v) {
    this.addFirst(v);
    return true;
  }
  offerLast(v) {
    this.addLast(v);
    return true;
  }
  push(v) {
    this.addFirst(v);
  }
  pollFirst() {
    if (!this.a.length) return null;
    this.modCount++;
    return this.a.shift();
  }
  pollLast() {
    if (!this.a.length) return null;
    this.modCount++;
    return this.a.pop();
  }
  poll() {
    return this.pollFirst();
  }
  removeFirst() {
    if (!this.a.length) throw ex('NoSuchElementException', null);
    return this.pollFirst();
  }
  removeLast() {
    if (!this.a.length) throw ex('NoSuchElementException', null);
    return this.pollLast();
  }
  removeHead() {
    return this.removeFirst();
  }
  pop() {
    return this.removeFirst();
  }
  peekFirst() {
    return this.a.length ? this.a[0] : null;
  }
  peekLast() {
    return this.a.length ? this.a[this.a.length - 1] : null;
  }
  peek() {
    return this.peekFirst();
  }
  getFirst() {
    if (!this.a.length) throw ex('NoSuchElementException', null);
    return this.a[0];
  }
  getLast() {
    if (!this.a.length) throw ex('NoSuchElementException', null);
    return this.a[this.a.length - 1];
  }
  element() {
    return this.getFirst();
  }
  remove(o) {
    const i = this.a.findIndex((x) => equals(o, x));
    if (i < 0) return false;
    this.modCount++;
    this.a.splice(i, 1);
    return true;
  }
  contains(o) {
    return this.a.some((x) => equals(o, x));
  }
  clear() {
    this.modCount++;
    this.a = [];
  }
  iterator() {
    const d = this;
    let i = 0;
    let last = -1;
    const expected = d.modCount;
    return {
      hasNext: () => i < d.a.length,
      next() {
        if (d.modCount !== expected) throw ex('ConcurrentModificationException', null);
        if (i >= d.a.length) throw ex('NoSuchElementException', null);
        last = i;
        return d.a[i++];
      },
      remove() {
        d.a.splice(last, 1);
        i = last;
      },
    };
  }
  descendingIterator() {
    const items = this.a.slice().reverse();
    let i = 0;
    return { hasNext: () => i < items.length, next: () => items[i++], remove() {} };
  }
}
JArrayDeque.jname = 'java.util.ArrayDeque';

export class JPriorityQueue extends JCollection {
  constructor(a1, a2) {
    super();
    this.q = [];
    this.cmp = null;
    this.modCount = 0;
    if (typeof a1 === 'function') this.cmp = a1;
    else if (typeof a2 === 'function') this.cmp = a2;
    if (typeof a1 === 'number' && a1 < 1) throw ex('IllegalArgumentException', null);
    if (a1 && typeof a1 === 'object') {
      if (a1 instanceof JPriorityQueue) this.cmp = a1.cmp;
      for (const x of iter(a1)) this.offer(x);
    }
  }
  _c(a, b) {
    return this.cmp ? this.cmp(a, b) : compare(a, b);
  }
  size() {
    return this.q.length;
  }
  add(v) {
    return this.offer(v);
  }
  offer(v) {
    if (v === null || v === undefined) throw ex('NullPointerException', null);
    this.modCount++;
    let k = this.q.length;
    this.q.push(v);
    while (k > 0) {
      const parent = (k - 1) >>> 1;
      const e = this.q[parent];
      if (this._c(v, e) >= 0) break;
      this.q[k] = e;
      k = parent;
    }
    this.q[k] = v;
    return true;
  }
  peek() {
    return this.q.length ? this.q[0] : null;
  }
  element() {
    if (!this.q.length) throw ex('NoSuchElementException', null);
    return this.q[0];
  }
  _siftDown(k, x) {
    const n = this.q.length;
    const half = n >>> 1;
    while (k < half) {
      let child = (k << 1) + 1;
      let c = this.q[child];
      const right = child + 1;
      if (right < n && this._c(c, this.q[right]) > 0) c = this.q[(child = right)];
      if (this._c(x, c) <= 0) break;
      this.q[k] = c;
      k = child;
    }
    this.q[k] = x;
  }
  _siftUp(k, x) {
    while (k > 0) {
      const parent = (k - 1) >>> 1;
      const e = this.q[parent];
      if (this._c(x, e) >= 0) break;
      this.q[k] = e;
      k = parent;
    }
    this.q[k] = x;
  }
  poll() {
    if (!this.q.length) return null;
    this.modCount++;
    const result = this.q[0];
    const x = this.q.pop();
    if (this.q.length) this._siftDown(0, x);
    return result;
  }
  removeHead() {
    if (!this.q.length) throw ex('NoSuchElementException', null);
    return this.poll();
  }
  _removeAt(i) {
    this.modCount++;
    const s = this.q.length - 1;
    if (s === i) this.q.pop();
    else {
      const moved = this.q.pop();
      this._siftDown(i, moved);
      if (this.q[i] === moved) this._siftUp(i, moved);
    }
  }
  remove(o) {
    const i = this.q.findIndex((x) => equals(o, x));
    if (i < 0) return false;
    this._removeAt(i);
    return true;
  }
  contains(o) {
    return this.q.some((x) => equals(o, x));
  }
  clear() {
    this.modCount++;
    this.q = [];
  }
  iterator() {
    const pq = this;
    let i = 0;
    let last = -1;
    return {
      hasNext: () => i < pq.q.length,
      next: () => {
        if (i >= pq.q.length) throw ex('NoSuchElementException', null);
        last = i;
        return pq.q[i++];
      },
      remove() {
        pq._removeAt(last);
        i = last;
      },
    };
  }
}
JPriorityQueue.jname = 'java.util.PriorityQueue';

// ---- maps
class Entry {
  constructor(h, k, v, next) {
    this.h = h;
    this.k = k;
    this.v = v;
    this.next = next;
  }
  getKey() {
    return this.k;
  }
  getValue() {
    return this.v;
  }
  setValue(v) {
    const o = this.v;
    this.v = v;
    return o;
  }
  equals(o) {
    return o instanceof Entry && equals(this.k, o.k) && (this.v === null ? o.v === null : equals(this.v, o.v));
  }
  hashCode() {
    return hashCode(this.k) ^ hashCode(this.v);
  }
  toString() {
    return `${str(this.k)}=${str(this.v)}`;
  }
}

const tableSizeFor = (c) => {
  let n = 1;
  while (n < c) n *= 2;
  return Math.min(n, 1 << 30);
};
const spread = (k) => {
  const h = hashCode(k);
  return h ^ (h >>> 16);
};

class JAbstractMap {
  isEmpty() {
    return this.size() === 0;
  }
  get(k) {
    const e = this._node(k);
    return e ? e.v : null;
  }
  containsKey(k) {
    return this._node(k) !== null;
  }
  containsValue(v) {
    for (const e of this._entries()) if (v === null ? e.v === null : equals(v, e.v)) return true;
    return false;
  }
  getOrDefault(k, d) {
    const e = this._node(k);
    return e ? e.v : d;
  }
  putIfAbsent(k, v) {
    const e = this._node(k);
    if (e && e.v !== null) return e.v;
    if (e) {
      e.v = v;
      return null;
    }
    this.put(k, v);
    return null;
  }
  merge(k, v, fn) {
    if (v === null) throw ex('NullPointerException', null);
    const e = this._node(k);
    if (!e || e.v === null) {
      this.put(k, v);
      return v;
    }
    const nv = fn(e.v, v);
    if (nv === null) this.remove(k);
    else e.v = nv;
    return nv;
  }
  computeIfAbsent(k, fn) {
    const e = this._node(k);
    if (e && e.v !== null) return e.v;
    const v = fn(k);
    if (v !== null && v !== undefined) this.put(k, v);
    return v ?? null;
  }
  computeIfPresent(k, fn) {
    const e = this._node(k);
    if (!e || e.v === null) return null;
    const v = fn(k, e.v);
    if (v === null) this.remove(k);
    else e.v = v;
    return v;
  }
  compute(k, fn) {
    const e = this._node(k);
    const v = fn(k, e ? e.v : null);
    if (v === null) {
      if (e) this.remove(k);
      return null;
    }
    if (e) e.v = v;
    else this.put(k, v);
    return v;
  }
  replace(k, v) {
    const e = this._node(k);
    if (!e) return null;
    const o = e.v;
    e.v = v;
    return o;
  }
  putAll(m) {
    for (const e of [...m._entries()]) this.put(e.k, e.v);
  }
  forEach(fn) {
    const mc = this.modCount;
    for (const e of this._entries()) {
      fn(e.k, e.v);
      if (this.modCount !== mc) throw ex('ConcurrentModificationException', null);
    }
  }
  replaceAll(fn) {
    for (const e of this._entries()) e.v = fn(e.k, e.v);
  }
  keySet() {
    return new MapView(this, 'k');
  }
  values() {
    return new MapView(this, 'v');
  }
  entrySet() {
    return new MapView(this, 'e');
  }
  equals(o) {
    if (o === this) return true;
    if (!(o instanceof JAbstractMap) || o.size() !== this.size()) return false;
    for (const e of this._entries()) {
      const oe = o._node(e.k);
      if (!oe || !(e.v === null ? oe.v === null : equals(e.v, oe.v))) return false;
    }
    return true;
  }
  hashCode() {
    let h = 0;
    for (const e of this._entries()) h = (h + e.hashCode()) | 0;
    return h;
  }
  toString() {
    return `{${[...this._entries()].map((e) => `${e.k === this ? '(this Map)' : str(e.k)}=${e.v === this ? '(this Map)' : str(e.v)}`).join(', ')}}`;
  }
}

class MapView extends JCollection {
  constructor(map, kind) {
    super();
    this.map = map;
    this.kind = kind;
  }
  size() {
    return this.map.size();
  }
  _pick(e) {
    return this.kind === 'k' ? e.k : this.kind === 'v' ? e.v : e;
  }
  iterator() {
    const it = this.map._iterator();
    return { hasNext: () => it.hasNext(), next: () => this._pick(it.next()), remove: () => it.remove() };
  }
  contains(o) {
    if (this.kind === 'k') return this.map.containsKey(o);
    if (this.kind === 'v') return this.map.containsValue(o);
    return o instanceof Entry && this.map.containsKey(o.k) && equals(this.map.get(o.k), o.v);
  }
  remove(o) {
    if (this.kind === 'k') {
      if (!this.map.containsKey(o)) return false;
      this.map.remove(o);
      return true;
    }
    return super.removeIf((x) => equals(x, o));
  }
  add() {
    throw ex('UnsupportedOperationException', null);
  }
  clear() {
    this.map.clear();
  }
  equals(o) {
    if (!(o instanceof JCollection)) return false;
    if (o.size() !== this.size()) return false;
    for (const x of iter(o)) if (!this.contains(x)) return false;
    return true;
  }
  hashCode() {
    let h = 0;
    for (const x of iter(this)) h = (h + hashCode(x)) | 0;
    return h;
  }
}

export class JHashMap extends JAbstractMap {
  constructor(arg) {
    super();
    this.table = null;
    this.count = 0;
    this.modCount = 0;
    this.threshold = 0;
    if (typeof arg === 'number') {
      if (arg < 0) throw ex('IllegalArgumentException', `Illegal initial capacity: ${arg}`);
      this.threshold = tableSizeFor(arg);
    } else if (arg instanceof JAbstractMap) {
      const s = arg.size();
      if (s > 0) this.threshold = tableSizeFor(Math.floor(s / 0.75 + 1));
      for (const e of [...arg._entries()]) this.put(e.k, e.v);
    }
  }
  size() {
    return this.count;
  }
  _node(k) {
    if (!this.table) return null;
    const h = spread(k);
    let e = this.table[h & (this.table.length - 1)];
    while (e) {
      if (e.h === h && (e.k === k || equals(k, e.k))) return e;
      e = e.next;
    }
    return null;
  }
  _resize() {
    const old = this.table;
    const oldCap = old ? old.length : 0;
    let newCap;
    if (oldCap > 0) newCap = oldCap * 2;
    else if (this.threshold > 0) newCap = this.threshold;
    else newCap = 16;
    this.threshold = Math.floor(newCap * 0.75);
    const tab = new Array(newCap).fill(null);
    if (old) {
      for (let j = 0; j < oldCap; j++) {
        let e = old[j];
        if (!e) continue;
        let loH = null;
        let loT = null;
        let hiH = null;
        let hiT = null;
        while (e) {
          const nx = e.next;
          e.next = null;
          if ((e.h & oldCap) === 0) {
            if (loT) loT.next = e;
            else loH = e;
            loT = e;
          } else {
            if (hiT) hiT.next = e;
            else hiH = e;
            hiT = e;
          }
          e = nx;
        }
        tab[j] = loH;
        tab[j + oldCap] = hiH;
      }
    }
    this.table = tab;
  }
  put(k, v) {
    if (!this.table || this.table.length === 0) this._resize();
    const h = spread(k);
    const i = h & (this.table.length - 1);
    let p = this.table[i];
    const node = new Entry(h, k, v, null);
    if (!p) this.table[i] = node;
    else {
      let binCount = 0;
      for (;;) {
        if (p.h === h && (p.k === k || equals(k, p.k))) {
          const old = p.v;
          p.v = v;
          this._access?.(p);
          return old;
        }
        if (!p.next) {
          p.next = node;
          if (binCount >= 7 && this.table.length < 64) this._pendingResize = true;
          break;
        }
        p = p.next;
        binCount++;
      }
    }
    this._linkLast?.(node);
    this.modCount++;
    if (++this.count > this.threshold || this._pendingResize) {
      this._pendingResize = false;
      this._resize();
    }
    return null;
  }
  remove(k) {
    if (!this.table) return null;
    const h = spread(k);
    const i = h & (this.table.length - 1);
    let p = this.table[i];
    let prev = null;
    while (p) {
      if (p.h === h && (p.k === k || equals(k, p.k))) {
        if (prev) prev.next = p.next;
        else this.table[i] = p.next;
        this.count--;
        this.modCount++;
        this._unlink?.(p);
        return p.v;
      }
      prev = p;
      p = p.next;
    }
    return null;
  }
  clear() {
    if (this.table) this.table.fill(null);
    this.count = 0;
    this.modCount++;
    this._clearLinks?.();
  }
  *_entries() {
    if (!this.table) return;
    for (const head of this.table) for (let e = head; e; e = e.next) yield e;
  }
  _iterator() {
    const map = this;
    const expected0 = map.modCount;
    let expected = expected0;
    const tab = map.table;
    let idx = 0;
    let nextE = null;
    let current = null;
    const advance = (from) => {
      if (from && from.next) return from.next;
      if (!tab) return null;
      while (idx < tab.length) {
        const e = tab[idx++];
        if (e) return e;
      }
      return null;
    };
    nextE = advance(null);
    return {
      hasNext: () => nextE !== null,
      next() {
        if (map.modCount !== expected) throw ex('ConcurrentModificationException', null);
        if (!nextE) throw ex('NoSuchElementException', null);
        current = nextE;
        nextE = advance(current);
        return current;
      },
      remove() {
        if (!current) throw ex('IllegalStateException', null);
        if (map.modCount !== expected) throw ex('ConcurrentModificationException', null);
        map.remove(current.k);
        current = null;
        expected = map.modCount;
      },
    };
  }
}
JHashMap.jname = 'java.util.HashMap';

export class JLinkedHashMap extends JHashMap {
  constructor(arg) {
    super(typeof arg === 'number' ? arg : undefined);
    this.head = null;
    this.tail = null;
    if (arg instanceof JAbstractMap) for (const e of [...arg._entries()]) this.put(e.k, e.v);
  }
  _linkLast(n) {
    n.before = this.tail;
    n.after = null;
    if (this.tail) this.tail.after = n;
    else this.head = n;
    this.tail = n;
  }
  _unlink(n) {
    if (n.before) n.before.after = n.after;
    else this.head = n.after;
    if (n.after) n.after.before = n.before;
    else this.tail = n.before;
  }
  _clearLinks() {
    this.head = this.tail = null;
  }
  *_entries() {
    for (let e = this.head; e; e = e.after) yield e;
  }
  _iterator() {
    const map = this;
    let nextE = map.head;
    let current = null;
    let expected = map.modCount;
    return {
      hasNext: () => nextE !== null,
      next() {
        if (map.modCount !== expected) throw ex('ConcurrentModificationException', null);
        if (!nextE) throw ex('NoSuchElementException', null);
        current = nextE;
        nextE = nextE.after;
        return current;
      },
      remove() {
        map.remove(current.k);
        current = null;
        expected = map.modCount;
      },
    };
  }
}
JLinkedHashMap.jname = 'java.util.LinkedHashMap';

export class JTreeMap extends JAbstractMap {
  constructor(arg) {
    super();
    this.es = [];
    this.modCount = 0;
    this.cmp = typeof arg === 'function' ? arg : arg instanceof JTreeMap ? arg.cmp : null;
    if (arg instanceof JAbstractMap) for (const e of [...arg._entries()]) this.put(e.k, e.v);
  }
  _c(a, b) {
    return this.cmp ? this.cmp(a, b) : compare(a, b);
  }
  _find(k) {
    let lo = 0;
    let hi = this.es.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      const c = this._c(this.es[mid].k, k);
      if (c < 0) lo = mid + 1;
      else if (c > 0) hi = mid - 1;
      else return { found: true, i: mid };
    }
    return { found: false, i: lo };
  }
  size() {
    return this.es.length;
  }
  _node(k) {
    if (k === null && !this.cmp) throw ex('NullPointerException', null);
    const r = this._find(k);
    return r.found ? this.es[r.i] : null;
  }
  put(k, v) {
    if (k === null && !this.cmp) throw ex('NullPointerException', null);
    const r = this._find(k);
    if (r.found) {
      const o = this.es[r.i].v;
      this.es[r.i].v = v;
      return o;
    }
    this.es.splice(r.i, 0, new Entry(0, k, v, null));
    this.modCount++;
    return null;
  }
  remove(k) {
    const r = this._find(k);
    if (!r.found) return null;
    this.modCount++;
    return this.es.splice(r.i, 1)[0].v;
  }
  clear() {
    this.es = [];
    this.modCount++;
  }
  *_entries() {
    yield* this.es;
  }
  _iterator() {
    const m = this;
    let i = 0;
    let cur = null;
    let expected = m.modCount;
    return {
      hasNext: () => i < m.es.length,
      next() {
        if (m.modCount !== expected) throw ex('ConcurrentModificationException', null);
        if (i >= m.es.length) throw ex('NoSuchElementException', null);
        cur = m.es[i++];
        return cur;
      },
      remove() {
        m.remove(cur.k);
        i--;
        expected = m.modCount;
      },
    };
  }
  _nav(k, kind) {
    const r = this._find(k);
    let i;
    if (kind === 'floor') i = r.found ? r.i : r.i - 1;
    else if (kind === 'ceiling') i = r.i;
    else if (kind === 'lower') i = r.i - 1;
    else i = r.found ? r.i + 1 : r.i; // higher
    return i >= 0 && i < this.es.length ? this.es[i] : null;
  }
  firstEntry() {
    return this.es[0] || null;
  }
  lastEntry() {
    return this.es[this.es.length - 1] || null;
  }
  firstKey() {
    if (!this.es.length) throw ex('NoSuchElementException', null);
    return this.es[0].k;
  }
  lastKey() {
    if (!this.es.length) throw ex('NoSuchElementException', null);
    return this.es[this.es.length - 1].k;
  }
  pollFirstEntry() {
    this.modCount++;
    return this.es.shift() || null;
  }
  pollLastEntry() {
    this.modCount++;
    return this.es.pop() || null;
  }
  floorEntry(k) {
    return this._nav(k, 'floor');
  }
  ceilingEntry(k) {
    return this._nav(k, 'ceiling');
  }
  lowerEntry(k) {
    return this._nav(k, 'lower');
  }
  higherEntry(k) {
    return this._nav(k, 'higher');
  }
  floorKey(k) {
    return this._nav(k, 'floor')?.k ?? null;
  }
  ceilingKey(k) {
    return this._nav(k, 'ceiling')?.k ?? null;
  }
  lowerKey(k) {
    return this._nav(k, 'lower')?.k ?? null;
  }
  higherKey(k) {
    return this._nav(k, 'higher')?.k ?? null;
  }
  _sub(pred) {
    const m = new JTreeMap(this.cmp);
    m.es = this.es.filter((e) => pred(e.k)).map((e) => new Entry(0, e.k, e.v, null));
    return m;
  }
  headMap(to, incl = false) {
    return this._sub((k) => (incl ? this._c(k, to) <= 0 : this._c(k, to) < 0));
  }
  tailMap(from, incl = true) {
    return this._sub((k) => (incl ? this._c(k, from) >= 0 : this._c(k, from) > 0));
  }
  subMap(from, a, b, c) {
    const [fi, to, ti] = typeof a === 'boolean' ? [a, b, c] : [true, a, false];
    return this._sub((k) => (fi ? this._c(k, from) >= 0 : this._c(k, from) > 0) && (ti ? this._c(k, to) <= 0 : this._c(k, to) < 0));
  }
  descendingMap() {
    const base = this.cmp || compare;
    const m = new JTreeMap((x, y) => base(y, x));
    m.es = this.es.slice().reverse().map((e) => new Entry(0, e.k, e.v, null));
    return m;
  }
  navigableKeySet() {
    return this.keySet();
  }
  descendingKeySet() {
    return this.descendingMap().keySet();
  }
}
JTreeMap.jname = 'java.util.TreeMap';

// ---- sets (backed by maps, like Java)
const PRESENT = true;
class JAbstractSet extends JCollection {
  size() {
    return this.m.size();
  }
  add(v) {
    return this.m.put(v, PRESENT) === null;
  }
  remove(o) {
    return this.m.remove(o) !== null;
  }
  contains(o) {
    return this.m.containsKey(o);
  }
  clear() {
    this.m.clear();
  }
  iterator() {
    const it = this.m._iterator();
    return { hasNext: () => it.hasNext(), next: () => it.next().k, remove: () => it.remove() };
  }
  equals(o) {
    if (o === this) return true;
    if (!(o instanceof JCollection) || o.size() !== this.size()) return false;
    for (const x of iter(o)) if (!this.contains(x)) return false;
    return true;
  }
  hashCode() {
    let h = 0;
    for (const x of iter(this)) if (x !== null) h = (h + hashCode(x)) | 0;
    return h;
  }
}

export class JHashSet extends JAbstractSet {
  constructor(arg) {
    super();
    if (arg && typeof arg === 'object') {
      const n = arg.size ? arg.size() : arg.length;
      this.m = new JHashMap(Math.max(Math.floor(n / 0.75) + 1, 16));
      for (const x of iter(arg)) this.add(x);
    } else this.m = new JHashMap(typeof arg === 'number' ? arg : undefined);
  }
}
JHashSet.jname = 'java.util.HashSet';

export class JLinkedHashSet extends JAbstractSet {
  constructor(arg) {
    super();
    this.m = new JLinkedHashMap(typeof arg === 'number' ? arg : undefined);
    if (arg && typeof arg === 'object') for (const x of iter(arg)) this.add(x);
  }
}
JLinkedHashSet.jname = 'java.util.LinkedHashSet';

export class JTreeSet extends JAbstractSet {
  constructor(arg) {
    super();
    this.m = new JTreeMap(typeof arg === 'function' ? arg : arg instanceof JTreeSet ? arg.m.cmp : undefined);
    if (arg && typeof arg === 'object') for (const x of iter(arg)) this.add(x);
  }
  first() {
    return this.m.firstKey();
  }
  last() {
    return this.m.lastKey();
  }
  floor(k) {
    return this.m.floorKey(k);
  }
  ceiling(k) {
    return this.m.ceilingKey(k);
  }
  lower(k) {
    return this.m.lowerKey(k);
  }
  higher(k) {
    return this.m.higherKey(k);
  }
  pollFirst() {
    return this.m.pollFirstEntry()?.k ?? null;
  }
  pollLast() {
    return this.m.pollLastEntry()?.k ?? null;
  }
  _from(map) {
    const s = new JTreeSet(map.cmp);
    s.m = map;
    return s;
  }
  headSet(to, incl = false) {
    return this._from(this.m.headMap(to, incl));
  }
  tailSet(from, incl = true) {
    return this._from(this.m.tailMap(from, incl));
  }
  subSet(from, a, b, c) {
    return this._from(this.m.subMap(from, a, b, c));
  }
  descendingSet() {
    return this._from(this.m.descendingMap());
  }
  descendingIterator() {
    return this.descendingSet().iterator();
  }
}
JTreeSet.jname = 'java.util.TreeSet';

// ---------------------------------------------------------------- StringBuilder
export class JStringBuilder {
  constructor(init) {
    this.s = typeof init === 'number' || init === undefined ? '' : S(init);
  }
  append(x, start, end) {
    if (start !== undefined) this.s += S(x).slice(start, end);
    else this.s += x;
    return this;
  }
  insert(i, x) {
    if (i < 0 || i > this.s.length) throw ex('StringIndexOutOfBoundsException', `offset ${i}, length ${this.s.length}`);
    this.s = this.s.slice(0, i) + x + this.s.slice(i);
    return this;
  }
  reverse() {
    this.s = [...this.s].reverse().join('');
    return this;
  }
  charAt(i) {
    if (i < 0 || i >= this.s.length) throw ex('StringIndexOutOfBoundsException', `index ${i},length ${this.s.length}`);
    return this.s[i];
  }
  setCharAt(i, c) {
    if (i < 0 || i >= this.s.length) throw ex('StringIndexOutOfBoundsException', `index ${i},length ${this.s.length}`);
    this.s = this.s.slice(0, i) + c + this.s.slice(i + 1);
  }
  deleteCharAt(i) {
    if (i < 0 || i >= this.s.length) throw ex('StringIndexOutOfBoundsException', `index ${i},length ${this.s.length}`);
    this.s = this.s.slice(0, i) + this.s.slice(i + 1);
    return this;
  }
  delete(a, b) {
    if (a < 0 || a > b) throw ex('StringIndexOutOfBoundsException', `start ${a}, end ${b}, length ${this.s.length}`);
    this.s = this.s.slice(0, a) + this.s.slice(Math.min(b, this.s.length));
    return this;
  }
  replace(a, b, x) {
    this.s = this.s.slice(0, a) + S(x) + this.s.slice(Math.min(b, this.s.length));
    return this;
  }
  length() {
    return this.s.length;
  }
  setLength(n) {
    this.s = n <= this.s.length ? this.s.slice(0, n) : this.s + '\u0000'.repeat(n - this.s.length);
  }
  isEmpty() {
    return this.s.length === 0;
  }
  indexOf(x, from = 0) {
    return this.s.indexOf(S(x), from);
  }
  lastIndexOf(x) {
    return this.s.lastIndexOf(S(x));
  }
  substring(a, b) {
    return strOps.substring(this.s, a, b);
  }
  compareTo(o) {
    return strCompare(this.s, o.s);
  }
  toString() {
    // eslint-disable-next-line no-new-wrappers
    return new String(this.s);
  }
}
JStringBuilder.jname = 'java.lang.StringBuilder';

// ---------------------------------------------------------------- String methods
const sioobe = (i, n) => ex('StringIndexOutOfBoundsException', `Index ${i} out of bounds for length ${n}`);
// eslint-disable-next-line no-new-wrappers
const newStr = (s) => new String(s);

export const strOps = {
  length: (s) => S(s).length,
  charAt(s, i) {
    s = S(s);
    if (i < 0 || i >= s.length) throw sioobe(i, s.length);
    return s[i];
  },
  substring(s, a, b) {
    s = S(s);
    const end = b === undefined ? s.length : b;
    if (a < 0 || end > s.length || a > end) throw ex('StringIndexOutOfBoundsException', `begin ${a}, end ${end}, length ${s.length}`);
    if (a === 0 && end === s.length) return s;
    return newStr(s.slice(a, end));
  },
  indexOf: (s, x, from = 0) => S(s).indexOf(S(x), Math.max(0, from)),
  lastIndexOf: (s, x, from) => (from === undefined ? S(s).lastIndexOf(S(x)) : from < 0 ? -1 : S(s).lastIndexOf(S(x), from)),
  contains: (s, x) => S(s).includes(S(x)),
  startsWith: (s, x, off = 0) => S(s).startsWith(S(x), off),
  endsWith: (s, x) => S(s).endsWith(S(x)),
  equals: (s, o) => isStr(o) && S(s) === S(o),
  equalsIgnoreCase: (s, o) => o !== null && isStr(o) && S(s).toLowerCase() === S(o).toLowerCase(),
  compareTo: (s, o) => strCompare(s, o),
  compareToIgnoreCase: (s, o) => strCompare(S(s).toLowerCase(), S(o).toLowerCase()),
  isEmpty: (s) => S(s).length === 0,
  isBlank: (s) => S(s).trim().length === 0,
  toCharArray: (s) => tag([...S(s)], 'C'),
  chars: () => {
    throw ex('UnsupportedOperationException', 'streams are not supported by the in-browser runner; use loops');
  },
  toLowerCase: (s) => {
    const r = S(s).toLowerCase();
    return r === S(s) ? s : newStr(r);
  },
  toUpperCase: (s) => {
    const r = S(s).toUpperCase();
    return r === S(s) ? s : newStr(r);
  },
  trim: (s) => {
    const r = S(s).replace(/^[\u0000- ]+|[\u0000- ]+$/g, '');
    return r === S(s) ? s : newStr(r);
  },
  strip: (s) => S(s).trim(),
  split(s, re, limit = 0) {
    s = S(s);
    const rx = new RegExp(javaRegex(S(re)), 'g');
    const parts = [];
    let last = 0;
    let m;
    if (s.length === 0) return tag([''], 'Ljava.lang.String;');
    while ((m = rx.exec(s)) !== null) {
      if (m[0].length === 0) {
        if (m.index >= s.length) break;
        if (m.index === 0) {
          rx.lastIndex++;
          continue;
        }
      }
      if (limit > 0 && parts.length === limit - 1) break;
      if (!(m.index === 0 && m[0].length > 0 && last === 0 && parts.length === 0 && false)) {
        if (!(m.index === 0 && m[0].length > 0)) parts.push(s.slice(last, m.index));
        else if (m.index === 0) parts.push('');
      }
      last = m.index + m[0].length;
      if (m[0].length === 0) rx.lastIndex++;
    }
    parts.push(s.slice(last));
    if (limit === 0) while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
    if (parts.length > 1 && parts[0] === '' && /^/.test('') && s.length > 0) {
      // Java keeps a leading empty string only when there is a positive-width match at index 0
      const first = new RegExp(javaRegex(S(re))).exec(s);
      if (!(first && first.index === 0 && first[0].length > 0)) parts.shift();
    }
    if (limit === 0 && parts.length === 1 && parts[0] === '' && s.length > 0) return tag([], 'Ljava.lang.String;');
    return tag(parts, 'Ljava.lang.String;');
  },
  replace(s, a, b) {
    return newStr(S(s).split(S(a)).join(S(b)));
  },
  replaceAll: (s, re, rep) => newStr(S(s).replace(new RegExp(javaRegex(S(re)), 'g'), S(rep).replace(/\$(\d)/g, '$$$1'))),
  replaceFirst: (s, re, rep) => newStr(S(s).replace(new RegExp(javaRegex(S(re))), S(rep))),
  matches: (s, re) => new RegExp(`^(?:${javaRegex(S(re))})$`).test(S(s)),
  concat: (s, o) => newStr(S(s) + S(o)),
  repeat(s, n) {
    if (n < 0) throw ex('IllegalArgumentException', `count is negative: ${n}`);
    return newStr(S(s).repeat(n));
  },
  hashCode: (s) => stringHash(s),
  intern: (s) => S(s),
  toString: (s) => s,
  charsEqual: (a, b) => S(a) === S(b),
};

function javaRegex(re) {
  // Java and JS regex syntax overlap for the patterns used in practice.
  return re.replace(/\\p\{Alpha\}/g, '[A-Za-z]').replace(/\\p\{Punct\}/g, '[!-/:-@\\[-`{-~]').replace(/\\p\{Alnum\}/g, '[A-Za-z0-9]');
}

// ---------------------------------------------------------------- formatting (String.format / printf)
// Java's %.Nf rounds the shortest decimal representation HALF_UP (2.675 -> 2.68).
function toFixedJava(x, dp) {
  if (!Number.isFinite(x)) return Number.isNaN(x) ? 'NaN' : 'Infinity';
  const [mant, exp] = Math.abs(x).toExponential().split('e');
  let digits = mant.replace('.', '');
  let intLen = Number(exp) + 1;
  if (intLen <= 0) {
    digits = '0'.repeat(1 - intLen) + digits;
    intLen = 1;
  }
  if (digits.length < intLen + dp + 1) digits = digits.padEnd(intLen + dp + 1, '0');
  let keep = digits.slice(0, intLen + dp);
  if (digits[intLen + dp] >= '5') {
    const inc = (BigInt(keep) + 1n).toString().padStart(keep.length, '0');
    if (inc.length > keep.length) intLen++;
    keep = inc;
  }
  const ip = keep.slice(0, intLen).replace(/^0+(?=\d)/, '');
  return dp > 0 ? `${ip}.${keep.slice(intLen)}` : ip;
}

export function format(fmt, args) {
  fmt = S(fmt);
  let ai = 0;
  return fmt.replace(/%(\d+\$)?([-#+ 0,(]*)(\d+)?(\.\d+)?([a-zA-Z%])/g, (m, pos, flags, width, prec, conv) => {
    if (conv === 'n') return '\n';
    if (conv === '%') return '%';
    const arg = pos ? args[parseInt(pos, 10) - 1] : args[ai++];
    let s;
    const p = prec ? parseInt(prec.slice(1), 10) : undefined;
    const unwrap = (a) => (a instanceof JDouble ? a.v : a);
    switch (conv) {
      case 'd': {
        const v = unwrap(arg);
        if (typeof v !== 'number' && typeof v !== 'bigint') throw ex('IllegalFormatConversionException', `d != ${className(arg)}`);
        let digits = String(v < 0 ? -v : v);
        if (flags.includes(',')) digits = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        s = (v < 0 ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '') + digits;
        break;
      }
      case 'f':
      case 'e':
      case 'E': {
        const v = Number(unwrap(arg));
        const dp = p === undefined ? 6 : p;
        if (conv === 'f') {
          let body = toFixedJava(v, dp);
          if (flags.includes(',')) {
            const [i, f] = body.split('.');
            body = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f !== undefined ? '.' + f : '');
          }
          s = (v < 0 || Object.is(v, -0) ? '-' : flags.includes('+') ? '+' : '') + body;
        } else {
          const [mm, ee] = Math.abs(v).toExponential(dp).split('e');
          const en = Number(ee);
          s = (v < 0 ? '-' : '') + mm + 'e' + (en < 0 ? '-' : '+') + String(Math.abs(en)).padStart(2, '0');
          if (conv === 'E') s = s.toUpperCase();
        }
        break;
      }
      case 's':
      case 'S':
        s = str(arg);
        if (p !== undefined) s = s.slice(0, p);
        if (conv === 'S') s = s.toUpperCase();
        break;
      case 'c':
        s = typeof arg === 'number' ? String.fromCharCode(arg) : str(arg);
        break;
      case 'b':
      case 'B':
        s = arg === null ? 'false' : typeof arg === 'boolean' ? String(arg) : 'true';
        break;
      case 'x':
      case 'X':
        s = typeof arg === 'bigint' ? BigInt.asUintN(64, arg).toString(16) : (arg >>> 0).toString(16);
        if (conv === 'X') s = s.toUpperCase();
        break;
      case 'o':
        s = typeof arg === 'bigint' ? BigInt.asUintN(64, arg).toString(8) : (arg >>> 0).toString(8);
        break;
      default:
        throw ex('UnknownFormatConversionException', `Conversion = '${conv}'`);
    }
    if (width) {
      const w = parseInt(width, 10);
      if (s.length < w) {
        if (flags.includes('-')) s = s.padEnd(w);
        else if (flags.includes('0') && /[dfeExX]/.test(conv)) {
          const neg = s[0] === '-' || s[0] === '+';
          s = (neg ? s[0] : '') + s.slice(neg ? 1 : 0).padStart(w - (neg ? 1 : 0), '0');
        } else s = s.padStart(w);
      }
    }
    return s;
  });
}

// ---------------------------------------------------------------- static library
const sortRange = (a, from, to, cmp) => {
  if (from < 0 || to > a.length || from > to) throw ex('ArrayIndexOutOfBoundsException', `Array index out of range: ${to}`);
  const part = a.slice(from, to).sort(cmp);
  for (let i = 0; i < part.length; i++) a[from + i] = part[i];
};
const primCmp = (code) => (code === 'D' || code === 'F' ? doubleCompare : compare);

export const Arrays = {
  toString: aStr,
  deepToString: deepStr,
  sort(a, b, c, d) {
    if (a === null) throw ex('NullPointerException', null);
    const code = a.$t || 'L';
    if (typeof b === 'number') sortRange(a, b, c, typeof d === 'function' ? d : primCmp(code));
    else if (typeof b === 'function') a.sort(b);
    else a.sort(code.length === 1 ? primCmp(code) : compare);
  },
  fill(a, x, y, z) {
    if (z !== undefined) {
      if (x < 0 || y > a.length || x > y) throw ex('ArrayIndexOutOfBoundsException', `Array index out of range: ${y}`);
      a.fill(z, x, y);
    } else a.fill(x);
  },
  copyOf(a, n) {
    if (n < 0) throw ex('NegativeArraySizeException', String(n));
    const d = DEFAULTS[a.$t];
    const r = a.slice(0, n);
    while (r.length < n) r.push(d === undefined ? null : d);
    return tag(r, a.$t);
  },
  copyOfRange(a, from, to) {
    if (from < 0 || from > a.length) throw ex('ArrayIndexOutOfBoundsException', `Array index out of range: ${from}`);
    if (from > to) throw ex('IllegalArgumentException', `${from} > ${to}`);
    const d = DEFAULTS[a.$t];
    const r = a.slice(from, to);
    while (r.length < to - from) r.push(d === undefined ? null : d);
    return tag(r, a.$t);
  },
  equals(a, b) {
    if (a === b) return true;
    if (a === null || b === null || a.length !== b.length) return false;
    return a.every((x, i) => x === b[i] || equals(x, b[i]));
  },
  deepEquals(a, b) {
    if (a === b) return true;
    if (a === null || b === null || a.length !== b.length) return false;
    return a.every((x, i) => (Array.isArray(x) ? Arrays.deepEquals(x, b[i]) : x === b[i] || equals(x, b[i])));
  },
  hashCode(a) {
    if (a === null) return 0;
    let h = 1;
    for (const x of a) h = (Math.imul(31, h) + (a.$t === 'D' ? doubleHash(x) : hashCode(x))) | 0;
    return h;
  },
  binarySearch(a, b, c, d) {
    let lo = 0;
    let hi = a.length - 1;
    let key = b;
    let cmp = primCmp(a.$t);
    if (d !== undefined || (typeof c === 'number' && typeof b === 'number' && arguments.length === 4)) {
      lo = b;
      hi = c - 1;
      key = d;
    } else if (typeof c === 'function') cmp = c;
    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      const r = cmp(a[mid], key);
      if (r < 0) lo = mid + 1;
      else if (r > 0) hi = mid - 1;
      else return mid;
    }
    return -(lo + 1);
  },
  asList(...xs) {
    const l = new JArrayList();
    l.a = xs.length === 1 && Array.isArray(xs[0]) && xs[0].$t && xs[0].$t.length > 1 ? xs[0] : xs;
    l.fixed = true;
    return l;
  },
  stream() {
    throw ex('UnsupportedOperationException', 'streams are not supported by the in-browser runner; use loops');
  },
  clone: cloneArr,
};

function immutableList(xs) {
  for (const x of xs) if (x === null || x === undefined) throw ex('NullPointerException', null);
  const l = new JArrayList();
  l.a = xs;
  l.immutable = true;
  return l;
}

export const Collections = {
  sort(list, cmp) {
    list.sort(cmp || null);
  },
  reverse(list) {
    list.modCount++;
    list.a.reverse();
  },
  swap(list, i, j) {
    checkIndex(i, list.size());
    checkIndex(j, list.size());
    const t = list.a[i];
    list.a[i] = list.a[j];
    list.a[j] = t;
  },
  max(c, cmp) {
    let best;
    let first = true;
    for (const x of iter(c)) {
      if (first || (cmp ? cmp(x, best) : compare(x, best)) > 0) best = x;
      first = false;
    }
    if (first) throw ex('NoSuchElementException', null);
    return best;
  },
  min(c, cmp) {
    let best;
    let first = true;
    for (const x of iter(c)) {
      if (first || (cmp ? cmp(x, best) : compare(x, best)) < 0) best = x;
      first = false;
    }
    if (first) throw ex('NoSuchElementException', null);
    return best;
  },
  frequency(c, o) {
    let n = 0;
    for (const x of iter(c)) if (o === null ? x === null : equals(o, x)) n++;
    return n;
  },
  emptyList: () => immutableList([]),
  emptySet: () => new JHashSet(),
  emptyMap: () => new JHashMap(),
  singletonList: (x) => immutableList([x]),
  nCopies(n, x) {
    const l = new JArrayList();
    l.a = new Array(n).fill(x);
    l.immutable = true;
    return l;
  },
  unmodifiableList: (l) => {
    const r = new JArrayList(l);
    r.immutable = true;
    return r;
  },
  unmodifiableSet: (s) => s,
  unmodifiableMap: (m) => m,
  reverseOrder: (cmp) => (cmp ? (a, b) => cmp(b, a) : (a, b) => compare(b, a)),
  addAll(c, ...xs) {
    let ch = false;
    for (const x of xs) if (c.add(x)) ch = true;
    return ch;
  },
  shuffle(list) {
    for (let i = list.a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list.a[i], list.a[j]] = [list.a[j], list.a[i]];
    }
  },
};

export const ListS = { of: (...xs) => immutableList(xs), copyOf: (c) => immutableList([...iter(c)]) };
export const SetS = {
  of(...xs) {
    const s = new JHashSet();
    for (const x of xs) {
      if (x === null) throw ex('NullPointerException', null);
      if (!s.add(x)) throw ex('IllegalArgumentException', `duplicate element: ${str(x)}`);
    }
    return s;
  },
  copyOf: (c) => new JHashSet(c),
};
export const MapS = {
  of(...kv) {
    const m = new JHashMap();
    for (let i = 0; i < kv.length; i += 2) m.put(kv[i], kv[i + 1]);
    return m;
  },
  entry: (k, v) => new Entry(0, k, v, null),
  copyOf: (m) => new JHashMap(m),
};

const checkAdd = (r) => {
  if (r > 2147483647 || r < -2147483648) throw ex('ArithmeticException', 'integer overflow');
  return r;
};
const checkAddL = (r) => {
  if (r !== BigInt.asIntN(64, r)) throw ex('ArithmeticException', 'long overflow');
  return r;
};

export const MathS = {
  abs: (x) => Math.abs(x) | 0,
  absL: (x) => BigInt.asIntN(64, x < 0n ? -x : x),
  absD: (x) => Math.abs(x),
  max: (a, b) => (a > b ? a : b),
  min: (a, b) => (a < b ? a : b),
  maxD: (a, b) => (Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.max(a, b)),
  minD: (a, b) => (Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.min(a, b)),
  round: (d) => d2l(Math.floor(d + 0.5)),
  roundF: (d) => d2i(Math.floor(d + 0.5)),
  floorDiv(a, b) {
    if (b === 0) throw ex('ArithmeticException', '/ by zero');
    return Math.floor(a / b) | 0;
  },
  floorMod(a, b) {
    if (b === 0) throw ex('ArithmeticException', '/ by zero');
    return (((a % b) + b) % b) | 0;
  },
  floorDivL(a, b) {
    if (b === 0n) throw ex('ArithmeticException', '/ by zero');
    const q = a / b;
    return (a % b !== 0n && (a < 0n) !== (b < 0n)) ? q - 1n : q;
  },
  floorModL(a, b) {
    if (b === 0n) throw ex('ArithmeticException', '/ by zero');
    return ((a % b) + b) % b;
  },
  addExact: (a, b) => checkAdd(a + b),
  subtractExact: (a, b) => checkAdd(a - b),
  multiplyExact: (a, b) => checkAdd(a * b),
  addExactL: (a, b) => checkAddL(a + b),
  subtractExactL: (a, b) => checkAddL(a - b),
  multiplyExactL: (a, b) => checkAddL(a * b),
  toIntExact(v) {
    if (v !== BigInt.asIntN(32, v)) throw ex('ArithmeticException', 'integer overflow');
    return Number(v);
  },
  signum: (d) => (d > 0 ? 1 : d < 0 ? -1 : d),
};

const parseIntJ = (s, radix = 10) => {
  const t = s === null ? null : S(s);
  const re = radix === 10 ? /^[+-]?\d+$/ : radix === 2 ? /^[+-]?[01]+$/ : radix === 16 ? /^[+-]?[0-9a-fA-F]+$/ : radix === 8 ? /^[+-]?[0-7]+$/ : /^[+-]?[0-9a-zA-Z]+$/;
  if (t === null || !re.test(t)) throw ex('NumberFormatException', t === null ? 'Cannot parse null string: null' : `For input string: "${t}"${radix !== 10 ? ` under radix ${radix}` : ''}`);
  const v = parseInt(t, radix);
  if (v > 2147483647 || v < -2147483648) throw ex('NumberFormatException', `For input string: "${t}"${radix !== 10 ? ` under radix ${radix}` : ''}`);
  return v;
};

export const IntegerS = {
  MAX_VALUE: 2147483647,
  MIN_VALUE: -2147483648,
  parseInt: parseIntJ,
  valueOf: (x, r) => (isStr(x) ? parseIntJ(x, r) : x),
  toString: (x, radix) => (radix ? x.toString(radix) : String(x)),
  toBinaryString: (x) => (x >>> 0).toString(2),
  toHexString: (x) => (x >>> 0).toString(16),
  toOctalString: (x) => (x >>> 0).toString(8),
  bitCount(x) {
    x >>>= 0;
    let c = 0;
    while (x) {
      x &= x - 1;
      c++;
    }
    return c;
  },
  compare: (a, b) => (a < b ? -1 : a > b ? 1 : 0),
  signum: (x) => (x > 0 ? 1 : x < 0 ? -1 : 0),
  sum: (a, b) => (a + b) | 0,
  max: Math.max,
  min: Math.min,
  highestOneBit: (x) => (x === 0 ? 0 : (1 << (31 - Math.clz32(x))) | 0),
  lowestOneBit: (x) => x & -x,
  numberOfLeadingZeros: (x) => Math.clz32(x),
  numberOfTrailingZeros: (x) => (x === 0 ? 32 : 31 - Math.clz32(x & -x)),
  reverse(x) {
    let r = 0;
    for (let i = 0; i < 32; i++) {
      r = (r << 1) | (x & 1);
      x >>>= 1;
    }
    return r | 0;
  },
  hashCode: (x) => x,
};

export const LongS = {
  MAX_VALUE: 9223372036854775807n,
  MIN_VALUE: -9223372036854775808n,
  parseLong(s) {
    const t = S(s);
    if (!/^[+-]?\d+$/.test(t)) throw ex('NumberFormatException', `For input string: "${t}"`);
    const v = BigInt(t);
    if (v !== BigInt.asIntN(64, v)) throw ex('NumberFormatException', `For input string: "${t}"`);
    return v;
  },
  valueOf: (x) => (isStr(x) ? LongS.parseLong(x) : x),
  toString: (x) => String(x),
  toBinaryString: (x) => BigInt.asUintN(64, x).toString(2),
  toHexString: (x) => BigInt.asUintN(64, x).toString(16),
  bitCount(x) {
    let v = BigInt.asUintN(64, x);
    let c = 0;
    while (v) {
      v &= v - 1n;
      c++;
    }
    return c;
  },
  compare: (a, b) => (a < b ? -1 : a > b ? 1 : 0),
  signum: (x) => (x > 0n ? 1 : x < 0n ? -1 : 0),
  sum: (a, b) => BigInt.asIntN(64, a + b),
  max: (a, b) => (a > b ? a : b),
  min: (a, b) => (a < b ? a : b),
  numberOfTrailingZeros(x) {
    if (x === 0n) return 64;
    let v = BigInt.asUintN(64, x);
    let n = 0;
    while (!(v & 1n)) {
      v >>= 1n;
      n++;
    }
    return n;
  },
  hashCode: (x) => hashCode(x),
};

export const DoubleS = {
  MAX_VALUE: Number.MAX_VALUE,
  MIN_VALUE: Number.MIN_VALUE,
  POSITIVE_INFINITY: Infinity,
  NEGATIVE_INFINITY: -Infinity,
  NaN,
  parseDouble(s) {
    const t = S(s).trim();
    if (!/^[+-]?(NaN|Infinity|(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[dDfF]?)$/.test(t)) throw ex('NumberFormatException', `For input string: "${S(s)}"`);
    return parseFloat(t);
  },
  valueOf: (x) => new JDouble(isStr(x) ? DoubleS.parseDouble(x) : x),
  compare: doubleCompare,
  isNaN: Number.isNaN,
  isInfinite: (x) => x === Infinity || x === -Infinity,
  toString: dstr,
  max: Math.max,
  min: Math.min,
  sum: (a, b) => a + b,
};

const isLetter = (c) => /\p{L}/u.test(c);
const isDigit = (c) => /\p{Nd}/u.test(c);
export const CharacterS = {
  MIN_VALUE: '\u0000',
  MAX_VALUE: '￿',
  isDigit,
  isLetter,
  isLetterOrDigit: (c) => isLetter(c) || isDigit(c),
  isAlphabetic: isLetter,
  isUpperCase: (c) => /\p{Lu}/u.test(c),
  isLowerCase: (c) => /\p{Ll}/u.test(c),
  isWhitespace: (c) => /[\t\n\u000b\f\r\u001c-\u001f ]/.test(c) || (/\s/.test(c) && c !== ' '),
  isSpaceChar: (c) => /\s/.test(c),
  toLowerCase: (c) => c.toLowerCase(),
  toUpperCase: (c) => c.toUpperCase(),
  getNumericValue(c) {
    if (/[0-9]/.test(c)) return c.charCodeAt(0) - 48;
    if (/[a-z]/i.test(c)) return c.toLowerCase().charCodeAt(0) - 87;
    return -1;
  },
  digit(c, radix) {
    const v = CharacterS.getNumericValue(c);
    return v >= 0 && v < radix ? v : -1;
  },
  forDigit: (d, radix) => (d >= 0 && d < radix ? d.toString(radix) : '\u0000'),
  valueOf: (c) => c,
  toString: (c) => c,
  compare: (a, b) => a.charCodeAt(0) - b.charCodeAt(0),
  toChars: (n) => tag([String.fromCharCode(n)], 'C'),
};

export const BooleanS = {
  parseBoolean: (s) => s !== null && S(s).toLowerCase() === 'true',
  valueOf: (x) => (isStr(x) ? S(x).toLowerCase() === 'true' : x),
  toString: (b) => String(b),
  compare: (a, b) => (a === b ? 0 : a ? 1 : -1),
  TRUE: true,
  FALSE: false,
  logicalAnd: (a, b) => a && b,
  logicalOr: (a, b) => a || b,
  logicalXor: (a, b) => a !== b,
};

export const StringS = {
  valueOf: (x) => (Array.isArray(x) && x.$t === 'C' ? newStr(x.join('')) : str(x)),
  valueOfChars: (a, off, n) => newStr(a.slice(off, off + n).join('')),
  join(sep, ...xs) {
    const items = xs.length === 1 && xs[0] && typeof xs[0] === 'object' && !isStr(xs[0]) ? [...iter(xs[0])] : xs;
    return newStr(items.map(str).join(S(sep)));
  },
  format: (f, ...args) => newStr(format(f, args)),
  copyValueOf: (a) => newStr(a.join('')),
  CASE_INSENSITIVE_ORDER: (a, b) => strCompare(S(a).toLowerCase(), S(b).toLowerCase()),
};

export const ObjectsS = {
  equals: (a, b) => (a === null || a === undefined ? b === null || b === undefined : equals(a, b)),
  hash: (...xs) => {
    let h = 1;
    for (const x of xs) h = (Math.imul(31, h) + hashCode(x)) | 0;
    return h;
  },
  hashCode: (x) => hashCode(x),
  isNull: (x) => x === null,
  nonNull: (x) => x !== null,
  requireNonNull(x, msg) {
    if (x === null || x === undefined) throw ex('NullPointerException', msg === undefined ? null : S(msg));
    return x;
  },
  toString: (x, d) => (x === null && d !== undefined ? d : str(x)),
};

export const ComparatorS = {
  naturalOrder: () => compare,
  reverseOrder: () => (a, b) => compare(b, a),
  comparing: (key, cmp) => (a, b) => (cmp ? cmp(key(a), key(b)) : compare(key(a), key(b))),
  comparingInt: (key) => (a, b) => compare(key(a), key(b)),
  comparingLong: (key) => (a, b) => compare(key(a), key(b)),
  comparingDouble: (key) => (a, b) => doubleCompare(key(a), key(b)),
  reversed: (c) => (a, b) => c(b, a),
  thenComparing(c, key, cmp2) {
    const second = cmp2 ? (a, b) => cmp2(key(a), key(b)) : key.length === 2 ? key : (a, b) => compare(key(a), key(b));
    return (a, b) => c(a, b) || second(a, b);
  },
  thenComparingInt: (c, key) => (a, b) => c(a, b) || compare(key(a), key(b)),
};

// ---------------------------------------------------------------- Scanner
export class JScanner {
  constructor() {
    this.s = rt.stdin || '';
    this.p = 0;
  }
  _skipWs() {
    while (this.p < this.s.length && /\s/.test(this.s[this.p])) this.p++;
  }
  hasNext() {
    this._skipWs();
    return this.p < this.s.length;
  }
  next() {
    this._skipWs();
    if (this.p >= this.s.length) throw ex('NoSuchElementException', null);
    const start = this.p;
    while (this.p < this.s.length && !/\s/.test(this.s[this.p])) this.p++;
    return this.s.slice(start, this.p);
  }
  _peekToken() {
    const save = this.p;
    const has = this.hasNext();
    const t = has ? this.next() : null;
    this.p = save;
    return t;
  }
  hasNextInt() {
    const t = this._peekToken();
    return t !== null && /^[+-]?\d+$/.test(t) && Math.abs(Number(t)) <= 2147483648;
  }
  hasNextLine() {
    return this.p < this.s.length;
  }
  nextInt() {
    const save = this.p;
    const t = this.next();
    if (!/^[+-]?\d+$/.test(t)) {
      this.p = save;
      throw ex('InputMismatchException', `For input string: "${t}"`);
    }
    return parseIntJ(t);
  }
  nextLong() {
    return LongS.parseLong(this.next());
  }
  nextDouble() {
    return DoubleS.parseDouble(this.next());
  }
  nextBoolean() {
    return this.next().toLowerCase() === 'true';
  }
  nextLine() {
    if (this.p >= this.s.length) throw ex('NoSuchElementException', 'No line found');
    const nl = this.s.indexOf('\n', this.p);
    const end = nl === -1 ? this.s.length : nl;
    const line = this.s.slice(this.p, end).replace(/\r$/, '');
    this.p = nl === -1 ? this.s.length : nl + 1;
    return line;
  }
  close() {}
}

// ---------------------------------------------------------------- user objects
export class JObject {
  $c0_d() {
    return this;
  }
}
JObject.prototype.$javaObj = true;
JObject.jname = 'Object';

const userExBases = new Map();
// Base class for user-defined exceptions (class MyEx extends RuntimeException)
export function userExBase(parentName) {
  if (!userExBases.has(parentName)) {
    const B = class extends JavaException {
      constructor() {
        super(parentName, null);
      }
      $exInit(msg = null, cause = null) {
        this.cls = this.constructor.jname;
        rt.userExParent[this.cls] = parentName;
        if (msg !== null && typeof msg === 'object' && !(msg instanceof String)) {
          this.cause = msg;
          this.jmsg = msg.toString();
        } else this.jmsg = msg === null || msg === undefined ? null : S(msg);
        if (cause) this.cause = cause;
        this.message = this.toString();
        return this;
      }
      $c0_d() {
        return this.$exInit();
      }
      fullName() {
        return this.constructor.jname;
      }
    };
    B.prototype.$javaObj = true;
    userExBases.set(parentName, B);
  }
  return userExBases.get(parentName);
}

// ---------------------------------------------------------------- checked element access
function arrCheck(a, i) {
  if (a === null || a === undefined) throw ex('NullPointerException', 'Cannot load from a null array');
  if (i < 0 || i >= a.length) throw ex('ArrayIndexOutOfBoundsException', `Index ${i} out of bounds for length ${a.length}`);
}
export function ag(a, i) {
  arrCheck(a, i);
  return a[i];
}
export function as(a, i, v) {
  if (a === null || a === undefined) throw ex('NullPointerException', 'Cannot store to a null array');
  arrCheck(a, i);
  a[i] = v;
  return v;
}
export function aup(a, i, f) {
  arrCheck(a, i);
  a[i] = f(a[i]);
  return a[i];
}
export function apost(a, i, f) {
  arrCheck(a, i);
  const o = a[i];
  a[i] = f(o);
  return o;
}
export function fup(o, k, f) {
  o[k] = f(o[k]);
  return o[k];
}
export function fpost(o, k, f) {
  const old = o[k];
  o[k] = f(old);
  return old;
}

export function arraycopy(src, sp, dst, dp, n) {
  if (src === null || dst === null) throw ex('NullPointerException', null);
  if (sp < 0 || dp < 0 || n < 0 || sp + n > src.length || dp + n > dst.length) {
    throw ex('ArrayIndexOutOfBoundsException', `arraycopy: last source index ${sp + n} out of bounds for length ${src.length}`);
  }
  const tmp = src.slice(sp, sp + n);
  for (let i = 0; i < n; i++) dst[dp + i] = tmp[i];
}

export function rint(x) {
  const f = Math.floor(x);
  const d = x - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
}

// ---------------------------------------------------------------- instanceof for library types
export function libInstanceOf(x, name) {
  if (x === null || x === undefined) return false;
  switch (name) {
    case 'Object':
      return true;
    case 'String':
    case 'CharSequence':
      return isStr(x) && !(typeof x === 'string' && x.length === 1 && false);
    case 'Integer':
    case 'Short':
    case 'Byte':
      return typeof x === 'number' && Number.isInteger(x);
    case 'Long':
      return typeof x === 'bigint';
    case 'Double':
    case 'Float':
      return x instanceof JDouble;
    case 'Number':
      return typeof x === 'number' || typeof x === 'bigint' || x instanceof JDouble;
    case 'Character':
      return typeof x === 'string' && x.length === 1;
    case 'Boolean':
      return typeof x === 'boolean';
    case 'Comparable':
      return typeof x !== 'object' || x instanceof String || x instanceof JDouble || typeof x.m_compareTo$1 === 'function';
    case 'List':
    case 'ArrayList':
      return x instanceof JArrayList;
    case 'LinkedList':
      return x instanceof JLinkedList;
    case 'Collection':
    case 'Iterable':
      return x instanceof JCollection;
    case 'Set':
      return x instanceof JAbstractSet;
    case 'Map':
      return x instanceof JAbstractMap;
    case 'Queue':
    case 'Deque':
      return x instanceof JArrayDeque || x instanceof JLinkedList || (name === 'Queue' && x instanceof JPriorityQueue);
    default:
      if (EX_PARENT[name] !== undefined || name in EX_PARENT) return x instanceof JavaException && isSubclassEx(x.cls, name);
      return !!(x.constructor && x.constructor.jname === name);
  }
}

export function ifaceOf(x, name) {
  return !!(x && x.constructor && x.constructor.$ifaces && x.constructor.$ifaces.has(name));
}

// ---------------------------------------------------------------- dynamic fallbacks (untyped generic values)
export function dyn(op, a, b) {
  const ua = a instanceof JDouble ? a.v : a;
  const ub2 = b instanceof JDouble ? b.v : b;
  const isInt = (x) => typeof x === 'number' && Number.isInteger(x) && !(x instanceof JDouble);
  switch (op) {
    case '+':
      if (isStr(a) && !(typeof a === 'string' && a.length === 1 && typeof b === 'number')) return cat(str(a), str(b));
      if (isStr(b)) return cat(str(a), str(b));
      if (typeof ua === 'bigint' || typeof ub2 === 'bigint') return BigInt.asIntN(64, BigInt(ua) + BigInt(ub2));
      return isInt(a) && isInt(b) ? (ua + ub2) | 0 : ua + ub2;
    case '-':
      return isInt(a) && isInt(b) ? (ua - ub2) | 0 : ua - ub2;
    case '*':
      return isInt(a) && isInt(b) ? Math.imul(ua, ub2) : ua * ub2;
    case '/':
      return isInt(a) && isInt(b) ? idiv(ua, ub2) : ua / ub2;
    case '%':
      return isInt(a) && isInt(b) ? imod(ua, ub2) : ua % ub2;
    case '==':
      return a === b || (typeof ua === 'number' && ua === ub2);
    case '!=':
      return !(a === b || (typeof ua === 'number' && ua === ub2));
    case '<':
      return ua < ub2;
    case '>':
      return ua > ub2;
    case '<=':
      return ua <= ub2;
    case '>=':
      return ua >= ub2;
    case 'u-':
      return typeof ua === 'number' ? -ua : -ua;
    case 'u+':
      return ua;
    case 'u~':
      return ~ua;
    default:
      return ua;
  }
}

export function dcall(o, name, args) {
  if (o === null || o === undefined) throw ex('NullPointerException', `Cannot invoke "${name}()" because value is null`);
  if (typeof o === 'string' || o instanceof String) {
    if (strOps[name]) return strOps[name](o, ...args);
  }
  if (name === 'equals') return equals(o, args[0]);
  if (name === 'hashCode') return hashCode(o);
  if (name === 'toString') return str(o);
  if (name === 'compareTo') return compare(o, args[0]);
  if (name === 'intValue' || name === 'longValue') return o;
  if (name === 'doubleValue') return o instanceof JDouble ? o.v : Number(o);
  const user = o[`m_${name}$${args.length}`];
  if (typeof user === 'function') return user.apply(o, args);
  if (typeof o[name] === 'function') return o[name](...args);
  throw ex('UnsupportedOperationException', `cannot call ${name} on this value`);
}

// ---------------------------------------------------------------- runtime object
export const rt = {
  out: [],
  outLen: 0,
  outLimit: 200000,
  stdin: '',
  ln: 0,
  userExParent: {},
  reset(stdin = '') {
    this.out = [];
    this.outLen = 0;
    this.stdin = stdin;
    this.ln = 0;
  },
  print(s) {
    if (this.outLen > this.outLimit) return;
    this.out.push(s);
    this.outLen += s.length;
    if (this.outLen > this.outLimit) this.out.push('\n... output truncated ...\n');
  },
  err(s) {
    this.print(s);
  },
  takeOutput() {
    const s = this.out.join('');
    this.out = [];
    this.outLen = 0;
    return s;
  },
  exit(code) {
    throw new ExitSignal(code);
  },
};

Object.assign(rt, {
  JavaException,
  ExitSignal,
  JObject,
  userExBase,
  ag,
  as,
  aup,
  apost,
  fup,
  fpost,
  arraycopy,
  rint,
  libInstanceOf,
  ifaceOf,
  dyn,
  dcall,
  ex,
  wrapError,
  isSubclassEx,
  S,
  str,
  dstr,
  fstr,
  cat,
  hashCode,
  equals,
  compare,
  doubleCompare,
  strCompare,
  idiv,
  imod,
  ldiv,
  lmod,
  d2i,
  d2l,
  l2i,
  i2c,
  lshl,
  lshr,
  lushr,
  ub,
  ubD,
  boxD,
  boxEq,
  newArr,
  arr,
  ck,
  iter,
  aStr,
  cloneArr,
  strOps,
  format,
  identityHash,
  className,
  C: {
    ArrayList: JArrayList,
    LinkedList: JLinkedList,
    Stack: JStack,
    Vector: JArrayList,
    ArrayDeque: JArrayDeque,
    PriorityQueue: JPriorityQueue,
    HashMap: JHashMap,
    LinkedHashMap: JLinkedHashMap,
    TreeMap: JTreeMap,
    HashSet: JHashSet,
    LinkedHashSet: JLinkedHashSet,
    TreeSet: JTreeSet,
    StringBuilder: JStringBuilder,
    StringBuffer: JStringBuilder,
    Scanner: JScanner,
  },
  Arrays,
  Collections,
  List: ListS,
  Set: SetS,
  Map: MapS,
  Math: MathS,
  Integer: IntegerS,
  Long: LongS,
  Double: DoubleS,
  Character: CharacterS,
  Boolean: BooleanS,
  String: StringS,
  Objects: ObjectsS,
  Comparator: ComparatorS,
  JDouble,
  isCollection: (x) => x instanceof JCollection,
  isMap: (x) => x instanceof JAbstractMap,
  Entry,
});

export default rt;
