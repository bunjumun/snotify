import test from 'node:test';
import assert from 'node:assert/strict';
import { city, overDrop } from './world.js';
import { COURTS } from '../src/court-list.js';

const T = await import('three'), { COURT_KINDS, courtPoles, courtSolids, turned } = await import('../src/court-kinds.js');
test('every court stands on open ground', () => { assert.ok(COURTS.length > 180); for (const [k, x, z] of COURTS) { assert.ok(COURT_KINDS.includes(k), k); assert.ok(!city.onStreet(x, z) && !overDrop(x, z) && !city.pointInBuilding(x, z), `${k} ${x},${z}`); } });
test('every court can be built in every decade, stays on its patch and is not too heavy', () => {
  COURTS.forEach(([k, , , w, l], i) => { for (const d of [1990, 2000, 2010, 2020]) { const S = courtSolids(k, w, l, i, d); assert.ok(S.length > 8 && S.length < 900, `${k} ${S.length}`); for (const s of S) { assert.ok(s.slice(1, 7).every(Number.isFinite), `${k} ${s}`); assert.ok(Math.abs(s[1]) < w / 2 + 14 && Math.abs(s[3]) < l / 2 + 14, `${k} ${w}x${l} ${s}`); } } });
});
test('a hoop has a pole to hit, and the same court comes out the same', () => { const i = COURTS.findIndex((c) => c[0] === 'hoops'), [k, , , w, l] = COURTS[i]; assert.ok(courtPoles(courtSolids(k, w, l, i, 2010)).length >= 1); assert.deepEqual(courtSolids(k, w, l, i, 2010), courtSolids(k, w, l, i, 2010)); });
test('a leaning piece turns with its court piece', () => { for (const [rx, ry, rz, h] of [[0.7, 0, 0, 1.57], [0.3, 0.5, -0.4, 2.2], [0, 0, 1.57, 0.8], [-1.2, 0, 0, -2.6]]) { const want = new T.Matrix4().makeRotationY(h).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz))), got = new T.Matrix4().makeRotationFromEuler(new T.Euler(...turned(rx, ry, rz, h))); want.elements.forEach((v, i) => assert.ok(Math.abs(v - got.elements[i]) < 1e-6, `${[rx, ry, rz, h]}`)); } });
