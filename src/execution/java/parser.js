// Lexer and recursive-descent parser for the Java subset used in DSA code:
// classes/interfaces, fields, methods, constructors, generics (parsed and
// tracked), all statements, lambdas, method references, arrays, switch.

export class JavaSyntaxError extends Error {
  constructor(message, line, col) {
    super(message);
    this.line = line;
    this.col = col;
  }
}

const KEYWORDS = new Set(
  `abstract assert boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null`.split(
    /\s+/,
  ),
);

const OPS = [
  '>>>=', '<<=', '>>=', '>>>', '...', '->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=',
  '&=', '|=', '^=', '<<', '>>', '(', ')', '{', '}', '[', ']', ';', ',', '.', '@', '=', '>', '<', '!', '~', '?', ':', '+', '-',
  '*', '/', '&', '|', '^', '%',
];

const ESC = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', s: ' ', '0': '\0', "'": "'", '"': '"', '\\': '\\' };

function readEscape(src, i, line, col) {
  // src[i] === '\\'
  const c = src[i + 1];
  if (c === 'u') {
    let j = i + 1;
    while (src[j] === 'u') j++;
    const hex = src.slice(j, j + 4);
    if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new JavaSyntaxError('illegal unicode escape', line, col);
    return { ch: String.fromCharCode(parseInt(hex, 16)), len: j + 4 - i };
  }
  if (/[0-7]/.test(c)) {
    let j = i + 1;
    let s = '';
    while (j < src.length && /[0-7]/.test(src[j]) && s.length < 3) s += src[j++];
    return { ch: String.fromCharCode(parseInt(s, 8)), len: j - i };
  }
  if (!(c in ESC)) throw new JavaSyntaxError('illegal escape character', line, col);
  return { ch: ESC[c], len: 2 };
}

export function tokenize(src) {
  const toks = [];
  let i = 0;
  let line = 1;
  let lineStart = 0;
  const push = (t, v, extra = {}) => toks.push({ t, v, line, col: i - lineStart + 1, ...extra });
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') {
      line++;
      i++;
      lineStart = i;
      continue;
    }
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      if (end === -1) throw new JavaSyntaxError('unclosed comment', line, i - lineStart + 1);
      for (let k = i; k < end; k++) if (src[k] === '\n') {
        line++;
        lineStart = k + 1;
      }
      i = end + 2;
      continue;
    }
    const col = i - lineStart + 1;
    if (/[A-Za-z_$]/.test(c)) {
      let j = i;
      while (j < src.length && /[\w$]/.test(src[j])) j++;
      const w = src.slice(i, j);
      toks.push({ t: KEYWORDS.has(w) ? 'kw' : 'id', v: w, line, col });
      i = j;
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1]))) {
      let j = i;
      let kind = 'int';
      let value;
      if (c === '0' && /[xX]/.test(src[i + 1])) {
        j = i + 2;
        while (/[0-9a-fA-F_]/.test(src[j])) j++;
        const digits = src.slice(i + 2, j).replace(/_/g, '');
        if (/[lL]/.test(src[j])) {
          kind = 'long';
          value = BigInt.asIntN(64, BigInt('0x' + digits));
          j++;
        } else value = Number(BigInt.asIntN(32, BigInt('0x' + digits)));
      } else if (c === '0' && /[bB]/.test(src[i + 1])) {
        j = i + 2;
        while (/[01_]/.test(src[j])) j++;
        const digits = src.slice(i + 2, j).replace(/_/g, '');
        if (/[lL]/.test(src[j])) {
          kind = 'long';
          value = BigInt.asIntN(64, BigInt('0b' + digits));
          j++;
        } else value = Number(BigInt.asIntN(32, BigInt('0b' + digits)));
      } else {
        while (/[0-9_]/.test(src[j])) j++;
        let isFloat = false;
        if (src[j] === '.' && /[0-9]/.test(src[j + 1] || '')) {
          isFloat = true;
          j++;
          while (/[0-9_]/.test(src[j])) j++;
        } else if (src[j] === '.' && !/[A-Za-z_]/.test(src[j + 1] || '')) {
          isFloat = true;
          j++;
        }
        if (/[eE]/.test(src[j])) {
          isFloat = true;
          j++;
          if (/[+-]/.test(src[j])) j++;
          while (/[0-9]/.test(src[j])) j++;
        }
        const text = src.slice(i, j).replace(/_/g, '');
        if (/[lL]/.test(src[j])) {
          kind = 'long';
          value = BigInt(text);
          j++;
        } else if (/[fF]/.test(src[j])) {
          kind = 'float';
          value = Math.fround(parseFloat(text));
          j++;
        } else if (/[dD]/.test(src[j]) || isFloat) {
          kind = 'double';
          value = parseFloat(text);
          if (/[dD]/.test(src[j])) j++;
        } else if (text.length > 1 && text[0] === '0') {
          value = parseInt(text, 8);
        } else {
          value = Number(text);
          if (value > 2147483648) throw new JavaSyntaxError('integer number too large', line, col);
        }
      }
      toks.push({ t: 'num', v: src.slice(i, j), kind, value, line, col });
      i = j;
      continue;
    }
    if (c === '"') {
      if (src.startsWith('"""', i)) throw new JavaSyntaxError('text blocks are not supported', line, col);
      let j = i + 1;
      let s = '';
      while (j < src.length && src[j] !== '"') {
        if (src[j] === '\n') throw new JavaSyntaxError('unclosed string literal', line, col);
        if (src[j] === '\\') {
          const e = readEscape(src, j, line, col);
          s += e.ch;
          j += e.len;
        } else s += src[j++];
      }
      if (j >= src.length) throw new JavaSyntaxError('unclosed string literal', line, col);
      toks.push({ t: 'str', v: s, line, col });
      i = j + 1;
      continue;
    }
    if (c === "'") {
      let j = i + 1;
      let ch;
      if (src[j] === '\\') {
        const e = readEscape(src, j, line, col);
        ch = e.ch;
        j += e.len;
      } else {
        ch = src[j];
        j++;
      }
      if (src[j] !== "'" || ch === undefined || ch === "'" || ch === '\n') throw new JavaSyntaxError('unclosed character literal', line, col);
      toks.push({ t: 'char', v: ch, line, col });
      i = j + 1;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) throw new JavaSyntaxError(`illegal character: '${c}'`, line, col);
    push('op', op);
    i += op.length;
  }
  toks.push({ t: 'eof', v: '<EOF>', line, col: i - lineStart + 1 });
  return toks;
}

