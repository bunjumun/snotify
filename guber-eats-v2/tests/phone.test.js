import test from 'node:test';
import assert from 'node:assert/strict';
import { touchState } from '../src/touch.js';
import { Music, playlist } from '../src/music.js';

test('touch buttons map to the same inputs as the keys', () => {
  assert.deepEqual(touchState(new Set()), { throttle: 0, brake: 0, steer: 0, hand: false });
  assert.deepEqual(touchState(new Set(['gas', 'left', 'hand'])), { throttle: 1, brake: 0, steer: 1, hand: true });
  assert.equal(touchState(new Set(['left', 'right'])).steer, 0);
});
test('playlist: Currency first, fast copies win, non-audio dropped, empty is empty', () => {
  assert.deepEqual(playlist([]), []); assert.deepEqual(playlist(undefined), []);
  assert.deepEqual(playlist([{ name: 'a b.wav' }, { name: 'notes.txt' }, { name: 'Currency.wav' }, { name: 'Currency.m4a' }]), ['/sd/Currency.m4a', '/sd/a%20b.wav']);
});
const fake = () => ({ paused: true, on: {}, addEventListener(t, f) { this.on[t] = f; }, play() { this.paused = false; return Promise.resolve(); }, pause() { this.paused = true; } });
test('plays through the list, pauses, and stays silent off the box or muted', async () => {
  const el = fake(), m = new Music({ audio: () => el, fetchFn: async () => ({ ok: true, status: 200, json: async () => ({ files: [{ name: 'b.wav' }, { name: 'Currency.wav' }] }) }) });
  m.play(); await m.ready; assert.equal(el.src, '/sd/Currency.wav#t=4', 'the opening song starts 4 seconds in'); assert.equal(el.paused, false);
  el.paused = true; el.on.ended(); assert.equal(el.src, '/sd/b.wav'); m.pause(); assert.equal(el.paused, true);
  const off = new Music({ audio: fake, fetchFn: async () => ({ ok: false, status: 404 }) }); await off.ready; off.play(); assert.equal(off.el.paused, true);
  assert.equal(new Music({ muted: true }).el, null);
});
