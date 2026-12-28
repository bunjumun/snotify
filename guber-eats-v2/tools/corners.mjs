/* Puts a street sign on every real crossing of two named streets, and stop signs where a small street meets a bigger one without a signal. Writes src/corner-list.js.  node tools/corners.mjs   (after street.mjs, before lots.mjs and yards.mjs)
   The crossings and names are the map's (OpenStreetMap). Which small streets have a stop sign is a guess from their size. */
import { writeFileSync } from 'node:fs';
import { city, graph, overDrop, pieces } from '../tests/world.js';
import { packBlades, signName } from '../src/corner-signs.js';
import { LOCALS } from '../src/local-list.js';
import { KINDS } from '../src/street-kinds.js';
import { STREET } from '../src/street-list.js';
import { StreetProps } from '../src/street-props.js';
import { onTrack } from '../src/train.js';
import { pairs } from '../src/util.js';

const CELL = 8, SIGNAL = 26, APART = 30, B = city.bounds, grid = new Map(), names = [], blades = [], corners = [], stops = [], cell = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const claim = (x, z, r) => { const k = cell(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); }, near = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, q] of grid.get(cell(x + i * CELL, z + j * CELL)) || []) if (Math.hypot(a - x, b - z) < q + r) return true; return false; };
const props = new StreetProps(STREET, KINDS).items, signals = props.filter((i) => i.kind.id === 'signal'); for (const [, , , x, z, , , , , , o] of LOCALS) if (!o.afloat) claim(x, z, 1.6); for (const i of props) claim(i.x, i.z, 0.7); for (const p of pieces.values()) for (const [x, z] of pairs(p.trees || [])) claim(x, z, 0.4);
const R = 0.3, free = (x, z) => x > B[0] + 8 && x < B[2] - 8 && z > B[1] + 8 && z < B[3] - 8 && !onTrack(x, z, 3) && !city.onStreet(x, z, 0.45) && !city.pointInBuilding(x, z, 1, R) && !overDrop(x, z) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z) && !near(x, z, R);
const index = (n) => { const s = signName(n); if (!names.includes(s)) names.push(s); return names.indexOf(s); };
/** Which way an edge leaves a crossing. */
const leaves = (e, n) => { const d = Math.min(9, e.len / 2), p = e.st.at(e.a === n ? d : e.len - d); return Math.atan2(p.x - n.x, p.z - n.z); };
for (const n of [...graph.nodes].sort((a, b) => b.edges.length - a.edges.length)) {
  const named = n.edges.filter((e) => e.st.name), kinds = new Map(); for (const e of named) if (!kinds.has(e.st.name) || kinds.get(e.st.name).cls > e.st.cls) kinds.set(e.st.name, { cls: e.st.cls, h: leaves(e, n) }); if (kinds.size < 2) continue;
  const [one, two] = [...kinds].sort((a, b) => a[1].cls - b[1].cls); if (Math.abs(Math.sin(one[1].h - two[1].h)) < 0.35) continue;
  if (!corners.some((c) => Math.hypot(c.n.x - n.x, c.n.z - n.z) < APART && c.a === one[0] && c.b === two[0])) { search: for (let d = 5; d < 17; d += 0.5) for (const k of [0.785, 2.356, 3.927, 5.498]) { const a = one[1].h + k, x = n.x + Math.sin(a) * d, z = n.z + Math.cos(a) * d; if (!free(x, z)) continue; claim(x, z, R); corners.push({ n, a: one[0], b: two[0], x, z }); blades.push([index(one[0]), one[1].h, index(two[0]), two[1].h]); break search; } }
  if (signals.some((s) => Math.hypot(s.x - n.x, s.z - n.z) < SIGNAL)) continue; const top = Math.min(...named.map((e) => e.st.cls)), wide = Math.max(...named.filter((e) => e.st.cls === top).map((e) => e.st.width));
  for (const e of named) {
    if (e.len < 24 || (e.st.oneway && e.a === n) || (top < 2 ? e.st.cls <= top : e.st.name === one[0])) continue; const out = leaves(e, n);
    for (let d = wide / 2 + 2.2; d < wide / 2 + 9; d += 0.7) { const p = e.st.at(e.a === n ? d : e.len - d), off = e.st.width / 2 + 0.8, x = p.x + Math.cos(out) * off, z = p.z - Math.sin(out) * off /* the right hand of whoever drives up */; if (!free(x, z)) continue; claim(x, z, R); stops.push([x, z, out]); break; }
  }
}
const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(((Math.round(h / 6.283185 * 256) % 256) + 256) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/corner-list.js', import.meta.url), `/* Written by tools/corners.mjs. Names and crossings (c) OpenStreetMap contributors. */\nexport const CORNER_NAMES = ${JSON.stringify(names)};\nexport const CORNERS = {\n  cornersign: '${pack(corners.map((c) => [c.x, c.z, 0]))}',\n  stopsign: '${pack(stops)}',\n};\n/** Two names for each cornersign, in the same order. */\nexport const BLADES = '${packBlades(blades)}';\n`);
console.log(corners.length, 'corners,', names.length, 'names,', stops.length, 'stop signs; longest', names.sort((a, b) => b.length - a.length).slice(0, 4));
