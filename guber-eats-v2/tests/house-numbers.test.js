import test from 'node:test';
import assert from 'node:assert/strict';
import { numberOf } from '../src/house-numbers.js';

const n = (...a) => parseInt(numberOf(...a), 10);
test('numbers climb away from Broad and High', () => { assert.ok(n(-300, -6000, [1, 0], 0.5) > n(-300, -2000, [1, 0], 0.5)); assert.ok(n(1500, 900, [0, 1], 0.5) > n(300, 900, [0, 1], 0.5)); });
test('one side of the street is even and the other odd', () => { for (let z = -4000; z < -3000; z += 37) { assert.equal(n(10, z, [-1, 0], 0.5) % 2, 0); assert.equal(n(10, z, [1, 0], 0.5) % 2, 1); } });
test('a door right at the crossing still has a number', () => { assert.ok(n(0, 0, [1, 0], 0.5) >= 11); });
