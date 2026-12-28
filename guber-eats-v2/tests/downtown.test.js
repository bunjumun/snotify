import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
import { PLACES } from '../src/finds.js';
const { downtownLook } = await import('../src/buildings.js');
test('no wooden houses at Broad and High, and houses stay houses elsewhere', () => {
  assert.deepEqual(downtownLook(3, 2, [1], [30, 26]), { style: 3, roof: 0 }); assert.deepEqual(downtownLook(8, 1, [1], [44, -115]), { style: 0, roof: 0 }); assert.deepEqual(downtownLook(8, 1, [1], [-400, -6400]), { style: 1, roof: [1] }); assert.deepEqual(downtownLook(80, 6, 0, [30, 26]), { style: 6, roof: 0 });
});
test('downtown has the most to find after campus', () => { const n = (a) => PLACES.filter((p) => p.name && p.area === a).length; assert.ok(n('Downtown') > 80); });
