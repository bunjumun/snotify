import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { WEAR, wornBy } = await import('../src/van-wear.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('every repair is on the outside of the van and off the ground, with its words', () => { for (const w of WEAR) { assert.ok(w.name.length < 26 && w.line.length < 80 && !/[—–]/.test(w.line), w.name); const l = w.make(); for (const s of l) { assert.ok(s.slice(1).every((v) => v === undefined || Number.isFinite(v)), w.name); const [, x, y, z] = s; assert.ok(y > 0.3 && y < 2.4 && Math.abs(z) < 2.7 && (Math.abs(x) > 1 || Math.abs(z) > 2.3) && Math.abs(x) < 1.3, `${w.name} ${s}`); } assert.ok(solidsToGeometry(l).attributes.position.count < 6000, w.name); } });
test('hits and highrises both count, and it only gets worse', () => { assert.equal(wornBy(0, 0).length, 0); assert.equal(wornBy(1, 0).length, 1); assert.equal(wornBy(0, 4).at(-1).need, 8); assert.equal(wornBy(60, 0).length, WEAR.length); WEAR.reduce((n, w) => { assert.ok(w.need > n); return w.need; }, 0); });
