/* Every kind of find is drawn by one shape. Two shape files using the same name would quietly replace each other. */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { SHAPES } from '../src/local-shapes.js';
import { PLACES } from '../src/finds.js';

const src = new URL('../src/', import.meta.url), text = readFileSync(new URL('local-shapes.js', src), 'utf8');
const solid = () => new Proxy(() => [], { get: () => () => [] });

test('no two shape files use the same name', async () => {
  const owner = new Map(), clash = []; const claim = (kind, file) => { if (owner.has(kind)) clash.push(`${kind}: ${owner.get(kind)} and ${file}`); else owner.set(kind, file); };
  for (const m of text.matchAll(/^ {2}(\w+): \{ size/gm)) claim(m[1], 'local-shapes.js');
  let files = 0;
  for (const f of readdirSync(src).filter((n) => /(-shapes|wall-signs)\.js$/.test(n) && n !== 'local-shapes.js')) {
    for (const [name, make] of Object.entries(await import(new URL(f, src)))) {
      if (typeof make !== 'function' || !new RegExp(`\\.\\.\\.${name}\\(`).test(text)) continue;
      files++; const helpers = Object.fromEntries(['box', 'cyl', 'ball', 'ring', 'person', 'statue'].map((k) => [k, solid()]));
      for (const kind of Object.keys(make(helpers))) claim(kind, f);
    }
  }
  assert.ok(files > 25, `only ${files} shape files were read`);
  assert.ok(owner.size > Object.keys(SHAPES).length * 0.9, `${owner.size} of ${Object.keys(SHAPES).length} names were read`);
  assert.deepEqual(clash, []);
});

test('every board has words on it, not numbers', () => {
  const bad = PLACES.flatMap((p) => { const make = SHAPES[p.kind].text; if (!make) return []; const b = make(p.o ?? {}); return [b].flat().filter((t) => t?.lines && !t.lines.every((l) => typeof l === 'string')).map(() => p.name || p.kind); });
  assert.deepEqual(bad, []);
});
