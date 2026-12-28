import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
const { PARTY_BY, PARTY_KINDS } = await import('../src/party-kinds.js'), { PARTY_LIST } = await import('../src/party-list.js'), { RiversideView } = await import('../src/riverside-view.js');

test('every party is real numbers, above the ground, with a line', () => { for (const k of PARTY_KINDS) { assert.ok(k.said.length < 90 && !/[—–]/.test(k.said), k.id); for (const s of k.make()) { assert.ok(['box', 'cyl', 'ball', 'ring'].includes(s[0]) && s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && s[2] > 0, `${k.id} ${s}`); assert.ok(Math.hypot(s[1], s[3]) < k.r + 0.8, `${k.id} sticks out ${s}`); } } });
test('parties stand off the road, and every decade has a share of them', () => { assert.ok(PARTY_LIST.length > 300); for (const [id, x, z] of PARTY_LIST) assert.ok(PARTY_BY[id] && !city.onStreet(x, z, 1) && !city.pointInBuilding(x, z, 1, 0.5), `${id} ${x},${z}`); const v = new RiversideView(() => 0, { list: PARTY_LIST, by: PARTY_BY }); for (const d of [1990, 2000, 2010, 2020]) { const n = v.stops.filter((s) => s.people(d).length).length; assert.ok(n > PARTY_LIST.length * 0.4 && n < PARTY_LIST.length * 0.6, `${d} ${n}`); } });
