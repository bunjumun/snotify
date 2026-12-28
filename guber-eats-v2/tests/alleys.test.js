import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
import { ALLEY_KINDS } from '../src/alley-kinds.js';
import { ALLEYS } from '../src/alley-list.js';
import { unpack } from '../src/street-props.js';

test('every alley scene is out there, by an alley, with its back to a wall', () => { for (const k of ALLEY_KINDS) { const at = unpack(ALLEYS[k.id]); assert.ok(at.length > 40 && at.length < 600, `${k.id} ${at.length}`); for (const p of at) { const s = city.street(p.x, p.z); assert.ok(s && s.street.cls === 3 && !city.onStreet(p.x, p.z, 0.2)); assert.ok(city.pointInBuilding(p.x - Math.sin(p.h) * 1.4, p.z - Math.cos(p.h) * 1.4, 1, 0.3), `${k.id} at ${p.x},${p.z}`); } } });
