import test from 'node:test';
import assert from 'node:assert/strict';
import { streets } from './world.js';
import { PUFFS, VENTS, nearest, puff, ventsOf } from '../src/steam.js';

const vents = ventsOf(streets);
test('downtown has manholes and only some leak on a mild evening', () => { assert.ok(vents.length > 100); const mild = nearest(vents, 0, 0, 'clear'), snow = nearest(vents, 0, 0, 'blizzard'); assert.ok(mild.length > 0 && mild.length <= VENTS); assert.ok(snow.length > mild.length && snow.length <= VENTS); assert.equal(nearest(vents, 0, 0, 'storm').length, 0); });
test('no steam where there is no downtown', () => assert.equal(nearest(vents, -1200, -7000, 'blizzard').length, 0));
test('a puff rises from its hole and fades out', () => { for (let t = 0; t < 9; t += 0.37) for (let i = 0; i < PUFFS; i++) { const p = puff(vents[0], i, t); assert.ok(p.y > 0 && p.y < 6 && p.thick >= -1e-9 && p.thick <= 1 && Math.hypot(p.x - vents[0].x, p.z - vents[0].z) < 3.5); } });
