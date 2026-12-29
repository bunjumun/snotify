import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { FANS, fan, inLane, spotsAt } = await import('../src/fans-view.js');
const wall = { x: 10, z: 20, nx: 0, nz: 1 };
test('everybody who came gets a place of their own, out from the wall and clear of the door', () => { const p = spotsAt(wall, 24, () => true); assert.equal(p.length, 24); for (const a of p) { assert.ok(a.z - 20 >= FANS.rows[0] - 0.01); assert.ok(Math.abs(a.x - 10) > 1); for (const b of p) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.6); } });
test('nobody stands where they may not', () => { const p = spotsAt(wall, 24, (x) => x < 10); assert.ok(p.length > 10 && p.every((a) => a.x < 10)); assert.deepEqual(spotsAt(wall, 5, () => false), []); });
test('they leave a lane from the van to the door', () => { const van = { x: 14, z: 30 }; assert.ok(inLane(12, 25, wall, van)); assert.ok(!inLane(6, 25, wall, van)); assert.ok(!inLane(20, 40, wall, van)); });
test('some wave and some have a sign', () => { assert.ok(fan(2).length > fan(0).length); assert.equal(fan(0).length, fan(1).length); });
