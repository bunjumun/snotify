import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
import { LONG, PARKED, slotFor } from '../src/car-shapes.js';
const { carFrom, carParts } = await import('../src/props.js');

test('every parked shape is car sized, on its wheels, with its back bumper where the stickers go', () => {
  for (const [slot, by] of Object.entries(PARKED)) for (const d of [1990, 2000, 2010, 2020]) {
    assert.ok(d in by, `${slot} ${d}`); const g = by[d] ? carFrom(by[d]) : carParts(LONG.has(slot) ? 'suv' : 'sedan'), id = `${slot} ${d}`; assert.deepEqual(Object.keys(g), ['paint', 'dark', 'tyre', 'lamp', 'tail']); let faces = 0;
    for (const p of Object.values(g)) { p.computeBoundingBox(); const { min, max } = p.boundingBox; faces += (p.index?.count ?? p.attributes.position.count) / 3; assert.ok(min.y > -0.02, id); assert.ok(max.y < 2.1, id); assert.ok(max.x < 1.15 && min.x > -1.15, id); assert.ok(min.z > -2.65 && max.z < 2.65, id); assert.ok([...p.attributes.position.array].every(Number.isFinite), id); }
    const back = LONG.has(slot) ? 2.41 : 2.33; g.paint.computeBoundingBox(); assert.ok(Math.abs(-g.paint.boundingBox.min.z - back) < 0.12, `${id} ${g.paint.boundingBox.min.z}`); assert.ok(faces < 900, `${id} ${faces}`);
  }
});
test('all four slots turn up, and a place always gets the same one', () => {
  const n = {}; for (let i = 0; i < 4000; i += 1) { const s = slotFor(i % 2 === 0, i * 3.7, i * 1.9); assert.equal(s, slotFor(i % 2 === 0, i * 3.7, i * 1.9)); assert.equal(LONG.has(s), i % 2 === 0); n[s] = (n[s] || 0) + 1; } for (const k of Object.keys(PARKED)) assert.ok(n[k] > 400, `${k} ${n[k]}`);
});