const PRIMS = new Set(['int', 'long', 'double', 'float', 'boolean', 'char', 'byte', 'short', 'void']);
const MODIFIERS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'native', 'synchronized', 'transient', 'volatile', 'strictfp', 'default']);
const ASSIGN_OPS = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>>=']);
const BIN_PREC = [
  ['||'],
  ['&&'],
  ['|'],
  ['^'],
  ['&'],
  ['==', '!='],
  ['<', '>', '<=', '>=', 'instanceof'],
  ['<<', '>>', '>>>'],
  ['+', '-'],
  ['*', '/', '%'],
];

export class Parser {
  constructor(src) {
    this.toks = tokenize(src);
    this.p = 0;
  }

  get tok() {
    return this.toks[this.p];
  }
  peek(n = 1) {
    return this.toks[Math.min(this.p + n, this.toks.length - 1)];
  }
  is(v, t) {
    const k = this.tok;
    return k.v === v && (t ? k.t === t : k.t === 'op' || k.t === 'kw');
  }
  isId() {
    return this.tok.t === 'id';
  }
  next() {
    return this.toks[this.p++];
  }
  error(msg, tok = this.tok) {
    throw new JavaSyntaxError(msg, tok.line, tok.col);
  }
  expect(v) {
    if (this.is(v)) return this.next();
    // the most common javac phrasing
    if (v === ';') {
      const prev = this.toks[this.p - 1];
      throw new JavaSyntaxError("';' expected", prev.line, prev.col + String(prev.v).length);
    }
    return this.error(`'${v}' expected`);
  }
  accept(v) {
    if (this.is(v)) {
      this.next();
      return true;
    }
    return false;
  }
  ident() {
    if (!this.isId()) this.error('<identifier> expected');
    return this.next().v;
  }
  // handle '>>' / '>>>' when closing type arguments
  closeAngle() {
    const k = this.tok;
    if (k.v === '>') return this.next();
    if (k.t === 'op' && (k.v === '>>' || k.v === '>>>' || k.v === '>=' || k.v === '>>=')) {
      k.v = k.v.slice(1);
      k.col++;
      return { v: '>' };
    }
    return this.error("'>' expected");
  }

