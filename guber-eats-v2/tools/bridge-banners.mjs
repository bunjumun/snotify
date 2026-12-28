/* Picks the railings of streets that cross a freeway, on the side that looks out over the lanes, and writes src/bridge-banner-list.js.  node tools/bridge-banners.mjs */
import { writeFileSync } from 'node:fs';
import { city, map } from '../tests/world.js';
import { mulberry32, pairs } from '../src/util.js';

const rng = mulberry32(71), out = [], below = (x, z) => { const f = city.freeway.at(x, z, -6); return !!f && !f.ramp && f.y < -5; };
for (const l of map.rails) { const P = pairs(l); for (let i = 1; i < P.length; i++) {
  const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 9) continue; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  for (let t = 4 + rng() * 5; t < L - 4; t += 13 + rng() * 14) { const x = a[0] + u[0] * t, z = a[1] + u[1] * t; for (const n of [[u[1], -u[0]], [-u[1], u[0]]]) { if (![-2.5, 0, 2.5].every((e) => below(x + n[0] * 2 + u[0] * e, z + n[1] * 2 + u[1] * e)) || !below(x - n[0] * 4, z - n[1] * 4) || city.onStreet(x + n[0] * 2, z + n[1] * 2) || !city.onStreet(x - n[0] * 5, z - n[1] * 5, 2) || rng() > 0.6 || out.some((o) => Math.hypot(o[0] - x, o[1] - z) < 10)) continue; out.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(Math.atan2(n[0], n[1]) * 1000) / 1000]); break; } }
} }
writeFileSync(new URL('../src/bridge-banner-list.js', import.meta.url), `/* Written by tools/bridge-banners.mjs: x, z, heading out over the freeway. */\nexport const BRIDGE_BANNERS = ${JSON.stringify(out)};\n`); console.log(out.length, 'bedsheets');
