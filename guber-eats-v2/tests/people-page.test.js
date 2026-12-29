import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { countMet, mysteryRows, regularRows } = await import('../src/people-page.js'), { TRAILS } = await import('../src/trails.js');

test('mysteries show the last clue, this decade first, and the ending once solved', () => { assert.deepEqual(mysteryRows({}, 1990), []); const r = mysteryRows({ 1990: 6, 2010: 2, 2000: 0 }, 2010); assert.equal(r.length, 3); assert.match(r[0][0], /2010s: 2 of 6/); assert.ok(r[0][1].includes(TRAILS[2010].stops[1][2])); assert.equal(r[1][1], TRAILS[1990].done); assert.equal(r[2][1], TRAILS[2000].first); });
test('regulars are listed once met, best known first', () => { assert.equal(regularRows(new Set()).length, 1); const met = new Set(['ron 1990', 'dale 1990', 'dale 2000', 'dale 2010', 'dale 2020', 'nobody 1990']), r = regularRows(met); assert.match(r[0][0], /Dale.* 4\/4/); assert.match(r[1][1], /Met in the 1990s\. Look in the 2000s, 2010s, 2020s/); assert.match(r[2][0], /^18 /); assert.equal(countMet(met), 5); });
