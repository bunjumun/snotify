import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
import { onWall } from '../src/flyer-spots.js';
import { unpack } from '../src/street-props.js';
import { LOW_TAGS, TAGS } from '../src/tag-list.js';
import { tagsOf } from '../src/tag-words.js';

const all = unpack(TAGS);
test('paint is on walls that face an alley', () => { assert.ok(all.length > 800 && all.length < 9000, `${all.length}`); let lost = 0; for (const s of all) if (!onWall(city, s)) lost += 1; assert.ok(lost < all.length * 0.04, `${lost} without a wall`); });
test('freeway paint looks out over the freeway', () => { assert.ok(LOW_TAGS.length > 100, `${LOW_TAGS.length}`); for (const [x, z, h] of LOW_TAGS) assert.ok(city.freeway.at(x + Math.sin(h), z + Math.cos(h), -6)?.y < -5); });
test('each decade has thirty-two, nothing twice but the grey paint', () => { for (const d of [1990, 2000, 2010, 2020]) { const l = tagsOf(d); assert.equal(l.length, 32); const words = l.filter((t) => t !== '~'); assert.equal(new Set(words).size, words.length); assert.ok(l.every((t) => t.length <= 20)); } });
