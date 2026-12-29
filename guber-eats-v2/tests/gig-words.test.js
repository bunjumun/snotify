import assert from 'node:assert/strict';
import test from 'node:test';
import { VENUES } from '../src/venues.js';
import { HOUSE, NIGHTS, nightAt } from '../src/gig-words.js';

test('every venue you can play has a night of its own, and none is left over', () => { const names = new Set(VENUES.map((v) => v.name)); assert.deepEqual([...names].filter((n) => !NIGHTS[n]), []); assert.deepEqual(Object.keys(NIGHTS).filter((n) => !names.has(n)), []); assert.equal(nightAt(null), HOUSE); });
test('the lines are different, short enough to read driving, and have no dashes', () => { const all = [...Object.values(NIGHTS), HOUSE]; assert.equal(new Set(all).size, all.length); for (const l of all) assert.ok(l.length > 20 && l.length < 100 && !/[—–]/.test(l), `${l.length} ${l}`); });
