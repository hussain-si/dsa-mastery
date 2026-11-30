// Compiles and runs every Java snippet that declares `run`, and compile-checks
// every problem solution. Requires a JDK (javac + java) on PATH.
//
//   npm run validate:java
//
// - Snippets with run: 'main' are wrapped in a class with a main method.
// - Snippets with run: 'class' are placed in a class body as-is.
// - The printed output must equal the snippet's `output` (or a predict
//   exercise's `answer`). `throws: 'ExceptionName'` expects that exception.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAll, walkBlocks } from './lib/loadContent.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const work = join(root, '.java-check');
const IMPORTS = 'import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n';

function hasJdk() {
  const r = spawnSync('javac', ['-version'], { encoding: 'utf8' });
  return r.status === 0;
}

if (!hasJdk()) {
  console.error('javac not found on PATH. Install a JDK (17+) to run Java validation.');
  process.exit(2);
}

const { modules, problems, overviews } = await loadAll();
const runs = []; // { cls, where, expected, throws }
const compiles = []; // { cls, where }
const sources = new Map(); // cls -> { where, offset }
let n = 0;

function addRun(where, code, mode, expected, throwsName) {
  const cls = `S${++n}`;
  let src;
  let offset;
  if (mode === 'class') {
    src = `${IMPORTS}public class ${cls} {\n${code}\n}\n`;
    offset = 4;
  } else {
    src = `${IMPORTS}public class ${cls} {\npublic static void main(String[] args) throws Exception {\n${code}\n}\n}\n`;
    offset = 5;
  }
  writeFileSync(join(work, `${cls}.java`), src);
  sources.set(cls, { where, offset });
  runs.push({ cls, where, expected, throws: throwsName });
}

function addCompile(where, code) {
  const cls = `P${++n}`;
  const src = `${IMPORTS}class ${cls} {\n${code}\n}\n`;
  writeFileSync(join(work, `${cls}.java`), src);
  sources.set(cls, { where, offset: 4 });
  compiles.push({ cls, where });
}

rmSync(work, { recursive: true, force: true });
mkdirSync(join(work, 'out'), { recursive: true });

for (const { file, data: mod } of modules) {
  for (const { section, block } of walkBlocks(mod)) {
    if (block.type === 'code' && block.run) {
      addRun(`${file} › ${section.id} › ${block.title || 'code'}`, block.code, block.run, block.output ?? '', block.throws);
    }
  }
  for (const ex of mod.exercises) {
    if (ex.type === 'predict' && ex.run) addRun(`${file} › exercise ${ex.id}`, ex.code, ex.run, ex.answer, ex.throws);
  }
}
for (const [id, o] of Object.entries(overviews)) {
  addRun(`overviews.js › ${id}`, o.example.code, o.example.run, o.example.output);
}
// ---------- Solution tests: run each Java solution on the problem's test cases ----------
function parseSignature(sig) {
  const m = sig.match(/^\s*public\s+(.+?)\s+(\w+)\s*\((.*)\)\s*$/);
  if (!m) return null;
  const params = m[3].trim() ? m[3].split(',').map((p) => p.trim().replace(/\s+\w+$/, '')) : [];
  return { ret: m[1], name: m[2], params };
}

function javaLiteral(type, v) {
  switch (type) {
    case 'int':
    case 'long':
      return String(v);
    case 'int[]':
      return `new int[] {${v.join(', ')}}`;
    case 'String':
      return JSON.stringify(v);
    case 'String[]':
      return `new String[] {${v.map((x) => JSON.stringify(x)).join(', ')}}`;
    case 'char':
      return `'${v}'`;
    default:
      throw new Error(`Unsupported parameter type ${type}`);
  }
}

// Canonical form shared with the Java helper below: no spaces, strings quoted.
function canon(v, mode = 'exact', depth = 0) {
  if (Array.isArray(v)) {
    let parts = v.map((x) => canon(x, mode === 'groups' && depth === 0 ? 'unordered' : 'exact', depth + 1));
    if (mode === 'unordered' || mode === 'groups') parts = parts.sort();
    return `[${parts.join(',')}]`;
  }
  if (typeof v === 'string') return JSON.stringify(v);
  return String(v);
}

const testCalls = [];
for (const { file, data: p } of problems) {
  const sig = p.workspace?.javaSignature && parseSignature(p.workspace.javaSignature);
  const js = p.workspace?.js;
  for (const s of p.solutions || []) {
    const cls = addCompileNamed(`${file} › ${p.id} › ${s.id}`, s.code);
    if (!sig || !js) continue;
    js.tests.forEach((t, i) => {
      const args = t.args.map((a, k) => javaLiteral(sig.params[k], a)).join(', ');
      const mode = t.compare || js.compare || 'exact';
      testCalls.push(
        `    check(${JSON.stringify(`${file} › ${p.id} › ${s.id} › test ${i + 1}`)}, () -> new ${cls}().${sig.name}(${args}), ${JSON.stringify(canon(t.expected, mode))}, ${JSON.stringify(mode)});`,
      );
    });
  }
}

function addCompileNamed(where, code) {
  addCompile(where, code);
  return compiles[compiles.length - 1].cls;
}

