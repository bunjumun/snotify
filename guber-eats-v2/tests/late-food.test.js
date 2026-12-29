/* After the gig: real places, only while they were open, and nobody has to go. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { city, graph, map } from './world.js';
import { LATE, LateFood, SLEPT, SPOTS, openIn } from '../src/late-food.js';
import { OrderBook } from '../src/orders.js';
import { mulberry32 } from '../src/util.js';
const places = new OrderBook({ food: map.food, graph, city, rng: mulberry32(1) }).places, late = () => new LateFood(places, (s) => graph.main.has(s.at.e.a)), parked = (s) => ({ x: s.x, z: s.z, speed: 0, grounded: true });
const wait = (l, car, secs) => { for (let t = 0; t < secs; t += 0.1) { const e = l.update(0.1, car); if (e) return e; } return null; };
test('open only in their own years', () => { const names = (d) => openIn(d).map((s) => s.name); assert.deepEqual(names(1990), ['Buckeye Donuts', 'The Blue Danube']); assert.deepEqual(names(2010), ['Buckeye Donuts', 'The Blue Danube', "Mikey's Late Night Slice"]); assert.ok(!names(2020).includes('The Blue Danube')); });
test('each is on the map, on a street the van can reach', () => { for (const s of SPOTS) assert.ok(places.some((p) => p.name === s.name && graph.main.has(p.at.e.a)), s.name); });
test('every decade somebody is open, with something to say and no dashes', () => { for (const d of [1990, 2000, 2010, 2020]) { const l = late(); assert.ok(l.hungry(d) >= 1); for (const s of l.list) assert.ok(s.line.length > 20 && !/[—–]/.test(s.line), s.line); } for (const t of SLEPT) assert.ok(!/[—–]/.test(t)); });
test('stopping there feeds the band once', () => { const l = late(); l.hungry(2000); const e = wait(l, parked(l.list[0]), 3); assert.equal(e.type, 'ate'); assert.ok(!l.on); assert.equal(wait(l, parked(e.spot), 3), null); });
test('driving on lets them sleep, and a flying van does not eat', () => { const l = late(); l.hungry(2010); const s = l.list[0]; assert.equal(wait(l, { ...parked(s), grounded: false }, 10), null); assert.equal(wait(l, { ...parked(s), x: 1e5 }, LATE.time + 1).type, 'slept'); });
test('nothing happens before a gig', () => { const l = late(); assert.equal(l.nearest(parked({ x: 0, z: 0 })), null); assert.equal(l.update(1, parked({ x: 0, z: 0 })), null); });
