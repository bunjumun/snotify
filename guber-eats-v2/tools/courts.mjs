/* Turns the courts, playgrounds, pools, dog parks and schools of OpenStreetMap (tools/courts-raw.json, fetched 2026-12-28) into src/court-list.js.  node tools/courts.mjs
   Where they are, how big and for which sport is the map's. What stands on them, who plays there and the paint is ours. The map is today's: which of them stood in the 1990s is not known. */
import { readFileSync, writeFileSync } from 'node:fs';
import { city, overDrop } from '../tests/world.js';
import { FIELDS } from '../src/grounds.js';
import { LOTS } from '../src/lot-list.js';
import { stallAt, unpack } from '../src/lots.js';

const raw = JSON.parse(readFileSync(new URL('./courts-raw.json', import.meta.url))), B = city.bounds, out = [], skipped = {};
const KIND = { tennis: 'tennis', pickleball: 'pickle', basketball: 'hoops', baseball: 'ball', softball: 'ball', soccer: 'soccer', beachvolleyball: 'sand', volleyball: 'sand', american_football: 'football', boules: 'bocce', cricket: 'cricket', skateboard: 'skate', hockey: 'rink', field_hockey: 'soccer', equestrian: 'horse', multi: 'soccer' };
const stalls = Object.values(LOTS).flatMap(unpack).flatMap((r) => Array.from({ length: r.n }, (_, i) => stallAt(r, i))), parked = (b, grow = 0) => { const s = Math.sin(b.h), c = Math.cos(b.h); return stalls.filter((p) => { const x = p.x - b.x, z = p.z - b.z; return Math.abs(x * c - z * s) < b.w / 2 + grow && Math.abs(x * s + z * c) < b.l / 2 + grow; }).length; };
const kindOf = (l, s) => (l === 'pitch' ? KIND[s.split(';')[0]] || 'grass' : { playground: 'play', swimming_pool: 'pool', dog_park: 'dogs', track: 'grass', skatepark: 'skate', school: 'school' }[l]);
/** The smallest box around the points: middle, width, length (the longer), and the way the length runs. */
function boxOf(pts) {
  let best = null;
  for (let i = 1; i < pts.length; i++) {
    const h = Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), s = Math.sin(h), c = Math.cos(h), U = pts.map(([x, z]) => x * c - z * s), V = pts.map(([x, z]) => x * s + z * c), u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V), area = (u1 - u0) * (v1 - v0);
    if (!best || area < best.area - 1e-6) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2; best = { area, x: u * c + v * s, z: -u * s + v * c, w: u1 - u0, l: v1 - v0, h }; }
  }
  return best.w > best.l ? { ...best, w: best.l, l: best.w, h: best.h + Math.PI / 2 } : best;
}
const inside = (pts, x, z) => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) on = !on; } return on; };
const free = (x, z, w, l, h, room = 0.5) => { const s = Math.sin(h), c = Math.cos(h), n = 4; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = (i / n - 0.5) * w * 0.94, v = (j / n - 0.5) * l * 0.94, X = x + u * c + v * s, Z = z - u * s + v * c; if (X < B[0] + 4 || X > B[2] - 4 || Z < B[1] + 4 || Z > B[3] - 4 || city.pointInBuilding(X, Z, room) || city.onStreet(X, Z, 1) || overDrop(X, Z) || city.groundAt(X, Z) < 0) return false; } return true; };
const skip = (why) => { skipped[why] = (skipped[why] || 0) + 1; }, clash = (b) => out.some((o) => Math.hypot(o.x - b.x, o.z - b.z) < (Math.min(o.w, o.l) + Math.min(b.w, b.l)) / 2 * 0.8) || FIELDS.some((f) => Math.hypot(f.x - b.x, f.z - b.z) < 70);
for (const [leisure, sport, name, pts] of raw) {
  const k = kindOf(leisure, sport); let b = pts.length > 2 ? boxOf(pts) : { x: pts[0][0], z: pts[0][1], w: 12, l: 14, h: city.street(...pts[0])?.h || 0 };
  if (k === 'school') { // a yard on the first open patch of its own ground, along its street
    if (pts.length < 3) { skip('school without ground'); continue; } const h = b.h, mid = b; b = null;
    for (let r = 0; r < 90 && !b; r += 6) for (let a = 0; a < 6.28 && !b; a += 0.5) { const x = mid.x + Math.cos(a) * r, z = mid.z + Math.sin(a) * r; if (inside(pts, x, z) && free(x, z, 16, 20, h, 2) && !clash({ x, z, w: 16, l: 20 }) && !parked({ x, z, w: 16, l: 20, h }, 3)) b = { x, z, w: 16, l: 20, h }; }
    if (!b) { skip('school with no open patch'); continue; }
  } else {
    if (k === 'ball') { // home plate goes in the squarest corner of the field
      const P = pts.slice(0, -1), n = P.length, corner = P.map((p, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n], u = [a[0] - p[0], a[1] - p[1]], v = [c[0] - p[0], c[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v); return { p, off: Math.abs(u[0] * v[0] + u[1] * v[1]) / (lu * lv || 1) - Math.min(lu, lv, 40) / 80, h: Math.atan2(u[0] / lu + v[0] / lv, u[1] / lu + v[1] / lv) }; }).sort((a, c) => a.off - c.off)[0], side = Math.min(b.w, 60) * 0.72; b = { x: corner.p[0] + Math.sin(corner.h) * side / 2, z: corner.p[1] + Math.cos(corner.h) * side / 2, w: side, l: side, h: corner.h };
    }
    if (b.w < 2.5 || b.l < 3) { skip('too small'); continue; } if (clash(b)) { skip('on another'); continue; }
    if (!free(b.x, b.z, b.w, b.l, b.h, 0.1)) { const k2 = 0.8; if (!free(b.x, b.z, b.w * k2, b.l * k2, b.h, 0.1)) { skip('built over or cut off'); continue; } b = { ...b, w: b.w * k2, l: b.l * k2 }; }
  }
  if (parked(b)) { skip(`${k} under parked cars`); continue; }
  const r = (v) => Math.round(v * 10) / 10; out.push({ k, x: r(b.x), z: r(b.z), w: r(b.w), l: r(b.l), h: Math.round(b.h * 1000) / 1000, name });
}
writeFileSync(new URL('../src/court-list.js', import.meta.url), `/* Written by tools/courts.mjs from OpenStreetMap (© OpenStreetMap contributors, ODbL): kind, x, z, width, length, heading, name. */\nexport const COURTS = [\n${out.map((o) => `  ${JSON.stringify([o.k, o.x, o.z, o.w, o.l, o.h, o.name])},`).join('\n')}\n];\n`);
const count = {}; for (const o of out) count[o.k] = (count[o.k] || 0) + 1; console.log(out.length, JSON.stringify(count), 'skipped', JSON.stringify(skipped));
