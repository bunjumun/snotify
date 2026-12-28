/* Puts things against the alley side of real shops: writes src/alley-list.js.  node tools/alleys.mjs   (after jobs.mjs: it keeps clear of everything already standing) */
import { writeFileSync } from 'node:fs';
import { buildings, city, overDrop } from '../tests/world.js';
import { ALLEY_KINDS } from '../src/alley-kinds.js';
import { CORNERS } from '../src/corner-list.js';
import { FENCES } from '../src/fence-list.js';
import { JOBS } from '../src/job-list.js';
import { LOCALS } from '../src/local-list.js';
import { STREET } from '../src/street-list.js';
import { StreetProps } from '../src/street-props.js';
import { mulberry32 } from '../src/util.js';
import { YARDS } from '../src/yard-list.js';

const rng = mulberry32(1961), GAP = 24, OUT = 0.72, CELL = 20, out = new Map(ALLEY_KINDS.map((k) => [k.id, []])), grid = new Map(), key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const mark = (x, z, r) => { const k = key(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); }; for (const t of new StreetProps({ ...STREET, ...YARDS, ...CORNERS, ...FENCES, ...JOBS }).items) mark(t.x, t.z, 0.6); for (const l of LOCALS) mark(l[3], l[4], 2.2);
const clear = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, q] of grid.get(key(x + i * CELL, z + j * CELL)) || []) if (Math.hypot(a - x, b - z) < q + r) return false; return true; };
const full = ALLEY_KINDS.flatMap((k) => Array(k.n).fill(k)); let bag = []; const deal = () => { if (!bag.length) bag = full.map((k) => [rng(), k]).sort((a, b) => a[0] - b[0]).map((e) => e[1]); return bag.pop(); };
for (const b of buildings) {
  if (b.h < 4 || b.roof) continue;
  for (let i = 0; i < b.pts.length; i++) {
    const a = b.pts[i], q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < 5) continue; const u = [(q[0] - a[0]) / L, (q[1] - a[1]) / L], n = [u[1], -u[0]];
    for (let t = 1.6 + rng() * 26; t < L - 1.6; t += GAP + rng() * 20) {
      const x = Math.round((a[0] + u[0] * t + n[0] * OUT) * 4) / 4, z = Math.round((a[1] + u[1] * t + n[1] * OUT) * 4) / 4, s = city.street(x + n[0], z + n[1]); if (!s || s.street.cls !== 3 || s.d > 12 || city.street(x, z)?.street.cls !== 3) continue;
      const k = bag.at(-1) || deal(); if (bag.at(-1) !== k) bag.push(k); const room = 1.35; if (!clear(x, z, room) || city.onStreet(x, z, 0.5) || overDrop(x, z) || city.pointInBuilding(x, z, 1, 0.35) || [-1.2, 1.2].some((o) => city.pointInBuilding(x + u[0] * o + n[0] * 0.4, z + u[1] * o + n[1] * 0.4, 1, 0.1))) continue;
      deal(); out.get(k.id).push([x, z, Math.atan2(n[0], n[1])]); mark(x, z, 1.2);
    }
  }
}
const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(((Math.round(h / 6.283185 * 256) % 256) + 256) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/alley-list.js', import.meta.url), `/* Written by tools/alleys.mjs. Five bytes a piece: x, z (quarter metres, 16 bit), heading. */\nexport const ALLEYS = {\n${ALLEY_KINDS.map((k) => `  ${k.id}: '${pack(out.get(k.id))}',`).join('\n')}\n};\n`);
console.log([...out.values()].reduce((n, r) => n + r.length, 0), 'pieces', [...out].map(([k, v]) => `${k} ${v.length}`).join(', '));
