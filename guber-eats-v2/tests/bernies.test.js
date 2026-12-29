import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings, city } from './world.js';
const { AT, PATIO, sideDoor, sideSolids } = await import('../src/bernies.js'), { VENUES, wallAt } = await import('../src/venues.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('the side entrance is on 16th, right of the front, with sidewalk left to walk on', () => {
  const v = VENUES.find((o) => o.name === "Bernie's"), front = wallAt(buildings, v.x, v.z), s = sideDoor(front); assert.ok(front.nx < -0.9, 'the front faces High Street'); assert.ok(s.nz > 0.9, 'south side'); const st = city.street(s.x + s.nx * 4, s.z + s.nz * 4); assert.equal(st.street.name, 'East 16th Avenue');
  for (let x = -AT + 2; x <= PATIO.to; x += 0.8) { const px = s.x + s.nz * x + s.nx * (PATIO.out + 1), pz = s.z - s.nx * x + s.nz * (PATIO.out + 1); assert.ok(!city.pointInBuilding(px, pz, 1, 0) && !city.onStreet(px, pz, 0), `${x}`); }
});
test('it is all above ground and small enough', () => { for (const d of [1990, 2000, 2010]) { const g = solidsToGeometry(sideSolids(d)); g.computeBoundingBox(); assert.ok(g.boundingBox.min.y > -0.02 && g.boundingBox.max.y < 4 && g.boundingBox.min.z > -0.1, JSON.stringify(g.boundingBox)); assert.ok(g.attributes.position.count < 30000); } });
