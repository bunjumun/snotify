/* City Center, the hole, the Commons: never two of them at once. */
import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { LOCALS } = await import('../src/local-list.js'), { SHAPES } = await import('../src/local-shapes.js'), { MALL } = await import('../tools/mall-src.mjs'), { standing, Finds } = await import('../src/finds.js');
const names = new Set(MALL.split('\n').map((r) => r.split('|')[1])), list = new Finds({ open: () => null }).list.filter((p) => names.has(p.name)), up = (d) => list.filter((p) => standing(p, d)).map((p) => p.name);
test('all of it found room downtown', () => { assert.equal(list.length, names.size); for (const p of LOCALS.filter((q) => names.has(q[2]))) assert.ok(p[3] > 118 && p[3] < 232 && p[4] > 375 && p[4] < 520, `${p[2]} is off the block between Town, Rich, High and Third`); });
test('the mall in the 1990s, the hole in the 2000s, the park since', () => { assert.ok(up(1990).includes('City Center, Main Doors')); assert.ok(!up(2000).includes('City Center, Main Doors')); assert.ok(up(2000).includes('The Mall Comes Down')); for (const d of [1990, 2000]) assert.ok(!up(d).includes('The Commons Carousel')); for (const d of [2010, 2020]) { assert.ok(up(d).includes('The Commons Carousel')); assert.ok(!up(d).includes('The Mall Comes Down')); } });
test('the carousel stays inside its own circle', () => { const parts = SHAPES.commonscarousel.make({}); assert.ok(parts.length < 200); for (const p of parts) assert.ok(Math.hypot(p[1], p[3]) < 3.6); });
