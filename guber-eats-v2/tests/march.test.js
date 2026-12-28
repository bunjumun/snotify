import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { March, STAGES, Way, wayOf, highStreet } from '../src/march.js';
import { Config } from '../src/config.js';
import { mulberry32 } from '../src/util.js';
import { readStreets } from '../src/city-query.js';

const M = Config.march, DT = 1 / 60, OFF = { throttle: 0, brake: 0, steer: 0, act: false };
const line = new Way([[0, 0], [0, -300]]), bare = { id: 't', kettles: [], tables: [] };
const make = (o = {}, n = 10, seed = 1) => new March({ ...bare, ...o }, line, n, mulberry32(seed));
const run = (m, secs, inp = OFF) => { const ev = []; for (let i = 0; i < secs / DT && !m.over; i++) ev.push(...m.step(DT, typeof inp === 'function' ? inp(m) : inp)); return ev; };
/** A careful player: keeps a little ahead of the slowest, rinses people close by, fills up at tables, aims at the opening. */
export const careful = (m) => {
  const p = m.p, near = (q) => Math.hypot(q.s - p.s, q.u - p.u), down = m.people.filter((q) => q.state === 'down' && q.s > m.line + 9 && near(q) < 22 && m.water >= 1).sort((a, b) => near(a) - near(b))[0], can = m.canisters.find((c) => c.age > 0 && c.age < 5 && near(c) < M.douse && m.water >= 3);
  const L = m.free.filter((q) => q.state === 'with' && q.s > m.line + 3).map((q) => q.s).sort((a, b) => a - b), slow = L.length ? L[Math.floor(L.length * 0.15)] : p.s; let s = Math.max(slow + 16, m.line + 14), u = p.u * 0.9;
  const t = m.tables.find((o) => !o.used && o.s > p.s - 3 && o.s - p.s < 18); if (t && m.water < 4) { s = t.s; u = t.u; } const k = m.kettles.find((o) => o.age >= 0 && p.s < o.s + 1 && o.s - p.s < 25); if (k) { const [a, b] = m.gap(k); u = (a + b) / 2; } else if (down) { s = down.s; u = down.u; }
  const c = m.canisters.find((o) => near(o) < 7); if (c && !down && !k) u += c.u > p.u ? -6 : 6; const ds = s - p.s, du = u - p.u; return { throttle: Math.min(1, Math.max(0, ds)), brake: Math.min(1, Math.max(0, -ds)), steer: Math.max(-1, Math.min(1, -du)), act: (!!down && near(down) < M.reach) || !!can };
};
const streets = (({ streets, names }) => readStreets(streets, names))(JSON.parse(readFileSync(new URL('../data/city.json', import.meta.url))));

