import assert from 'node:assert/strict';
import test from 'node:test';
import { city, graph } from './world.js';
const { DONE, MICS, OpenMics, SET, START } = await import('../src/open-mic.js'), { OrderBook } = await import('../src/orders.js'), { SOURCES } = await import('../src/crowd.js');
const book = new OrderBook({ food: [], graph, city, rng: () => 0.5 }), make = (rng = () => 0.99) => new OpenMics((x, z) => book.stop(x, z), () => true, rng);
test('every room has a curb to stop at, and every decade has a mic', () => { const o = make(); assert.equal(o.all.length, MICS.length); for (const m of o.all) assert.ok(Math.hypot(m.x - MICS.find((q) => q.id === m.id).x, m.z - MICS.find((q) => q.id === m.id).z) < 40, m.name); for (const d of [1990, 2000, 2010, 2020]) assert.ok(o.open(d).length > 0); });
test('two songs, then the jar, once a decade; driving off in the middle pays nothing', () => {
  const o = make(), [m] = o.open(1990), at = { x: m.x, z: m.z, speed: 0 }, off = { x: 0, z: 0, speed: 9 }; assert.equal(o.update(0.1, at, 1990).type, 'start'); assert.equal(o.update(3, at, 1990), null); assert.ok(o.playing > 0.4); assert.equal(o.update(0.1, off, 1990).type, 'left'); assert.equal(o.playing, 0);
  o.update(0.1, at, 1990); const e = o.update(SET.songs, at, 1990); assert.equal(e.type, 'done'); assert.equal(e.tips, 11); assert.equal(o.update(1, at, 1990), null); assert.equal(o.left.get(m.id), 'done'); o.update(0.1, off, 2000); assert.equal(o.left.size, 0);
});
test('it brings people, and the words fit', () => { assert.ok(SOURCES.mic.n > 0); for (const l of [...START, ...DONE]) assert.ok(l.length < 92 && !/[—–]/.test(l), l); });
