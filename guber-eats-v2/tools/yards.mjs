/* Deals the clutter of yard-kinds.js into real front yards, onto curbs, down real alleys and outside the real food places, and writes src/yard-list.js.  node tools/yards.mjs   (after locals.mjs and street.mjs)
   The houses, alleys and food places are real; which yard has which thing is made up. The same map always gives the same yards. */
import { writeFileSync } from 'node:fs';
import { buildings, city, core, overDrop, pieces, streets } from '../tests/world.js';
import { CIVIC } from '../src/civic-list.js';
import { CORNER_KINDS } from '../src/corner-kinds.js';
import { CORNERS } from '../src/corner-list.js';
import { LOCALS } from '../src/local-list.js';
import { LOTS } from '../src/lot-list.js';
import { DEEP, STALL, carsOf, stallAt, unpack } from '../src/lots.js';
import { NAMES } from '../src/name-list.js';
import { tallestAt } from '../src/finds.js';
import { onTrack } from '../src/train.js';
import { YARD_KINDS } from '../src/yard-kinds.js';
import { AREAS } from '../src/config.js';
import { StreetProps } from '../src/street-props.js';
import { STREET } from '../src/street-list.js';
import { KINDS } from '../src/street-kinds.js';
import { mulberry32, pairs } from '../src/util.js';

const HOUSES = 0.52, ALLEY_STEP = 24, CELL = 8, rng = mulberry32(1812), out = new Map(YARD_KINDS.map((k) => [k.id, []])), grid = new Map(), cell = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const claim = (x, z, r) => { const k = cell(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); };
const near = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, q] of grid.get(cell(x + i * CELL, z + j * CELL)) || []) if (Math.hypot(a - x, b - z) < q + r) return true; return false; };
for (const [, , , x, z, , , , , , o] of LOCALS) if (!o.afloat) claim(x, z, 2); for (const i of new StreetProps({ ...STREET, ...CORNERS }, [...KINDS, ...CORNER_KINDS]).items) claim(i.x, i.z, 1); for (const p of pieces.values()) for (const [x, z] of pairs(p.trees || [])) claim(x, z, 0.3);
const ROWS = Object.values(LOTS).flatMap(unpack), CAR = 2.2; for (const r of ROWS) for (const c of carsOf(r)) claim(c.x, c.z, CAR);
const B = city.bounds, room = (k) => k.span || Math.min(1.1, k.r || k.solid?.[0] || 0.4);
const free = (x, z, r) => !onTrack(x, z, r + 2) && x > B[0] + 8 && x < B[2] - 8 && z > B[1] + 8 && z < B[3] - 8 && !city.onStreet(x, z, r + 0.15) && !city.pointInBuilding(x, z, 1, r) && !overDrop(x, z) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z) && !near(x, z, r);
/** A shuffled deck of kinds in the right mix, dealt until it is empty and then shuffled again: a rare thing is rare, never missing. */
function deck(where) { const full = YARD_KINDS.flatMap((k) => Array(k.where[where] || 0).fill(k)); let left = []; return () => { if (!left.length) { left = [...full]; for (let i = left.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [left[i], left[j]] = [left[j], left[i]]; } } return left.pop(); }; }
const deal = { yard: deck('yard'), campus: deck('campus'), curb: deck('curb'), alley: deck('alley'), cafe: deck('cafe'), shop: deck('shop'), back: deck('back'), lot: deck('lot') };
function put(kind, x, z, h) { const r = room(kind); if (!free(x, z, r)) return false; claim(x, z, r); out.get(kind.id).push([x, z, h]); return true; }

