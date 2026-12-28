import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings, city } from './world.js';
import { PLACES } from '../src/finds.js';
const { downtownLook, onStreet } = await import('../src/buildings.js');
test('no wooden houses at Broad and High, and houses stay houses elsewhere', () => {
  assert.deepEqual(downtownLook(3, 2, [1], [30, 26]), { style: 3, roof: 0 }); assert.deepEqual(downtownLook(8, 1, [1], [44, -115]), { style: 0, roof: 0 }); assert.deepEqual(downtownLook(8, 1, [1], [-400, -6400]), { style: 1, roof: [1] }); assert.deepEqual(downtownLook(80, 6, 0, [30, 26]), { style: 6, roof: 0 });
});
test('downtown has the most to find after campus', () => { const n = (a) => PLACES.filter((p) => p.name && p.area === a).length; assert.ok(n('Downtown') > 80); });
test('shopfronts look at streets, not at back yards', () => {
  const at = (x, z) => city.street(x, z), north = [[0, 0], [10, 0]], s = { street: { name: 'X', width: 10 } }; assert.ok(onStreet(north[1], north[0], () => ({ ...s, x: 5, z: 9 })) !== onStreet(north[0], north[1], () => ({ ...s, x: 5, z: 9 })), 'one side only');
  assert.equal(onStreet(north[1], north[0], () => null), false); let yes = 0, none = 0, all = 0; const t0 = performance.now(); for (const b of buildings) { if (b.h < 8.3) continue; const w = b.pts.map((p, i) => onStreet(p, b.pts[(i + 1) % b.pts.length], at)); all += 1; yes += w.some(Boolean) ? 1 : 0; none += w.every(Boolean) ? 1 : 0; }
  console.log(`${all} tall enough, ${yes} with a street front, ${none} all round, ${(performance.now() - t0).toFixed(0)} ms`); assert.ok(yes > all * 0.5); assert.ok(none < all * 0.1);
});
