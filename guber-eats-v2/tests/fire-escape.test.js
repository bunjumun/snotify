import test from 'node:test';
import assert from 'node:assert/strict';
import { city, map } from './world.js';
const { fireEscape, wants } = await import('../src/fire-escape.js');
const { escapeWall, readBuildings } = await import('../src/buildings.js');

test('a fire escape hangs outside the wall, below the roof and over head height', () => {
  for (const h of [9, 13, 18, 24]) for (const L of [7, 12, 40]) { const f = fireEscape([L, 0], [0, 0], h, 0.37); assert.ok(f.length && f.length < 130, `${f.length}`); for (const p of f.flat()) { assert.ok(p.every(Number.isFinite)); assert.ok(p[2] >= 0 && p[2] < 1.3, `${p}`); assert.ok(p[0] > 0 && p[0] < L); assert.ok(p[1] > 2 && p[1] < h + 0.5, `${p[1]} of ${h}`); } }
  assert.ok(!wants(4, 20, 0)); assert.ok(!wants(60, 20, 0)); assert.ok(!wants(12, 3, 0));
});
test('there are plenty of them, only at the back, with room to hang', () => {
  const at = (x, z) => city.street(x, z), near = new Map(), key = (b) => `${Math.floor(b.x0 / 200)},${Math.floor(b.z0 / 200)}`, all = readBuildings(map.buildings); for (const b of all) near.set(key(b), [...(near.get(key(b)) || []), b]);
  const have = all.filter((b) => escapeWall(b, near.get(key(b)), at)); console.log(`${have.length} fire escapes`); assert.ok(have.length > 80 && have.length < 2500);
});
