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
let up = G.fromTilt(0, -60, 90);   // on its side, right edge raised
assert.ok(up.y > 0.8 && Math.abs(up.x) < 1e-6, 'on its side, up is still up');
up = G.fromTilt(0, 60, 270);       // on its other side, left edge raised
assert.ok(up.y > 0.8 && Math.abs(up.x) < 1e-6, 'and on the other side');
let q = G.toPointer(G.fromTilt(0, 0, 0), 400, 800);
assert.ok(Math.abs(q.x - 200) < 1e-6 && Math.abs(q.y - 400) < 1e-6, 'flat phone: torch over the middle');
assert.ok(G.toPointer(G.fromTilt(80, 0, 0), 400, 800).y < 50, 'upright phone: torch at the top');

// ---- shadows ----
let d = G.shadow(G.fromPointer(0, 50, 100, 50, 100));
assert.ok(d.x > 0 && Math.abs(d.y) < 1e-6, 'lit from the left, the shadow falls right');
d = G.shadow(G.fromPointer(50, 0, 50, 100, 100));
assert.ok(d.y > 0 && Math.abs(d.turn - 90) < 1e-6, 'lit from above, it falls down the page');
assert.ok(G.shadow(G.fromPointer(0, 0, 90, 0, 100)).length > G.shadow(G.fromPointer(0, 0, 30, 0, 100)).length, 'a lower light throws a longer one');
assert.strictEqual(G.shadow(G.fromPointer(0, 0, 9999, 0, 1)).length, 1.5, 'but never endless');
console.log('glare: all passed');
