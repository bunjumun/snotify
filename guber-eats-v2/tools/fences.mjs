/* Fences and hedges along real front yards: writes src/fence-list.js.  node tools/fences.mjs   (last of all, after yards.mjs)
   The houses are real, the fences are made up, with a mix that follows the neighborhood. The same map always gives the same fences. */
import { writeFileSync } from 'node:fs';
import { buildings, city, overDrop, pieces } from '../tests/world.js';
import { AREAS } from '../src/config.js';
import { FENCE_KINDS, PANEL } from '../src/fence-kinds.js';
import { LOCALS } from '../src/local-list.js';
import { StreetProps } from '../src/street-props.js';
import { onTrack } from '../src/train.js';
import { mulberry32, pairs } from '../src/util.js';

const SHARE = 0.34, WALK = 2.6, DEEPEST = 11, CELL = 8, SORT = [[/German|Vic Village|Brewery|Olde Towne|Italian|Harrison/, 'old'], [/Clintonville|Old North/, 'wood'], [/Linden|Franklinton|King|Milo|Weinland/, 'wire']], rng = mulberry32(1851), out = new Map(FENCE_KINDS.map((k) => [k.id, []])), grid = new Map(), cell = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const claim = (x, z, r) => { const k = cell(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); }, near = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, q] of grid.get(cell(x + i * CELL, z + j * CELL)) || []) if (Math.hypot(a - x, b - z) < q + r) return true; return false; };
for (const [, , , x, z, , , , , , o] of LOCALS) if (!o.afloat) claim(x, z, 1.8); const fences = new Set(FENCE_KINDS.map((k) => k.id)); for (const i of new StreetProps().items) if (!fences.has(i.kind.id)) claim(i.x, i.z, Math.min(1.1, i.kind.span || i.kind.r || 0.5)); for (const p of pieces.values()) for (const [x, z] of pairs(p.trees || [])) claim(x, z, 0.25);
const B = city.bounds, free = (x, z, r) => x > B[0] + 8 && x < B[2] - 8 && z > B[1] + 8 && z < B[3] - 8 && !onTrack(x, z, 4) && !city.onStreet(x, z, 1.2) && !city.pointInBuilding(x, z, 1, r) && !overDrop(x, z) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z) && !near(x, z, r);
const decks = new Map(), sortOf = (x, z) => SORT.find(([t]) => t.test(AREAS.find((a) => a.test(x, z)).name))?.[1] || 'wood';
const deal = (sort) => { let d = decks.get(sort); if (!d?.length) { d = FENCE_KINDS.flatMap((k) => Array(k.share[sort]).fill(k)); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } decks.set(sort, d); } return d.pop(); };
const size = (b) => Math.abs(b.pts.reduce((s, p, i) => { const q = b.pts[(i + 1) % b.pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
function frontOf(b) { let best = null; b.pts.forEach((a, i) => { const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < 3) return; const m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], n = [(q[1] - a[1]) / L, -(q[0] - a[0]) / L], s = city.street(...m); if (!s?.street.name) return; const face = ((s.x - m[0]) * n[0] + (s.z - m[1]) * n[1]) / (s.d || 1), gap = s.d - s.street.width / 2; if (face > 0.8 && gap > 2.5 && gap < 22 && (!best || gap < best.gap)) best = { m, n, L, gap }; }); return best; }
let yards = 0;
for (const b of buildings) {
  if (b.h > 11 || rng() > SHARE) continue; const A = size(b); if (A < 50 || A > 240) continue; const f = frontOf(b); if (!f || f.gap < WALK + 1.6) continue;
  const kind = deal(sortOf(...f.m)), d = Math.min(DEEPEST, f.gap - WALK), h = Math.atan2(f.n[0], f.n[1]), half = Math.ceil((f.L + 1.2) / 2 / PANEL), at = (side, deep) => [f.m[0] + f.n[0] * deep + f.n[1] * side, f.m[1] + f.n[1] * deep - f.n[0] * side], made = [];
  /** The front has a gap in the middle for whoever still comes to the door; the sides run back to the house. */
  for (let i = -half; i < half; i++) made.push([...at((i + 0.5) * PANEL + (i < 0 ? -0.5 : 0.5), d), h]); const edge = half * PANEL + 0.5; for (const s of [-1, 1]) for (let t = PANEL / 2; t < d - 0.4; t += PANEL) made.push([...at(s * edge, d - t), h + Math.PI / 2]);
  const good = made.filter(([x, z]) => free(x, z, 0.35)); if (good.length < 4) continue; yards++; for (const g of good) out.get(kind.id).push(g); for (const [x, z] of good) claim(x, z, 0.5);
}
const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(((Math.round(h / 6.283185 * 256) % 256) + 256) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/fence-list.js', import.meta.url), `/* Written by tools/fences.mjs. Five bytes a panel: x, z (quarter metres, 16 bit), heading. */\nexport const FENCES = {\n${FENCE_KINDS.map((k) => `  ${k.id}: '${pack(out.get(k.id))}',`).join('\n')}\n};\n`);
console.log(yards, 'yards,', [...out].map(([k, v]) => `${k} ${v.length}`).join(', '));
