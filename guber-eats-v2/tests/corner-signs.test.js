import test from 'node:test';
import assert from 'node:assert/strict';
import { city } from './world.js';
import { BLADES, CORNERS, CORNER_NAMES } from '../src/corner-list.js';
import { packBlades, signName, unpackBlades } from '../src/corner-signs.js';
import { unpack } from '../src/street-props.js';

const corners = unpack(CORNERS.cornersign), blades = unpackBlades(BLADES), stops = unpack(CORNERS.stopsign);
test('names are cut the way a sign cuts them', () => { assert.equal(signName('North High Street'), 'N High St'); assert.equal(signName('East 5th Avenue'), 'E 5th Ave'); assert.equal(signName('Streetcar Lane'), 'Streetcar Ln'); });
test('blades survive being packed', () => { const [[[a, h], [b, k]]] = unpackBlades(packBlades([[3, 1, 700, 2]])); assert.deepEqual([a, b], [3, 700]); assert.ok(Math.abs(h - 1) < 0.02 && Math.abs(k - 2) < 0.02); });
test('every corner has two names, both of streets that are really there', () => { assert.equal(corners.length, blades.length); assert.ok(corners.length > 1000); corners.forEach((c, i) => { const two = blades[i].map(([n]) => CORNER_NAMES[n]); assert.notEqual(two[0], two[1]); if (i % 40 === 0) { const near = new Set(); for (let r = 2; r < 34; r += 4) for (let a = 0; a < 6.28; a += 0.4) { const s = city.street(c.x + Math.cos(a) * r, c.z + Math.sin(a) * r); if (s?.street.name) near.add(signName(s.street.name)); } for (const n of two) assert.ok(near.has(n), `${n} at ${c.x},${c.z}`); } }); });
test('no sign stands in the street or in a wall', () => { for (const p of [...corners, ...stops]) assert.ok(!city.onStreet(p.x, p.z, 0.1) && !city.pointInBuilding(p.x, p.z, 1, 0), `${p.x},${p.z}`); });
