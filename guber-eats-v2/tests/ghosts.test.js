import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
import { onWall } from '../src/flyer-spots.js';
import { GHOST_SPOTS } from '../src/ghost-list.js';
import { FLAKED, GHOSTS } from '../src/ghost-words.js';
import { unpack } from '../src/street-props.js';

test('old ads hang on walls tall enough for them', () => { const all = unpack(GHOST_SPOTS); assert.ok(all.length > 100 && all.length < 900, String(all.length)); let lost = 0; for (const s of all) { const w = onWall(city, s); if (!w) lost += 1; else assert.ok(w.b.h >= 6.4); } assert.ok(lost < all.length * 0.05, `${lost} of ${all.length}`); });
test('twenty-four ads, none twice, and the paint only ever gets worse', () => { assert.equal(GHOSTS.length, 24); assert.equal(new Set(GHOSTS).size, 24); const f = Object.values(FLAKED); assert.deepEqual(f, [...f].sort((a, b) => a - b)); });
