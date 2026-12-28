/* Puts the street furniture of street-raw.json (OpenStreetMap: benches, hydrants, bins, bike racks, bus stops, mailboxes, bike docks, traffic signals) on the sidewalk and writes src/street-list.js.  node tools/street.mjs
   Pay phones, free weeklies and tipped scooters are not on the map: they go beside real stops, bins and racks. */
import { readFileSync, writeFileSync } from 'node:fs';
import { city, overDrop } from '../tests/world.js';
import { KINDS } from '../src/street-kinds.js';
import { LOCALS } from '../src/local-list.js';
import { onTrack } from '../src/train.js';

const raw = JSON.parse(readFileSync(new URL('./street-raw.json', import.meta.url), 'utf8')), ROOM = { bench: 0.7, shelter: 1.5, dock: 1.8, rack: 0.8 }, REACH = { signal: 18, stop: 8, shelter: 8 }, grid = new Map(), out = new Map(KINDS.map((k) => [k.id, []])), lost = {}, CELL = 8;
const near = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, q] of grid.get(`${Math.floor(x / CELL) + i},${Math.floor(z / CELL) + j}`) || []) if (Math.hypot(a - x, b - z) < q + r) return true; return false; };
const claim = (x, z, r) => { const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); };
for (const [, , , x, z, , , , , , o] of LOCALS) if (!o.afloat) claim(x, z, 1.5);
const free = (x, z, r) => !onTrack(x, z, r + 2) && !city.onStreet(x, z, r + 0.15) && !city.pointInBuilding(x, z, 1, r) && !overDrop(x, z) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z) && !near(x, z, r);
function put(kind, X, Z) {
  const room = ROOM[kind] || 0.4, reach = REACH[kind] || 5, B = city.bounds; if (X < B[0] + 8 || X > B[2] - 8 || Z < B[1] + 8 || Z > B[3] - 8) return false;
  for (let r = 0; r <= reach; r += 0.8) for (let k = 0, n = r ? Math.ceil(r * 3) : 1; k < n; k++) { const a = k / n * 6.2832 + X, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; if (!free(x, z, room)) continue; const s = city.street(x, z), h = s ? Math.atan2(s.x - x, s.z - z) : 0; claim(x, z, room); out.get(kind).push([x, z, h]); return true; }
  lost[kind] = (lost[kind] || 0) + 1; return false;
}
for (const kind of ['signal', 'flag', 'shelter', 'dock', 'stop', 'hydrant', 'post', 'rack', 'bench', 'bin']) for (const [x, z] of raw[kind]) put(kind, x, z);
const beside = (kind, of, every, d) => [...out.get(of)].forEach(([x, z, h], i) => { if (i % every === 0) put(kind, x + Math.cos(h) * d, z - Math.sin(h) * d); });
beside('phone', 'stop', 4, 2); beside('papers', 'bin', 5, 1.8); beside('papers', 'shelter', 2, 3); beside('litter', 'rack', 3, 2.2); beside('litter', 'stop', 9, 3);
/** Five bytes each: x and z in quarter metres, heading in 256ths of a turn. */
const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(Math.round(h / 6.283185 * 256 + 512) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/street-list.js', import.meta.url), `/* Written by tools/street.mjs. Five bytes a piece: x, z (quarter metres, 16 bit), heading. Positions (c) OpenStreetMap contributors, moved off streets and out of walls. */\nexport const STREET = {\n${KINDS.map((k) => `  ${k.id}: '${pack(out.get(k.id))}',`).join('\n')}\n};\n`);
console.log(Object.fromEntries([...out].map(([k, v]) => [k, v.length])), 'no room:', lost);
