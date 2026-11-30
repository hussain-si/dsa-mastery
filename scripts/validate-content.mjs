// Validates learning content:
// - ids are unique and every reference (exercise, problem, topic) resolves
// - every exercise has what its type needs (answers, feedback for wrong options)
// - dry-run line numbers exist in their code
// - every JavaScript reference solution passes all of its tests
//
//   npm run validate
import { loadAll, walkBlocks } from './lib/loadContent.mjs';
import { runTestsSync } from '../src/execution/compare.js';

const { modules, problems, assessments, roadmap, overviews } = await loadAll();
const errors = [];
const warn = [];
const err = (where, msg) => errors.push(`  ✗ ${where}: ${msg}`);

const topicIds = new Set(roadmap.TOPICS.map((t) => t.id));
const problemById = new Map();
for (const { file, data: p } of problems) {
  if (problemById.has(p.id)) err(file, `duplicate problem id ${p.id}`);
  problemById.set(p.id, p);
}

// ---------- roadmap ----------
for (const t of roadmap.TOPICS) {
  for (const d of t.prerequisites) if (!topicIds.has(d)) err('roadmap', `${t.id} depends on unknown topic ${d}`);
  if (t.module && !modules.some((m) => m.data.id === t.module)) err('roadmap', `${t.id} points to missing module ${t.module}`);
  if (t.coveredIn && !topicIds.has(t.coveredIn.topic)) err('roadmap', `${t.id} coveredIn unknown topic`);
  if (!t.module) {
    const o = overviews[t.id];
    if (!o) err('overviews', `${t.id} has no module and no overview`);
    else {
      if (!o.definition) err('overviews', `${t.id}: missing definition`);
      if (!Array.isArray(o.points) || o.points.length < 3) err('overviews', `${t.id}: needs at least 3 points`);
      if (!o.example?.code || !['main', 'class'].includes(o.example.run) || o.example.output == null) {
        err('overviews', `${t.id}: example needs code, run ('main' or 'class') and output`);
      }
      if (o.table && o.table.rows.some((r) => r.length !== o.table.head.length)) err('overviews', `${t.id}: table row width differs from its head`);
    }
  }
}
for (const id of Object.keys(overviews)) if (!topicIds.has(id)) err('overviews', `overview for unknown topic ${id}`);

// ---------- exercises ----------
const exerciseIds = new Set();
function checkOptions(where, ex) {
  if (!Array.isArray(ex.options) || ex.options.length < 2) return err(where, 'needs at least 2 options');
  const correct = ex.options.filter((o) => o.correct).length;
  if (correct === 0) err(where, 'no correct option');
  if (!ex.multi && correct > 1) err(where, 'multiple correct options but multi is not set');
  for (const o of ex.options) if (!o.feedback) err(where, `option without feedback: ${o.text.slice(0, 40)}`);
}

function checkExercise(where, ex) {
  if (!ex.id) return err(where, 'exercise without id');
  if (!ex.title) err(where, 'missing title');
  if (!ex.level) err(where, 'missing level');
  switch (ex.type) {
    case 'predict':
      if (ex.answer == null) err(where, 'predict without answer');
      if (!ex.explain) err(where, 'predict without explanation');
      break;
    case 'fill': {
      const markers = (ex.code.match(/\[\[(\d+)\]\]/g) || []).length;
      if (markers !== ex.blanks.length) err(where, `${markers} blank markers but ${ex.blanks.length} blank definitions`);
      ex.blanks.forEach((b, i) => {
        if (!b.accept?.length) err(where, `blank ${i} has no accepted answers`);
      });
      break;
    }
    case 'bug': {
      const lines = ex.code.split('\n').length;
      if (!(ex.bugLine >= 1 && ex.bugLine <= lines)) err(where, `bugLine ${ex.bugLine} outside 1..${lines}`);
      checkOptions(where, { options: ex.fixes });
      break;
    }
    case 'trace':
      if (!ex.columns?.some((c) => !c.given)) err(where, 'trace needs at least one input column');
      for (const r of ex.rows) for (const c of ex.columns) if (r[c.key] == null) err(where, `row missing ${c.key}`);
      break;
    case 'choose':
    case 'compare':
    case 'optimize':
    case 'mcq':
      checkOptions(where, ex);
      break;
    case 'implement':
      if (!ex.js?.fn || !ex.js?.tests?.length) err(where, 'implement needs js.fn and js.tests');
      else {
        const r = runTestsSync({ code: ex.js.reference, fn: ex.js.fn, tests: ex.js.tests, compare: ex.js.compare });
        if (!r.ok) err(where, `reference fails: ${r.compileError || JSON.stringify(r.results.filter((x) => !x.passed))}`);
      }
      break;
    default:
      err(where, `unknown exercise type ${ex.type}`);
  }
}

function checkDryRun(where, dr) {
  const lines = dr.code.split('\n').length;
  dr.steps.forEach((s, i) => {
    if (s.line != null && (s.line < 1 || s.line > lines)) err(where, `dry-run step ${i + 1} line ${s.line} outside 1..${lines}`);
    if (!s.note) err(where, `dry-run step ${i + 1} has no note`);
  });
}

// ---------- modules ----------
const KNOWN_BLOCKS = new Set([
  'text', 'heading', 'code', 'callout', 'list', 'steps', 'table', 'operations', 'dryrun', 'example', 'viz', 'exercise',
  'problem', 'problems', 'solutions', 'transfer', 'keypoints', 'mistakes', 'compare', 'revision', 'explain',
]);
const KNOWN_VIZ = new Set(['hashmap', 'hashset', 'bits', 'bit-ops', 'binary-search', 'two-pointers', 'array-index', 'string-index']);