  // ---------- compilation unit ----------
  parseUnit() {
    const classes = [];
    if (this.is('package')) {
      while (!this.is(';')) this.next();
      this.next();
    }
    while (this.is('import')) {
      while (!this.is(';') && this.tok.t !== 'eof') this.next();
      this.expect(';');
    }
    while (this.tok.t !== 'eof') {
      if (this.accept(';')) continue;
      classes.push(this.parseTypeDecl(this.parseModifiers()));
    }
    return { classes };
  }

  parseModifiers() {
    const mods = new Set();
    for (;;) {
      if (this.is('@')) {
        this.next();
        this.ident();
        while (this.accept('.')) this.ident();
        if (this.is('(')) this.skipParens();
        continue;
      }
      if ((this.tok.t === 'kw' || this.tok.t === 'id') && MODIFIERS.has(this.tok.v) && !(this.tok.v === 'default' && this.peek().v === ':')) {
        if (this.tok.v === 'default' && (this.peek().v === '->')) break;
        mods.add(this.next().v);
        continue;
      }
      break;
    }
    return mods;
  }

  skipParens() {
    let depth = 0;
    do {
      if (this.is('(')) depth++;
      else if (this.is(')')) depth--;
      this.next();
    } while (depth > 0 && this.tok.t !== 'eof');
  }

  parseTypeDecl(mods) {
    const line = this.tok.line;
    if (this.is('enum')) this.error('enums are not supported by the in-browser runner');
    if (this.isId() && this.tok.v === 'record') this.error('records are not supported by the in-browser runner');
    let kind;
    if (this.accept('class')) kind = 'class';
    else if (this.accept('interface')) kind = 'interface';
    else this.error('class, interface, or enum expected');
    const name = this.ident();
    const typeParams = this.parseTypeParamsOpt();
    let ext = null;
    const impls = [];
    if (this.accept('extends')) {
      if (kind === 'interface') {
        impls.push(this.parseType());
        while (this.accept(',')) impls.push(this.parseType());
      } else ext = this.parseType();
    }
    if (this.accept('implements')) {
      impls.push(this.parseType());
      while (this.accept(',')) impls.push(this.parseType());
    }
    const members = this.parseClassBody(name, kind);
    return { kind, name, typeParams, ext, impls, members, mods, line, isStatic: mods.has('static') };
  }

  parseTypeParamsOpt() {
    const tps = [];
    if (!this.is('<')) return tps;
    this.next();
    do {
      tps.push(this.ident());
      if (this.accept('extends')) {
        this.parseType();
        while (this.accept('&')) this.parseType();
      }
    } while (this.accept(','));
    this.closeAngle();
    return tps;
  }

  parseClassBody(className, kind) {
    this.expect('{');
    const members = [];
    while (!this.is('}')) {
      if (this.tok.t === 'eof') this.error("reached end of file while parsing");
      if (this.accept(';')) continue;
      const line = this.tok.line;
      if (this.is('{') || (this.is('static') && this.peek().v === '{')) {
        const isStatic = this.accept('static');
        members.push({ kind: 'init', isStatic, body: this.parseBlock(), line });
        continue;
      }
      const mods = this.parseModifiers();
      if (kind === 'interface') mods.add('public');
      if (this.is('class') || this.is('interface') || this.is('enum') || (this.isId() && this.tok.v === 'record' && this.peek().t === 'id')) {
        const nested = this.parseTypeDecl(mods);
        members.push({ kind: 'type', decl: nested, line });
        continue;
      }
      const typeParams = this.parseTypeParamsOpt();
      // constructor
      if (this.isId() && this.tok.v === className && this.peek().v === '(') {
        this.next();
        const params = this.parseParams();
        this.skipThrows();
        const body = this.parseBlock();
        members.push({ kind: 'ctor', mods, params, body, line });
        continue;
      }
      const type = this.parseType();
      const nameTok = this.tok;
      const name = this.ident();
      if (this.is('(')) {
        const params = this.parseParams();
        let dims = 0;
        while (this.accept('[')) {
          this.expect(']');
          dims++;
        }
        this.skipThrows();
        let body = null;
        if (this.is('{')) body = this.parseBlock();
        else this.expect(';');
        const ret = dims ? { ...type, dims: type.dims + dims } : type;
        members.push({ kind: 'method', mods, typeParams, ret, name, params, body, line: nameTok.line, isStatic: mods.has('static'), isAbstract: !body });
        continue;
      }
      // field(s)
      const decls = [this.parseDeclaratorRest(name, nameTok)];
      while (this.accept(',')) {
        const t = this.tok;
        decls.push(this.parseDeclaratorRest(this.ident(), t));
      }
      this.expect(';');
      members.push({ kind: 'field', mods, type, decls, line, isStatic: mods.has('static') || kind === 'interface' });
    }
    this.expect('}');
    return members;
  }

