import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings, city } from './world.js';
const { BALCONY_KINDS, balconySpots, furnished, onBalcony } = await import('../src/balconies.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('every balcony is real numbers and not too many faces', () => { for (const k of BALCONY_KINDS) { for (const s of k.make()) assert.ok(s.slice(1).every((v) => v === undefined || Number.isFinite(v)), `${k.id} ${s}`); assert.ok(solidsToGeometry(k.make()).attributes.position.count < 14000, k.id); } assert.ok(furnished(0.3, 1990).length > 20); });
test('they hang over the sidewalk, not the road or another house, and change with the decade', () => {
  const gap = (x, z) => city.street(x, z)?.d ?? 99, all = buildings.flatMap((b) => balconySpots(b, gap, (x, z) => city.pointInBuilding(x, z, 5, 0.1))); assert.ok(all.length > 150, `${all.length}`);
  for (const s of all) assert.ok(s.y > 3.5 && !city.pointInBuilding(s.x + Math.sin(s.h) * 1.6, s.z + Math.cos(s.h) * 1.6, 5, 0), `${s.x},${s.z}`); assert.ok(all.some((s) => onBalcony(s.seed, 1990).id !== onBalcony(s.seed, 2020).id)); console.log(all.length, 'balconies');
});