for (const { file, data: mod } of modules) {
  if (!topicIds.has(mod.topicId)) err(file, `unknown topicId ${mod.topicId}`);
  const exIds = new Set();
  for (const ex of mod.exercises) {
    if (exerciseIds.has(ex.id)) err(file, `duplicate exercise id ${ex.id}`);
    exerciseIds.add(ex.id);
    exIds.add(ex.id);
    checkExercise(`${file} › ${ex.id}`, ex);
  }
  const sectionIds = new Set();
  for (const s of mod.sections) {
    if (sectionIds.has(s.id)) err(file, `duplicate section id ${s.id}`);
    sectionIds.add(s.id);
    for (const e of s.exercises || []) if (!exIds.has(e)) err(`${file} › ${s.id}`, `section requires unknown exercise ${e}`);
    for (const p of s.problems || []) if (!problemById.has(p)) err(`${file} › ${s.id}`, `unknown problem ${p}`);
  }
  for (const { section, block } of walkBlocks(mod)) {
    const where = `${file} › ${section.id}`;
    if (!KNOWN_BLOCKS.has(block.type)) err(where, `unknown block type ${block.type}`);
    if (block.type === 'exercise' && !exIds.has(block.id)) err(where, `block references unknown exercise ${block.id}`);
    if (block.type === 'exercise' && !(section.exercises || []).includes(block.id)) warn.push(`  ! ${where}: exercise ${block.id} shown but not required by section`);
    if ((block.type === 'solutions' || block.type === 'problem') && !problemById.has(block.problemId || block.id)) err(where, `unknown problem ${block.problemId || block.id}`);
    if (block.type === 'problems') for (const id of block.ids) if (!problemById.has(id)) err(where, `unknown problem ${id}`);
    if (block.type === 'transfer') for (const it of block.items) if (it.problemId && !problemById.has(it.problemId)) err(where, `transfer to unknown problem ${it.problemId}`);
    if (block.type === 'viz' && !KNOWN_VIZ.has(block.name)) err(where, `unknown visualizer ${block.name}`);
    if (block.type === 'dryrun') checkDryRun(where, block);
  }
  // exercises defined but never shown
  const shown = new Set([...walkBlocks(mod)].filter((x) => x.block.type === 'exercise').map((x) => x.block.id));
  for (const id of exIds) if (!shown.has(id)) warn.push(`  ! ${file}: exercise ${id} is never shown`);
  if (!mod.revision?.length) err(file, 'no revision questions');
  if (!mod.keyIdeas?.length) err(file, 'no keyIdeas for the explanation check');
}

// ---------- problems ----------
let testsRun = 0;
for (const { file, data: p } of problems) {
  const where = `${file} › ${p.id}`;
  if (!topicIds.has(p.topicId)) err(where, `unknown topic ${p.topicId}`);
  if (!['basic', 'intermediate', 'advanced'].includes(p.level)) err(where, `bad level ${p.level}`);
  for (const f of ['statement', 'examples', 'constraints', 'understand', 'thinking', 'hints', 'solutions', 'mistakes', 'edgeCases', 'whyItWorks']) {
    if (p[f] == null || (Array.isArray(p[f]) && !p[f].length)) err(where, `missing ${f}`);
  }
  for (const s of p.solutions || []) {
    for (const f of ['id', 'name', 'idea', 'code', 'time', 'space', 'when']) if (!s[f]) err(`${where} › ${s.id}`, `solution missing ${f}`);
    if (s.dryrun) checkDryRun(`${where} › ${s.id}`, s.dryrun);
  }
  for (const v of p.variations || []) if (v.problemId && !problemById.has(v.problemId)) err(where, `variation links unknown problem ${v.problemId}`);
  const js = p.workspace?.js;
  if (!js) {
    warn.push(`  ! ${where}: no JavaScript tests (Java self-check only)`);
    continue;
  }
  if (!p.workspace.javaSignature && !p.workspace.javaStarter) err(where, 'workspace needs javaSignature or javaStarter');
  const r = runTestsSync({ code: js.reference, fn: js.fn, tests: js.tests, compare: js.compare });
  testsRun += js.tests.length;
  if (r.compileError) err(where, `reference does not compile: ${r.compileError}`);
  for (const t of r.results.filter((x) => !x.passed)) {
    err(where, `reference fails test ${t.index + 1}: args ${t.args} expected ${t.expected} got ${t.actual ?? t.error}`);
  }
}

// ---------- assessments ----------
for (const { file, data: a } of assessments) {
  {
    const where = `${file} › ${a.topicId}`;
    if (!topicIds.has(a.topicId)) err(where, 'unknown topic');
    const p = problemById.get(a.implementation?.problemId);
    if (!p) err(where, `unknown implementation problem ${a.implementation?.problemId}`);
    else if (!p.assessmentOnly) err(where, `${p.id} must be assessmentOnly so it stays unseen`);
    for (const it of a.items) {
      if (!['concept', 'pattern', 'complexity', 'edge'].includes(it.dimension)) err(`${where} › ${it.id}`, `bad dimension ${it.dimension}`);
      checkOptions(`${where} › ${it.id}`, it);
    }
    if (!a.explain?.keyIdeas?.length) err(where, 'explain step needs keyIdeas');
  }
}

if (warn.length) console.log(`Warnings:\n${warn.join('\n')}\n`);
if (errors.length) {
  console.error(`Content validation failed with ${errors.length} error(s):\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(
  `✓ Content valid: ${modules.length} modules, ${exerciseIds.size} exercises, ${problems.length} problems, ${testsRun} reference tests passed.`,
);
