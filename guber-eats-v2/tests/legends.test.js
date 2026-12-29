import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
const { LEGENDS, ROOM } = await import('../src/legend-kinds.js'), { LEGEND_SPOTS } = await import('../src/legend-spots.js'), { Legends, RULE, about } = await import('../src/legends.js'), { solidsToGeometry } = await import('../src/locals-view.js'), { areaOf } = await import('../src/order-words.js'), { mulberry32 } = await import('../src/util.js');

test('every legend stands on the ground inside its circle and has one plain line', () => { assert.equal(new Set(LEGENDS.map((k) => k.line)).size, LEGENDS.length); for (const k of LEGENDS) { assert.ok(k.line.length < 110 && !/[—–]/.test(k.line), k.id); const g = solidsToGeometry(k.make()), p = g.attributes.position; assert.ok(p.count < 18000, k.id); let low = 9, wide = 0; for (let i = 0; i < p.count; i += 1) { low = Math.min(low, p.getY(i)); wide = Math.max(wide, Math.hypot(p.getX(i), p.getZ(i))); } assert.ok(low > -2 && low < 0.12, `${k.id} ${low}`); assert.ok(wide < ROOM + 0.6, `${k.id} ${wide}`); } });
test('the spots are open ground in every part of town, within reach of the street', () => { assert.ok(new Set(LEGEND_SPOTS.map(([x, z]) => areaOf(x, z))).size >= 18); for (const [x, z] of LEGEND_SPOTS) { assert.ok(!city.onStreet(x, z, ROOM) && !city.pointInBuilding(x, z, 1, ROOM)); const s = city.street(x, z); assert.ok(s.d - s.street.width / 2 < RULE.near - 3); } });
test('a run gets three far apart, new ones first, and pays for each once', () => {
  for (let seed = 1; seed < 40; seed += 1) for (const d of [1990, 2000, 2010, 2020]) { const l = new Legends(LEGEND_SPOTS, d, mulberry32(seed)); assert.equal(l.all.length, RULE.each); assert.equal(new Set(l.all.map((o) => o.kind)).size, RULE.each); assert.ok(l.all.every((o) => about(o.kind, d))); }
  const old = new Set(LEGENDS.slice(3).map((k) => k.id)), l = new Legends(LEGEND_SPOTS, 2010, mulberry32(4), (k) => old.has(k.id)); assert.ok(l.all.some((o) => !old.has(o.kind.id))); const o = l.all[0], car = { x: o.x + 10, z: o.z, speed: 0 };
  assert.match(l.rumor(() => 0), /enormous/); assert.equal(l.update(1, { ...car, speed: 9 }).type, 'seen'); assert.equal(l.update(1, { ...car, speed: 9 }), null); assert.equal(l.update(1, car).type, 'found'); assert.equal(l.update(1, car), null);
});
