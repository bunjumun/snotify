// One big screen, eight small ones (data/swap.js). Run: node test/swap.test.js
'use strict';
const assert = require('assert');
const S = require('../data/swap.js');

const start = { main: 'a', slots: ['b', 'c', 'd'] };
const one = S.swap(start, 'c');
assert.deepStrictEqual(one, { main: 'c', slots: ['b', 'a', 'd'] }, 'the two trade places');
assert.deepStrictEqual(start.slots, ['b', 'c', 'd'], 'the old state is untouched');
assert.deepStrictEqual(S.swap(one, 'a'), start, 'and trade back');
assert.strictEqual(S.swap(start, 'a'), start, 'already on the big screen');
assert.strictEqual(S.swap(start, 'zzz'), start, 'unknown source');
let at = 'a';
const seen = ['a', 'b', 'c', 'd'].map(() => (at = S.following(['a', 'b', 'c', 'd'], at)));
assert.deepStrictEqual(seen, ['b', 'c', 'd', 'a'], 'stepping visits them all');

// ---- attach, against a fake page ----
const ids = ['win-player', 'win-speaker', 'win-games'];
const wins = {}; ids.forEach((id) => { wins[id] = { hidden: id !== 'win-player' }; });
const icons = ids.map((id) => ({ dataset: { open: id }, style: { setProperty(k, v) { this[k] = v; } }, hidden: false }));
let settle;
class Observer { constructor(f) { settle = f; } observe() {} }
const shell = { open: (id) => { wins[id].hidden = false; }, close: (id) => { wins[id].hidden = true; } };
const swap = S.attach({ querySelectorAll: () => icons, getElementById: (id) => wins[id] }, shell, Observer);
const open = () => ids.filter((id) => !wins[id].hidden);
assert.ok(icons[0].hidden, 'the player starts on the big screen, not a small one');
shell.open('win-games'); settle();
assert.deepStrictEqual(open(), ['win-games'], 'only one source is open');
assert.ok(icons[2].hidden && !icons[0].hidden, 'the player is on a small screen now');
assert.strictEqual(icons[0].style.order, '1', 'in the place the games came from');
assert.strictEqual(icons[0].style['--slot'], '1', 'and behind that glass');
shell.close('win-games'); settle();
assert.deepStrictEqual(open(), ['win-player'], 'closing brings the player back');
swap.next(); settle();
assert.deepStrictEqual(open(), ['win-speaker'], 'the SCREEN switch steps on');
console.log('swap: all passed');
