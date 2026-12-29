import assert from 'node:assert/strict';
import test from 'node:test';
import { city, graph } from './world.js';
const { RULE, RecordStores } = await import('../src/record-stores.js'), { FORMAT, SOLD, STORES } = await import('../src/record-list.js'), { OrderBook } = await import('../src/orders.js'), { shortStreet } = await import('../src/util.js').catch(() => ({}));
const book = new OrderBook({ food: [], graph, city, rng: () => 0.5 }), make = (rng) => new RecordStores((x, z) => book.stop(x, z), () => true, rng);

test('every store is on its own street, a few steps from its door, in the decades it was there', () => { const r = make(); assert.equal(r.all.length, STORES.reduce((n, s) => n + s.at.length, 0)); for (const s of r.all) { const word = s.address.split(' ').slice(-2)[0]; assert.ok(s.at.e.st.name.includes(word), `${s.address} on ${s.at.e.st.name}`); assert.ok(Math.hypot(s.x - s.door.x, s.z - s.door.z) < 25, `${s.name} ${s.address}`); } for (const d of [1990, 2000, 2010, 2020]) { const open = r.open(d); assert.ok(open.length >= 4, `${d}: ${open.length}`); assert.equal(new Set(open.map((s) => s.id)).size, open.length, 'one address at a time'); } });
test('leave five, come back too soon, come back later, once a decade', () => {
  const r = make(() => 0.99), [s] = r.open(1990), at = { x: s.x, z: s.z, speed: 0 }, off = { x: 9999, z: 0, speed: 9 }, visit = () => { let e = null; for (let i = 0; i < 90; i += 1) e = r.update(1 / 60, at, 1990) || e; r.update(1 / 60, off, 1990); return e; };
  assert.equal(visit().type, 'leave'); assert.equal(visit().type, 'early'); r.update(RULE.wait, off, 1990); const p = visit(); assert.equal(p.type, 'paid'); assert.equal(p.sold, 5); assert.equal(p.money, 5 * FORMAT[1990][1]); assert.equal(visit(), null); r.update(0.1, off, 2000); assert.equal(r.left.size, 0);
});
test('the words are there and easy to read', () => { assert.equal(SOLD.length, RULE.copies + 1); for (const l of [...SOLD, ...STORES.flatMap((s) => s.says)]) assert.ok(l.length > 10 && l.length < 90 && !/[—–]/.test(l), l); });
