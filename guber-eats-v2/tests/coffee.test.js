/* Coffee stops: real shops, a price, a kick that wears off, and a van that is really faster on it. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { VehiclePhysics, city, graph, map } from './world.js';
import { CoffeeRun } from '../src/coffee.js';
import { Config } from '../src/config.js';
import { OrderBook } from '../src/orders.js';
import { mulberry32 } from '../src/util.js';

const C = Config.coffee, DT = 1 / 60, places = new OrderBook({ food: map.food, graph, city, rng: mulberry32(1) }).places;
const run = () => new CoffeeRun(places, graph, mulberry32(3)), parked = (s, speed = 0) => ({ x: s.x, z: s.z, speed, grounded: true, kick: 0 });
const pass = (k, car, secs) => { const ev = []; for (let t = 0; t < secs; t += DT) ev.push(...k.update(DT, car)); return ev; };

test('the coffee shops the user named are in, and only coffee shops are', () => { const names = run().list.map((s) => s.name); console.log(`${names.length} coffee stops`); assert.ok(names.length >= 20); for (const n of ['Cafe Brioso', 'Kafe Kerouac']) assert.ok(names.includes(n), n); for (const n of names) assert.doesNotMatch(n, /steak|bourbon|pizza/i); });
test('every stop is on a street the van can reach', () => { for (const s of run().list) { assert.ok(graph.main.has(s.at.e.a), s.name); assert.ok(city.onStreet(s.x, s.z), s.name); } });
test('pulling up buys one cup, it wears off, and the shop needs a while', () => {
  const k = run(), s = k.list[0], car = parked(s), ev = pass(k, car, 1); assert.deepEqual(ev.map((e) => e.type), ['coffee']); assert.equal(ev[0].shop, s); assert.equal(car.kick, 1);
  assert.deepEqual(pass(k, car, C.time).map((e) => e.type), ['coffeeEnd']); assert.equal(car.kick, 0); assert.equal(pass(k, car, C.again - C.time - 5).filter((e) => e.shop === s).length, 0); assert.equal(pass(k, car, 10).filter((e) => e.shop === s).length, 1);
});
test('driving past, flying over or standing elsewhere buys nothing', () => { const k = run(), s = k.list[0]; assert.equal(pass(k, parked(s, 12), 3).length, 0); assert.equal(pass(k, { ...parked(s), grounded: false }, 3).length, 0); assert.equal(pass(k, { ...parked(s), x: 1e5 }, 3).length, 0); });
test('a shop on a street that has not loaded is closed', () => { const k = run(), s = k.list[0]; k.list = [{ ...s, at: { e: { ...s.at.e, open: false } } }]; assert.equal(k.nearest(parked(s)), null); assert.equal(pass(k, parked(s), 3).length, 0); });
test('no barista line repeats until all have been heard', () => { const k = run(), six = Array.from({ length: 6 }, () => k.line()); assert.equal(new Set(six).size, 6); assert.ok(k.line()); });
test('the van is faster on coffee, dashes recharge sooner, and pressing R keeps the kick', () => {
  const flat = { collide: () => [], groundAt: () => 0, streetHeading: () => null }, go = (kick) => { const v = new VehiclePhysics(); v.reset(0, 0, 0); v.kick = kick; for (let i = 0; i < 1200; i++) v.step(1 / 120, { throttle: 1, brake: 0, steer: 0 }, flat); const top = v.speed; v.tryBoost(); let wait = 0; while (v.boostT > 0 || v.boostCd > 0) { v.step(1 / 120, { throttle: 0, brake: 0, steer: 0 }, flat); wait += 1; } return { top, wait }; };
  const plain = go(0), fast = go(1); assert.ok(fast.top > plain.top * 1.15 && fast.top < plain.top * 1.25, `${plain.top} ${fast.top}`); assert.ok(fast.wait < plain.wait); const v = new VehiclePhysics(); v.kick = 1; v.reset(5, 5, 0); assert.equal(v.kick, 1);
});
