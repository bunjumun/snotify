import assert from 'node:assert/strict';
import test from 'node:test';
import { city, streets } from './world.js';
const { BRICKS } = await import('../src/brick-list.js'), { RoadFeel } = await import('../src/road-feel.js'), { MARKS, marksOf } = await import('../src/road-marks.js');
const feel = () => new RoadFeel(BRICKS, (x, z) => city.street(x, z)?.street), car = (x, z, speed = 12) => ({ x, z, y: 0, speed, grounded: true });

test('brick hums under the van and tar does not, nor when parked', () => { const f = feel(), [, x0, z0, x1, z1] = BRICKS[0], x = (x0 + x1) / 20, z = (z0 + z1) / 20; assert.ok(f.update(0.1, car(x, z)).hum > 0.5); assert.equal(f.update(0.1, car(x, z, 0)).hum, 0); assert.equal(f.update(0.1, car(-300, -5000)).hum, 0); });
test('a pothole thumps once each time you hit it', () => {
  const f = feel(); let found = null; for (const st of streets) { if (st.cls === 3) continue; const m = marksOf(st).find((q) => MARKS[q.tile].id === 'pothole' && city.street(q.x, q.z)?.street === st); if (m) { found = m; break; } } assert.ok(found, 'a street in the game knows its own potholes');
  assert.ok(f.update(0.1, car(found.x, found.z)).bump > 0.8); assert.equal(f.update(0.1, car(found.x, found.z)).bump, 0); f.update(1, car(found.x + 40, found.z + 40)); f.rest = 0; assert.ok(f.update(0.1, car(found.x, found.z)).bump > 0.8);
});
