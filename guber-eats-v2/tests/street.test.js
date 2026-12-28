/* Rival vans and the people on the sidewalks, on the real map. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { Config } from '../src/config.js';
import { OrderBook } from '../src/orders.js';
import { Rivals } from '../src/rivals.js';
import { mulberry32 } from '../src/util.js';
import { Walkers } from '../src/walkers.js';
import { ANYWHERE, CARRYING, LOCAL, THEN, shoutFor } from '../src/shouts.js';
import { KINDS } from '../src/walker-kinds.js';
import { AREAS } from '../src/config.js';
import { city, graph, map } from './world.js';

const DT = 1 / 60, R = Config.rival, HOME = { x: -343, z: -2300, h: 0.15 };
const car = (o = {}) => ({ ...HOME, vx: 0, vz: 0, speed: 0, grounded: true, ...o });
const shift = (seed, count = 2) => { const rng = mulberry32(seed), O = new OrderBook({ food: map.food, graph, city, rng }), V = new Rivals(graph, city, rng, count), c = car(); O.update(DT, c); return { O, V, c }; };

test('rivals take orders you leave lying, deliver them, and stay out of the walls', () => {
  let took = 0, given = 0, inside = 0, steps = 0; for (const seed of [1, 2, 3]) {
    const { O, V, c } = shift(seed); let before = []; for (let i = 0; i < 60 * 240; i += 1) { const first = O.target?.place; for (const e of V.update(DT, c, O)) { took += 1; assert.ok(i * DT > R.start, 'a head start'); assert.equal(O.order, null, 'yours is left alone'); assert.ok(!O.board.includes(first)); } given += V.vans.filter((r, k) => before[k] && !r.order).length; before = V.vans.map((r) => r.order); O.update(DT, c); if (i % 10 === 0) for (const r of V.vans) if (r.placed) { steps += 1; if (city.pointInBuilding(r.x, r.z, 0.5)) inside += 1; } }
  }
  console.log(`rivals: ${took} orders taken and ${given} delivered in 12 minutes of standing still`); assert.ok(took >= 6, `${took}`); assert.ok(given >= 3, `${given}`); assert.ok(inside / steps < 0.01, `${inside} of ${steps}`);
});
test('no order is taken from under your nose, and none while you carry one', () => {
  const { O, V, c } = shift(5); for (let i = 0; i < 60 * 120; i += 1) { const t = O.target.place; Object.assign(c, { x: t.x + 12, z: t.z }); assert.deepEqual(V.update(DT, c, O), []); O.update(DT, c); }
  O.carry(O.give(O.target.place, c)); for (let i = 0; i < 60 * 90; i += 1) { O.order.time = 99; assert.deepEqual(V.update(DT, c, O), []); }
});
test('a bump hands the order over once, both ways, and it stays the same order', () => {
  const { O, V, c } = shift(7), r = V.vans[0]; O.carry(O.give(O.target.place, c)); const o = O.order; assert.equal(V.bump(r, O, c).type, 'gave'); assert.equal(O.order, null); assert.equal(O.missed, 0); assert.equal(r.order, o); assert.equal(V.bump(r, O, c), null, 'not straight back');
  r.grace = 0; assert.equal(V.bump(r, O, c).type, 'got'); assert.equal(O.order.to, o.to); assert.equal(O.order.item, o.item); assert.equal(O.order.who, o.who); assert.equal(O.order.time, O.order.total); assert.equal(O.target.kind, 'drop'); assert.equal(r.order, null); r.grace = 0; O.hand(); assert.equal(V.bump(r, O, c), null, 'nothing to trade');
});
test('during a DOINK a rival flies, pays once and comes back later', () => {
  const { O, V, c } = shift(9), r = V.vans[0]; for (let i = 0; i < 60; i += 1) V.update(DT, c, O); assert.ok(r.placed); const b = V.bump(r, O, car({ vx: 20 }), true); assert.equal(b.type, 'launched'); assert.ok(b.cash >= R.cash[0] && b.cash <= R.cash[1]); assert.equal(V.bump(r, O, c, true), null); assert.equal(V.solids(r.x, r.z).filter((s) => s.mover === r).length, 0); let top = 0; for (let i = 0; i < 60 * 5; i += 1) { V.update(DT, c, O); top = Math.max(top, r.fly?.y || 0); } assert.ok(top > 2); assert.equal(r.fly, null); assert.ok(r.placed);
});
test('people keep to the sidewalk', () => {
  const W = new Walkers(graph, city, mulberry32(3)), c = car({ x: 1e5 }); let bad = 0, n = 0, turned = 0; for (let i = 0; i < 60 * 60; i += 1) { W.update(DT, c, HOME); if (i % 30 === 0) for (const w of W.list) { n += 1; if (city.onStreet(w.x, w.z) || city.pointInBuilding(w.x, w.z, 0)) bad += 1; if (w.dir < 0) turned += 1; } }
  console.log(`people: ${W.list.length} about, ${bad} of ${n} out of place`); assert.ok(W.list.length > 30, `${W.list.length}`); assert.ok(bad / n < 0.005, `${bad} of ${n}`); assert.ok(turned);
});
test('everybody gets out of the way, even of a van on the sidewalk at speed', () => {
  let close = 0, dives = 0, shouts = 0; for (const speed of [9, 18, 34]) for (const seed of [1, 2, 3, 4]) {
    const W = new Walkers(graph, city, mulberry32(seed)); W.update(DT, car({ x: 1e5 }), HOME); for (const w of W.list.slice(0, 20)) {
      const h = w.h, go = { vx: Math.sin(h) * speed, vz: Math.cos(h) * speed }, c = car({ x: w.x - Math.sin(h) * 30, z: w.z - Math.cos(h) * 30, h, speed, ...go }), only = new Walkers(graph, city, mulberry32(seed)); only.list = [{ ...w }]; only.look = 99; let best = 99;
      for (let i = 0; i < 60 * 45 / speed; i += 1) { c.x += c.vx * DT; c.z += c.vz * DT; shouts += only.update(DT, c, HOME).length; const p = only.list[0], dx = p.x - c.x, dz = p.z - c.z, f = Math.abs(dx * Math.sin(h) + dz * Math.cos(h)), s = Math.abs(dx * Math.cos(h) - dz * Math.sin(h)); if (f < 2.5) best = Math.min(best, s); if (p.dive > 0) dives += 1; } if (best < 1.05) close += 1;
    } }
  assert.ok(dives); assert.ok(shouts); assert.ok(close <= 240 * 0.1, `${close} of 240 still under the van`); console.log(`dives: ${close} of 240 not clear`);
});
test('the shouts are short and clean, and every place, decade and load has some', () => {
  const all = [...ANYWHERE, ...[LOCAL, THEN, CARRYING].flatMap((o) => Object.values(o).flat())]; assert.equal(new Set(all).size, all.length); for (const s of all) { assert.ok(s.length < 60, s); assert.ok(!s.includes('\u2014'), s); }
  for (const a of AREAS) assert.ok(LOCAL[a.name], a.name); for (const k of KINDS) assert.ok(CARRYING[k.id], k.id); for (const id of Object.keys(CARRYING)) assert.ok(KINDS.some((k) => k.id === id), id);
  let last = '', n = 0; const heard = new Set(); for (let i = 0; i < 400; i += 1) { const s = shoutFor(() => (n = (n * 7 + 0.137) % 1), { x: 0, z: 0, kind: i % 2 ? KINDS[4] : null }, 1990, last); assert.ok(s && s !== last); last = s; heard.add(s); } assert.ok(heard.size > 5);
});
