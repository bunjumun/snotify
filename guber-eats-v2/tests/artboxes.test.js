import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
import { ARTBOXES } from '../src/artbox-list.js';
import { KINDS, PAINTINGS, paintBox } from '../src/artbox-paint.js';
import { unpack } from '../src/street-props.js';
const { artFor, boxes } = await import('../src/artbox-view.js');

const all = unpack(ARTBOXES);
test('signal boxes stand on the sidewalk, not in the road or in a wall', () => { assert.ok(all.length > 100, String(all.length)); for (const s of all) assert.ok(!city.onStreet(s.x, s.z, 0.4) && !city.pointInBuilding(s.x, s.z, 1, 0.3), `${s.x} ${s.z}`); });
test('all sixteen paintings are used and neighbours differ', () => { assert.equal(KINDS, 16); assert.equal(new Set(all.map((_, i) => artFor(i))).size, 16); assert.notEqual(artFor(0), artFor(1)); });
test('every painting runs, in every decade', () => { const g = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {}, width: 10 })), set: (t, k, v) => { t[k] = v; return true; } }); for (const d of [1990, 2000, 2010, 2020]) PAINTINGS.forEach((_, i) => paintBox(g, i, d)); });
test('faces look outward', () => { const g = boxes([{ x: 0, z: 0, h: 0.7 }]), p = g.attributes.position, n = g.attributes.normal; assert.equal(p.count, 30); for (let i = 0; i < 30; i += 3) { const v = (k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)], [a, b, c] = [v(0), v(1), v(2)], u = b.map((q, j) => q - a[j]), w = c.map((q, j) => q - a[j]), x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; assert.ok(x[0] * n.getX(i) + x[1] * n.getY(i) + x[2] * n.getZ(i) > 0, `face ${i / 3}`); } });
