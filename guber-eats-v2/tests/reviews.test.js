/* The write-up after the gig: one per show, a while later, and never quoting anybody real. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ERAS } from '../src/eras.js';
import { REVIEWS, Reviews, WAIT } from '../src/reviews.js';
test('every decade can write up a good night, a fine one and an empty one', () => { for (const e of ERAS) { const r = REVIEWS[e.decade]; for (const k of ['from', 'good', 'fine', 'empty']) assert.ok(r[k] && !/[—–]/.test(r[k]) && !/dispatch|lantern|alive|other paper|free press/i.test(r[k]), `${e.id} ${k}`); } });
test('it comes out once, after the wait, and fits the crowd', () => { const r = new Reviews(); assert.equal(r.update(1000), null); for (const [n, k] of [[0, 'empty'], [6, 'fine'], [40, 'good']]) { r.file(2010, n); assert.equal(r.update(WAIT - 1), null); assert.equal(r.update(2).line, REVIEWS[2010][k]); assert.equal(r.update(1000), null); } });
test('a decade without papers prints nothing', () => { const r = new Reviews(); r.file(1840, 9); assert.equal(r.update(1000), null); });
