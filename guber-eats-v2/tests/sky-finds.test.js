import assert from 'node:assert/strict';
import test from 'node:test';
import { Finds, PLACES, outNow } from '../src/finds.js';
import { SHAPES } from '../src/local-shapes.js';
import { SKIES, SPELLS, Weather } from '../src/weather.js';

const SOME = PLACES.filter((p) => p.o.sky), calm = { snow: 0, wet: 0, thick: 0, wind: 0 };
test('weather finds hide on a clear day and nothing else does', () => { assert.ok(SOME.length >= 20); assert.ok(SOME.every((p) => !outNow(p, calm) && !outNow(p, undefined))); assert.ok(PLACES.filter((p) => !p.o.sky).every((p) => outNow(p, calm))); assert.ok(SOME.every((p) => !SHAPES[p.kind].solid(p.o)), 'nobody hits what is not there'); });
test('real spells bring each sort out, and it goes away again', () => {
  for (const [sky, spell] of [['snow', 'blizzard'], ['rain', 'storm'], ['fog', 'fog'], ['wind', 'windstorm']]) { const w = new Weather(() => 0.5, 2000), p = SOME.find((q) => q.o.sky === sky); assert.ok(SKIES[spell], spell); w.sky = spell; w.left = 70; for (let i = 0; i < 1800; i += 1) w.update(1 / 60); assert.ok(outNow(p, w), sky); w.sky = 'clear'; w.left = 1e9; for (let i = 0; i < 60 * 90; i += 1) w.update(1 / 60); assert.ok(!outNow(p, w), `${sky} went`); }
});
test('each sort can be had in some decade', () => { const skies = new Set(Object.values(SPELLS).flat().map(([s]) => s)); for (const [sky, test_] of [['snow', (k) => k.flakes > 0.3], ['rain', (k) => k.rain > 0.3], ['fog', (k) => k.thick > 0.5], ['wind', (k) => k.wind > 0.3]]) assert.ok([...skies].some((s) => test_(SKIES[s])), sky); });
test('driving by on a clear day finds nothing; in the snow it does', () => { const p = SOME.find((q) => q.o.sky === 'snow'), F = new Finds({ places: [p], open: () => null }), at = { x: p.x + 3, z: p.z, y: 0 }; assert.equal(F.update(1, at, 2000, (q) => outNow(q, calm)).length, 0); assert.equal(F.update(1, at, 2000, (q) => outNow(q, { ...calm, snow: 0.9 })).length, 1); });
