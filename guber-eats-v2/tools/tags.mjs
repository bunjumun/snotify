/* Finds walls that face an alley, and the sides of the freeway cuts, where paint would go, and writes src/tag-list.js.  node tools/tags.mjs   (after locals.mjs and flyers.mjs) */
import { writeFileSync } from 'node:fs';
import { buildings, city, map, overDrop } from '../tests/world.js';
import { AREAS } from '../src/config.js';
import { FLYERS } from '../src/flyer-list.js';
import { LOCALS } from '../src/local-list.js';
import { SHAPES } from '../src/local-shapes.js';
import { unpack } from '../src/street-props.js';
import { mulberry32, pairs } from '../src/util.js';

const SHARE = { Campus: 0.12, SoHud: 0.2, 'Old North': 0.18, 'Short North': 0.22, 'Italian Village': 0.22, 'Weinland Park': 0.2, Franklinton: 0.24, 'Milo-Grogan': 0.24, Linden: 0.12, 'King-Lincoln': 0.14, 'German Village': 0.03, Clintonville: 0.04 }, OTHER = 0.1, ALLEY = 3, NEAR = 7, STRETCH = 7, rng = mulberry32(1989), out = [], low = [];
const flat = (x, z) => `${Math.round(x / 3)},${Math.round(z / 3)}`, paper = new Set(unpack(FLYERS).map((f) => flat(f.x, f.z))), walls = LOCALS.filter((l) => SHAPES[l[1]].wall);
for (const b of buildings) {
  if (b.h < 3) continue; const A = Math.abs(b.pts.reduce((s, p, i) => { const q = b.pts[(i + 1) % b.pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2); if (A < 70) continue; const share = SHARE[AREAS.find((a) => a.test(b.x0, b.z0)).name] ?? OTHER, home = A < 170;
  b.pts.forEach((a, i) => { const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < 5) return; const u = [(q[0] - a[0]) / L, (q[1] - a[1]) / L], n = [u[1], -u[0]], h = Math.atan2(n[0], n[1]);
    for (let t = 2.2; t < L - 2; t += STRETCH) { if (rng() > share * (home ? 0.35 : 1)) continue; const x = a[0] + u[0] * t, z = a[1] + u[1] * t, s = city.street(x + n[0] * 2, z + n[1] * 2); if (!s || s.street.cls !== ALLEY || s.d - s.street.width / 2 > NEAR || overDrop(x + n[0], z + n[1])) continue;
      if (paper.has(flat(x, z)) || walls.some((l) => Math.hypot(l[3] - x, l[4] - z) < 5) || [-1.8, 0, 1.8].some((o) => city.pointInBuilding(x + u[0] * o + n[0] * 0.8, z + u[1] * o + n[1] * 0.8, 0.5, 0.1))) continue; out.push([x, z, h]); } });
}
for (const l of map.banks) { const P = pairs(l); for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 5) continue; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  for (let t = 2.6; t < L - 2.6; t += 9) { if (rng() > 0.2) continue; const x = a[0] + u[0] * t, z = a[1] + u[1] * t; for (const n of [[u[1], -u[0]], [-u[1], u[0]]]) { const g = (o, e) => city.freeway.at(x + n[0] * o + u[0] * e, z + n[1] * o + u[1] * e, -6); if (![-2.4, 0, 2.4].every((e) => { const f = g(1, e); return f && !f.ramp && f.y < -5; }) || city.onStreet(x + n[0], z + n[1], 1)) continue; low.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(Math.atan2(n[0], n[1]) * 1000) / 1000]); break; } } } }
const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(Math.round(h / 6.283185 * 256 + 512) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/tag-list.js', import.meta.url), `/* Written by tools/tags.mjs. TAGS: five bytes each, x, z (quarter metres, 16 bit), heading. LOW_TAGS: on the sides of the freeway cuts. */\nexport const TAGS = '${pack(out)}';\nexport const LOW_TAGS = ${JSON.stringify(low)};\n`); console.log(out.length, 'in alleys,', low.length, 'on the freeway');
