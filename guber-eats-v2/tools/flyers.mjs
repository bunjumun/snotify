/* Finds real walls along the sidewalks where flyers would go up, and writes src/flyer-list.js.  node tools/flyers.mjs   (after locals.mjs) */
import { writeFileSync } from 'node:fs';
import { buildings, city, overDrop } from '../tests/world.js';
import { AREAS } from '../src/config.js';
import { LOCALS } from '../src/local-list.js';
import { SHAPES } from '../src/local-shapes.js';
import { mulberry32 } from '../src/util.js';

/** How likely a stretch of wall is to be papered, by part of town. */
const SHARE = { Campus: 0.17, SoHud: 0.26, 'Old North': 0.26, 'Short North': 0.24, 'Weinland Park': 0.14, Franklinton: 0.12, Clintonville: 0.1 }, OTHER = 0.045, NEAR = 7.5, STRETCH = 9, rng = mulberry32(614), out = [];
const walls = LOCALS.filter((l) => SHAPES[l[1]].wall), clear = (x, z) => !walls.some((l) => Math.hypot(l[3] - x, l[4] - z) < 3.5);
for (const b of buildings) {
  if (b.h < 4.5) continue; const A = Math.abs(b.pts.reduce((s, p, i) => { const q = b.pts[(i + 1) % b.pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2); if (A < 180) continue; const share = SHARE[AREAS.find((a) => a.test(b.x0, b.z0)).name] ?? OTHER;
  b.pts.forEach((a, i) => { const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < 4) return; const u = [(q[0] - a[0]) / L, (q[1] - a[1]) / L], n = [u[1], -u[0]], h = Math.atan2(n[0], n[1]);
    for (let t = 1.5; t < L - 3; t += STRETCH) { if (rng() > share) continue; const x = a[0] + u[0] * t, z = a[1] + u[1] * t, s = city.street(x + n[0] * 2, z + n[1] * 2); if (!s || s.d - s.street.width / 2 > NEAR || overDrop(x + n[0], z + n[1])) continue;
      const k = 2 + Math.floor(rng() * 5); let o = 0; for (let j = 0; j < k; j++) { o += 0.62 + rng() * 0.35; const X = x + u[0] * o, Z = z + u[1] * o; if (t + o > L - 0.6 || !clear(X, Z) || city.pointInBuilding(X + n[0] * 0.6, Z + n[1] * 0.6, 1, 0.1) || city.pointInBuilding(X + n[0] * 2, Z + n[1] * 2, 1)) break; out.push([X, Z, h]); } } });
}
/** Quarter metres are too coarse for a wall, so onWall in flyer-spots.js puts each back on it. */
const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(Math.round(h / 6.283185 * 256 + 512) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/flyer-list.js', import.meta.url), `/* Written by tools/flyers.mjs. Five bytes a flyer: x, z (quarter metres, 16 bit), heading. */\nexport const FLYERS = '${pack(out)}';\n`); console.log(out.length, 'flyers');
