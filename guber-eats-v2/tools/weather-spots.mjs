/* Where snowmen, leaf piles and puddles go: node tools/weather-spots.mjs   (after artboxes.mjs). Writes src/weather-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { city, overDrop, pieces, streets } from '../tests/world.js';
import { ARTBOXES } from '../src/artbox-list.js';
import { LOCALS } from '../src/local-list.js';
import { StreetProps, unpack } from '../src/street-props.js';
import { mulberry32, pairs } from '../src/util.js';

const GAP = 34, TRUNK = 1.5, ROOM = 1.3, grid = new Map(), cell = (x, z) => `${Math.floor(x / 10)},${Math.floor(z / 10)}`, put = (x, z, r) => { const k = cell(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); };
const clear = (x, z, r) => { for (let i = -10; i <= 10; i += 10) for (let j = -10; j <= 10; j += 10) for (const [a, b, q] of grid.get(cell(x + i, z + j)) || []) if (Math.hypot(a - x, b - z) < q + r) return false; return true; };
for (const p of pieces.values()) for (const [x, z] of pairs(p.trees || [])) put(x, z, TRUNK - ROOM + 0.6); for (const t of new StreetProps().items) put(t.x, t.z, 0.6); for (const l of LOCALS) put(l[3], l[4], 2.4); for (const b of unpack(ARTBOXES)) put(b.x, b.z, 0.6);
const rng = mulberry32(20081), lawns = [], puddles = [], open = (x, z) => [[0, 0], [ROOM, 0], [-ROOM, 0], [0, ROOM], [0, -ROOM]].every(([a, b]) => !city.onStreet(x + a, z + b, 2.2) && !city.pointInBuilding(x + a, z + b, 1, 0.4)) && !overDrop(x, z) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z) && clear(x, z, ROOM);
for (const st of streets) {
  if (st.cls === 3 || st.length < 30) continue;
  for (const d of [10.4, st.length - 10.4]) for (const side of [-1, 1]) if (rng() < 0.17) { const p = st.at(d), off = (st.width / 2 - 0.5) * side, x = p.x - Math.cos(p.h) * off, z = p.z + Math.sin(p.h) * off, near = city.street(x, z); if (near && near.street === st && !overDrop(x, z) && !city.freeway?.ramp(x, z) && !city.freeway?.at(x, z)) puddles.push([x, z, p.h + side * Math.PI / 2]); } // by the corner, where nobody can park
  for (let d = 12 + rng() * GAP; d < st.length - 12; d += GAP * (0.6 + rng())) {
    const p = st.at(d), side = rng() < 0.5 ? -1 : 1, spot = (off) => [p.x - Math.cos(p.h) * off * side, p.z + Math.sin(p.h) * off * side], look = p.h + (side > 0 ? Math.PI / 2 : -Math.PI / 2);
    const [x, z] = spot(st.width / 2 + 4.1 + rng() * 3.2); if (open(x, z)) { lawns.push([x, z, look]); put(x, z, ROOM); }
  }
}
const pack = (out) => { out.sort((a, b) => a[1] - b[1]); const b = Buffer.alloc(out.length * 5); out.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(Math.round(h / 6.283185 * 256 + 512) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/weather-list.js', import.meta.url), `/* Written by tools/weather-spots.mjs. Five bytes each: x, z (quarter metres, 16 bit), heading. */\nexport const LAWNS = '${pack(lawns)}';\nexport const PUDDLES = '${pack(puddles)}';\n`); console.log(lawns.length, 'lawns', puddles.length, 'puddles');
