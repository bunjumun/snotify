import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { EVENING_YARDS } = await import('../src/evening-yards.js'), { EACH, headOf, LAMPS, moth, nearest } = await import('../src/moths.js');

test('every evening yard is real numbers, on the ground, inside its room', () => { for (const k of EVENING_YARDS) for (const s of k.make(0)) { assert.ok(['box', 'cyl', 'ball', 'ring'].includes(s[0]) && s.slice(1).every((v) => v === undefined || Number.isFinite(v)), k.id); assert.ok(s[2] > 0 && s[2] < 3.6 && Math.hypot(s[1], s[3]) < k.r + 0.6, `${k.id} ${s}`); } });
test('moths keep to their lamp and only the nearest lamps have any', () => { for (let t = 0; t < 40; t += 0.3) for (let i = 0; i < EACH; i += 1) { const m = moth(i, t, 5); assert.ok(Math.hypot(m.x, m.y, m.z) < 1.8); } const lamps = Array.from({ length: 60 }, (_, i) => ({ x: i * 5, z: 0, h: 0 })), n = nearest(lamps, 0, 0); assert.equal(n.length, LAMPS); assert.equal(n[0].x, 0); assert.equal(nearest(lamps, 5000, 0).length, 0); assert.ok(headOf(lamps[0]).z > 1); });
