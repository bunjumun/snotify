import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
const { inYears, RIVERSIDE_BY, RIVERSIDE_KINDS } = await import('../src/riverside-kinds.js'), { RIVERSIDE_LIST } = await import('../src/riverside-list.js'), { RiversideView } = await import('../src/riverside-view.js');

test('everybody on the bank is drawn with real numbers, above the ground, with a line', () => { for (const k of RIVERSIDE_KINDS) { assert.ok(k.said.length > 5 && k.said.length < 90 && !/[—–]/.test(k.said), k.id); for (const s of k.make()) assert.ok(['box', 'cyl', 'ball', 'ring'].includes(s[0]) && s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && s[2] > 0, `${k.id} ${s}`); } });
test('they stand on dry open ground, apart, and every kind is used', () => { assert.ok(RIVERSIDE_LIST.length > 300); for (const [id, x, z] of RIVERSIDE_LIST) { assert.ok(RIVERSIDE_BY[id], id); assert.ok(!city.onStreet(x, z, 0.5) && !city.pointInBuilding(x, z, 1, 0.5) && city.groundAt(x, z) > -0.5, `${id} ${x},${z}`); } for (const k of RIVERSIDE_KINDS) assert.ok(RIVERSIDE_LIST.some((r) => r[0] === k.id), k.id); });
test('each has a line of its own and later things wait for their decade', () => { const v = new RiversideView(() => 0), s = v.stops.find((o) => o.kind.id === 'drone'); assert.equal(s.people(1990).length, 0); assert.equal(s.people(2020).length, 1); assert.deepEqual(v.said(s.x, s.z), [s.kind.said]); assert.ok(!inYears(RIVERSIDE_BY.walkmanriver, 2000)); });
