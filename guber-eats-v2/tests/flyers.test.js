import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
import { FLYERS } from '../src/flyer-list.js';
import { onWall } from '../src/flyer-spots.js';
import { ALWAYS, BY_DECADE } from '../src/flyer-words.js';
import { unpack } from '../src/street-props.js';

const all = unpack(FLYERS);
test('flyers hang on walls, flat, and look out at open air', () => {
  assert.ok(all.length > 4000 && all.length < 9000, `${all.length}`); let lost = 0;
  for (const s of all) { const w = onWall(city, s); if (!w) { lost += 1; continue; } assert.ok(!city.pointInBuilding(w.x + Math.sin(w.h) * 0.6, w.z + Math.cos(w.h) * 0.6, 1), `${s.x} ${s.z}`); assert.ok(Math.hypot(w.x - s.x, w.z - s.z) < 0.6); } assert.ok(lost < all.length * 0.03, `${lost} without a wall`);
});
test('a spot without a building has no wall', () => { assert.equal(onWall({ houses: { near: () => [] } }, all[0]), null); });
test('each decade has a full sheet, nothing twice, and lines that fit', () => {
  for (const d of [1990, 2000, 2010, 2020]) { const l = [...ALWAYS, ...BY_DECADE[d]]; assert.equal(l.length, 32, `${d}`); assert.equal(new Set(l).size, 32); for (const t of l) { const p = t.split('/'); assert.ok(p.length >= 1 && p.length <= 3 && p.every((x) => x && x.length <= 26), t); assert.ok(!/\u2014/.test(t)); } }
});
