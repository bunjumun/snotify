/* Which real buildings, bars, shops and schools get their name over the door, and what stands on their roofs.  node tools/names.mjs
   Reads names-raw.json (OpenStreetMap), keeps what finds a free wall next to the food places' boards, writes src/name-list.js. */
import { readFileSync, writeFileSync } from 'node:fs';
import { buildings, city, graph, map } from '../tests/world.js';
import { shopSpots } from '../src/shop-spots.js';
import { ROWS as VENUES } from '../src/venue-list.js';
import { pointInRing } from '../src/util.js';

const raw = JSON.parse(readFileSync(new URL('./names-raw.json', import.meta.url), 'utf8')), LEAVE = /amethyst|commons at grant|harding hospital|scientology|recovery|shelter|optimus|planned|clinic/i /* care and housing people did not ask to be a landmark for */, PLAIN = /[^\x20-\x7eÀ-ÿ’'&.,!-]/;
const food = map.food.map(([x, z, name]) => ({ name, x0: x / 10, z0: z / 10, at: graph.locate(x / 10, z / 10, null, true) })).filter((p) => p.at), known = [...food.map((p) => [p.name, p.x0, p.z0]), ...VENUES.map((v) => [v[0], v[4], v[5]])];
const bare = (t) => t.toLowerCase().replace(/^the /, '').replace(/[^a-z0-9]/g, ''), dup = (n, x, z) => known.some(([m, a, b]) => Math.hypot(a - x, b - z) < 90 && (bare(m).startsWith(bare(n)) || bare(n).startsWith(bare(m))));
const home = (x, z) => [...city.houses.near(x, z)].filter((b) => pointInRing(x, z, b.pts)).sort((a, b) => b.h - a.h)[0];
/** A big building's middle is far from its door: use the wall that is nearest to a street. */
function door(x, z, b) {
  let best = null; b.pts.forEach((a, i) => { const c = b.pts[(i + 1) % b.pts.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 5) return; const mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, nx = (c[1] - a[1]) / L, nz = -(c[0] - a[0]) / L, s = city.street(mx + nx * 6, mz + nz * 6); if (!s) return; const out = (s.x - mx) * nx + (s.z - mz) * nz; if (out <= 0) return; const r = Math.hypot(s.x - mx, s.z - mz) - Math.min(L, 20) * 0.3; if (!best || r < best.r) best = { r, x: mx, z: mz }; }); return best || { x, z };
}
const wanted = [], roofs = [], area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
for (const [x, z, name, kind, tag, faith] of raw) {
  if (LEAVE.test(name) || PLAIN.test(name)) continue; const b = home(x, z);
  if (b && kind === 'place_of_worship' && faith === 'christian' && (area(b.pts) > 160 || /sophia/i.test(name)) && b.h < 30 && !roofs.some((r) => r.id === b.id)) {
    const n = b.pts.length, cx = b.pts.reduce((s, p) => s + p[0], 0) / n, cz = b.pts.reduce((s, p) => s + p[1], 0) / n, d = door(x, z, b); let at = [cx, cz]; for (const k of [0.75, 0.6, 0.45, 0.3, 0]) { const q = [cx + (d.x - cx) * k, cz + (d.z - cz) * k]; if (pointInRing(...q, b.pts) && [0, 1, 2, 3].every((i) => pointInRing(q[0] + Math.cos(i * 1.57) * 2, q[1] + Math.sin(i * 1.57) * 2, b.pts))) { at = q; break; } }
    roofs.push({ id: b.id, x: at[0], z: at[1], h: Math.atan2(d.x - cx, d.z - cz), kind: /unicorn/i.test(name) ? 'horn' : /sophia|annunciation/i.test(name) ? 'dome' : /latter-day/i.test(name) ? 'spire' : /joseph cath/i.test(name) || b.h > 16 ? 'cross' : area(b.pts) > 420 ? 'steeple' : 'belfry' });
  }
  if (dup(name, x, z) || wanted.some((w) => w.name === name && Math.hypot(w.x0 - x, w.z0 - z) < 120)) continue; const p = b ? door(x, z, b) : { x, z }, at = graph.locate(p.x, p.z, null, true); if (at) wanted.push({ name, x0: p.x, z0: p.z, at });
}
const hung = new Map(); shopSpots(food, city, hung); const kept = wanted.filter((p) => shopSpots([p], city, hung).length);
for (const [name, kind, k = 0] of [['Orton Hall', 'belltower'], ['University Hall', 'clock'], ['Smith Brothers Hardware', 'tank'], ['City Hall', 'flagtop'], ['Hayes Hall', 'flagtop'], ['Franklin County Memorial Hall', 'flagtop'], ['Columbus Idea Foundry', 'tank'], ['McCracken Power Plant', 'stacks'], ['WCBE', 'radio'], ['The Columbus Dispatch', 'radio']]) { const r = raw.find((q) => q[2] === name), b = r && home(r[0], r[1]); if (!b) { console.log('no building for', name); continue; } const d = door(r[0], r[1], b), t = kind === 'belltower' || kind === 'clock' ? 0.6 : 0; let q = [r[0] + (d.x - r[0]) * t, r[1] + (d.z - r[1]) * t]; if (!pointInRing(...q, b.pts)) q = [r[0], r[1]]; roofs.push({ id: b.id, x: q[0], z: q[1], h: Math.atan2(d.x - r[0], d.z - r[1]) + k, kind }); }
for (const [x, z, kind, h] of [[136, 108, 'drum', 0.15], [106, -56, 'masts', 0], [411, -104, 'plant', 0], [-22, 125, 'plant', 0], [-409, -303, 'plant', 0], [-146, -468, 'plant', 0], [262, -87, 'plant', 0], [199, 267, 'plant', 0], [-174, -656, 'masts', 0], [-1210, -4108, 'library', 0], [-462, -773, 'barrel', 0], [-560, 290, 'planetarium', 0]]) { const b = home(x, z); if (!b) { console.log('no building at', x, z); continue; } roofs.push({ id: b.id, x, z, h, kind }); }
writeFileSync(new URL('../src/name-list.js', import.meta.url), `/* Written by tools/names.mjs. Names and places (c) OpenStreetMap contributors.\n   NAMES: x, z (decimetres), name. ROOFS: x, z (decimetres), heading, what stands on the building there. */\nexport const NAMES = [\n${kept.map((p) => `  ${JSON.stringify([Math.round(p.x0 * 10), Math.round(p.z0 * 10), p.name])},`).join('\n')}\n];\nexport const ROOFS = [\n${roofs.map((r) => `  ${JSON.stringify([Math.round(r.x * 10), Math.round(r.z * 10), +r.h.toFixed(2), r.kind])},`).join('\n')}\n];\n`);
console.log(`${kept.length} names of ${wanted.length} that were not up yet; ${roofs.length} roofs`, roofs.reduce((o, r) => ({ ...o, [r.kind]: (o[r.kind] || 0) + 1 }), {}));
