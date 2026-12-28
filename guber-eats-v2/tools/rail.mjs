/* The two main lines through the map, from OpenStreetMap ways in rail-raw.json, and every street they cross. Writes src/rail-list.js.  node tools/rail.mjs   (before locals.mjs: nothing may stand on the tracks) */
import { readFileSync, writeFileSync } from 'node:fs';
import { city, overDrop } from '../tests/world.js';

const raw = JSON.parse(readFileSync(new URL('./rail-raw.json', import.meta.url), 'utf8')), at = new Map(), B = city.bounds, EDGE = 30, key = (p) => p.map(Math.round).join();
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), length = (p) => p.slice(1).reduce((s, q, i) => s + gap(q, p[i]), 0);
for (const p of raw) for (const q of [p, [...p].reverse()]) { const k = key(q[0]); at.set(k, [...(at.get(k) || []), { to: key(q.at(-1)), pts: q }]); }
/** The shortest way along the rails. */
function route(from, to) {
  const best = new Map([[from, 0]]), prev = new Map(), todo = [from]; while (todo.length) { todo.sort((a, b) => best.get(a) - best.get(b)); const n = todo.shift(); if (n === to) break; for (const e of at.get(n) || []) { const c = best.get(n) + length(e.pts); if (c < (best.get(e.to) ?? Infinity)) { best.set(e.to, c); prev.set(e.to, [n, e.pts]); todo.push(e.to); } } }
  const parts = []; for (let n = to; n !== from;) { const p = prev.get(n); if (!p) throw new Error(`No rails from ${from} to ${to}`); parts.unshift(p[1]); n = p[0]; } return parts.reduce((o, p) => [...o, ...(o.length ? p.slice(1) : p)], []);
}
const inside = ([x, z]) => x > B[0] - EDGE && x < B[2] + EDGE && z > B[1] - EDGE && z < B[3] + EDGE;
/** Points no more than 12 m apart, inside the map only. */
const fine = (p) => p.slice(1).flatMap((q, i) => { const n = Math.max(1, Math.ceil(gap(q, p[i]) / 12)); return Array.from({ length: n }, (_, k) => [p[i][0] + (q[0] - p[i][0]) * k / n, p[i][1] + (q[1] - p[i][1]) * k / n]); }).filter(inside);
function crossings(p) {
  const out = []; let run = null, s = 0; for (let i = 1; i < p.length; i++) { const L = gap(p[i], p[i - 1]); for (let t = 0; t < L; t += 1) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t / L, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t / L; if (city.onStreet(x, z)) (run ||= []).push([x, z, s + t]); else if (run) { out.push(run); run = null; } } s += L; }
  return out.map((r) => { const m = r[r.length >> 1], q = city.street(m[0], m[1]); return [m[0], m[1], m[2], q.h, q.street.width, q.street.name || '']; }).filter((c, i, l) => !i || c[2] - l[i - 1][2] > 16);
}
/** Where there is nothing underneath: from and to, in metres along the track. */
function bridges(p) { const out = []; let s = 0, from = null; for (let i = 1; i < p.length; i++) { const L = gap(p[i], p[i - 1]); for (let t = 0; t < L; t += 1) { const k = t / L, over = overDrop(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k); if (over && from === null) from = s + t; if (!over && from !== null) { out.push([Math.floor(from) - 4, Math.ceil(s + t) + 4]); from = null; } } s += L; } return out; }
const LINES = [['The Clintonville Local', route('166,-9362', '-2714,24')], ['The Franklinton Freight', route('-2230,-2836', '-627,892')]].map(([n, p]) => { const f = fine(p); return [n, f, crossings(f), bridges(f)]; });
writeFileSync(new URL('../src/rail-list.js', import.meta.url), `/* Written by tools/rail.mjs. Track (c) OpenStreetMap contributors, train names are ours. name, x and z in decimetres, crossings [x, z, metres along the track, street heading, street width, street], bridges [from, to] in metres */\nexport const RAILS = [\n${LINES.map(([n, p, c, d]) => `  [${JSON.stringify(n)}, ${JSON.stringify(p.flatMap((q) => q.map((v) => Math.round(v * 10))))},\n    ${JSON.stringify(c.map((q) => [...q.slice(0, 3).map((v) => +v.toFixed(1)), +q[3].toFixed(2), +q[4].toFixed(1), q[5]]))}, ${JSON.stringify(d)}],`).join('\n')}\n];\n`);
for (const [n, p, c, d] of LINES) console.log(n, p.length, 'points', Math.round(length(p)), 'm', c.length, 'crossings', d.length, 'bridges');
