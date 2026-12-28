/* Puts building jobs on real sidewalks, along real walls, more of them each decade: writes src/job-list.js.  node tools/jobs.mjs   (last of all: it keeps clear of everything already standing)
   All made up: these are not records of who built what, or when. */
import { writeFileSync } from 'node:fs';
import { buildings, city, overDrop } from '../tests/world.js';
import { AREAS } from '../src/config.js';
import { JOB_KINDS } from '../src/job-kinds.js';
import { JOBS } from '../src/job-list.js';
import { LOCALS } from '../src/local-list.js';
import { StreetProps } from '../src/street-props.js';
import { STREET } from '../src/street-list.js';
import { YARDS } from '../src/yard-list.js';
import { CORNERS } from '../src/corner-list.js';
import { FENCES } from '../src/fence-list.js';
import { mulberry32 } from '../src/util.js';

void JOBS; const WANT = { Downtown: 34, 'Short North': 30, 'Italian Village': 26, Franklinton: 20, 'Arena District': 16, 'Olde Towne East': 12, 'King-Lincoln': 10, 'Weinland Park': 12, Campus: 16, 'Milo-Grogan': 8, 'Brewery District': 6, 'Vic Village': 8, 'Harrison West': 8, 'Old North': 6, SoHud: 6, Clintonville: 5, Linden: 5, 'German Village': 3, 'Scioto Mile': 3 };
const PANEL = 2.44, ROOM = 3.4, rng = mulberry32(2028), out = new Map(JOB_KINDS.map((k) => [k.id, []])), things = new StreetProps({ ...STREET, ...YARDS, ...CORNERS, ...FENCES }).items, count = {}, grid = new Map(), CELL = 20, key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const mark = (x, z, r) => { const k = key(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z, r]); }; for (const t of things) mark(t.x, t.z, 0.5); for (const l of LOCALS) mark(l[3], l[4], 2.2);
const clear = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, q] of grid.get(key(x + i * CELL, z + j * CELL)) || []) if (Math.hypot(a - x, b - z) < q + r) return false; return true; };
const ok = (x, z, r) => clear(x, z, r) && !city.onStreet(x, z, r * 0.6) && !overDrop(x, z) && !city.pointInBuilding(x, z, 1, 0.3) && city.groundAt(x, z) > 0;
const order = buildings.filter((b) => b.h > 5).map((b) => [rng(), b]).sort((a, b) => a[0] - b[0]).map((e) => e[1]), jobs = [];
for (const b of order) {
  const area = AREAS.find((a) => a.test(b.x0, b.z0)).name; if ((count[area] || 0) >= (WANT[area] || 4) || jobs.some(([x, z]) => Math.hypot(x - b.x0, z - b.z0) < 55)) continue;
  for (let i = 0; i < b.pts.length; i++) {
    const a = b.pts[i], q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < 11) continue; const u = [(q[0] - a[0]) / L, (q[1] - a[1]) / L], n = [u[1], -u[0]], h = Math.atan2(n[0], n[1]), P = (t, o) => [a[0] + u[0] * t + n[0] * o, a[1] + u[1] * t + n[1] * o], mid = city.street(...P(L / 2, 2)); if (!mid || mid.street.cls > 2 || mid.d - mid.street.width / 2 > 6.5) continue;
    const N = Math.min(7, Math.floor((L - 3) / PANEL)), t0 = (L - N * PANEL) / 2 + PANEL / 2, spots = Array.from({ length: N }, (_, k) => P(t0 + k * PANEL, 1.15)); if (!spots.every(([x, z]) => ok(x, z, 0.7))) continue;
    const roll = rng(), first = roll < 0.1 ? 0 : roll < 0.29 ? 1 : roll < 0.6 ? 2 : 3, scaffold = rng() < 0.3; // the wall belongs to one decade; the loose things stay, there is always another job
    spots.forEach(([x, z], k) => { out.get(scaffold ? (k % 3 === 1 ? 'jobscafman' : 'jobscaf') : ['ply90', 'ply00', 'ply10', 'ply20'][first]).push([x, z, h]); mark(x, z, 1); });
    for (const [t, o] of [[t0 - PANEL, 1.8], [t0 + N * PANEL, 1.8], [t0 + PANEL, ROOM]]) { const [x, z] = P(t, o), id = ['jobsign', 'jobmixer', 'jobpipes', 'jobcrew', 'jobsign'][Math.floor(rng() * 5)]; if (ok(x, z, 1.1)) { out.get(id).push([x, z, h + (id === 'jobpipes' ? Math.PI / 2 : 0)]); mark(x, z, 1.4); } }
    if (rng() < 0.4) { const [x, z] = P(t0 - PANEL * 2.4, 1.6); if (ok(x, z, 2)) { out.get('jobskip').push([x, z, h]); mark(x, z, 2.2); } }
    count[area] = (count[area] || 0) + 1; jobs.push([b.x0, b.z0]); break;
  }
}
const pack = (rows) => { const b = Buffer.alloc(rows.length * 5); rows.forEach(([x, z, h], i) => { b.writeInt16LE(Math.round(x * 4), i * 5); b.writeInt16LE(Math.round(z * 4), i * 5 + 2); b.writeUInt8(((Math.round(h / 6.283185 * 256) % 256) + 256) % 256, i * 5 + 4); }); return b.toString('base64'); };
writeFileSync(new URL('../src/job-list.js', import.meta.url), `/* Written by tools/jobs.mjs. Five bytes a piece: x, z (quarter metres, 16 bit), heading. */\nexport const JOBS = {\n${JOB_KINDS.map((k) => `  ${k.id}: '${pack(out.get(k.id))}',`).join('\n')}\n};\n`);
console.log(jobs.length, 'jobs', JSON.stringify(count), [...out].map(([k, v]) => `${k} ${v.length}`).join(', '));
