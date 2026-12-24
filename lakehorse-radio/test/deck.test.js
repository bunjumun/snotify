// The switches and levers (data/deck.js). Run: node test/deck.test.js
'use strict';
const assert = require('assert');
const D = require('../data/deck.js');

assert.strictEqual(D.travel(100, 100, 50), 1, 'top');
assert.strictEqual(D.travel(150, 100, 50), 0, 'bottom');
assert.strictEqual(D.travel(-999, 100, 50), 1, 'held at the top');
assert.strictEqual(D.travel(999, 100, 50), 0, 'held at the bottom');
assert.strictEqual(D.travel(100, 100, 0), 0, 'no height yet: no NaN');
assert.strictEqual(D.toValue(0, 1, 100), 1);
assert.strictEqual(D.toValue(1, 1, 100), 100);
assert.strictEqual(D.toTravel(50, 0, 100), 0.5);
assert.strictEqual(D.toTravel(5, 5, 5), 0, 'no range: no NaN');
assert.strictEqual(D.lightsPress('bars', 'clock'), 'off');
assert.strictEqual(D.lightsPress('off', 'clock'), 'clock', 'back to the last pattern');
assert.strictEqual(D.lightsPress('', ''), 'bars', 'never heard from the box');
console.log('deck: all passed');
