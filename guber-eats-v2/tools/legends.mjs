/* Finds open ground big enough for a legend (legend-kinds.js), in sight of a street: node tools/legends.mjs, after every other placer. Writes src/legend-spots.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { bounds, city, overDrop, pieces } from '../tests/world.js';
const { ROOM } = await import('../src/legend-kinds.js'), { StreetProps } = await import('../src/street-props.js'), { LOCALS } = await import('../src/local-list.js'), { onTrack } = await import('../src/train.js'), { areaOf } = await import('../src/order-words.js'), { pairs, mulberry32 } = await import('../src/util.js');

const SEED = 77, STEP = 7, EACH = 9, APART = 60, REACH = 16, rng = mulberry32(SEED), CELL = 12, grid = new Map(), at = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const mark = (x, z, r) => { const k = at(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); };
for (const p of pieces.values()) for (const [x, z] of pairs(p.trees)) mark(x, z, 1.6); for (const i of new StreetProps().items) mark(i.x, i.z, 0.8); for (const l of LOCALS) mark(l[3], l[4], 3.5);
const { LotView } = await import('../src/lot-view.js'), { LOTS } = await import('../src/lot-list.js'), lots = new LotView(LOTS); for (const k of Object.keys(LOTS)) for (const c of lots.cars(k)) mark(c[0] ?? c.x, c[1] ?? c.z, 2.6);
/** Every other placed list that is rows of numbers with x and z next to each other. */
for (const [file, name, i] of [['riverside', 'RIVERSIDE_LIST', 1], ['trackside', 'TRACKSIDE_LIST', 1], ['party', 'PARTY_LIST', 1], ['patio', 'PATIO_LIST', 1], ['busker', 'BUSKER_LIST', 1], ['regular', 'REGULAR_LIST', 1], ['trail', 'TRAIL_LIST', 1], ['postcard', 'POSTCARDS', 2]]) for (const l of (await import(`../src/${file}-list.js`))[name]) mark(l[i], l[i + 1], 3);
const taken = (x, z) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if ((grid.get(at(x + i * CELL, z + j * CELL)) || []).some(([a, b, r]) => Math.hypot(a - x, b - z) < ROOM + r)) return true; return false; };
const disc = [[0, 0], ...[0.5, 1].flatMap((k) => Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.5236) * ROOM * k, Math.sin(i * 0.5236) * ROOM * k]))];
const open = (x, z) => !taken(x, z) && !city.pointInBuilding(x, z, 1, ROOM + 0.5) && !onTrack(x, z, ROOM + 3) && disc.every(([a, b]) => Math.abs(city.groundAt(x + a, z + b)) < 0.3 && !city.onStreet(x + a, z + b, 1.5) && !overDrop(x + a, z + b) && !city.freeway?.at(x + a, z + b, -6) && !city.freeway?.ramp(x + a, z + b) && !city.pointInBuilding(x + a, z + b, 1, 0.8));
const [x0, z0, x1, z1] = bounds.length === 4 ? bounds : [bounds[0][0], bounds[0][1], bounds[1][0], bounds[1][1]], found = [];
for (let x = Math.min(x0, x1) + 20; x < Math.max(x0, x1) - 20; x += STEP) for (let z = Math.min(z0, z1) + 20; z < Math.max(z0, z1) - 20; z += STEP) { const s = city.street(x, z); if (!s || !s.street.cls || s.street.cls === 3 || s.d - s.street.width / 2 > REACH - 4 || !open(x, z)) continue; found.push([x, z, Math.atan2(s.x - x, s.z - z), areaOf(x, z)]); }
const order = found.map((f) => [rng(), f]).sort((a, b) => a[0] - b[0]).map(([, f]) => f), out = []; for (const f of order) if (out.filter((o) => o[3] === f[3]).length < EACH && !out.some((o) => Math.hypot(o[0] - f[0], o[1] - f[1]) < APART)) out.push(f);
writeFileSync(new URL('../src/legend-spots.js', import.meta.url), `/* Written by tools/legends.mjs. x, z, heading toward the street */\nexport const LEGEND_SPOTS = ${JSON.stringify(out.map(([x, z, h]) => [+x.toFixed(1), +z.toFixed(1), +h.toFixed(2)])).replaceAll('],[', '],\n[')};\n`);
console.log(found.length, 'open,', out.length, 'kept', JSON.stringify(out.reduce((o, f) => ({ ...o, [f[3]]: (o[f[3]] || 0) + 1 }), {})));
