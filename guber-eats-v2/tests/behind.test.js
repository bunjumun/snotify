/* Backyards and rooftops on the real map. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ERAS } from '../src/eras.js';
import { pointInRing } from '../src/util.js';
import { city, map, overDrop } from './world.js';

const { readBuildings } = await import('../src/buildings.js'), { FRONTS, ROOFTOPS, YARDS, around, behind, openGround, placed } = await import('../src/behind.js'), THREE = await import('../../vendor/three.module.min.js');
const { PLACES, clearOfFinds } = await import('../src/finds.js'), { SHAPES } = await import('../src/local-shapes.js');
const houses = readBuildings(map.buildings), near = { streetAt: (x, z) => city.street(x, z), free: (...at) => clearOfFinds(...at) && openGround(city, ...at) }, all = houses.flatMap((b) => behind(b, near));
test('yards fill up behind the houses, on open ground, and roofs on the roofs', () => {
  const yards = all.filter((t) => !t.up), roofs = all.filter((t) => t.up); assert.ok(yards.filter((t) => t.front).length > 3000 && yards.length > 9000 && roofs.length > 3000); assert.ok(yards.every((t) => !city.pointInBuilding(t.x, t.z, 1, t.kind.r) && !city.onStreet(t.x, t.z, 1.5))); const wet = yards.filter((t) => overDrop(t.x, t.z)); assert.equal(wet.length, 0, `${wet.length} in the river`);
  assert.ok(roofs.every((t) => pointInRing(t.x, t.z, t.b.pts) && !t.b.roof)); for (const k of [...YARDS, ...FRONTS, ...ROOFTOPS]) assert.ok(all.some((t) => t.kind === k), k.id); assert.deepEqual(behind(houses[900], near).map((t) => [t.kind.id, t.x]), behind(houses[900], near).map((t) => [t.kind.id, t.x]));
});
test('no yard stands on a find', () => {
  const finds = PLACES.filter((p) => !SHAPES[p.kind].wall && !p.o.h0 && !p.o.afloat), loose = houses.flatMap((b) => behind(b, { ...near, free: (...at) => openGround(city, ...at) })), over = (list) => list.filter((t) => !t.up && finds.some((p) => Math.hypot(p.x - t.x, p.z - t.z) < t.kind.r + Math.min(p.size, 6))).length;
  assert.ok(finds.length > 1000 && over(loose) > 0, 'the check sees the clashes when nothing prevents them'); console.log('clashes without the rule:', over(loose)); assert.equal(over(all), 0);
});
test('two yards never share the same ground', () => {
  const yards = all.filter((t) => !t.up), grid = new Map(); let hits = 0; for (const t of yards) { const k = `${Math.floor(t.x / 8)},${Math.floor(t.z / 8)}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(t); }
  for (const t of yards) for (let i = -1; i < 2; i += 1) for (let j = -1; j < 2; j += 1) for (const o of grid.get(`${Math.floor(t.x / 8) + i},${Math.floor(t.z / 8) + j}`) || []) if (o.b.id > t.b.id && Math.hypot(o.x - t.x, o.z - t.z) < (o.kind.r + t.kind.r) * 0.7) hits += 1; assert.ok(hits < yards.length * 0.03, `${hits} of ${yards.length} on top of a neighbour's`);
});
test('each decade has its own', () => { for (const e of ERAS) assert.ok(all.filter((t) => around(t.kind, e.decade)).length > all.length * 0.5, e.id); assert.ok(!around(YARDS.find((k) => k.id === 'studio'), 2000) && around(YARDS.find((k) => k.id === 'studio'), 2010) && !around(ROOFTOPS.find((k) => k.id === 'aerial'), 2010)); });
test('turning a thing turns every part of it, tilted ones too', () => {
  for (const h of [0, 0.7, 1.5708, 2.9, -2]) for (const kind of [...YARDS, ...FRONTS, ...ROOFTOPS]) { const it = { x: 5, z: -3, h, kind, c: 1 }, own = kind.make(1), out = placed(it, 2), whole = new THREE.Matrix4().compose(new THREE.Vector3(5, 2, -3), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, h, 0)), new THREE.Vector3(1, 1, 1));
    const at = (s) => new THREE.Matrix4().compose(new THREE.Vector3(s[1], s[2], s[3]), new THREE.Quaternion().setFromEuler(new THREE.Euler(s[8] || 0, s[9] || 0, s[10] || 0)), new THREE.Vector3(1, 1, 1)); own.forEach((s, i) => { const a = whole.clone().multiply(at(s)).elements, b = at(out[i]).elements; assert.ok(a.every((v, j) => Math.abs(v - b[j]) < 0.01), `${kind.id} part ${i} at ${h}`); }); }
});
test('every lettered sign with a name can be read from the street it faces', async () => {
  const { LOCALS } = await import('../src/local-list.js'), { SHAPES } = await import('../src/local-shapes.js'), signs = LOCALS.filter((r) => r[2] && SHAPES[r[1]].text && !r[10].h0); assert.ok(signs.length > 100);
  const lost = signs.filter(([, , , x, z]) => { const s = city.street(x, z); if (!s || s.d > 33) return true; for (let d = 1.5; d < s.d; d += 1.5) if (city.pointInBuilding(x + (s.x - x) * d / s.d, z + (s.z - z) * d / s.d, 1.5)) return true; return false; }); assert.deepEqual(lost.map((r) => r[2]), []);
});
test('many roofs have something at the edge that can be seen from the street', () => { const roofs = all.filter((t) => t.up), near = roofs.filter((t) => t.b.pts.some((a, i) => { const q = t.b.pts[(i + 1) % t.b.pts.length], l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1; return Math.abs((q[0] - a[0]) * (t.z - a[1]) - (q[1] - a[1]) * (t.x - a[0])) / l < t.kind.r + 1.3; })); assert.ok(near.length > roofs.length * 0.35, `${near.length} of ${roofs.length}`); });
