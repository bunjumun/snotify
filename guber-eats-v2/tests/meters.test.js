import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
const { METER_KINDS } = await import('../src/meter-kinds.js'), { METERS } = await import('../src/meter-list.js'), { around, unpack } = await import('../src/street-props.js');

test('meters stand on the sidewalk, some of them in every decade, and no two in one place', () => { const all = METER_KINDS.flatMap((k) => unpack(METERS[k.id]).map((p) => ({ ...p, k }))); assert.ok(all.length > 500, `${all.length}`); for (const p of all) assert.ok(!city.onStreet(p.x, p.z, 0) && !city.pointInBuilding(p.x, p.z, 1, 0.2), `${p.k.id} ${p.x},${p.z}`); for (const d of [1990, 2000, 2010, 2020]) assert.ok(all.filter((p) => around(p.k, d)).length > all.length * 0.4, `${d}`); assert.ok(new Set(all.map((p) => `${p.x},${p.z}`)).size === all.length); });
test('every meter has its words and real numbers', () => { for (const k of METER_KINDS) { assert.ok(k.name && k.line && k.line.length < 90 && !/[—–]/.test(k.line)); for (const s of k.make()) assert.ok(s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && s[2] > 0, k.id); } });
