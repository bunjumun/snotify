/* Finds side walls of old commercial blocks with room for a painted ad and air in front of them: node tools/ghosts.mjs   (after locals.mjs). Writes src/ghost-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { buildings, city, graph, map } from '../tests/world.js';
import { LOCALS } from '../src/local-list.js';
const { SHAPES } = await import('../src/local-shapes.js'), { mulberry32 } = await import('../src/util.js'), { VENUES } = await import('../src/venues.js'), { shopSpots } = await import('../src/shop-spots.js'), { NAMES } = await import('../src/name-list.js');
const boards = shopSpots([...map.food, ...NAMES].flatMap(([x, z, name]) => { const at = graph.locate(x / 10, z / 10, null, true); return at ? [{ name, x0: x / 10, z0: z / 10, at }] : []; }), city), CLEAR = 9.6; // from this height on, an ad hangs above any shop sign

const WIDE = 9, TALL = 6.4, LOW = 15, AREA = 170, APART = 170, AIR = [1.5, 4, 8, 12], ALLEY = 3, rng = mulberry32(1888), out = [], walls = LOCALS.filter((l) => SHAPES[l[1]].wall), list = buildings.map((b) => [rng(), b]).sort((a, b) => a[0] - b[0]).map((r) => r[1]);
for (const b of list) {
  if (b.h < TALL || b.h > LOW || Math.abs(b.pts.reduce((s, p, i) => { const q = b.pts[(i + 1) % b.pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2) < AREA) continue;
  for (const [i, a] of b.pts.entries()) { const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < WIDE || L > 45) continue; const u = [(q[0] - a[0]) / L, (q[1] - a[1]) / L], n = [u[1], -u[0]], x = (a[0] + q[0]) / 2, z = (a[1] + q[1]) / 2, y = Math.min(b.h - 3, 11);
    if (out.some((o) => Math.hypot(o[0] - x, o[1] - z) < APART) || walls.some((l) => Math.hypot(l[3] - x, l[4] - z) < 14) || (b.h < CLEAR && boards.some((o) => o.id === b.id && Math.abs(o.n[0] - n[0]) < 0.1 && Math.abs(o.n[1] - n[1]) < 0.1)) || VENUES.some((v) => Math.hypot(v.x - x, v.z - z) < 8) || !AIR.every((d) => [-3.4, 0, 3.4].every((o) => !city.pointInBuilding(x + n[0] * d + u[0] * o, z + n[1] * d + u[1] * o, y, 0)))) continue;
    const s = city.street(x + n[0] * 4, z + n[1] * 4); if (!s || s.d > 26 || (s.street.cls !== ALLEY && Math.hypot(s.x - x, s.z - z) < 24 && Math.abs(((s.x - x) * n[0] + (s.z - z) * n[1]) / Math.hypot(s.x - x, s.z - z)) > 0.6)) continue; out.push([x, z, Math.atan2(n[0], n[1])]); break; }
}
out.sort((a, b) => Math.floor(a[1] / 200) - Math.floor(b[1] / 200) || a[0] - b[0]); // neighbours get different ads
const bytes = Buffer.alloc(out.length * 5); out.forEach(([x, z, h], i) => { bytes.writeInt16LE(Math.round(x * 4), i * 5); bytes.writeInt16LE(Math.round(z * 4), i * 5 + 2); bytes.writeUInt8(Math.round(h / 6.283185 * 256 + 512) % 256, i * 5 + 4); });
writeFileSync(new URL('../src/ghost-list.js', import.meta.url), `/* Written by tools/ghosts.mjs. Five bytes each: x, z (quarter metres, 16 bit), heading. */\nexport const GHOST_SPOTS = '${bytes.toString('base64')}';\n`); console.log(out.length, 'ghost signs, clear of', boards.length, 'shop signs');
