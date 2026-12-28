/* Paints rows of stalls on every real parking lot in the ground tiles and writes src/lot-list.js, one string for each piece of town.  node tools/lots.mjs   (after locals.mjs and street.mjs, before yards.mjs)
   The outlines are real; the rows are a guess, laid along each lot's longest side. */
import { writeFileSync } from 'node:fs';
import { city, core, overDrop, pieces } from '../tests/world.js';
import { DOORS } from '../src/grounds.js';
import { CORNER_KINDS } from '../src/corner-kinds.js';
import { CORNERS } from '../src/corner-list.js';
import { LOCALS } from '../src/local-list.js';
import { carsOf, pack, rowsOf } from '../src/lots.js';
import { KINDS } from '../src/street-kinds.js';
import { STREET } from '../src/street-list.js';
import { StreetProps } from '../src/street-props.js';
import { onTrack } from '../src/train.js';
import { pairs } from '../src/util.js';
import { VENUES } from '../src/venues.js';

const SMALL = 220, CELL = 12, B = city.bounds, grid = new Map(), cell = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const keep = (x, z, r) => { const k = cell(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); }, busy = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, r] of grid.get(cell(x + i * CELL, z + j * CELL)) || []) if (Math.hypot(a - x, b - z) < r) return true; return false; };
for (const r of LOCALS) if (!r[10].afloat) keep(r[3], r[4], 5.5); for (const i of new StreetProps({ ...STREET, ...CORNERS }, [...KINDS, ...CORNER_KINDS]).items) keep(i.x, i.z, 2.6); for (const p of pieces.values()) for (const [x, z] of pairs(p.trees || [])) keep(x, z, 2.4);
for (const [x, z] of core.food) keep(x / 10, z / 10, 9); for (const d of DOORS) keep(d.out.x, d.out.z, 11); for (const v of VENUES) { const { x, z } = v; if (!Number.isFinite(x) || !Number.isFinite(z)) throw new Error(`A venue without a place: ${JSON.stringify(v).slice(0, 80)}`); keep(x, z, 11); }
const free = (x, z) => !busy(x, z) && !city.onStreet(x, z, 1.6) && !city.pointInBuilding(x, z, 1, 1.8) && !overDrop(x, z) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z) && !onTrack(x, z, 4);
const area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2), sliced = (v, o) => Math.abs(((v - o) / core.tile) - Math.round((v - o) / core.tile)) * core.tile < 0.3, cut = (a, b) => (Math.abs(a[0] - b[0]) < 0.3 && sliced(a[0], B[0])) || (Math.abs(a[1] - b[1]) < 0.3 && sliced(a[1], B[1]));
const out = [...pieces].map(([key, p]) => [key, p.tiles.flatMap((t) => t.lot || []).map((rings) => rings.map((r) => pairs(r))).filter((r) => area(r[0]) > SMALL).flatMap((r) => rowsOf(r, free, cut))]).filter(([, rows]) => rows.length);
writeFileSync(new URL('../src/lot-list.js', import.meta.url), `/* Written by tools/lots.mjs. Rows of parking stalls by piece of town, eight bytes a row. Outlines (c) OpenStreetMap contributors; the rows are a guess. */\nexport const LOTS = {\n${out.map(([k, rows]) => `  '${k}': '${pack(rows)}',`).join('\n')}\n};\n`);
const all = out.flatMap(([, r]) => r); console.log(`${all.length} rows, ${all.reduce((n, r) => n + r.n, 0)} stalls, ${all.reduce((n, r) => n + carsOf(r).length, 0)} cars`);
