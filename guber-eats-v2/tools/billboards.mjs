/* Finds the places for src/billboards.js: vacant ground beside a freeway where a board can be read from the most street.  node tools/billboards.mjs */
import { city, core, graph, map, overDrop, pieces, streets } from '../tests/world.js';
import { BILLBOARDS, SIZE, clear } from '../src/billboards.js';
import { LOCALS } from '../src/local-list.js';

const MANY = 21, APART = 420, HELL = BILLBOARDS.slice(0, 7), /* the first seven stay where they are; the rest say something else */ trees = [...pieces.values()].flatMap((p) => p.trees || []);
const flat = trees.length && Array.isArray(trees[0]) ? trees.map((t) => [t[0] / 10, t[1] / 10]) : Array.from({ length: Math.floor(trees.length / 2) }, (_, i) => [trees[i * 2] / 10, trees[i * 2 + 1] / 10]);
const road = streets.filter((s) => s.length > 20).flatMap((s) => Array.from({ length: Math.floor(s.length / 12) }, (_, i) => { const p = s.at(6 + i * 12); return [p.x, p.z]; })), CELL = 100, grid = new Map(); for (const p of road) { const k = `${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
const near = (x, z) => { const out = [], i = Math.floor(x / CELL), j = Math.floor(z / CELL); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) out.push(...(grid.get(`${i + a},${j + b}`) || [])); return out; };
const seen = (x, z, p) => { const d = Math.hypot(p[0] - x, p[1] - z); for (let t = 4; t < d; t += 4) if (city.pointInBuilding(x + (p[0] - x) * t / d, z + (p[1] - z) * t / d, 5)) return false; return true; };
const spots = [];
for (const r of city.freeway.roads) for (let i = 1; i < r.pts.length; i++) {
  const [a, b] = [r.pts[i - 1], r.pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) continue; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  for (let t = 0; t < L; t += 25) for (const s of [1, -1]) for (const o of [14, 22, 32]) spots.push([a[0] + u[0] * t - u[1] * s * (r.width / 2 + o), a[1] + u[1] * t + u[0] * s * (r.width / 2 + o)]);
}
const good = [];
for (const [x, z] of spots) {
  if (overDrop(x, z) || LOCALS.some((l) => Math.hypot(l[3] - x, l[4] - z) < 14)) continue; const views = near(x, z).filter((p) => { const d = Math.hypot(p[0] - x, p[1] - z); return d > 18 && d < 100; }); if (views.length < 4) continue; let best = null, open = null;
  for (let k = 0; k < 16; k++) { const h = k * Math.PI / 8; if (!clear(x, z, h, city, overDrop) || flat.some(([tx, tz]) => Math.abs(tx - x) < SIZE.w && Math.abs(tz - z) < SIZE.w && Math.hypot(tx - x, tz - z) < SIZE.w / 2 + 1.5)) continue; open ??= views.filter((p) => seen(x, z, p)); const n = open.reduce((q, p) => { const d = Math.hypot(p[0] - x, p[1] - z), c = ((p[0] - x) * Math.sin(h) + (p[1] - z) * Math.cos(h)) / d; return q + (c > 0.5 ? c : c < -0.5 ? -c * 0.4 : 0); }, 0); if (!best || n > best.n) best = { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, h: Math.round(h * 1000) / 1000, n }; }
  if (best) good.push(best);
}
const out = HELL.map((b) => ({ ...b, n: 0 })); for (const g of good.sort((p, q) => q.n - p.n)) { if (out.length < MANY && out.every((o) => Math.hypot(o.x - g.x, o.z - g.z) > APART)) out.push(g); }
console.log(`${flat.length} trees, ${spots.length} tried, ${good.length} fit`); for (const o of out) console.log(`  { x: ${o.x}, z: ${o.z}, h: ${o.h} }, // ${city.street(o.x, o.z)?.street?.name || graph.locate(o.x, o.z, null, true)?.e.st.name}, ${o.n.toFixed(1)}`);
void core; void map;
