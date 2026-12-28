import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
import { BULLETINS, bulletinsFor, happening } from '../src/bulletins.js';
import { Radio } from '../src/radio.js';

const calm = { weather: { sky: 'clear', snow: 0, rain: 0, wet: 0 }, brick: false, tracks: false, stages: [], x: 0, z: 0, crew: false, found: 0 };
test('bulletins fit the screen and are all different', () => { const all = Object.values(BULLETINS).flat(); assert.equal(new Set(all).size, all.length); for (const t of all) assert.ok(t.length < 96 && !/[—–"]/.test(t), t); });
test('the radio only mentions what is true', () => {
  assert.deepEqual(happening(calm), ['dry']); assert.deepEqual(happening({ ...calm, weather: { sky: 'blizzard', snow: 0.9, rain: 0, wet: 0.5 } }), ['snow']); assert.deepEqual(happening({ ...calm, brick: true, stages: [[100, 0], [900, 0]] }), ['brick', 'festival', 'dry']); assert.ok(!happening({ ...calm, stages: [[900, 0]] }).includes('festival'));
});
test('commercials and bulletins take turns', () => { const r = new Radio(Math.random), heard = []; for (let t = 0; t < 700; t += 1) { const s = r.update(1, 0, 0, 2000, () => bulletinsFor(calm)); if (s) heard.push(s); } const own = heard.slice(1).map((s) => !!(s.ad || s.dj)); assert.ok(own.length >= 4); own.forEach((ad, i) => assert.equal(ad, i % 2 === 1)); assert.ok(BULLETINS.dry.includes(heard[1].line)); });