  skipThrows() {
    if (this.accept('throws')) {
      this.parseType();
      while (this.accept(',')) this.parseType();
    }
  }

  parseParams() {
    this.expect('(');
    const params = [];
    if (!this.is(')')) {
      do {
        this.parseModifiers();
        let type = this.parseType();
        let varargs = false;
        if (this.accept('...')) {
          varargs = true;
          type = { ...type, dims: type.dims + 1 };
        }
        const line = this.tok.line;
        const name = this.ident();
        let dims = 0;
        while (this.accept('[')) {
          this.expect(']');
          dims++;
        }
        params.push({ type: dims ? { ...type, dims: type.dims + dims } : type, name, varargs, line });
      } while (this.accept(','));
    }
    this.expect(')');
    return params;
  }

  parseDeclaratorRest(name, tok) {
    let dims = 0;
    while (this.accept('[')) {
      this.expect(']');
      dims++;
    }
    let init = null;
    if (this.accept('=')) init = this.is('{') ? this.parseArrayInit() : this.parseExpr();
    return { name, dims, init, line: tok.line, col: tok.col };
  }

  // ---------- types ----------
  parseType() {
    const line = this.tok.line;
    let name;
    let args = null;
    if (this.tok.t === 'kw' && PRIMS.has(this.tok.v)) name = this.next().v;
    else if (this.is('?')) {
      this.next();
      if (this.accept('extends') || this.accept('super')) return this.parseType();
      return { name: 'Object', args: null, dims: 0, line };
    } else {
      name = this.ident();
      if (this.is('<')) args = this.parseTypeArgs();
      while (this.is('.') && this.peek().t === 'id') {
        this.next();
        name += '.' + this.ident();
        if (this.is('<')) args = this.parseTypeArgs();
      }
    }
    let dims = 0;
    while (this.is('[') && this.peek().v === ']') {
      this.next();
      this.next();
      dims++;
    }
    return { name, args, dims, line };
  }

  parseTypeArgs() {
    this.expect('<');
    const args = [];
    if (this.is('>')) {
      this.next();
      return []; // diamond
    }
    do args.push(this.parseType());
    while (this.accept(','));
    this.closeAngle();
    return args;
  }

  // Speculatively parse "Type identifier" (local variable declaration start).
  tryLocalVarDecl() {
    const save = this.p;
    try {
      if (!(this.isId() || (this.tok.t === 'kw' && PRIMS.has(this.tok.v)))) return null;
      const type = this.parseType();
      if (this.isId() && ['=', ';', ',', '[', ':'].includes(this.peek().v)) return type;
      this.p = save;
      return null;
    } catch {
      this.p = save;
      return null;
    }
  }

  // ---------- statements ----------
  parseBlock() {
    const line = this.tok.line;
    this.expect('{');
    const body = [];
    while (!this.is('}')) {
      if (this.tok.t === 'eof') this.error('reached end of file while parsing');
      body.push(this.parseStatement());
    }
    this.expect('}');
    return { k: 'block', body, line };
  }

