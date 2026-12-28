/* Puts the things of fw-kinds.js along the real freeways: writes src/fw-list.js.  node tools/fw.mjs   (any time; it needs only the map)
   The road is the map's, everything lying on it is made up. The same map always gives the same mess. */
import { writeFileSync } from 'node:fs';
import { city } from '../tests/world.js';
import { FW_KINDS } from '../src/fw-kinds.js';
import { gantries } from '../src/highway-signs.js';
import { mulberry32 } from '../src/util.js';

const rng = mulberry32(270), out = new Map(FW_KINDS.map((k) => [k.id, []])), taken = [], B = city.bounds, LOOSE = 52, ZONE = 900, CONE = 7, VAN = 1100, BOX = 520, FLOOR = -5.5, deck = [];
const { gantries: G, markers: M } = gantries(city.freeway, B, (x, z) => city.onStreet(x, z, 2), (x, z) => city.street(x, z)); for (const g of G) for (const s of [-1, 1]) taken.push([g.x + Math.cos(g.h) * g.half * s, g.z - Math.sin(g.h) * g.half * s, 1]); for (const m of M) taken.push([m.x, m.z, 0.7]);
const open = (x, z, r) => x > B[0] + 8 && x < B[2] - 8 && z > B[1] + 8 && z < B[3] - 8 && city.groundAt(x, z) < FLOOR && !city.freeway.ramp(x, z) && !taken.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r);
const put = (id, x, z, h, r = 1) => { if (!open(x, z, r)) return false; taken.push([x, z, r]); out.get(id).push([x, z, h]); return true; };
const next = () => { if (!deck.length) { const full = FW_KINDS.flatMap((k) => Array(k.share || 0).fill(k.id)); while (full.length) deck.push(full.splice(Math.floor(rng() * full.length), 1)[0]); } return deck.pop(); };
const walk = (pts) => { const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { length: at.at(-1), at: (d) => { let i = 1; while (i < pts.length - 1 && at[i] < d) i++; const [a, b] = [pts[i - 1], pts[i]], t = (d - at[i - 1]) / (at[i] - at[i - 1] || 1); return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, h: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } }; };
/** o: metres to the right of the middle. */
const beside = (p, o) => [p.x - Math.cos(p.h) * o, p.z + Math.sin(p.h) * o]; let zone = 300, van = 500, box = 100;
for (const r of city.freeway.roads) {
  const line = walk(r.pts), half = r.width / 2; if (line.length < 40) continue;
  for (zone += 0; zone < line.length - 30; zone += ZONE * (0.7 + rng() * 0.6)) { const n = 10, side = rng() < 0.5 ? 1 : -1, p0 = line.at(zone); put('fwarrow', ...beside(p0, side * (half + 0.6)), p0.h + Math.PI, 1.3); for (let i = 1; i <= n + 8; i++) { const d = zone + i * CONE; if (d > line.length) break; const p = line.at(d); put('fwbarrel', ...beside(p, side * (half - Math.min(1, i / n) * 3.2)), p.h, 0.5); } const e = line.at(Math.min(line.length, zone + 13 * CONE)); put('fwpotty', ...beside(e, side * (half + 1.4)), e.h + side * Math.PI / 2, 0.9); } zone -= line.length; if (zone < 20) zone = 20 + rng() * 60;
  for (; van < line.length; van += VAN * (0.7 + rng() * 0.6)) { const p = line.at(van); put('fwvan', ...beside(p, half + 1.3), p.h, 2.6); } van = Math.max(20, van - line.length);
  for (; box < line.length; box += BOX) { const p = line.at(box); put('fwcallbox', ...beside(p, half + 2.2), p.h + Math.PI, 0.6); } box = Math.max(20, box - line.length);
  for (let d = LOOSE * rng(); d < line.length; d += LOOSE * (0.5 + rng())) { const p = line.at(d), id = next(), o = rng() < 0.22 ? (rng() - 0.5) * (r.width - 3) : (rng() < 0.6 ? 1 : -1) * (half + 0.3 + rng() * 1.6); put(id, ...beside(p, o), rng() * 6.283, 1.2); }
}
/* Under the bridges, where the rain does not reach and the sound does: one thing a bridge, off the lanes. */
const UNDER = FW_KINDS.filter((k) => k.under), dry = (x, z) => city.onStreet(x, z, -1.5) && city.freeway.at(x, z, -6)?.y < FLOOR && !city.freeway.at(x, z, -6).ramp && x > B[0] + 8 && x < B[2] - 8 && z > B[1] + 8 && z < B[3] - 8; let turn = 0;
for (const r of city.freeway.roads) { const line = walk(r.pts); for (let d = 4; d < line.length; d += 3) { const p = line.at(d), [x, z] = beside(p, r.width / 2 + 2.6); if (!dry(x, z) || taken.some(([a, b, q]) => q === 9 ? Math.hypot(a - x, b - z) < 26 : Math.hypot(a - x, b - z) < q + 1.6)) continue; taken.push([x, z, 9]); out.get(UNDER[turn++ % UNDER.length].id).push([x, z, p.h + Math.PI / 2]); } }
const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(((Math.round(h / 6.283185 * 256) % 256) + 256) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/fw-list.js', import.meta.url), `/* Written by tools/fw.mjs. Five bytes a piece: x, z (quarter metres, 16 bit), heading. */\nexport const FREEWAY = {\n${FW_KINDS.map((k) => `  ${k.id}: '${pack(out.get(k.id))}',`).join('\n')}\n};\n`);
console.log([...out].map(([k, v]) => `${k} ${v.length}`).join(', '));
