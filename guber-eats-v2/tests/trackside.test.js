import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
const { TRACKSIDE_BY, TRACKSIDE_KINDS } = await import('../src/trackside-kinds.js'), { TRACKSIDE_LIST } = await import('../src/trackside-list.js'), { onTrack } = await import('../src/train.js'), { RiversideView } = await import('../src/riverside-view.js');

test('everything by the tracks is real numbers, above the ground, with a line', () => { for (const k of TRACKSIDE_KINDS) { assert.ok(k.said.length > 5 && k.said.length < 90 && !/[—–]/.test(k.said), k.id); for (const s of k.make()) assert.ok(['box', 'cyl', 'ball', 'ring'].includes(s[0]) && s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && s[2] > 0, `${k.id} ${s}`); } });
test('it is near the tracks but never where a train goes, nor in a street or a house', () => { assert.ok(TRACKSIDE_LIST.length > 150); for (const [id, x, z] of TRACKSIDE_LIST) { assert.ok(TRACKSIDE_BY[id]); assert.ok(!onTrack(x, z, 2.4 + 1) && onTrack(x, z, 12), `${id} ${x},${z}`); assert.ok(!city.onStreet(x, z, 1) && !city.pointInBuilding(x, z, 1, 0.5), id); } });
test('solid things stop a van and people do not', () => { const posts = [], v = new RiversideView(() => 0, { list: TRACKSIDE_LIST, by: TRACKSIDE_BY, stand: (x, z, r) => posts.push([x, z, r]) }); assert.equal(posts.length, v.stops.reduce((n, s) => n + (s.kind.solid || []).length, 0)); for (const [x, z, r] of posts) assert.ok(r > 0 && !onTrack(x, z, 2.3)); });