test('the way turns street coordinates into places, right of the middle being east when walking north', () => { const w = line.at(100, 5); assert.ok(Math.abs(w.x - 5) < 1e-9 && Math.abs(w.z + 100) < 1e-9); assert.ok(Math.abs(Math.cos(w.h) + 1) < 1e-9); });
test('people follow you and are safe past the end', () => { const m = make(); m.gasIn = 1e9; run(m, 200, careful); assert.equal(m.safe, 10); assert.ok(m.over); });
test('standing still, the police line takes everybody', () => { const m = make(); const ev = run(m, 90); assert.equal(m.taken + m.safe, 10); assert.ok(m.taken >= 9, `${m.taken}`); assert.ok(ev.some((e) => e.type === 'shove')); });
test('a player who runs off alone loses people', () => { const m = make({}, 20); m.p.s = 70; m.gasIn = 1e9; run(m, 60, { ...OFF, throttle: 1 }); assert.ok(m.people.some((q) => q.state !== 'safe')); });
test('gas puts people down and water gets them up again', () => {
  const m = make({}, 1), q = m.people[0]; m.gasIn = 1e9; Object.assign(m.p, { s: 60, u: 0 }); Object.assign(q, { s: 59, u: 1 }); m.canisters.push({ s: 59, u: 1, age: 1, r: 0, seed: 0 }); const ev = run(m, 7, () => { if (q.state === 'with') Object.assign(q, { s: 59, u: 1 }); return OFF; }); assert.equal(q.state, 'down'); assert.ok(ev.some((e) => e.type === 'down'));
  m.canisters = []; assert.ok(m.step(DT, { ...OFF, act: true }).some((e) => e.type === 'rinse')); assert.equal(q.state, 'with'); assert.equal(m.water, M.water - 1);
});
test('water puts a canister out, and an empty bag is told, and a table fills it', () => {
  const m = make({ tables: [0.5] }), P = { s: 60, u: 0 }; m.gasIn = 1e9; Object.assign(m.p, P); m.people.forEach((q) => { q.s = 55; }); m.canisters.push({ s: 61, u: 0, age: 1, r: 1, seed: 0 }); assert.ok(m.step(DT, { ...OFF, act: true }).some((e) => e.type === 'douse')); assert.ok(m.canisters[0].age >= M.gasTime - 1.1);
  m.water = 0; m.sip = 0; m.canisters = [{ s: 61, u: 0, age: 1, r: 1, seed: 0 }]; assert.ok(m.step(DT, { ...OFF, act: true }).some((e) => e.type === 'empty')); Object.assign(m.p, { s: m.tables[0].s, u: m.tables[0].u }); assert.ok(m.step(DT, OFF).some((e) => e.type === 'refill')); assert.equal(m.water, M.water);
});
test('nobody walks through a kettle except at its opening, which shrinks but never shuts', () => {
  const m = make({ kettles: [0.4] }), k = m.kettles[0]; m.gasIn = 1e9; run(m, 14, { ...OFF, throttle: 1 }); const [a, b] = m.gap(k); m.p.u = a > 0 ? -8 : 8; m.p.s = k.s - 3; const far = m.p.u; m.step(DT, OFF); for (let i = 0; i < 120; i++) { m.p.u = far; m.line = -50; m.step(DT, { ...OFF, throttle: 1 }); } const g = m.gap(k); if (far < g[0] || far > g[1]) assert.ok(m.p.s < k.s, `${m.p.s} ${k.s}`); k.age = 999; const [c, d] = m.gap(k); assert.ok(d - c >= M.gapThin - 1e-9 && b - a > d - c); assert.ok(c >= -M.half && d <= M.half);
});
test('the four stretches follow the real High Street and end at Kafe Kerouac', () => {
  const high = highStreet(streets); for (const s of STAGES) { const w = wayOf(s, high); assert.ok(w.len > 250 && w.len < 420, `${s.id} ${w.len}`); for (let i = 1; i < w.pts.length; i++) assert.ok(Math.abs(w.pts[i][0] - w.pts[i - 1][0]) <= Math.hypot(30, w.pts[i][1] - w.pts[i - 1][1]), `${s.id} jumps`); }
  const e = wayOf(STAGES[3], high).at(1e3 * 0 + wayOf(STAGES[3], high).len); assert.ok(Math.hypot(e.x + 745.4, e.z + 5100.5) < 40, JSON.stringify(e));
});
test('a careful player brings most people through every stretch, a careless one far fewer', () => {
  const high = highStreet(streets); let best = 0, worst = 0, all = 0; const by = {}; for (const s of STAGES) for (let seed = 1; seed <= 6; seed++) { const a = new March(s, wayOf(s, high), M.crowd, mulberry32(seed)), b = new March(s, wayOf(s, high), M.crowd, mulberry32(seed)); run(a, 400, careful); run(b, 400, { ...OFF, throttle: 1 }); assert.ok(a.over && b.over, `${s.id} never ends`); best += a.safe; by[s.id] = [...(by[s.id] || []), a.safe]; worst += b.safe; all += M.crowd; }
  console.log(JSON.stringify(by)); console.log(`march: careful ${(best / all * 100).toFixed(0)}% safe, just running ${(worst / all * 100).toFixed(0)}%`); assert.ok(best / all > 0.6 && worst < best * 0.7);
});
