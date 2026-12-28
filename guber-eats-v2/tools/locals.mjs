/* Puts the rows of locals-src.mjs on the ground: beside, not inside, buildings and streets, clear of water, and where the van can come near enough to find them.  node tools/locals.mjs */
import { writeFileSync } from 'node:fs';
import { city, overDrop, pieces } from '../tests/world.js';
import { SHAPES } from '../src/local-shapes.js';
import { Config } from '../src/config.js';
import { pairs } from '../src/util.js';
import { FESTIVALS, ROWS } from './locals-src.mjs';

const VAN = 1.5, STEP = 2, trees = new Map(), cellOf = (x, z) => `${Math.floor(x / 8)},${Math.floor(z / 8)}`;
for (const p of pieces.values()) for (const [x, z] of pairs(p.trees || [])) { const k = cellOf(x, z); trees.set(k, [...(trees.get(k) || []), [x, z]]); }
/** No trunk in it, and no crown right over a small thing. */
const openSky = (x, z, r) => { const m = Math.min(r + 1.4, 7); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b] of trees.get(cellOf(x + i * 8, z + j * 8)) || []) if (Math.hypot(a - x, b - z) < m) return false; return true; };
const clearFor = (x, z, r) => !city.pointInBuilding(x, z, 1, r) && !city.onStreet(x, z, r + 0.3) && !overDrop(x, z) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z);
const drivable = (x, z) => !overDrop(x, z) && !city.collide({ x, z }, VAN, 0, false).length;
/** Is there a way for the van from a street to within `near` of the spot? */
export function reachable(x, z, near) {
  const seen = new Set(), todo = []; for (let i = -near; i <= near; i += STEP) for (let j = -near; j <= near; j += STEP) if (Math.hypot(i, j) < near - 1) todo.push([Math.round(i / STEP), Math.round(j / STEP)]);
  while (todo.length) { const [i, j] = todo.pop(), k = `${i},${j}`; if (seen.has(k) || Math.hypot(i, j) * STEP > 160) continue; seen.add(k); const px = x + i * STEP, pz = z + j * STEP; if (!drivable(px, pz)) continue; if (city.onStreet(px, pz)) return true; todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } return false;
}
const options = (t) => Object.fromEntries((t || '').split(',').filter(Boolean).map((p) => { const [k, v] = p.split('='); return [k, 'c,bg'.includes(k) ? parseInt(v, 16) : Number.isFinite(+v) ? +v : v]; }));
const years = (t) => { const m = /^(\?)?(\d*)\s*-?\s*(\d*)/.exec(t.trim()); return [m[2] ? +m[2] : 0, m[3] ? +m[3] : 9999, m[1] ? 1 : 0]; };
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const out = [], lost = [], moved = [], taken = [];
/** A festival is a stage that can be found, with tents, people and bunting round it. */
const party = (row, f) => { const [name, X, Z, when, line, colours, extras, tents] = row.split('|'), c = colours.split(','), at = (i, r) => [Math.round(+X + Math.cos(i * 2.4 + f) * r), Math.round(+Z + Math.sin(i * 2.4 + f) * r)], put = (kind, i, r, opt) => `${kind}||${at(i, r).join('|')}|${when}||${opt}`;
  return [`stage|${name}|${X}|${Z}|${when}|${line}|c=${c[0]},far=90,near=30`, put('banner', 1, 14, `c=${c[0]},t=${name.replace(/^Independents' Day.*/, "Independents' Day").toUpperCase()}`), put('crowd', 2, 9, `i=${f % 7}`), put('crowd', 3, 11, `i=${(f + 3) % 7}`), put('crowd', 5, 13, `i=${(f + 5) % 7}`), ...Array.from({ length: +tents }, (_, i) => put('tent', i + 6, 15 + i * 2.2, `c=${c[i % c.length]},i=${(i + f) % 12}`)), ...extras.split(',').map((k, i) => put(k, i + 20, k === 'wheel' ? 34 : 17 + i * 5, `i=${f % 6}${k === 'wheel' ? ',far=160' : ''}`))]; };
for (const row of [...ROWS.trim().split('\n'), ...FESTIVALS.trim().split('\n').flatMap(party)]) {
  const [kind, name, X, Z, when, line, opt] = row.split('|'), o = options(opt), [from, to, unsure] = years(when), shape = SHAPES[kind]; if (!shape) throw new Error(`No shape for ${kind} (${name})`); const size = shape.size(o), near = o.near || Config.finds.radius + size; let best = null;
  if (o.afloat) { if (!overDrop(+X, +Z) || !reachable(+X, +Z, near)) { lost.push(name); continue; } best = { x: +X, z: +Z, r: 0 }; }
  for (let r = 0; r <= (o.far || 44) && !best; r += r > 44 ? 3 : 1.5) for (let k = 0, n = r ? Math.ceil(r * 1.6) : 1; k < n; k++) { const a = k / n * 6.2832, x = +X + Math.cos(a) * r, z = +Z + Math.sin(a) * r; if (clearFor(x, z, size) && openSky(x, z, size) && !taken.some((t) => t.from <= to + 9 && t.to + 9 >= from && Math.hypot(t.x - x, t.z - z) < t.size + size) && (!name || reachable(x, z, near))) { best = { x, z, r }; break; } }
  if (!best) { lost.push(name || `${kind} at ${X} ${Z}`); continue; } if (best.r > 6) moved.push(`${name || kind} ${best.r.toFixed(0)} m`); taken.push({ ...best, size, from, to }); const s = city.street(best.x, best.z), h = o.h0 ?? (s ? Math.atan2(s.x - best.x, s.z - best.z) : 0);
  out.push([name ? slug(name) : '', kind, name, +best.x.toFixed(1), +best.z.toFixed(1), +h.toFixed(2), from, to, unsure, line, o]);
}
const ids = out.map((r) => r[0]).filter(Boolean); if (new Set(ids).size !== ids.length) throw new Error(`Two finds share an id: ${ids.filter((d, i) => ids.indexOf(d) !== i)}`);
writeFileSync(new URL('../src/local-list.js', import.meta.url), `/* Written by tools/locals.mjs from tools/locals-src.mjs: change that and run it again. Positions (c) OpenStreetMap contributors.\n   id, kind, name, x, z, heading, first year, last year, years not certain, line, options */\nexport const LOCALS = [\n${out.map((r) => `  ${JSON.stringify(r)},`).join('\n')}\n];\n`);
console.log(`${out.length} placed, ${ids.length} of them finds. No room for: ${lost.join('; ') || 'none'}\nMoved over 6 m: ${moved.join('; ') || 'none'}`);
