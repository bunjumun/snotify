/* The sound effects, with a stand-in for the browser's sound engine that notes what was asked of it. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { Config } from '../src/config.js';
import { RIDES } from '../src/rides.js';
import { Sounds, VOICES, saveLevel, savedLevel } from '../src/sounds.js';
import { Traffic } from '../src/traffic.js';

/** Throws on what a real browser throws on: ramps to zero, and values that are not numbers. */
function fake() {
  const log = { started: 0, orders: 0, peak: 0 }, num = (v) => { assert.ok(Number.isFinite(v), `not a number: ${v}`); return v; };
  const param = (value = 0) => ({ value, setValueAtTime(v) { this.value = num(v); }, exponentialRampToValueAtTime(v) { assert.ok(num(v) > 0); log.peak = Math.max(log.peak, v); }, setTargetAtTime(v) { log.orders += 1; this.value = num(v); }, cancelAndHoldAtTime() {}, cancelScheduledValues() {} });
  const node = (more = {}) => ({ connect(to) { assert.ok(to); }, start(t = 0) { num(t); log.started += 1; }, stop(t) { num(t); }, gain: param(1), frequency: param(), Q: param(1), threshold: param(), ratio: param(), ...more });
  class Ctx { constructor() { Object.assign(this, { currentTime: 0, sampleRate: 100, destination: {}, state: 'running' }); log.ctx = this; } createGain() { return node(); } createBiquadFilter() { return node(); } createOscillator() { return node(); } createBufferSource() { return node(); } createDynamicsCompressor() { return node(); } createBuffer(_, n) { return { getChannelData: () => new Float32Array(n) }; } suspend() { this.state = 'suspended'; return Promise.resolve(); } resume() { this.state = 'running'; return Promise.resolve(); } }
  let t = 0; const s = new Sounds({ Ctx, now: () => t }); return { s, log, wait: (d) => { t += d; } };
}
const car = (speed, more = {}) => ({ speed, boostT: 0, drifting: false, grounded: true, ...more });

test('every ride has a voice, and every sound works in it', () => {
  for (const r of RIDES) { const { s, log, wait } = fake(); assert.ok(VOICES[r.id], r.id); s.begin(); s.ride(r.id); for (const [name, arg] of [['horn'], ['honk', 5], ['crash', 0], ['crash', 9], ['collapse'], ['ding'], ['ding', true], ['tune', true], ['tune', false], ['whoosh'], ['doink'], ['whistle']]) { const n = log.started; wait(2); s[name](arg); assert.ok(log.started > n, `${r.id} ${name}`); } for (const v of [0, 1, 20, 60]) s.drive(0.016, car(v, { drifting: v > 12, boostT: v > 40 ? 1 : 0 }), 1); }
});
test('the engine rises with speed and stops when nobody drives', () => {
  const { s } = fake(); s.begin(); s.drive(0.016, car(2), 1); const low = s.eng.frequency.value; s.drive(0.016, car(30), 1); assert.ok(s.eng.frequency.value > low * 1.5); assert.ok(s.engG.gain.value > 0); s.drive(0.016, null); assert.equal(s.engG.gain.value, 0); assert.equal(s.skidG.gain.value, 0);
});
test('scraping along a wall is not a hundred crashes, and a steady engine is not a queue of orders', () => {
  const { s, log, wait } = fake(); s.begin(); const n = log.started; for (let i = 0; i < 60; i += 1) { wait(1 / 60); s.crash(0.5); } assert.ok(log.started - n <= 8 * 3, `${log.started - n}`); s.drive(0.016, car(20), 1); const o = log.orders; for (let i = 0; i < 600; i += 1) s.drive(0.016, car(20), 1); assert.equal(log.orders, o);
});
test('hooves and pedals keep time with the road', () => { for (const id of ['horse', 'pedal']) { const { s, log, wait } = fake(); s.begin(); s.ride(id); const n = log.started; for (let i = 0; i < 120; i += 1) { wait(1 / 60); s.drive(1 / 60, car(0), 0); } assert.equal(log.started, n, 'standing still'); for (let i = 0; i < 120; i += 1) { wait(1 / 60); s.drive(1 / 60, car(8), 1); } assert.ok(log.started > n + 3); } });
test('silent when muted, switched off, or before the first tap', () => {
  const m = new Sounds({ muted: true, Ctx: class { constructor() { throw new Error('should not be made'); } } }); m.begin(); m.horn(); m.crash(1); m.drive(0.016, car(9), 1); m.rest(true); const { s, log, wait } = fake(); s.crash(1); s.drive(0.016, car(9), 1); assert.equal(log.started, 0); s.begin(); s.toggle(false); const n = log.started; wait(1); s.horn(); s.crash(1); assert.equal(log.started, n); assert.equal(s.master.gain.value, 0); s.toggle(true); wait(1); s.horn(); assert.ok(log.started > n); s.rest(true); assert.equal(log.ctx.state, 'suspended'); s.begin(); assert.equal(log.ctx.state, 'running');
  const broken = new Sounds({ Ctx: class { constructor() { throw new Error('no'); } } }); const warn = console.warn; console.warn = () => {}; broken.begin(); console.warn = warn; broken.horn();
});
test('a car far off is not heard', () => { const { s, log } = fake(); s.begin(); const n = log.started; s.honk(Config.sound.earshot + 1); assert.equal(log.started, n); });
test('a driver stuck behind you honks after a moment, then only now and again', () => {
  const T = Object.create(Traffic.prototype), c = { x: 0, z: 0, h: 0, v: 0, dazed: 0, pace: 1 }; let n = 0; const hooks = { honk: () => { n += 1; } }, go = (p, secs) => { for (let i = 0; i < secs * 60; i += 1) T.impatient(c, 1 / 60, p, hooks); };
  go({ x: 0, z: 6 }, 1); assert.equal(n, 0); go({ x: 0, z: 6 }, 1); assert.equal(n, 1); go({ x: 0, z: 6 }, 20); assert.ok(n >= 3 && n <= 4, `${n}`); const was = n; go({ x: 0, z: -6 }, 20); go({ x: 5, z: 6 }, 20); assert.equal(n, was);
});
test('effects start well below full, the dial moves them, and zero is silence', () => {
  const { s } = fake(); s.begin(); assert.ok(s.master.gain.value <= Config.sound.volume * 0.3); s.setLevel(1); assert.equal(s.master.gain.value, Config.sound.volume); s.setLevel(0); assert.equal(s.master.gain.value, 0); s.setLevel('junk'); assert.equal(s.level, 0); s.setLevel(9); assert.equal(s.level, 1);
  s.toggle(false); s.setLevel(0.7); assert.equal(s.master.gain.value, 0, 'the M key still wins');
});
test('the dial is remembered, and a broken store means the default', () => {
  const m = new Map(), open = () => ({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }); assert.equal(savedLevel(open), Config.sound.level); saveLevel(0, open); assert.equal(savedLevel(open), 0); saveLevel(0.35, open); assert.equal(savedLevel(open), 0.35);
  for (const bad of ['', 'loud', '-1', '7', 'NaN']) { m.set([...m.keys()][0], bad); assert.equal(savedLevel(open), Config.sound.level, bad); } assert.equal(savedLevel(() => { throw new Error('blocked'); }), Config.sound.level);
});
