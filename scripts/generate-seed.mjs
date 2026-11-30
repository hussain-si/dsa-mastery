// Generates supabase/seed.sql from the content files, so the database
// catalogue always matches the content bundled with the app.
//
//   npm run db:seed   →  writes supabase/seed.sql
//
// The seed upserts rows (insert … on conflict do update), so it is safe to run
// again after editing content. It never deletes user data.
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAll } from './lib/loadContent.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { modules, problems, assessments, roadmap } = await loadAll();

const q = (s) => (s == null ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const j = (o) => `${q(JSON.stringify(o))}::jsonb`;
const arr = (a) => (a.length ? `array[${a.map(q).join(', ')}]::text[]` : `'{}'::text[]`);

function upsert(table, cols, rows, conflict, updateCols = cols.filter((c) => !conflict.includes(c))) {
  if (!rows.length) return '';
  const values = rows.map((r) => `  (${r.join(', ')})`).join(',\n');
  const update = updateCols.length ? `do update set ${updateCols.map((c) => `${c} = excluded.${c}`).join(', ')}` : 'do nothing';
  return `insert into public.${table} (${cols.join(', ')}) values\n${values}\non conflict (${conflict.join(', ')}) ${update};\n`;
}

const order = roadmap.orderedTopics().map((t) => t.id);
const out = [];
out.push(`-- GENERATED FILE: do not edit by hand. Run \`npm run db:seed\` to regenerate.
-- Generated ${new Date().toISOString()} from src/content.
-- Run after schema.sql. Safe to run repeatedly.

begin;
`);

// Topics and dependencies
out.push(
  upsert(
    'topics',
    ['id', 'stage', 'title', 'summary', 'sort_order', 'module_id', 'learn'],
    roadmap.TOPICS.map((t) => [q(t.id), t.stage, q(t.title), q(t.summary), order.indexOf(t.id), q(t.module || null), j(t.learn || [])]),
    ['id'],
  ),
);
out.push('delete from public.topic_dependencies;\n');
out.push(
  upsert(
    'topic_dependencies',
    ['topic_id', 'depends_on'],
    roadmap.TOPICS.flatMap((t) => t.prerequisites.map((p) => [q(t.id), q(p)])),
    ['topic_id', 'depends_on'],
    [],
  ),
);

// Lessons (one per module) and their exercises
const mods = modules.map((m) => m.data).sort((a, b) => order.indexOf(a.topicId) - order.indexOf(b.topicId));
out.push(
  upsert(
    'lessons',
    ['id', 'topic_id', 'title', 'subtitle', 'sort_order', 'section_ids', 'content'],
    mods.map((m, i) => {
      const { exercises, ...content } = m;
      return [q(m.id), q(m.topicId), q(m.title), q(m.subtitle), i, arr(m.sections.map((s) => s.id)), j(content)];
    }),
    ['id'],
  ),
);
out.push(
  upsert(
    'exercises',
    ['id', 'lesson_id', 'topic_id', 'type', 'level', 'content'],
    mods.flatMap((m) => m.exercises.map((e) => [q(e.id), q(m.id), q(m.topicId), q(e.type), q(e.level), j(e)])),
    ['id'],
  ),
);

// Problems and solutions
const probs = problems.map((p) => p.data);
out.push(
  upsert(
    'problems',
    ['id', 'topic_id', 'title', 'level', 'patterns', 'assessment_only', 'content'],
    probs.map((p) => {
      const { solutions, ...content } = p;
      return [q(p.id), q(p.topicId), q(p.title), q(p.level), arr(p.patterns), p.assessmentOnly ? 'true' : 'false', j(content)];
    }),
    ['id'],
  ),
);
out.push(
  upsert(
    'solutions',
    ['id', 'problem_id', 'name', 'sort_order', 'time_complexity', 'space_complexity', 'java_code', 'content'],
    probs.flatMap((p) =>
      p.solutions.map((s, i) => {
        const { code, ...rest } = s;
        return [q(`${p.id}:${s.id}`), q(p.id), q(s.name), i, q(s.time), q(s.space), q(code), j(rest)];
      }),
    ),
    ['id'],
  ),
);

// Assessments
out.push(
  upsert(
    'assessments',
    ['topic_id', 'problem_id', 'content'],
    assessments.map(({ data: a }) => [q(a.topicId), q(a.implementation.problemId), j(a)]),
    ['topic_id'],
  ),
);

out.push(`
-- The single demo profile used until Supabase Auth is enabled.
insert into public.profiles (id, display_name)
values ('00000000-0000-4000-8000-000000000001', 'Learner')
on conflict (id) do nothing;

commit;
`);

const sql = out.join('\n');
writeFileSync(join(root, 'supabase', 'seed.sql'), sql);
const exCount = mods.reduce((n, m) => n + m.exercises.length, 0);
const solCount = probs.reduce((n, p) => n + p.solutions.length, 0);
console.log(
  `✓ supabase/seed.sql written (${(sql.length / 1024).toFixed(0)} KB): ${roadmap.TOPICS.length} topics, ${mods.length} lessons, ${exCount} exercises, ${probs.length} problems, ${solCount} solutions, ${assessments.length} assessments.`,
);