  parseStatement() {
    const tok = this.tok;
    const line = tok.line;
    if (this.is('{')) return this.parseBlock();
    if (this.accept(';')) return { k: 'empty', line };
    if (tok.t === 'id' && this.peek().v === ':' ) {
      const label = this.next().v;
      this.next();
      return { k: 'label', label, body: this.parseStatement(), line };
    }
    if (tok.t === 'kw') {
      switch (tok.v) {
        case 'if': {
          this.next();
          this.expect('(');
          const cond = this.parseExpr();
          this.expect(')');
          const then = this.parseStatement();
          const els = this.accept('else') ? this.parseStatement() : null;
          return { k: 'if', cond, then, els, line };
        }
        case 'while': {
          this.next();
          this.expect('(');
          const cond = this.parseExpr();
          this.expect(')');
          return { k: 'while', cond, body: this.parseStatement(), line };
        }
        case 'do': {
          this.next();
          const body = this.parseStatement();
          this.expect('while');
          this.expect('(');
          const cond = this.parseExpr();
          this.expect(')');
          this.expect(';');
          return { k: 'do', body, cond, line };
        }
        case 'for':
          return this.parseFor();
        case 'return': {
          this.next();
          const e = this.is(';') ? null : this.parseExpr();
          this.expect(';');
          return { k: 'return', e, line };
        }
        case 'break':
        case 'continue': {
          this.next();
          const label = this.isId() ? this.next().v : null;
          this.expect(';');
          return { k: tok.v, label, line };
        }
        case 'throw': {
          this.next();
          const e = this.parseExpr();
          this.expect(';');
          return { k: 'throw', e, line };
        }
        case 'try':
          return this.parseTry();
        case 'switch':
          return this.parseSwitch();
        case 'assert': {
          this.next();
          this.parseExpr();
          if (this.accept(':')) this.parseExpr();
          this.expect(';');
          return { k: 'empty', line };
        }
        case 'synchronized': {
          this.next();
          this.expect('(');
          this.parseExpr();
          this.expect(')');
          return this.parseBlock();
        }
        case 'class':
        case 'interface':
          this.error('local classes are not supported by the in-browser runner; declare the class at the top level');
          break;
        case 'final': {
          this.next();
          return this.parseStatement();
        }
        default:
      }
    }
    // local variable declaration?
    if (tok.t === 'id' && tok.v === 'var' && this.peek().t === 'id') {
      this.next();
      const decls = [this.parseDeclaratorRestLocal()];
      this.expect(';');
      return { k: 'local', type: { name: 'var', args: null, dims: 0, line }, decls, line };
    }
    const type = this.tryLocalVarDecl();
    if (type) {
      const decls = [this.parseDeclaratorRestLocal()];
      while (this.accept(',')) decls.push(this.parseDeclaratorRestLocal());
      this.expect(';');
      return { k: 'local', type, decls, line };
    }
    const e = this.parseExpr();
    this.expect(';');
    return { k: 'expr', e, line };
  }

  parseDeclaratorRestLocal() {
    const t = this.tok;
    return this.parseDeclaratorRest(this.ident(), t);
  }

  parseFor() {
    const line = this.tok.line;
    this.next();
    this.expect('(');
    // for-each?
    const save = this.p;
    this.parseModifiers();
    let type = null;
    if (this.isId() && this.tok.v === 'var' && this.peek().t === 'id') {
      this.next();
      type = { name: 'var', args: null, dims: 0, line };
    } else type = this.tryLocalVarDecl();
    if (type && this.isId() && this.peek().v === ':') {
      const name = this.ident();
      this.expect(':');
      const iter = this.parseExpr();
      this.expect(')');
      return { k: 'foreach', type, name, iter, body: this.parseStatement(), line };
    }
    this.p = save;
    let init = [];
    if (!this.is(';')) {
      this.parseModifiers();
      let t2 = null;
      if (this.isId() && this.tok.v === 'var' && this.peek().t === 'id') {
        this.next();
        t2 = { name: 'var', args: null, dims: 0, line };
      } else t2 = this.tryLocalVarDecl();
      if (t2) {
        const decls = [this.parseDeclaratorRestLocal()];
        while (this.accept(',')) decls.push(this.parseDeclaratorRestLocal());
        init = [{ k: 'local', type: t2, decls, line }];
      } else {
        init.push({ k: 'expr', e: this.parseExpr(), line });
        while (this.accept(',')) init.push({ k: 'expr', e: this.parseExpr(), line });
      }
    }
    this.expect(';');
    const cond = this.is(';') ? null : this.parseExpr();
    this.expect(';');
    const update = [];
    if (!this.is(')')) {
      update.push(this.parseExpr());
      while (this.accept(',')) update.push(this.parseExpr());
    }
    this.expect(')');
    return { k: 'for', init, cond, update, body: this.parseStatement(), line };
  }

