// Verifies the in-browser Java runner against the outputs that real javac/java
// produced (scripts/validate-java.mjs checks those same expectations):
//   - every runnable Java snippet must print exactly its documented output
//   - every Java solution must pass all of its problem's tests
//   - starter code must compile
import { loadAll, walkBlocks } from './lib/loadContent.mjs';
import { runJavaMain, runJavaTests } from '../src/execution/java/index.js';

const { modules, problems, overviews } = await loadAll();
const fails = [];
const norm = (s) =>
  String(s)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();

const wrap = (code, mode) =>
  mode === 'class'
    ? `import java.util.*;\npublic class Main {\n${code}\n}\n`
    : `import java.util.*;\npublic class Main {\npublic static void main(String[] args) throws Exception {\n${code}\n}\n}\n`;

let snippets = 0;
const check = (where, code, mode, expected) => {
  snippets++;
  const r = runJavaMain({ source: wrap(code, mode) });
  if (r.compileErrors) {
    fails.push(`✗ ${where}: compile error line ${r.compileErrors[0].line - (mode === 'class' ? 2 : 3)}: ${r.compileErrors[0].message}`);
    return;
  }
  if (!r.ok) {
    fails.push(`✗ ${where}: ${r.error}\n    output so far: ${JSON.stringify(r.output)}`);
    return;
  }
  if (norm(r.output) !== norm(expected)) fails.push(`✗ ${where}\n    expected: ${JSON.stringify(norm(expected))}\n    actual:   ${JSON.stringify(norm(r.output))}`);
};

for (const { file, data: mod } of modules) {
  for (const { section, block } of walkBlocks(mod)) {
    if (block.type === 'code' && block.run) check(`${file} › ${section.id} › ${block.title || 'code'}`, block.code, block.run, block.output ?? '');
  }
  for (const ex of mod.exercises) if (ex.type === 'predict' && ex.run) check(`${file} › ${ex.id}`, ex.code, ex.run, ex.answer);
}
for (const [id, o] of Object.entries(overviews)) check(`overviews.js › ${id}`, o.example.code, o.example.run, o.example.output);

let solutionRuns = 0;
for (const { file, data: p } of problems) {
  const js = p.workspace?.js;
  const sig = p.workspace?.javaSignature;
  if (!js || !sig) continue;
  for (const s of p.solutions) {
    const src = `import java.util.*;\nclass Solution {\n${s.code}\n}\n`;
    const r = runJavaTests({ source: src, signature: sig, tests: js.tests, compare: js.compare });
    solutionRuns += js.tests.length;
    if (r.compileErrors) fails.push(`✗ ${file} › ${p.id} › ${s.id}: compile error line ${r.compileErrors[0].line - 2}: ${r.compileErrors[0].message}`);
    else for (const t of r.results.filter((x) => !x.passed)) fails.push(`✗ ${file} › ${p.id} › ${s.id} › test ${t.index + 1}: expected ${t.expected}, got ${t.actual ?? t.error}`);
  }
  // starter code must compile (it has an empty body, so we only check for compile errors other than "missing return")
  const starter = `import java.util.*;\n\nclass Solution {\n    ${sig} {\n        return ${defaultReturn(sig)};\n    }\n}\n`;
  const sr = runJavaTests({ source: starter, signature: sig, tests: js.tests.slice(0, 1), compare: js.compare });
  if (sr.compileErrors) fails.push(`✗ ${file} › ${p.id}: starter does not compile: ${sr.compileErrors[0].message}`);
}

function defaultReturn(sig) {
  const ret = sig.trim().split(/\s+/)[1];
  if (['int', 'long', 'short', 'byte', 'double', 'float'].includes(ret)) return '0';
  if (ret === 'boolean') return 'false';
  if (ret === 'char') return "' '";
  return 'null';
}

if (fails.length) {
  console.error(fails.join('\n'));
  console.error(`\n${fails.length} runner check(s) failed (${snippets} snippets, ${solutionRuns} solution test runs).`);
  process.exit(1);
}
console.log(`✓ Java runner: ${snippets} snippets match javac output; ${solutionRuns} solution test runs passed.`);
