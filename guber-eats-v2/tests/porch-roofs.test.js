import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { PORCH_ROOFS, onPorch, roofAt } = await import('../src/porch-roofs.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('everything on a porch roof is small, real numbers, and rests on the shingles', () => { for (const k of PORCH_ROOFS) { const l = k.make(); for (const s of l) { assert.ok(['box', 'cyl', 'ball', 'ring'].includes(s[0]) && s.slice(1).every((v) => v === undefined || Number.isFinite(v)), k.id); assert.ok(Math.abs(s[1]) < 1.5 && Math.abs(s[3]) < 1.2, `${k.id} hangs off ${s}`); } const n = solidsToGeometry(l); assert.ok(n.attributes.position.count < 9000, k.id); assert.ok(l.some((s) => s[2] < roofAt(s[3]) + 0.8), k.id); } });
test('one wide porch in five or so, the same each time, and a thing waits for its decade', () => { let n = 0; const seen = new Set(); for (let i = 0; i < 4000; i += 1) { const at = { x: i * 7.3, z: i * -3.1, w: 6 }, k = onPorch(at); assert.equal(k, onPorch(at)); if (k) { n += 1; seen.add(k.id); if (k.from > 1999) assert.equal(onPorch(at, 1990), null); } assert.equal(onPorch({ ...at, w: 2 }), null); } assert.ok(n > 600 && n < 1000, `${n}`); assert.equal(seen.size, PORCH_ROOFS.length); });
