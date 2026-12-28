import test from 'node:test';
import assert from 'node:assert/strict';
import { city, graph } from './world.js';
import { ROUTES, TIMES, signFor } from '../src/stop-signs.js';
import { StreetProps } from '../src/street-props.js';
import { mulberry32 } from '../src/util.js';
import { Walkers } from '../src/walkers.js';

test('the real routes run where they run, the jokes everywhere else', () => { assert.equal(ROUTES[signFor('North High Street', 7).route], '2/N HIGH ST'); assert.equal(signFor('East Broad Street', 3).route, 1); for (let i = 0; i < 60; i++) { const s = signFor('Neil Avenue', i); assert.ok(s.route > 1 && s.route < ROUTES.length); } });
test('every decade has eight timetables that fit their paper', () => { for (const list of Object.values(TIMES)) { assert.equal(list.length, 8); for (const t of list) { assert.ok(t.split('/').length <= 5, t); assert.ok(!/[\u2013\u2014]/.test(t)); } } });
test('people wait at the stops, keep apart, and still get out of the way', () => {
  const stops = new StreetProps().items.filter((i) => i.kind.id === 'stop' || i.kind.id === 'shelter'), W = new Walkers(graph, city, mulberry32(8)); W.stops = stops; const at = stops.map((s) => [stops.filter((o) => Math.hypot(o.x - s.x, o.z - s.z) < 120).length, s]).sort((a, b) => b[0] - a[0])[0][1], car = { x: 1e5, z: 0, vx: 0, vz: 0, speed: 0, grounded: true }; let most = 0;
  for (let i = 0; i < 60 * 90; i++) { W.update(1 / 60, car, { x: at.x, z: at.z, h: 0 }); const idle = W.list.filter((w) => w.wait > 0 && w.dive <= 0); most = Math.max(most, idle.length); if (i % 120 === 0) for (const w of idle) assert.ok(stops.some((s) => Math.hypot(s.x - w.x, s.z - w.z) < 6)); }
  assert.ok(most >= 1, `${most} waiting`); const w = W.list.find((o) => o.wait > 0); if (w) { W.update(1 / 60, { x: w.x - 6, z: w.z, vx: 14, vz: 0, speed: 14, grounded: true }, { x: at.x, z: at.z, h: 0 }); assert.ok(w.dive > 0); }
});