  parseTry() {
    const line = this.tok.line;
    this.next();
    if (this.is('(')) this.error('try-with-resources is not supported by the in-browser runner');
    const block = this.parseBlock();
    const catches = [];
    while (this.is('catch')) {
      const cl = this.tok.line;
      this.next();
      this.expect('(');
      this.parseModifiers();
      const types = [this.parseType()];
      while (this.accept('|')) types.push(this.parseType());
      const name = this.ident();
      this.expect(')');
      catches.push({ types, name, body: this.parseBlock(), line: cl });
    }
    const fin = this.accept('finally') ? this.parseBlock() : null;
    if (!catches.length && !fin) this.error("'catch' or 'finally' expected");
    return { k: 'try', block, catches, fin, line };
  }

  parseSwitch() {
    const line = this.tok.line;
    this.next();
    this.expect('(');
    const e = this.parseExpr();
    this.expect(')');
    this.expect('{');
    const cases = [];
    while (!this.is('}')) {
      const cl = this.tok.line;
      let labels;
      if (this.accept('default')) labels = null;
      else {
        this.expect('case');
        labels = [this.parseTernary()];
        while (this.accept(',')) labels.push(this.parseTernary());
      }
      if (this.accept('->')) {
        let body;
        if (this.is('{')) body = [this.parseBlock()];
        else if (this.is('throw')) body = [this.parseStatement()];
        else {
          const ex = this.parseExpr();
          this.expect(';');
          body = [{ k: 'expr', e: ex, line: cl }];
        }
        cases.push({ labels, body, arrow: true, line: cl });
        continue;
      }
      this.expect(':');
      const body = [];
      while (!this.is('case') && !this.is('default') && !this.is('}')) body.push(this.parseStatement());
      cases.push({ labels, body, arrow: false, line: cl });
    }
    this.expect('}');
    return { k: 'switch', e, cases, line };
  }

  // ---------- expressions ----------
  parseExpr() {
    return this.parseAssignment();
  }

  isLambdaStart() {
    if (this.isId() && this.peek().v === '->') return true;
    if (!this.is('(')) return false;
    let depth = 0;
    let i = this.p;
    for (; i < this.toks.length; i++) {
      const v = this.toks[i].v;
      if (this.toks[i].t !== 'op') continue;
      if (v === '(') depth++;
      else if (v === ')') {
        depth--;
        if (depth === 0) break;
      }
    }
    return this.toks[i + 1] && this.toks[i + 1].v === '->';
  }

  parseLambda() {
    const line = this.tok.line;
    const params = [];
    if (this.isId()) params.push({ name: this.next().v, type: null });
    else {
      this.expect('(');
      if (!this.is(')')) {
        do {
          this.parseModifiers();
          if (this.isId() && (this.peek().v === ',' || this.peek().v === ')')) params.push({ name: this.next().v, type: null });
          else {
            const type = this.parseType();
            params.push({ name: this.ident(), type });
          }
        } while (this.accept(','));
      }
      this.expect(')');
    }
    this.expect('->');
    const body = this.is('{') ? this.parseBlock() : this.parseExpr();
    return { k: 'lambda', params, body, line };
  }

  parseAssignment() {
    if (this.isLambdaStart()) return this.parseLambda();
    const line = this.tok.line;
    const left = this.parseTernary();
    if (this.tok.t === 'op' && ASSIGN_OPS.has(this.tok.v)) {
      const op = this.next().v;
      if (!['name', 'field', 'index'].includes(left.k)) this.error('unexpected type: required variable, found value');
      const value = this.is('{') && op === '=' ? this.parseArrayInit() : this.parseAssignment();
      return { k: 'assign', op, target: left, value, line };
    }
    return left;
  }

