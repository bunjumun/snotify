import assert from 'node:assert/strict';
import test from 'node:test';
import { graph, city } from './world.js';
import { Traffic } from '../src/traffic.js';
import { TRAFFIC_KINDS, jobOf } from '../src/traffic-kinds.js';
import { mulberry32 } from '../src/util.js';

test('every job turns up in its own decades only, and most cars are just cars', () => {
  for (const decade of [1990, 2000, 2010, 2020]) { const seen = Array.from({ length: 100 }, (_, i) => jobOf(i, decade)), ids = new Set(seen.map((k) => k?.id)); for (const k of TRAFFIC_KINDS) assert.equal(ids.has(k.id), (k.from ?? 0) <= decade + 9 && (k.to ?? 9999) >= decade, `${k.id} ${decade}`); assert.ok(seen.filter((k) => !k).length >= 65); }
  assert.equal(jobOf(3, 0), null);
});
test('five minutes with buses and trucks: moving, not inside each other, buses on main streets', () => {
  const t = new Traffic(graph, city, mulberry32(8)), view = { x: 0, z: 0, h: 0 }; t.decade = 2010; t.populate(view, true); let speed = 0, n = 0, over = 0, side = 0, buses = 0; const wall = new Set();
  for (let i = 0; i < 18000; i += 1) { t.update(1 / 60, null, view); if (i % 60) continue; for (const c of t.cars) { speed += c.v; n += 1; if (c.job?.id === 'bus') { buses += 1; side += c.link.e.st.cls > 1 ? 1 : 0; } if (c.job && city.pointInBuilding(c.x, c.z, 0.3)) wall.add(c.job.id); for (const o of t.cars) if (o.id > c.id && Math.hypot(o.x - c.x, o.z - c.z) < 1.8) over += 1; } }
  console.log(`with jobs: ${t.cars.length} cars, mean ${(speed / n).toFixed(1)} m/s, ${t.stats.stuck} gave up, ${(over / n * 100).toFixed(2)}% overlapping, ${buses} bus samples, ${side} on side streets`);
  assert.ok(speed / n > 2.5); assert.ok(over / n < 0.015); assert.ok(buses > 100); assert.ok(side / buses < 0.1); assert.deepEqual([...wall], []);
});
test('a bus is as long to hit as it looks', () => { const t = new Traffic(graph, city, mulberry32(1)), bus = TRAFFIC_KINDS[0]; t.cars = [{ x: 0, z: 0, h: 0, job: bus }]; const s = t.solids(0, 5); assert.ok(Math.abs(Math.max(...s.map((o) => o.z + o.r)) - bus.len / 2) < 0.1); assert.equal(t.solids(0, 12).length, 0); });
test('a truck stuck behind the van waits further back than a car does', () => {
  const t = new Traffic(graph, city, mulberry32(1)), van = { x: 0, z: 20, h: 0, player: true }, job = TRAFFIC_KINDS.find((k) => k.id === 'beer truck'), car = t.room({ x: 0, z: 0, h: 0 }, [van]), truck = t.room({ x: 0, z: 0, h: 0, job }, [van]); assert.ok(car - truck > 9);
});
