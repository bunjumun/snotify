/* Deals riverside-kinds.js along the banks: node tools/riverside.mjs, after the other placers. Writes src/riverside-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { city, pieces } from '../tests/world.js';
const { RIVERSIDE_KINDS } = await import('../src/riverside-kinds.js'), { mulberry32, pairs } = await import('../src/util.js'), { LOCALS } = await import('../src/local-list.js');

const STEP = 5, APART = 24, SEED = 614, BACK = [3, 13]; // metres from the water's edge
const rings = [...pieces.values()].flatMap((p) => p.tiles.flatMap((t) => (t.water || []).flatMap((rs) => rs.map((r) => pairs(r)))));
const boxes = rings.map((r) => [Math.min(...r.map((q) => q[0])), Math.min(...r.map((q) => q[1])), Math.max(...r.map((q) => q[0])), Math.max(...r.map((q) => q[1]))]);
const inside = (x, z, ring) => { let on = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) { const [a, b] = ring[i], [c, d] = ring[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) on = !on; } return on; };
const wet = (x, z) => rings.some((r, i) => { const [a, b, c, d] = boxes[i]; return x >= a && x <= c && z >= b && z <= d && inside(x, z, r); });
const trees = new Map(); for (const p of pieces.values()) for (const [x, z] of pairs(p.trees)) { const k = `${Math.floor(x / 10)},${Math.floor(z / 10)}`; if (!trees.has(k)) trees.set(k, []); trees.get(k).push([x, z]); }
const treeNear = (x, z, r) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if ((trees.get(`${Math.floor(x / 10) + i},${Math.floor(z / 10) + j}`) || []).some(([a, b]) => Math.hypot(a - x, b - z) < r)) return true; return false; };
const round = (r, n = 8) => Array.from({ length: n }, (_, i) => [Math.cos(i * 2 * Math.PI / n) * r, Math.sin(i * 2 * Math.PI / n) * r]);
const free = (x, z, r) => [[0, 0], ...round(r)].every(([a, b]) => !wet(x + a, z + b) && city.groundAt(x + a, z + b) > -0.5 && !city.onStreet(x + a, z + b, 1.5) && !city.freeway?.at(x + a, z + b, -6)) && !city.pointInBuilding(x, z, 1, r + 0.5) && !treeNear(x, z, r + 0.4) && !LOCALS.some((l) => Math.hypot(l[3] - x, l[4] - z) < 5 + r);
/** Which way the nearest water is, or null when it is too close or too far. */
const toWater = (x, z) => { for (let d = 1; d <= BACK[1]; d += 1) for (const [a, b] of round(d, 16)) if (wet(x + a, z + b)) return d < BACK[0] ? null : Math.atan2(a, b); return null; };
const rng = mulberry32(SEED), shuffled = (list) => { const l = [...list]; for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const seen = new Set(), spots = []; for (const r of rings) r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = 0; d < l; d += STEP) for (const s of [-1, 1]) { const off = s * (BACK[0] + rng() * 6), x = p[0] + (q[0] - p[0]) * d / l - (q[1] - p[1]) / l * off, z = p[1] + (q[1] - p[1]) * d / l + (q[0] - p[0]) / l * off, k = `${Math.round(x / 4)},${Math.round(z / 4)}`; if (!seen.has(k)) { seen.add(k); spots.push([x, z]); } } });
let bag = []; const out = [];
for (const [x, z] of shuffled(spots)) {
  if (out.some((o) => Math.hypot(o[1] - x, o[2] - z) < APART) || !free(x, z, 0.8)) continue; const h = toWater(x, z); if (h === null) continue;
  if (!bag.length) bag = shuffled(RIVERSIDE_KINDS.flatMap((k) => Array(k.share).fill(k))); const i = bag.findIndex((k) => free(x, z, k.r)); if (i < 0) continue; const [k] = bag.splice(i, 1); out.push([k.id, +x.toFixed(1), +z.toFixed(1), +h.toFixed(2)]);
}
writeFileSync(new URL('../src/riverside-list.js', import.meta.url), `/* Written by tools/riverside.mjs. Water (c) OpenStreetMap contributors. kind, x, z, heading (toward the water) */\nexport const RIVERSIDE_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(out.length, 'on the banks', JSON.stringify(Object.fromEntries(RIVERSIDE_KINDS.map((k) => [k.id, out.filter((o) => o[0] === k.id).length]))));
