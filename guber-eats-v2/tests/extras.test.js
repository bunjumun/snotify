/* The billboards and what is in the bag. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { BILLBOARDS, clear, legsOf } from '../src/billboards.js';
import { OrderBook } from '../src/orders.js';
import { itemsFor } from '../src/order-words.js';
import { mulberry32 } from '../src/util.js';
import { city, graph, map, overDrop } from './world.js';

test('every billboard stands on open ground, off the road, the freeway and the river', () => {
  assert.ok(BILLBOARDS.length >= 5); for (const b of BILLBOARDS) { assert.ok(clear(b.x, b.z, b.h, city, overDrop), `${b.x}, ${b.z}`); assert.equal(legsOf(b).length, 4); assert.ok(graph.locate(b.x, b.z, null, true).gap < 160, 'somebody can drive past'); }
  const s = graph.edges[0].st.at(5); assert.equal(clear(s.x, s.z, 0, city, overDrop), false, 'the check does say no');
});
test('every order is for one silly thing, and bands ask for band things', () => {
  const O = new OrderBook({ food: map.food, graph, city, rng: mulberry32(4), run: { wage: 1, tips: 1, era: { decade: 2010 } } }), car = { x: -343, z: -2300, h: 0 }, from = O.places.find((p) => Math.hypot(p.x - car.x, p.z - car.z) < 400), seen = new Set();
  for (let i = 0; i < 80; i += 1) { const o = O.makeOrder(from, car); assert.ok(itemsFor(O.run?.era.decade, !!o.venue).includes(o.item), o.item); seen.add(o.item); } assert.ok(seen.size > 10);
});
