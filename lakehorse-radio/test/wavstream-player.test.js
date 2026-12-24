// Tests for the player in data/wavstream.js, driven with a stand-in Web Audio
// and a stand-in box. Run: node test/wavstream-player.test.js
'use strict';
const assert = require('assert');

// Retries wait 600 ms and the player ticks every 200 ms; run them 100x faster.
const SPEEDUP = 100;
const realTimeout = globalThis.setTimeout;
const realInterval = globalThis.setInterval;
globalThis.setTimeout = (fn, ms) => realTimeout(fn, (ms || 0) / SPEEDUP);
globalThis.setInterval = (fn, ms) => realInterval(fn, ms / SPEEDUP);
const settle = () => new Promise((r) => realTimeout(r, 150));

const W = require('../data/wavstream.js');
const RATE = 44100;
const HEADER = 44;
const CHUNK_SECONDS = W.CHUNK_FRAMES / RATE;

function wavFile(seconds) {
  const data = Math.round(seconds * RATE) * 4;
  const b = Buffer.alloc(HEADER + data);
  b.write('RIFF', 0); b.writeUInt32LE(36 + data, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 4, 28);
  b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(data, 40);
  return b;
}

// The box: refuses any range whose chunk index `down` says is unreachable.
function rig(seconds) {
  const file = wavFile(seconds);
  const box = { down: () => false };
  globalThis.fetch = async (url, o) => {
    const [first, last] = /(\d+)-(\d+)/.exec(o.headers.Range).slice(1).map(Number);
    const chunk = first < HEADER ? -1 : Math.floor((first - HEADER) / (W.CHUNK_FRAMES * 4));
    if (box.down(chunk)) throw new Error('network');
    const part = file.subarray(first, last + 1);
    return {
      status: 206,
      headers: { get: () => 'bytes ' + first + '-' + last + '/' + file.length },
      arrayBuffer: async () => part.buffer.slice(part.byteOffset, part.byteOffset + part.length)
    };
  };
  let ctx;
  const node = () => ({ gain: {}, connect() {} });
  globalThis.AudioContext = function () {
    ctx = this;
    Object.assign(this, {
      state: 'running', currentTime: 0, sampleRate: RATE, destination: {}, started: [],
      createGain: node,
      createBuffer: (c, n, rate) => ({ duration: n / rate, getChannelData: () => ({ set() {} }) }),
      createBufferSource: () => ({ connect() {}, stop() {}, start(at) { if (this.buffer.duration > 0.01) ctx.started.push(at); } }),
      resume() { this.state = 'running'; return Promise.resolve(); },
      suspend() { this.state = 'suspended'; return Promise.resolve(); }
    });
  };
  const seen = { status: '', pos: null, playing: null };
  const p = W.createPlayer({
    status: (t) => { seen.status = t; }, ended() {},
    progress: (pos, dur, playing) => { seen.pos = pos; seen.playing = playing; }
  });
  return { p, box, seen, ctx: () => ctx };
}

const near = (a, b, what) => assert.ok(Math.abs(a - b) < 0.2, what + ': ' + a + ', expected ' + b);

const tests = {
  async 'play after a lost connection fetches the piece that failed'() {
    const r = rig(12);
    r.box.down = (chunk) => chunk === 1;
    await r.p.start('/sd/a.wav');
    await settle();
    assert.match(r.seen.status, /Lost the connection/);
    r.box.down = () => false;
    r.p.resume();
    await settle();
    assert.strictEqual(r.seen.status, '', 'still waiting: ' + r.seen.status);
    assert.strictEqual(r.seen.playing, true);
    assert.ok(r.ctx().started.length >= 4, 'chunks scheduled: ' + r.ctx().started.length);
    r.p.stop();
  },
  async 'a connection lost for good says so again instead of buffering'() {
    const r = rig(12);
    r.box.down = (chunk) => chunk === 1;
    await r.p.start('/sd/a.wav');
    await settle();
    r.p.resume();
    await settle();
    assert.match(r.seen.status, /Lost the connection/);
    r.p.stop();
  },
  async 'pausing before the first sound shows the start of the song'() {
    const r = rig(12);
    await r.p.start('/sd/a.wav');
    await settle();
    r.ctx().currentTime = 18;          // the audio clock runs on between songs
    r.box.down = (chunk) => chunk >= 0;
    await r.p.start('/sd/b.wav');
    r.p.pause();
    assert.strictEqual(r.seen.pos, 0);
    r.p.stop();
  },
  async 'playing on after that pause starts the song now, from the top'() {
    const r = rig(12);
    await r.p.start('/sd/a.wav');
    await settle();
    r.ctx().currentTime = 3;           // the first song has more scheduled ahead of this
    r.box.down = (chunk) => chunk >= 0;
    await r.p.start('/sd/b.wav');
    r.p.pause();
    r.box.down = () => false;
    r.ctx().started.length = 0;
    r.p.resume();
    await settle();
    near(r.ctx().started[0], 3, 'first sound');
    near(r.seen.pos, 0, 'position');
    r.ctx().currentTime = 5;
    await settle();
    near(r.seen.pos, 2, 'position two seconds in');
    r.p.stop();
  },
  async 'pausing mid-song keeps the place'() {
    const r = rig(12);
    await r.p.start('/sd/a.wav');
    await settle();
    r.ctx().currentTime = 2 * CHUNK_SECONDS;
    r.p.pause();
    near(r.seen.pos, 2 * CHUNK_SECONDS, 'paused');
    r.p.resume();
    await settle();
    near(r.seen.pos, 2 * CHUNK_SECONDS, 'resumed');
    r.p.stop();
  }
};

(async () => {
  let failed = 0;
  for (const [name, fn] of Object.entries(tests)) {
    try { await fn(); console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); }
  }
  process.exit(failed ? 1 : 0);
})();
