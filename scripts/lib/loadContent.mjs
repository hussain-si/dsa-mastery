// Loads content files directly (without the app's index) so scripts work
// even while some modules are still being written.
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CONTENT_DIR = join(root, 'src', 'content');

async function loadDir(sub) {
  const dir = join(CONTENT_DIR, sub);
  if (!existsSync(dir)) return [];
  const files = readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'index.js');
  const out = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(join(dir, f)).href);
    out.push({ file: `${sub}/${f}`, data: mod.default });
  }
  return out;
}

export async function loadAll() {
  const modules = await loadDir('modules');
  const problemFiles = await loadDir('problems');
  const assessmentFiles = await loadDir('assessments');
  const roadmap = await import(pathToFileURL(join(CONTENT_DIR, 'roadmap.js')).href);
  const { OVERVIEWS: overviews } = await import(pathToFileURL(join(CONTENT_DIR, 'overviews.js')).href);
  return {
    overviews,
    modules,
    problems: problemFiles.flatMap((f) => f.data.map((p) => ({ file: f.file, data: p }))),
    assessments: assessmentFiles.map((f) => ({ file: f.file, data: f.data })),
    roadmap,
  };
}

/** Walk every block in a module, including `alt` blocks and operations items. */
export function* walkBlocks(mod) {
  for (const s of mod.sections) {
    for (const list of [s.blocks || [], s.alt || []]) {
      for (const b of list) {
        yield { section: s, block: b };
        if (b.type === 'operations') {
          for (const it of b.items) yield { section: s, block: { ...it, type: 'code', title: it.name } };
        }
      }
    }
  }
}
