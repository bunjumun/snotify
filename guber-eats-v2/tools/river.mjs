/* Deals river-kinds.js over the open water: node tools/river.mjs. Writes src/river-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { pieces } from '../tests/world.js';
const { RIVER_KINDS } = await import('../src/river-kinds.js'), { mulberry32, pairs } = await import('../src/util.js'), { LOCALS } = await import('../src/local-list.js');

const EVERY = 7, APART = 29, SEED = 1816, KEEP = 0.62, bank = 1.2, floats = LOCALS.filter((r) => r[10].afloat);
const polys = [...pieces.values()].flatMap((p) => p.tiles.flatMap((t) => (t.water || []).map((rings) => rings.map((r) => pairs(r)))));
const inside = (x, z, ring) => { let on = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) { const [a, b] = ring[i], [c, d] = ring[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) on = !on; } return on; };
const boxes = polys.map((p) => { const xs = p[0].map((q) => q[0]), zs = p[0].map((q) => q[1]); return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; });
const wet = (x, z) => polys.some((p, i) => { const [a, b, c, d] = boxes[i]; return x >= a && x <= c && z >= b && z <= d && inside(x, z, p[0]) && !p.slice(1).some((h) => inside(x, z, h)); });
const open = (x, z, r) => wet(x, z) && Array.from({ length: 8 }, (_, i) => i * Math.PI / 4).every((a) => wet(x + Math.cos(a) * r, z + Math.sin(a) * r));
const rng = mulberry32(SEED), spots = []; for (const [a, b, c, d] of boxes) for (let x = a; x < c; x += EVERY) for (let z = b; z < d; z += EVERY) spots.push([x + rng() * EVERY, z + rng() * EVERY]);
const shuffled = (list) => { const l = [...list]; for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
let bag = []; const out = [];
for (const [x, z] of shuffled(spots)) {
  if (rng() > KEEP || out.some((o) => Math.hypot(o[1] - x, o[2] - z) < APART) || floats.some((r) => Math.hypot(r[3] - x, r[4] - z) < 9) || !open(x, z, bank)) continue;
  if (!bag.length) bag = shuffled(RIVER_KINDS.flatMap((k) => Array(k.share).fill(k))); const i = bag.findIndex((k) => open(x, z, k.r)); if (i < 0) continue; const [k] = bag.splice(i, 1); out.push([k.id, +x.toFixed(1), +z.toFixed(1), +(rng() * 6.283).toFixed(2)]);
}
writeFileSync(new URL('../src/river-list.js', import.meta.url), `/* Written by tools/river.mjs. Water (c) OpenStreetMap contributors. kind, x, z, heading */\nexport const RIVER_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(out.length, 'on the water', JSON.stringify(Object.fromEntries(RIVER_KINDS.map((k) => [k.id, out.filter((o) => o[0] === k.id).length]))));