  parseTernary() {
    const line = this.tok.line;
    const c = this.parseBinary(0);
    if (this.accept('?')) {
      const a = this.isLambdaStart() ? this.parseLambda() : this.parseTernary();
      this.expect(':');
      const b = this.isLambdaStart() ? this.parseLambda() : this.parseTernary();
      return { k: 'cond', c, a, b, line };
    }
    return c;
  }

  parseBinary(level) {
    if (level >= BIN_PREC.length) return this.parseUnary();
    let left = this.parseBinary(level + 1);
    for (;;) {
      const k = this.tok;
      if (!((k.t === 'op' || k.t === 'kw') && BIN_PREC[level].includes(k.v))) break;
      const line = k.line;
      this.next();
      if (k.v === 'instanceof') {
        this.accept('final');
        const type = this.parseType();
        let bind = null;
        if (this.isId()) bind = this.next().v;
        left = { k: 'instanceof', e: left, type, bind, line };
        continue;
      }
      const right = this.parseBinary(level + 1);
      left = { k: 'bin', op: k.v, l: left, r: right, line };
    }
    return left;
  }

  tryCast() {
    // at '(' : speculatively parse "(Type)" and decide whether it is a cast
    const save = this.p;
    const line = this.tok.line;
    let type = null;
    let prim = false;
    try {
      this.next();
      if (this.tok.t === 'kw' && PRIMS.has(this.tok.v)) {
        prim = true;
        type = this.parseType();
      } else if (this.isId()) {
        type = this.parseType();
      }
      if (!type || !this.is(')')) throw new Error('not a cast');
      this.next();
      if (!prim) {
        const k = this.tok;
        const startsOperand =
          k.t === 'id' || k.t === 'str' || k.t === 'char' || k.t === 'num' || ['(', '!', '~'].includes(k.v) || ['this', 'new', 'super', 'true', 'false', 'null'].includes(k.v);
        if (!startsOperand) throw new Error('not a cast');
      }
    } catch {
      this.p = save;
      return null;
    }
    if (this.isLambdaStart()) return { k: 'cast', type, e: this.parseLambda(), line };
    return { k: 'cast', type, e: this.parseUnary(), line };
  }

  parseUnary() {
    const k = this.tok;
    const line = k.line;
    if (k.t === 'op') {
      if (k.v === '++' || k.v === '--') {
        this.next();
        return { k: 'unary', op: k.v, e: this.parseUnary(), line };
      }
      if (k.v === '+' || k.v === '-') {
        this.next();
        // negative literals (needed for -2147483648 and Long.MIN_VALUE)
        if (k.v === '-' && this.tok.t === 'num') {
          const n = this.next();
          const value = n.kind === 'long' ? BigInt.asIntN(64, -n.value) : n.kind === 'int' ? -n.value | 0 : -n.value;
          return this.parsePostfixOps({ k: 'lit', type: n.kind, value, line });
        }
        return { k: 'unary', op: k.v, e: this.parseUnary(), line };
      }
      if (k.v === '!' || k.v === '~') {
        this.next();
        return { k: 'unary', op: k.v, e: this.parseUnary(), line };
      }
      if (k.v === '(') {
        const c = this.tryCast();
        if (c) return c;
      }
    }
    return this.parsePostfixOps(this.parsePrimary());
  }

  parsePostfixOps(e) {
    for (;;) {
      const k = this.tok;
      const line = k.line;
      if (this.is('.')) {
        this.next();
        if (this.is('<')) this.parseTypeArgs();
        if (this.accept('new')) this.error('inner class creation is not supported by the in-browser runner');
        if (this.is('this')) {
          this.next();
          e = { k: 'this', line };
          continue;
        }
        if (this.is('class')) this.error('class literals are not supported by the in-browser runner');
        const name = this.ident();
        if (this.is('(')) e = { k: 'call', obj: e, name, args: this.parseArgs(), line };
        else e = { k: 'field', obj: e, name, line };
        continue;
      }
      if (this.is('::')) {
        this.next();
        const name = this.accept('new') ? 'new' : this.ident();
        e = { k: 'mref', target: e, name, line };
        continue;
      }
      if (this.is('[')) {
        this.next();
        const idx = this.parseExpr();
        this.expect(']');
        e = { k: 'index', arr: e, idx, line };
        continue;
      }
      if (this.is('++') || this.is('--')) {
        this.next();
        e = { k: 'postfix', op: k.v, e, line };
        continue;
      }
      return e;
    }
  }