const STUDENTS = /campus|sohud|old north|weinland/i, area = (x, z) => AREAS.find((a) => a.test(x, z)).name, size = (b) => Math.abs(b.pts.reduce((s, p, i) => { const q = b.pts[(i + 1) % b.pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
/** The wall of a house that looks at its street: its middle, the way out, and the street point. */
function frontOf(b) { let best = null; b.pts.forEach((a, i) => { const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < 3) return; const m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], n = [(q[1] - a[1]) / L, -(q[0] - a[0]) / L], s = city.street(...m); if (!s?.street.name) return; const face = ((s.x - m[0]) * n[0] + (s.z - m[1]) * n[1]) / (s.d || 1), gap = s.d - s.street.width / 2; if (face > 0.8 && gap > 2.5 && gap < 22 && (!best || gap < best.gap)) best = { m, n, L, gap }; }); return best; }
for (const b of buildings) {
  if (b.h > 11 || rng() > HOUSES) continue; const A = size(b); if (A < 50 || A > 240) continue; const f = frontOf(b); if (!f) continue; const curb = rng() < 0.16, kind = deal[curb ? 'curb' : STUDENTS.test(area(...f.m)) ? 'campus' : 'yard'](), h = Math.atan2(f.n[0], f.n[1]);
  for (let t = 0; t < 6; t++) { const side = (rng() - 0.5) * (f.L + 2), d = curb ? f.gap - 0.9 - t * 0.3 : 1.3 + rng() * Math.max(0.4, f.gap - 3.6); if (put(kind, f.m[0] + f.n[0] * d + f.n[1] * side, f.m[1] + f.n[1] * d - f.n[0] * side, h + (rng() - 0.5) * 0.5)) break; }
}
for (const s of streets) if (s.cls === 3 && !s.name) for (let d = ALLEY_STEP * rng(); d < s.length; d += ALLEY_STEP * (0.6 + rng() * 0.8)) {
  const p = s.at(d); if (![...city.houses.near(p.x, p.z)].some((b) => Math.hypot((b.x0 + b.x1) / 2 - p.x, (b.z0 + b.z1) / 2 - p.z) < 26)) continue; const side = rng() < 0.5 ? -1 : 1, kind = deal.alley(), n = [Math.cos(p.h) * side, -Math.sin(p.h) * side];
  for (let t = 0; t < 5; t++) { const o = s.width / 2 + room(kind) + 0.35 + t * 0.5; if (put(kind, p.x + n[0] * o, p.z + n[1] * o, Math.atan2(-n[0], -n[1]) + (rng() - 0.5) * 0.3)) break; }
}
for (const [X, Z] of core.food) for (let i = 0; i < 4; i++) { const kind = deal.cafe(); for (let t = 0; t < 14; t++) { const a = rng() * 6.283, r = 1.5 + rng() * 7, x = X / 10 + Math.cos(a) * r, z = Z / 10 + Math.sin(a) * r, s = city.street(x, z); if (put(kind, x, z, s ? Math.atan2(s.x - x, s.z - z) : a)) break; } }
/* Out on the walk by the doors of the shops with a name: three each, never more than ROOMY metres from the curb. Dealt last, so nothing above moves. */
const ROOMY = 6;
for (const [X, Z] of [...NAMES, ...core.food]) { const home = tallestAt(city, X / 10, Z / 10); if (home && CIVIC.has(home.id)) continue; for (let i = 0; i < 3; i++) { const kind = deal.shop(); for (let t = 0; t < 26; t++) { const a = rng() * 6.283, r = 2 + rng() * 14, x = X / 10 + Math.cos(a) * r, z = Z / 10 + Math.sin(a) * r, s = city.street(x, z), off = s ? s.d - s.street.width / 2 : 99; if (off > 1 && off < ROOMY && s.street.name && put(kind, x, z, Math.atan2(s.x - x, s.z - z))) break; } } }
/* Out back: straight through the house from its street, up to two things a yard, the length of a yard at most. Dealt last. */
const YARD = 13;
for (const b of buildings) {
  if (b.h > 11 || rng() > 0.72) continue; const A = size(b); if (A < 50 || A > 240) continue; const f = frontOf(b); if (!f) continue; const depth = Math.max(...b.pts.map((p) => (f.m[0] - p[0]) * f.n[0] + (f.m[1] - p[1]) * f.n[1])), h = Math.atan2(-f.n[0], -f.n[1]);
  for (let i = 0, n = rng() < 0.45 ? 2 : 1; i < n; i++) { const kind = deal.back(); for (let t = 0; t < 12; t++) { const side = (rng() - 0.5) * (f.L + 1), d = depth + room(kind) + 0.4 + rng() * (YARD - room(kind) * 2); if (put(kind, f.m[0] - f.n[0] * d + f.n[1] * side, f.m[1] - f.n[1] * d - f.n[0] * side, h + (rng() - 0.5) * 0.6)) break; } }
}
/* On the parking lots: lights along the back line, then something in one empty stall in every EVERY. */
const EVERY = 9, LAMP = YARD_KINDS.find((k) => k.id === 'lotlight');
for (const r of ROWS) { const s = Math.sin(r.h), c = Math.cos(r.h), out = Math.atan2(r.side * c, -r.side * s); if (r.side > 0) for (let i = 4; i < r.n; i += 12) put(LAMP, r.x + s * i * STALL, r.z + c * i * STALL, r.h + Math.PI / 2);
  for (let i = Math.floor(rng() * EVERY); i < r.n; i += EVERY) { const kind = deal.lot(), sign = kind.id.endsWith('sign') || kind.solid || /pay|charger/.test(kind.id), p = stallAt(r, i), k = sign ? DEEP * 0.52 - 0.35 : 0; put(kind, p.x - Math.sin(out) * k, p.z - Math.cos(out) * k, sign ? out : rng() * 6.283); } }

const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(Math.round(h / 6.283185 * 256 + 512) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/yard-list.js', import.meta.url), `/* Written by tools/yards.mjs. Five bytes a piece: x, z (quarter metres, 16 bit), heading. */\nexport const YARDS = {\n${YARD_KINDS.map((k) => `  ${k.id}: '${pack(out.get(k.id))}',`).join('\n')}\n};\n`);
console.log([...out.values()].reduce((n, v) => n + v.length, 0), Object.fromEntries([...out].map(([k, v]) => [k, v.length])));
