/* Finds which stretches of street are brick and writes src/brick-list.js.  node tools/brick.mjs
   brick-raw.json: every road in the box whose surface is brick, sett or paving stones on OpenStreetMap (fetched 2026-12-28), in world metres. Same surfaces in every decade: when each was laid or tarred over is not known. */
import { readFileSync, writeFileSync } from 'node:fs';
import { overDrop, streets } from '../tests/world.js';

const raw = JSON.parse(readFileSync(new URL('./brick-raw.json', import.meta.url), 'utf8')), STEP = 3, NEAR = 3.5, CELL = 20, MIN = 9, grid = new Map(), ends = new Map();
for (const [, , pts] of raw) for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, seg = [a, b, (b[0] - a[0]) / l, (b[1] - a[1]) / l, l], seen = new Set(); for (let t = 0; t <= l + CELL / 2; t += CELL / 2) for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const k = `${Math.floor((a[0] + seg[2] * t) / CELL) + u},${Math.floor((a[1] + seg[3] * t) / CELL) + v}`; if (seen.has(k)) continue; seen.add(k); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(seg); } }
const brick = (x, z, dx, dz) => (grid.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) || []).some(([a, , ux, uz, l]) => { const px = x - a[0], pz = z - a[1], t = px * ux + pz * uz; return t > -1 && t < l + 1 && Math.abs(px * uz - pz * ux) < NEAR && Math.abs(ux * dx + uz * dz) > 0.9; });
const spot = ([x, z]) => `${Math.round(x)},${Math.round(z)}`, share = new Map();
for (const s of streets) { let n = 0, k = 0; for (let d = STEP / 2; d < s.length; d += STEP) { const p = s.at(d), q = s.at(Math.min(s.length, d + 0.5)), r = s.at(Math.max(0, d - 0.5)), l = Math.hypot(q.x - r.x, q.z - r.z) || 1; n++; if (brick(p.x, p.z, (q.x - r.x) / l, (q.z - r.z) / l)) k++; } share.set(s, n ? k / n : 0); for (const p of [s.pts[0], s.pts.at(-1)]) { const at = spot(p); if (!ends.has(at)) ends.set(at, []); ends.get(at).push(s); } }
/** Bricks stop at the edge of a wider street of tar. */
const back = (s, p) => Math.max(0, ...(ends.get(spot(p)) || []).filter((o) => o !== s && share.get(o) < 0.5 && o.width >= s.width && o.cls <= s.cls).map((o) => o.width / 2));
const rows = []; let metres = 0;
for (const s of streets) { if (share.get(s) < 0.5) continue; const from = back(s, s.pts[0]), to = s.length - back(s, s.pts.at(-1)); if (to - from < MIN) continue; const cut = [from, ...s.acc.filter((d) => d > from + 0.3 && d < to - 0.3), to].map((d) => s.at(d)); if (cut.some((p) => overDrop(p.x, p.z))) continue; rows.push([Math.round(s.width * 10), ...cut.flatMap((p) => [Math.round(p.x * 10), Math.round(p.z * 10)])]); metres += to - from; }
writeFileSync(new URL('../src/brick-list.js', import.meta.url), `/* Written by tools/brick.mjs. Surfaces (c) OpenStreetMap contributors. Each: width, then x, z, x, z, all in tenths of a metre. */\nexport const BRICKS = ${JSON.stringify(rows)};\n`);
console.log(rows.length, 'stretches,', Math.round(metres), 'm;', new Set(streets.filter((s) => share.get(s) >= 0.5).map((s) => s.name)).size, 'names');
