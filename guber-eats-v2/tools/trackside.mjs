/* Deals trackside-kinds.js along the real railroad: node tools/trackside.mjs, after the other placers. Writes src/trackside-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { city, pieces } from '../tests/world.js';
const { TRACKSIDE_KINDS } = await import('../src/trackside-kinds.js'), { mulberry32, pairs } = await import('../src/util.js'), { LOCALS } = await import('../src/local-list.js'), { LINES, along, onTrack } = await import('../src/train.js');

const STEP = 9, APART = 38, SEED = 1851, OUT = [4.4, 8]; // metres from the middle of the track
const trees = new Map(); for (const p of pieces.values()) for (const [x, z] of pairs(p.trees)) { const k = `${Math.floor(x / 10)},${Math.floor(z / 10)}`; if (!trees.has(k)) trees.set(k, []); trees.get(k).push([x, z]); }
const treeNear = (x, z, r) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if ((trees.get(`${Math.floor(x / 10) + i},${Math.floor(z / 10) + j}`) || []).some(([a, b]) => Math.hypot(a - x, b - z) < r)) return true; return false; };
const round = (r) => Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r]);
const free = (x, z, r) => [[0, 0], ...round(r)].every(([a, b]) => Math.abs(city.groundAt(x + a, z + b)) < 0.5 && !city.onStreet(x + a, z + b, 1.5) && !city.freeway?.at(x + a, z + b, -6) && !onTrack(x + a, z + b, 2.4)) && !city.pointInBuilding(x, z, 1, r + 0.5) && !treeNear(x, z, r + 0.4) && !LOCALS.some((l) => Math.hypot(l[3] - x, l[4] - z) < 5 + r);
const rng = mulberry32(SEED), shuffled = (list) => { const l = [...list]; for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const spots = []; for (const line of LINES) for (let s = 10; s < line.length - 10; s += STEP) { const p = along(line, s), q = along(line, s + 1), h = Math.atan2(q.x - p.x, q.z - p.z); for (const side of [-1, 1]) for (const extra of [0, 1.6]) spots.push({ p, h, side, off: OUT[0] + extra + rng() * (OUT[1] - OUT[0] - 1.6) }); }
let bag = []; const out = [];
for (const { p, h, side, off } of shuffled(spots)) {
  if (!bag.length) bag = shuffled(TRACKSIDE_KINDS.flatMap((k) => Array(k.share).fill(k)));
  const at = (k) => { const o = off + Math.max(0, k.r - 1.4); return [p.x + Math.cos(h) * o * side, p.z - Math.sin(h) * o * side]; }, i = bag.findIndex((k) => { const [x, z] = at(k); return free(x, z, k.r) && !out.some((o) => Math.hypot(o[1] - x, o[2] - z) < APART); }); if (i < 0) continue;
  const [k] = bag.splice(i, 1), [x, z] = at(k); out.push([k.id, +x.toFixed(1), +z.toFixed(1), +Math.atan2(p.x - x, p.z - z).toFixed(2)]);
}
writeFileSync(new URL('../src/trackside-list.js', import.meta.url), `/* Written by tools/trackside.mjs. Tracks (c) OpenStreetMap contributors. kind, x, z, heading (toward the tracks) */\nexport const TRACKSIDE_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(out.length, 'by the tracks', JSON.stringify(Object.fromEntries(TRACKSIDE_KINDS.map((k) => [k.id, out.filter((o) => o[0] === k.id).length]))));