writeFileSync(
  join(work, 'SolutionTests.java'),
  `import java.util.*;
import java.util.concurrent.Callable;
public class SolutionTests {
  static int failed = 0, passed = 0;
  static String q(String s) { return "\\"" + s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\""; }
  static String canon(Object o, String mode, int depth) {
    if (o == null) return "null";
    List<String> parts = null;
    String childMode = mode.equals("groups") && depth == 0 ? "unordered" : "exact";
    if (o instanceof int[]) { parts = new ArrayList<>(); for (int x : (int[]) o) parts.add(String.valueOf(x)); }
    else if (o instanceof Object[]) { parts = new ArrayList<>(); for (Object x : (Object[]) o) parts.add(canon(x, childMode, depth + 1)); }
    else if (o instanceof List) { parts = new ArrayList<>(); for (Object x : (List<?>) o) parts.add(canon(x, childMode, depth + 1)); }
    if (parts != null) {
      if (mode.equals("unordered") || mode.equals("groups")) Collections.sort(parts);
      return "[" + String.join(",", parts) + "]";
    }
    if (o instanceof String) return q((String) o);
    if (o instanceof Character) return q(String.valueOf(o));
    return String.valueOf(o);
  }
  static void check(String where, Callable<Object> call, String expected, String mode) {
    try {
      String got = canon(call.call(), mode, 0);
      if (got.equals(expected)) passed++;
      else { failed++; System.out.println("FAIL " + where + " expected " + expected + " got " + got); }
    } catch (Throwable e) {
      failed++;
      System.out.println("FAIL " + where + " threw " + e);
    }
  }
  public static void main(String[] args) {
${testCalls.join('\n')}
    System.out.println("SOLUTION_TESTS passed=" + passed + " failed=" + failed);
  }
}
`,
);

writeFileSync(
  join(work, 'Runner.java'),
  `import java.io.*;
import java.lang.reflect.*;
public class Runner {
  public static void main(String[] args) throws Exception {
    PrintStream orig = System.out;
    for (String cls : args) {
      ByteArrayOutputStream buf = new ByteArrayOutputStream();
      System.setOut(new PrintStream(buf, true, "UTF-8"));
      String err = "";
      try {
        Class.forName(cls).getMethod("main", String[].class).invoke(null, (Object) new String[0]);
      } catch (InvocationTargetException e) {
        err = e.getCause().getClass().getSimpleName() + ": " + e.getCause().getMessage();
      }
      System.out.flush();
      System.setOut(orig);
      orig.println("<<<BEGIN " + cls + ">>>");
      orig.print(buf.toString("UTF-8"));
      orig.println();
      orig.println("<<<EXC " + err + ">>>");
    }
  }
}
`,
);

console.log(`Compiling ${runs.length} runnable snippets and ${compiles.length} solutions…`);
const javac = spawnSync('javac', ['-encoding', 'UTF-8', '-nowarn', '-Xlint:none', '-d', 'out', '*.java'], {
  cwd: work,
  encoding: 'utf8',
  shell: true,
});
if (javac.status !== 0) {
  const lines = (javac.stderr || javac.stdout).split(/\r?\n/);
  const errs = [];
  for (const line of lines) {
    const m = line.match(/^(\w+)\.java:(\d+): error: (.*)$/);
    if (m) {
      const src = sources.get(m[1]);
      errs.push(`  ✗ ${src ? src.where : m[1]} (line ${src ? Number(m[2]) - src.offset : m[2]}): ${m[3]}`);
    }
  }
  console.error(`Compilation failed:\n${errs.join('\n') || javac.stderr}`);
  process.exit(1);
}

const out = execFileSync('java', ['-cp', 'out', 'Runner', ...runs.map((r) => r.cls)], {
  cwd: work,
  encoding: 'utf8',
  maxBuffer: 32 * 1024 * 1024,
});

const norm = (s) =>
  String(s)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();

const results = new Map();
const re = /<<<BEGIN (\w+)>>>\n([\s\S]*?)\n<<<EXC (.*?)>>>/g;
let m;
const text = out.replace(/\r\n/g, '\n');
while ((m = re.exec(text)) !== null) results.set(m[1], { output: m[2], exc: m[3] });

let failures = 0;
for (const r of runs) {
  const got = results.get(r.cls);
  if (!got) {
    failures++;
    console.error(`  ✗ ${r.where}: no result`);
    continue;
  }
  if (r.throws) {
    if (!got.exc.startsWith(r.throws)) {
      failures++;
      console.error(`  ✗ ${r.where}: expected ${r.throws}, got ${got.exc || 'no exception'}`);
    }
    continue;
  }
  if (got.exc) {
    failures++;
    console.error(`  ✗ ${r.where}: threw ${got.exc}`);
    continue;
  }
  if (norm(got.output) !== norm(r.expected)) {
    failures++;
    console.error(`  ✗ ${r.where}\n      expected: ${JSON.stringify(norm(r.expected))}\n      actual:   ${JSON.stringify(norm(got.output))}`);
  }
}

const st = spawnSync('java', ['-cp', 'out', 'SolutionTests'], { cwd: work, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 120000 });
const stOut = `${st.stdout || ''}${st.stderr || ''}`;
const failLines = stOut.split(/\r?\n/).filter((l) => l.startsWith('FAIL'));
const summary = stOut.match(/SOLUTION_TESTS passed=(\d+) failed=(\d+)/);
for (const l of failLines) console.error(`  ✗ ${l.slice(5)}`);
if (!summary) {
  console.error(`  ✗ Solution tests did not finish:\n${stOut.slice(0, 2000)}`);
  failures++;
}
failures += failLines.length;

if (failures) {
  console.error(`\n${failures} Java check(s) failed.`);
  process.exit(1);
}
console.log(
  `✓ ${runs.length} Java snippets produced their documented output; ${compiles.length} solutions compiled; ${summary[1]} solution test runs passed.`,
);
rmSync(work, { recursive: true, force: true });
