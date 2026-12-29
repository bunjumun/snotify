/* Big orders: what they are, how often, and where each ride puts them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
import { BIG, BigDeal, EVERY, MOUNTS, bigFor, bigOf, drag, placeOf, strapped } from '../src/haul.js';
import { RIDES } from '../src/rides.js';
import { mulberry32 } from '../src/util.js';
const { HaulView } = await import('../src/haul-view.js'), THREE = await import('three');

test('every decade has big things to order, at home and at a venue, each once in the list', () => { for (const d of [1990, 2000, 2010, 2020]) { assert.ok(bigFor(d).length >= 6, `${d}`); assert.ok(bigFor(d, true).length >= 3); } assert.equal(new Set(BIG.map((b) => b.item)).size, BIG.length); assert.equal(bigOf('One sock'), null); assert.equal(bigOf(undefined), null); });
test('one order in every handful is a big one, for any seed', () => { for (let s = 0; s < 200; s += 1) { const d = new BigDeal(mulberry32(s)); for (let k = 0; k < 5; k += 1) assert.equal(Array.from({ length: EVERY }, () => d.next()).filter(Boolean).length, 1); } });
test('a couch goes on the van roof, on a trailer behind the scooter, and inside the bus', () => { const couch = bigOf('A couch'), canoe = bigOf('A canoe'); assert.equal(placeOf(couch, 'van'), 'roof'); assert.equal(placeOf(couch, 'scooter'), 'trailer'); assert.equal(placeOf(couch, 'bus'), 'inside'); assert.equal(placeOf(canoe, 'bus'), 'roof'); for (const r of RIDES) assert.ok(MOUNTS[r.id], r.id); });
test('things rest on the roof, under their straps, and are not longer than a ride', () => { for (const b of BIG) for (const [form, x, y, z, a, h, d] of strapped(b)) { assert.ok(y > -0.01 && y < 1.6, b.item); assert.ok(Math.abs(z) < 2.1 && Math.abs(x) < 0.9, b.item); assert.ok([a, h].every(Number.isFinite), `${b.item} ${form} ${d}`); } });
test('it is drawn while the order lasts, then gone', () => { for (const r of RIDES) for (const b of BIG) { const g = new THREE.Group(), v = new HaulView(r.id, g, 2.5), car = { h: 0, speed: 0 }; assert.equal(v.update(0.1, car, b.item), placeOf(b, r.id)); assert.equal(v.hitch.children.length, { roof: 1, trailer: 2, inside: 0 }[placeOf(b, r.id)]); assert.equal(v.update(0.1, car, b.item), null); v.update(0.1, car, null); assert.equal(v.hitch.children.length, 0); } });
test('a trailer falls in behind and never folds under the rider', () => { let h = 0; const car = { h: 1.4, speed: 12 }; for (let i = 0; i < 240; i += 1) h = drag(h, car, 1.9, 1 / 60); assert.ok(Math.abs(h - 1.4) < 0.01); assert.ok(Math.abs(drag(0, { h: 3, speed: 0 }, 1.9, 1 / 60) - 3) <= 1.11); });
test('each has its own note and its own ending, short enough to read', () => { for (const k of ['note', 'done']) { assert.equal(new Set(BIG.map((b) => b[k])).size, BIG.length); for (const b of BIG) assert.ok(b[k].length > 9 && b[k].length < 90 && !/[—–]/.test(b[k]), b[k]); } });
