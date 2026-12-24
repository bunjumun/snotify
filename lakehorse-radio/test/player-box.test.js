// Tests for data/player-box.js against a fake box. Run: node test/player-box.test.js
'use strict';
const assert = require('assert');
const B = require('../data/player-box.js');

// A fake /api/player: records calls, answers with a mutable status.
function fakeBox() {
  const box = {
    calls: [],
    status: { ok: true, built: true, connected: true, speaker: 'ML301', state: 'stopped',
              track: '', position: 0, duration: 0, volume: 1, ended: 0, underruns: 0, error: '' },
    refuse: null,
    timers: [],
    fetch(url, init) {
      box.calls.push([init.method || 'GET', url]);
      if (box.refuse && url.indexOf('/play') >= 0) {
        return Promise.resolve({ ok: false, json: () => Promise.resolve({ ok: false, error: box.refuse }) });
      }
      if (url.indexOf('/play?') >= 0) {
        Object.assign(box.status, { state: 'playing', duration: 100, position: 0, track: decodeURIComponent(url.split('name=')[1]) });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve(Object.assign({}, box.status)) });
    },
    setInterval(fn) { box.timers.push(fn); return box.timers.length; },
    clearInterval(id) { box.timers[id - 1] = null; },
    async ticks(n) { for (let i = 0; i < n; i++) await box.tick(); },
    tick() { box.timers.forEach((t) => t && t()); return new Promise((r) => setTimeout(r, 0)); }
  };
  return box;
}

function events() {
  const e = { log: [] };
  e.progress = (p, d, playing) => e.log.push(['progress', p, d, playing]);
  e.status = (t) => e.log.push(['status', t]);
  e.ended = () => e.log.push(['ended']);
  e.advanced = (n) => e.log.push(['advanced', n]);
  e.stopped = () => e.log.push(['stopped']);
  e.volume = (v) => e.log.push(['volume', v]);
  e.of = (kind) => e.log.filter((x) => x[0] === kind);
  return e;
}

const flush = () => new Promise((r) => setTimeout(r, 0));
const POLL = '/api/player';
const polls = (box) => box.calls.filter((c) => c[1] === POLL).length;

// One remote on `box`, joined and up to date.
async function join(box, extra) {
  const b = B.create(Object.assign({}, box, extra));
  const e = events();
  b.connect(e);
  await flush();
  return { b, e };
}

