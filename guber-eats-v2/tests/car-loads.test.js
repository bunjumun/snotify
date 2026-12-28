import assert from 'node:assert/strict';
import test from 'node:test';
await import('./world.js');
const { LOADS, loadOf, seatOf } = await import('../src/car-loads.js'), { CarLoadsView } = await import('../src/car-loads-view.js'), { PARKED } = await import('../src/car-shapes.js');

test('every load is real numbers, clear of the road, with a line', () => { for (const k of LOADS) { assert.ok(k.said.length < 90 && !/[—–]/.test(k.said), k.id); for (const slot of Object.keys(PARKED)) for (const d of [1990, 2000, 2010, 2020]) { const at = seatOf(k.on, slot, d); if (!at) continue; for (const s of k.make()) assert.ok(s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && s[2] + at[1] > 0.02, `${k.id} ${slot} ${d} ${s[2] + at[1]}`); assert.ok(at.every(Number.isFinite), `${k.id} ${slot} ${d}`); } } });
test('about one car in seven has something, only in its years', () => { let n = 0; for (let i = 0; i < 4000; i += 1) { const k = loadOf({ x: i * 6.3, z: i * 1.7 }, 2010); if (k) { n += 1; assert.ok((k.from ?? 0) <= 2019 && (k.to ?? 9999) >= 2010); } } assert.ok(n > 440 && n < 760, `${n}`); });
test('the view keeps the loaded ones and knows what to say', () => { const v = new CarLoadsView(); v.park(Array.from({ length: 500 }, (_, i) => ({ x: i * 6.3, z: 5, h: 0, slot: 'sedan' }))); assert.ok(v.stops.length > 40 && v.stops.length < 110); const s = v.stops.find((o) => o.people(2010).length); assert.equal(v.said(s.x, s.z, 2010).length, 1); v.update(1, s.x, s.z, 2010); assert.ok(v.meshes.size); });
