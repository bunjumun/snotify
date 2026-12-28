/* Places that make a noise, with a stand-in for the sound effects that writes down what it was asked for. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { PLACES } from '../src/finds.js';
import { NearSounds, TUNES, volumeAt } from '../src/near-sounds.js';

const pen = (on = true) => { const log = []; return { log, may: () => on, tone: (f, dur, type, vol, { at = 0, slide = 0 } = {}) => log.push({ f, dur, vol, at, slide }), burst: (dur, vol, f, type, at = 0) => log.push({ f, dur, vol, at, slide: 0 }) }; };
test('every tune is made of real numbers, fits its bar, stays quiet, and belongs to something in town', () => {
  for (const [kind, t] of Object.entries(TUNES)) { assert.ok(PLACES.some((p) => p.kind === kind), kind); for (let n = 0; n < 9; n += 1) for (const o of [{}, { i: 0 }, { i: 3 }]) { const s = pen(); t.play(s, volumeAt(0), n, o); assert.ok(s.log.length && s.log.length < 22, `${kind} ${s.log.length}`); for (const x of s.log) assert.ok(Number.isFinite(x.f) && x.f > 20 && x.vol > 0 && x.vol <= 0.09 && x.at < t.bar && x.slide >= 0, `${kind} ${JSON.stringify(x)}`); } }
});
test('it fades with distance, and only the nearest one plays', () => {
  assert.ok(volumeAt(2) > volumeAt(20) && volumeAt(20) > volumeAt(40) && volumeAt(60) === 0); const place = (x, kind) => ({ kind, x, z: 0, from: 0, to: 9999, o: {} }), s = pen(), N = new NearSounds([place(0, 'bell'), place(30, 'busker')], s);
  assert.equal(N.nearest(4, 0, 2010).p.kind, 'bell'); assert.equal(N.nearest(200, 0, 2010), null); N.update(0.1, 200, 0, 2010); assert.equal(s.log.length, 0); N.update(1, 4, 0, 2010); const n = s.log.length; assert.ok(n > 0); N.update(0.5, 4, 0, 2010); assert.equal(s.log.length, n, 'one bar at a time');
});
test('silent when effects are off, and in a decade when it was not there', () => { const s = pen(false), N = new NearSounds([{ kind: 'bell', x: 0, z: 0, from: 0, to: 9999, o: {} }], s); N.update(1, 0, 0, 2010); assert.equal(s.log.length, 0); const t = pen(), M = new NearSounds([{ kind: 'bell', x: 0, z: 0, from: 2020, to: 9999, o: {} }], t); M.update(1, 0, 0, 1990); assert.equal(t.log.length, 0); });
test('the ice cream truck sings when it is close, over whatever else is there', () => { const s = pen(), N = new NearSounds([], s); N.update(1, 0, 0, 2010, [{ x: 200, z: 0, job: { id: 'ice cream truck' } }, { x: 5, z: 0, job: null }]); assert.equal(s.log.length, 0); N.update(1, 0, 0, 2010, [{ x: 12, z: 0, job: { id: 'ice cream truck' } }]); assert.equal(s.log.length, 16); assert.ok(s.log.every((n) => n.vol > 0 && n.vol < 0.05 && n.at < 3.4)); });
