/* Stands meter-kinds.js in rows along the busy streets where people pay to park: node tools/meters.mjs. Writes src/meter-list.js and nothing else. Which streets really have meters is a guess. */
import { writeFileSync } from 'node:fs';
import { city, streets, overDrop } from '../tests/world.js';
import { LOCALS } from '../src/local-list.js';
const { METER_KINDS } = await import('../src/meter-kinds.js'), { STREET } = await import('../src/street-list.js'), { unpack } = await import('../src/street-props.js'), { mulberry32 } = await import('../src/util.js'), { onTrack } = await import('../src/train.js');

const rng = mulberry32(977), BACK = 0.75, STEP = 7.5, END = 14, CELL = 8, taken = new Map(), out = new Map(METER_KINDS.map((k) => [k.id, []]));
/** Downtown and the arena, the Short North, High Street by campus. [x0, z0, x1, z1, only this street] */
const PAID = [[-640, -760, 760, 760], [-420, -2500, -60, -760], [-900, -4600, -380, -2500, 'High'], [-1060, -5200, -500, -4600, 'High'], [420, 760, 720, 1500, 'Third']];
const claim = (x, z, r) => { const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; if (!taken.has(k)) taken.set(k, []); taken.get(k).push([x, z, r]); };
const near = (x, z, r) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if ((taken.get(`${Math.floor(x / CELL) + i},${Math.floor(z / CELL) + j}`) || []).some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r)) return true; return false; };
for (const l of LOCALS) if (!l[11]?.afloat) claim(l[3], l[4], 2.2); for (const [id, text] of Object.entries(STREET)) for (const p of unpack(text)) claim(p.x, p.z, id === 'shelter' ? 2 : 0.7);
let bag = []; const deal = () => { if (!bag.length) { bag = METER_KINDS.flatMap((k) => Array(k.share).fill(k.id)); for (let i = bag.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } } return bag.pop(); };
for (const st of streets) {
  if (st.cls === 0 || st.cls === 3 || !st.name || st.length < 2 * END + STEP) continue; const m = st.at(st.length / 2); if (!PAID.some(([x0, z0, x1, z1, only]) => m.x > x0 && m.x < x1 && m.z > z0 && m.z < z1 && (!only || st.name.includes(only)))) continue;
  for (const side of [1, -1]) { if (rng() < 0.35) continue; for (let d = END; d < st.length - END; d += STEP) { if (rng() < 0.25) continue; const p = st.at(d), o = side * (st.width / 2 + BACK), x = p.x - Math.cos(p.h) * o, z = p.z + Math.sin(p.h) * o; if (city.onStreet(x, z, 0.3) || city.pointInBuilding(x, z, 1, 0.6) || onTrack(x, z, 4) || overDrop(x, z) || city.freeway?.at(x, z) || city.freeway?.ramp(x, z) || near(x, z, 0.6)) continue; claim(x, z, 0.6); out.get(deal()).push([x, z, Math.atan2(p.x - x, p.z - z) + Math.PI]); } }
}
const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(((Math.round(h / 6.283185 * 256) % 256) + 256) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/meter-list.js', import.meta.url), `/* Written by tools/meters.mjs. Five bytes a piece: x, z (quarter metres, 16 bit), heading. */\nexport const METERS = {\n${METER_KINDS.map((k) => `  ${k.id}: '${pack(out.get(k.id))}',`).join('\n')}\n};\n`);
console.log([...out.values()].reduce((n, l) => n + l.length, 0), 'meters', [...out].map(([k, v]) => `${k} ${v.length}`).join(', '));
