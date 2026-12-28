import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
import { sheetsOf } from '../src/banner-words.js';
import { BRIDGE_BANNERS } from '../src/bridge-banner-list.js';

test('every bedsheet hangs off a bridge, over the lanes', () => { assert.ok(BRIDGE_BANNERS.length > 40, `${BRIDGE_BANNERS.length}`); for (const [x, z, h] of BRIDGE_BANNERS) { assert.ok(city.freeway.at(x + Math.sin(h) * 2, z + Math.cos(h) * 2, -6).y < -5); assert.ok(!city.onStreet(x + Math.sin(h) * 2, z + Math.cos(h) * 2)); } });
test('sixteen a decade, two short lines at most, and the M stays crossed out', () => { for (const d of [1990, 2000, 2010, 2020]) { const l = sheetsOf(d); assert.equal(l.length, 16); assert.equal(new Set(l).size, 16); for (const t of l) { assert.ok(t.split('/').length <= 2 && t.split('/').every((r) => r.length <= 18), t); assert.ok(!/MICHIGAN/i.test(t)); } } });
