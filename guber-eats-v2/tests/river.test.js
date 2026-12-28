import assert from 'node:assert/strict';
import test from 'node:test';
import { overDrop, city } from './world.js';
import { RIVER_BY, RIVER_KINDS } from '../src/river-kinds.js';
import { RIVER_LIST } from '../src/river-list.js';

test('a few hundred things drift, every kind of them, none on a street or in a wall', () => { assert.ok(RIVER_LIST.length > 200 && RIVER_LIST.length < 900, String(RIVER_LIST.length)); for (const k of RIVER_KINDS) assert.ok(RIVER_LIST.some((r) => r[0] === k.id), k.id); for (const [id, x, z] of RIVER_LIST) { assert.ok(RIVER_BY[id], id); assert.ok(!city.pointInBuilding(x, z, 1), `${id} ${x} ${z}`); } const cut = RIVER_LIST.filter(([, x, z]) => overDrop(x, z)).length; assert.ok(cut > RIVER_LIST.length * 0.8, `${cut} of ${RIVER_LIST.length} in the open`); });
test('nothing hangs in the air or lies on the bottom', () => { for (const k of RIVER_KINDS) { const ys = k.make().map((s) => s[2]); assert.ok(Math.min(...ys) < 0.4, k.id); assert.ok(Math.min(...ys) > -0.8, k.id); } });
test('no scooters in the river before there were scooters', () => { assert.ok(RIVER_BY.sunkscooter.from >= 2018); });
