import assert from 'node:assert/strict';
import test from 'node:test';
import { city, streets } from './world.js';
const { buildParkedCars } = await import('../src/props.js'), { PLACES, hidesFind } = await import('../src/finds.js'), { SHAPES } = await import('../src/local-shapes.js');

test('no parked car stands in front of something on the list, and the streets are still full of them', () => {
  const inside = (x, z, r) => city.pointInBuilding(x, z, 1, r), all = buildParkedCars(streets, inside, 7).solids, kept = buildParkedCars(streets, (x, z, r) => inside(x, z, r) || hidesFind(x, z), 7).solids;
  assert.ok(all.some((c) => hidesFind(c.x, c.z)), 'the check sees the old trouble'); assert.equal(kept.filter((c) => hidesFind(c.x, c.z)).length, 0); assert.ok(kept.length > all.length * 0.9, `${kept.length} of ${all.length}`);
  console.log(`cars ${all.length} -> ${kept.length}, had been in the way ${all.filter((c) => hidesFind(c.x, c.z)).length}`);
});
test('in front means the side it faces, not behind it', () => { const p = PLACES.find((q) => !SHAPES[q.kind].wall && !q.o.h0 && !q.o.afloat), s = Math.sin(p.h), c = Math.cos(p.h); assert.ok(hidesFind(p.x + s * 5, p.z + c * 5)); });
