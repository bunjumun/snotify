/* Freeways and ramps, driven with the real van on the real map. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { UNDER } from '../src/freeway.js';
import { angDiff } from '../src/util.js';
import { VehiclePhysics, freshCity, overDrop } from './world.js';

const city = freshCity(), { ramps, roads } = city.freeway;
/** Follow a line of points at a steady pace. Returns how it went. */
function follow(pts, y = 0) {
  const v = new VehiclePhysics(), a = pts[0], b = pts[1]; v.reset(a[0], a[1], Math.atan2(b[0] - a[0], b[1] - a[1])); v.y = y; let i = 1, hits = 0, step = 0;
  for (let t = 0; t < 60 * 120 && i < pts.length; t++) {
    while (i < pts.length && Math.hypot(pts[i][0] - v.x, pts[i][1] - v.z) < 7) i++; if (i >= pts.length) break;
    const turn = angDiff(v.h, Math.atan2(pts[i][0] - v.x, pts[i][1] - v.z)), was = v.y; hits += v.step(1 / 60, { throttle: v.speed < 11 ? 0.6 : 0, brake: 0, steer: Math.max(-1, Math.min(1, turn * 2.5)) }, city).filter((e) => e.type === 'impact').length; step = Math.max(step, Math.abs(v.y - was));
  }
  return { done: i >= pts.length, y: v.y, hits, step, at: [Math.round(v.x), Math.round(v.z)] };
}

test('every ramp can be driven down to the freeway and back up', () => {
  assert.ok(ramps.length >= 40, `${ramps.length} ramps`); const bad = [];
  ramps.forEach((r, k) => { const down = follow(r.pts), up = follow([...r.pts].reverse(), -5.96); if (!down.done || down.y > -5.5) bad.push(['down', k, r.name, down]); if (!up.done || Math.abs(up.y) > 0.3) bad.push(['up', k, r.name, up]); });
  assert.deepEqual(bad, []);
});
test('a bridge has two levels', () => {
  let seen = 0; for (const r of roads) for (const [x, z] of r.pts) if (city.onStreet(x, z)) { seen += 1; assert.equal(city.groundAt(x, z, 0), 0); assert.ok(city.groundAt(x, z, -5.9) < UNDER); }
  assert.ok(seen > 5, `${seen} bridges looked at`);
});
test('nobody at street level drops into a cut: every edge has a railing', () => {
  const v = new VehiclePhysics(); let fell = 0, tries = 0;
  for (const r of ramps) for (let i = 20; i < r.pts.length - 1; i += 6) for (const s of [1, -1]) {
    const [a, b] = [r.pts[i], r.pts[i + 1]], h = Math.atan2(b[0] - a[0], b[1] - a[1]) + s * Math.PI / 2, x = a[0] - Math.sin(h) * 9, z = a[1] - Math.cos(h) * 9; if (overDrop(x, z) || city.freeway.at(x, z) || city.onStreet(x, z, 4) || city.pointInBuilding(x, z, 0, 2)) continue;
    tries += 1; v.reset(x, z, h); for (let t = 0; t < 90; t++) v.step(1 / 60, { throttle: 1, brake: 0, steer: 0 }, city); if (v.y < -1) fell += 1;
  }
  assert.ok(tries > 100, `${tries} tries`); assert.equal(fell, 0, `${fell} of ${tries} fell in`);
});
