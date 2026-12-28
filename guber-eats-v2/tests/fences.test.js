import test from 'node:test';
import assert from 'node:assert/strict';
import { city } from './world.js';
import { FENCES } from '../src/fence-list.js';
import { FENCE_KINDS } from '../src/fence-kinds.js';
import { AREAS } from '../src/config.js';
import { unpack } from '../src/street-props.js';

const all = FENCE_KINDS.flatMap((k) => unpack(FENCES[k.id]).map((p) => ({ ...p, id: k.id, area: AREAS.find((a) => a.test(p.x, p.z)).name })));
test('every sort of fence is somewhere, none in a street or a wall', () => { for (const k of FENCE_KINDS) assert.ok(all.filter((p) => p.id === k.id).length > 50, k.id); for (const p of all) assert.ok(!city.onStreet(p.x, p.z, 0.8) && !city.pointInBuilding(p.x, p.z, 1, 0), `${p.x},${p.z}`); });
test('German Village has more iron than chain-link', () => { const n = (id) => all.filter((p) => p.area === 'German Village' && p.id === id).length; assert.ok(n('fenceiron') > n('fencechain') * 3); });
