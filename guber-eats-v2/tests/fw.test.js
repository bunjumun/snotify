import test from 'node:test';
import assert from 'node:assert/strict';
import { city } from './world.js';
import { FW_KINDS } from '../src/fw-kinds.js';
import { FREEWAY } from '../src/fw-list.js';
import { StreetProps, unpack } from '../src/street-props.js';

test('everything lies on the freeway floor, and there is some of each', () => { for (const k of FW_KINDS) { const all = unpack(FREEWAY[k.id]); assert.ok(all.length >= 3, `${k.id} ${all.length}`); for (const p of all) assert.ok(city.groundAt(p.x, p.z, k.under ? -6 : 0) < -5, `${k.id} ${p.x},${p.z}`); } });
test('a barrel falls to a van down there', () => { const S = new StreetProps(), b = S.items.find((i) => i.kind.id === 'fwbarrel'); assert.equal(S.update({ x: b.x, z: b.z, y: -5.9, vx: 20, vz: 0 }, 2010).some((h) => h.item === b), true); });
test('a van up on a bridge hits nothing below it', () => { const S = new StreetProps(), b = S.items.find((i) => i.kind.id === 'fwbarrel'); assert.equal(S.update({ x: b.x, z: b.z, y: 0, vx: 20, vz: 0 }, 2010).some((h) => h.item === b), false); });
