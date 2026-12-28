import test from 'node:test';
import assert from 'node:assert/strict';
import { city } from './world.js';
import { BRICKS } from '../src/brick-list.js';

const mids = BRICKS.map((r) => { const i = 1 + 2 * Math.floor((r.length - 1) / 4); return [r[i] / 10, r[i + 1] / 10]; });
test('there are real brick streets, and each lies on a street', () => { assert.ok(BRICKS.length > 100); for (const [x, z] of mids) assert.ok(city.onStreet(x, z, 0), `${x},${z}`); });
test('German Village has brick, and High Street is tar', () => { const names = new Set(mids.map(([x, z]) => city.street(x, z)?.street.name)); for (const n of ['East Beck Street', 'Mohawk Street', 'Iuka Avenue']) assert.ok(names.has(n), n); assert.ok(![...names].some((n) => /High Street/.test(n || ''))); });
