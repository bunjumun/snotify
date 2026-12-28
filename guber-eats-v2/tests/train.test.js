/* The railway: on the real lines, on time, and never through a shop. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { city, pieces } from './world.js';
import { PLACES } from '../src/finds.js';
import { CAR, LINES, SPEED, Trains, along, onTrack } from '../src/train.js';
import { mulberry32 } from '../src/util.js';
import { Config } from '../src/config.js';

test('two lines cross the map, and their crossings are on real streets', () => {
  assert.equal(LINES.length, 2); assert.ok(LINES[0].length > 9000 && LINES[1].length > 3000);
  for (const l of LINES) { for (const c of l.crossings) { const p = along(l, c.d); assert.ok(Math.hypot(p.x - c.x, p.z - c.z) < 1.5, c.street); assert.ok(city.onStreet(c.x, c.z)); } let inside = 0; for (let s = 0; s < l.length; s += 5) { const p = along(l, s); if (city.pointInBuilding(p.x, p.z, 1)) inside += 1; } assert.ok(inside < 22, `${inside}`); } // one old shed stands over the tracks
});
test('a train takes a street, shuts it first, and opens it again', () => {
  const T = new Trains(mulberry32(4)), c = LINES[0].crossings[6]; let shut = 0, blocked = 0, early = 0; for (let t = 0; t < 700; t += 0.25) { T.update(0.25); const hit = T.solids(c.x, c.z).some((o) => Math.hypot(o.x - c.x, o.z - c.z) < o.r + 1); if (c.shut) shut += 0.25; if (hit) { blocked += 0.25; assert.ok(c.shut); } else if (c.shut) early += 0.25; }
  assert.ok(blocked > 15 && shut < 260, `${blocked} ${shut}`); assert.ok(early >= 3 * 4, `${early}`);
});
test('cars wait before a shut crossing and only on that street', () => {
  const T = new Trains(mulberry32(4)), c = LINES[0].crossings[6]; for (const l of LINES) for (const q of l.crossings) q.shut = q === c; const f = Math.sin(c.h), g = Math.cos(c.h);
  assert.ok(Math.abs(T.room(c.x - f * 20, c.z - g * 20, c.h) - 13.5) < 0.1); assert.equal(T.room(c.x + f * 20, c.z + g * 20, c.h), Infinity); assert.equal(T.room(c.x - f * 20 + g * 30, c.z - g * 20 - f * 30, c.h), Infinity); c.shut = false; assert.equal(T.room(c.x - f * 20, c.z - g * 20, c.h), Infinity);
});
test('a train pushes the van off the rails', () => {
  const T = new Trains(mulberry32(4)), was = city.movers; T.update(60); const e = [...T.rolling()].find((q) => q.first), p = { x: e.x + Math.cos(e.h) * 0.6, z: e.z - Math.sin(e.h) * 0.6 }; city.movers = (x, z) => T.solids(x, z); const hits = city.collide(p, Config.car.radius, 0); city.movers = was; assert.ok(hits.some((h) => h.mover?.train && Math.hypot(h.mover.vx, h.mover.vz) > SPEED - 0.01)); assert.ok(CAR > 10);
});
test('nothing stands on the tracks', () => { for (const p of PLACES) if (!p.o.afloat && !p.o.y) assert.ok(!onTrack(p.x, p.z, 2), p.name || p.kind); assert.ok(pieces.size); });