const tests = {
  async 'a second device picks up the song that is on, without a command'() {
    const box = fakeBox();
    Object.assign(box.status, { state: 'playing', track: 'a.wav', position: 40, duration: 100, volume: 0.6 });
    const { e } = await join(box);
    assert.deepStrictEqual(e.of('advanced'), [['advanced', 'a.wav']]);
    assert.deepStrictEqual(e.of('progress').at(-1), ['progress', 40, 100, true]);
    assert.deepStrictEqual(e.of('volume'), [['volume', 0.6]]);
    assert.ok(box.calls.every((c) => c[0] === 'GET'), 'joining must change nothing');
  },

  async 'what one device does shows on the other'() {
    const box = fakeBox();
    const one = await join(box);
    const two = await join(box);
    await one.b.play('Mango Tree World.wav');
    assert.deepStrictEqual(box.calls.at(-1), ['POST', '/api/player/play?name=Mango%20Tree%20World.wav']);
    await box.ticks(4);
    assert.deepStrictEqual(two.e.of('advanced'), [['advanced', 'Mango Tree World.wav']]);
    box.status.state = 'paused';
    box.status.volume = 0.3;
    await box.ticks(2);
    assert.strictEqual(two.e.of('progress').at(-1)[3], false);
    assert.deepStrictEqual(two.e.of('volume').at(-1), ['volume', 0.3]);
  },

  async 'the next song is followed, and nobody starts one of their own'() {
    const box = fakeBox();
    const { b, e } = await join(box);
    await b.play('a.wav');
    Object.assign(box.status, { ended: 1, track: 'b.wav' });
    await box.ticks(2);
    assert.deepStrictEqual(e.of('advanced').at(-1), ['advanced', 'b.wav']);
    Object.assign(box.status, { ended: 2, state: 'stopped', track: '' });
    await box.ticks(4);
    assert.strictEqual(e.of('stopped').length, 1);
    assert.strictEqual(e.of('ended').length, 0, 'ended would make every page play the next song');
    assert.strictEqual(box.calls.filter((c) => c[0] === 'POST').length, 1);
  },

  async 'asks every 2 s while playing, moving the clock itself, and every 4 s otherwise'() {
    const box = fakeBox();
    const { b, e } = await join(box);
    let before = polls(box);
    await box.ticks(8);
    assert.strictEqual(polls(box) - before, 2, 'stopped');
    await b.play('a.wav');
    box.status.position = 10;
    await box.ticks(2);
    assert.strictEqual(e.of('progress').at(-1)[1], 10);
    before = polls(box);
    await box.ticks(1);
    assert.strictEqual(polls(box), before);
    assert.deepStrictEqual(e.of('progress').at(-1), ['progress', 11, 100, true]);
    await box.ticks(7);
    assert.strictEqual(polls(box) - before, 4, 'playing');
  },

  async 'the clock stands still while the speaker is away'() {
    const box = fakeBox();
    box.status.connected = false;
    const { b, e } = await join(box);
    await b.play('a.wav');
    await box.ticks(6);
    assert.ok(e.of('progress').every((p) => p[1] === 0));
    const said = e.of('status').filter((x) => /not connected/.test(x[1]));
    assert.strictEqual(said.length, 1, 'said once, not at every poll');
  },

  async 'a hidden page asks nothing and catches up when shown'() {
    const page = { visible: true, listeners: {} };
    const box = fakeBox();
    await join(box, {
      isVisible: () => page.visible,
      doc: { addEventListener(t, f) { page.listeners[t] = f; }, removeEventListener() {} }
    });
    const before = polls(box);
    page.visible = false;
    await box.ticks(9);
    assert.strictEqual(polls(box), before);
    page.visible = true;
    page.listeners.visibilitychange();
    assert.strictEqual(polls(box), before + 1);
  },

  async 'an answer from before a command does not bring the old song back'() {
    const box = fakeBox();
    Object.assign(box.status, { state: 'playing', track: 'old.wav', duration: 50 });
    let release = null;
    const slow = (url, init) => {
      const answer = box.fetch(url, init);
      if (url !== POLL || !slow.hold) return answer;
      const old = Object.assign({}, box.status);
      return new Promise((r) => { release = () => r({ ok: true, json: () => Promise.resolve(old) }); });
    };
    const { b, e } = await join(box, { fetch: slow });
    slow.hold = true;
    await box.ticks(2);
    await b.play('new.wav');
    release();
    await flush();
    assert.ok(!e.of('advanced').slice(1).some((x) => x[1] === 'old.wav'));
  },

  async 'a refused play gives the reason and goes back to what is on'() {
    const box = fakeBox();
    Object.assign(box.status, { state: 'playing', track: 'a.wav', duration: 100 });
    const { b, e } = await join(box);
    box.refuse = 'WAV is not 16-bit; convert it with song-prep';
    await assert.rejects(b.play('b.wav'), /16-bit/);
    await flush();
    assert.deepStrictEqual(e.of('advanced').at(-1), ['advanced', 'a.wav']);
  },

  async 'an error from before this device joined is not shown; a new one is'() {
    const box = fakeBox();
    box.status.error = 'old trouble';
    const { e } = await join(box);
    assert.strictEqual(e.of('status').length, 0);
    box.status.error = 'the card was pulled out';
    await box.ticks(4);
    assert.deepStrictEqual(e.of('status').at(-1), ['status', 'the card was pulled out']);
  },

  async 'volume, seek and stop are posted'() {
    const box = fakeBox();
    const { b } = await join(box);
    box.calls.length = 0;
    await b.setVolume(0.5);
    await b.seek(30);
    await b.stop();
    assert.deepStrictEqual(box.calls.map((c) => c[1]),
      ['/api/player/volume?v=0.5', '/api/player/seek?t=30', '/api/player/stop']);
  },

  async 'leaving stops the asking, not the music'() {
    const box = fakeBox();
    const { b } = await join(box);
    await b.play('a.wav');
    const before = box.calls.length;
    b.detach();
    await box.ticks(8);
    assert.strictEqual(box.calls.length, before);
  },

  'a connected speaker makes a device a remote unless it chose otherwise'() {
    const at = (choice, bluetooth, connected) => B.choosePlayOn({ choice, bluetooth, connected });
    assert.strictEqual(at(null, true, true), 'box');
    assert.strictEqual(at(null, true, false), 'browser', 'no speaker to hear it on');
    assert.strictEqual(at('browser', true, true), 'browser');
    assert.strictEqual(at('box', true, false), 'box');
    assert.strictEqual(at('box', false, false), 'browser', 'Bluetooth is off');
  },

  async 'probe is false for a box without Bluetooth or an old box'() {
    const no = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true, built: false }) });
    const old = () => Promise.resolve({ ok: false, json: () => Promise.resolve({}) });
    const yes = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true, built: true }) });
    assert.strictEqual(await B.probe(no), false);
    assert.strictEqual(await B.probe(old), false);
    assert.strictEqual(await B.probe(yes), true);
  }
};

(async () => {
  let failed = 0;
  for (const [name, fn] of Object.entries(tests)) {
    try { await fn(); console.log('ok   ' + name); }
    catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); }
  }
  console.log(failed ? failed + ' failed' : 'all passed');
  process.exit(failed ? 1 : 0);
})();
