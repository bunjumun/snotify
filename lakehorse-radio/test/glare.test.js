// The light on the glass (data/glare.js). Run: node test/glare.test.js
'use strict';
const assert = require('assert');
const G = require('../data/glare.js');
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-6, what + ': ' + a + ' is not ' + b);

// ---- mouse ----
let s = G.spot(G.fromPointer(50, 50, 50, 50, 100));
near(s.x, 0, 'lamp dead ahead, x'); near(s.y, 0, 'lamp dead ahead, y');
s = G.spot(G.fromPointer(90, 10, 50, 50, 100));
assert.ok(s.x > 0 && s.y < 0, 'the spot goes towards the pointer: right and up');
assert.ok(Object.values(G.spot(G.fromPointer(0, 0, 0, 0, 0))).every(Number.isFinite), 'no size yet: no NaN');

// ---- phone, lamp straight overhead ----
s = G.spot(G.fromTilt(0, 0, 0));
near(s.x, 0, 'flat on a table, x'); near(s.y, 0, 'flat on a table, y');
assert.ok(G.spot(G.fromTilt(60, 0, 0)).y < G.spot(G.fromTilt(20, 0, 0)).y, 'standing it up sends the spot to the top edge');
assert.ok(G.spot(G.fromTilt(0, 30, 0)).x < 0, 'right side down: the spot slides to the raised left side');
assert.ok(G.spot(G.fromTilt(170, 0, 0)).light < 0.05, 'face down: no lamp to reflect');
let up = G.fromTilt(0, -60, 90);   // on its side, right edge raised
assert.ok(up.y > 0.8 && Math.abs(up.x) < 1e-6, 'on its side, up is still up');
up = G.fromTilt(0, 60, 270);       // on its other side, left edge raised
assert.ok(up.y > 0.8 && Math.abs(up.x) < 1e-6, 'and on the other side');
console.log('glare: all passed');