  parseArgs() {
    this.expect('(');
    const args = [];
    if (!this.is(')')) {
      do args.push(this.parseExpr());
      while (this.accept(','));
    }
    this.expect(')');
    return args;
  }

  parseArrayInit() {
    const line = this.tok.line;
    this.expect('{');
    const elems = [];
    while (!this.is('}')) {
      elems.push(this.is('{') ? this.parseArrayInit() : this.parseExpr());
      if (!this.accept(',')) break;
    }
    this.expect('}');
    return { k: 'arrinit', elems, line };
  }

  parsePrimary() {
    const k = this.tok;
    const line = k.line;
    switch (k.t) {
      case 'num':
        this.next();
        if (k.kind === 'int' && k.value === 2147483648) this.error('integer number too large', k);
        return { k: 'lit', type: k.kind, value: k.value, line };
      case 'str':
        this.next();
        return { k: 'lit', type: 'String', value: k.v, line };
      case 'char':
        this.next();
        return { k: 'lit', type: 'char', value: k.v, line };
      case 'id': {
        this.next();
        if (this.is('(')) return { k: 'call', obj: null, name: k.v, args: this.parseArgs(), line };
        // generic type used before :: or array type before ::
        if (this.is('[') && this.peek().v === ']') {
          let dims = 0;
          while (this.is('[') && this.peek().v === ']') {
            this.next();
            this.next();
            dims++;
          }
          return { k: 'typeexpr', type: { name: k.v, args: null, dims }, line };
        }
        return { k: 'name', id: k.v, line };
      }
      case 'kw':
        switch (k.v) {
          case 'true':
          case 'false':
            this.next();
            return { k: 'lit', type: 'boolean', value: k.v === 'true', line };
          case 'null':
            this.next();
            return { k: 'lit', type: 'null', value: null, line };
          case 'this':
            this.next();
            if (this.is('(')) return { k: 'call', obj: null, name: 'this', args: this.parseArgs(), line };
            return { k: 'this', line };
          case 'super':
            this.next();
            if (this.is('(')) return { k: 'call', obj: null, name: 'super', args: this.parseArgs(), line };
            return { k: 'super', line };
          case 'new':
            return this.parseNew();
          default:
            if (PRIMS.has(k.v)) {
              // int[]::new, int.class etc. are rare; support "int[]" in method refs only
              const type = this.parseType();
              return { k: 'typeexpr', type, line };
            }
            this.error(`illegal start of expression`);
        }
        break;
      case 'op':
        if (k.v === '(') {
          this.next();
          const e = this.parseExpr();
          this.expect(')');
          return { k: 'paren', e, line };
        }
        this.error('illegal start of expression');
        break;
      default:
        this.error('illegal start of expression');
    }
    return null;
  }

  parseNew() {
    const line = this.tok.line;
    this.expect('new');
    let name;
    let args = null;
    if (this.tok.t === 'kw' && PRIMS.has(this.tok.v)) name = this.next().v;
    else {
      name = this.ident();
      if (this.is('<')) args = this.parseTypeArgs();
      while (this.accept('.')) {
        name += '.' + this.ident();
        if (this.is('<')) args = this.parseTypeArgs();
      }
    }
    if (this.is('[')) {
      const dims = [];
      let extra = 0;
      while (this.is('[')) {
        this.next();
        if (this.is(']')) {
          this.next();
          extra++;
        } else {
          if (extra) this.error("']' expected");
          dims.push(this.parseExpr());
          this.expect(']');
        }
      }
      const init = this.is('{') ? this.parseArrayInit() : null;
      if (!dims.length && !init) this.error('array dimension missing');
      return { k: 'newarr', elem: { name, args, dims: 0 }, dims, extra, init, line };
    }
    const cargs = this.parseArgs();
    if (this.is('{')) this.error('anonymous classes are not supported by the in-browser runner; use a lambda or a named class');
    return { k: 'new', type: { name, args, dims: 0 }, args: cargs, line };
  }
}

export function parseJava(src) {
  return new Parser(src).parseUnit();
}
