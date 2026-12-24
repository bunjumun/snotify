// Tests for the pure parts of data/player-browser.js: when a song plays from
// its fast copy, and how the card listing is paired. Run: node test/player-browser.test.js
'use strict';
const assert = require('assert');
const B = require('../data/player-browser.js');

const base = { hasFastCopy: true, alwaysHigh: false, bluetooth: false, rate: 0, slowSeen: false };
const tests = {
  'no fast copy means the WAV, whatever the link'() {
    assert.strictEqual(B.chooseFast({ ...base, hasFastCopy: false, bluetooth: true, rate: 1000 }), false);
  },
  'Always high quality wins over everything'() {
    assert.strictEqual(B.chooseFast({ ...base, alwaysHigh: true, bluetooth: true, slowSeen: true, rate: 1000 }), false);
  },
  'Bluetooth on means the fast copy (the link is 22-40 KB/s)'() {
    assert.strictEqual(B.chooseFast({ ...base, bluetooth: true }), true);
  },
  'a session that already had to switch stays on fast copies'() {
    assert.strictEqual(B.chooseFast({ ...base, slowSeen: true }), true);
  },
  'a measured link too slow for a WAV picks the fast copy; a quick one picks the WAV'() {
    assert.strictEqual(B.chooseFast({ ...base, rate: 30000 }), true, 'Bluetooth-on speeds');
    assert.strictEqual(B.chooseFast({ ...base, rate: 150000 }), true, 'under 90% of 176 KB/s');
    assert.strictEqual(B.chooseFast({ ...base, rate: 170000 }), false, 'just under: the WAV after a short cushion');
    assert.strictEqual(B.chooseFast({ ...base, rate: 250000 }), false);
  },
  'nothing known yet tries the WAV first'() {
    assert.strictEqual(B.chooseFast({ ...base, bluetooth: null }), false);
  },
  'pairs Song.wav with Song.m4a, hides the copy, lists what is missing'() {
    const p = B.pairFastCopies([
      { name: 'A.wav' }, { name: 'A.m4a' }, { name: 'B.wav' }, { name: 'Solo.m4a' }, { name: 'C.flac' }
    ]);
    assert.deepStrictEqual(p.fast, { 'A.wav': 'A.m4a' });
    assert.deepStrictEqual(p.hidden, { 'A.m4a': true });
    assert.deepStrictEqual(p.missing, ['B.wav']);
  },
  'the copy name keeps the song name'() {
    assert.strictEqual(B.fastCopyName('Mango Tree World 11-9-26 b.wav'), 'Mango Tree World 11-9-26 b.m4a');
    assert.strictEqual(B.fastCopyName('LOUD.WAV'), 'LOUD.m4a');
  }
};
// ---- the backend with stand-in engines ----
function rig({ fast = { 'A.wav': 'A.m4a' }, high = false, bt = false } = {}) {
  const log = [];
  let wavHooks = null;
  // Newer Node has a global sessionStorage, so the slow-link flag one test sets
  // would otherwise carry into the next.
  if (globalThis.sessionStorage) globalThis.sessionStorage.clear();
  globalThis.LakehorseWavStream = {
    lastRate: () => 0,
    createPlayer(h) {
      wavHooks = h;
      return {
        setVolume() {}, setNext(u) { log.push(['next', u]); },
        start(u) { log.push(['wav', u]); return new Promise(() => {}); },
        stop() { log.push(['wavstop']); }, pause() {}, resume() {}, seek() {}
      };
    }
  };
  globalThis.LakehorseBuffer = { attach: () => ({ start(u, o) { log.push(['element', u, o || null]); } }) };
  const audio = {
    addEventListener() {}, play: () => Promise.resolve(), pause() {}, load() {},
    getAttribute: () => null, removeAttribute() {}, loop: false
  };
  const b = B.create(audio, { fastCopyFor: (n) => fast[n] || null, alwaysHigh: () => high, bluetooth: () => bt });
  const ev = { status: [], mode: [] };
  b.connect({ progress() {}, ended() {}, status: (t) => ev.status.push(t), mode: (t) => ev.mode.push(t) });
  return { b, log, ev, hooks: () => wavHooks };
}

Object.assign(tests, {
  'tells wavstream whether the box runs Bluetooth, read fresh each time'() {
    const r = rig({ bt: true, high: true });
    r.b.play('A.wav', null);
    assert.strictEqual(r.hooks().bluetooth(), true);
  },
  'a WAV that turns out too slow carries on from the same second on the fast copy'() {
    const r = rig();
    r.b.play('A.wav', null);
    assert.deepStrictEqual(r.log[r.log.length - 1], ['wav', '/sd/A.wav']);
    r.hooks().tooSlow(0, 200);
    assert.deepStrictEqual(r.log.slice(-2), [['wavstop'], ['element', '/sd/A.m4a', { startAt: 0, cushion: 4 }]]);
    assert.strictEqual(r.ev.mode[r.ev.mode.length - 1], 'Fast stream');
    r.hooks().stalled(10);   // a late stall from the stopped WAV must not switch again
    assert.strictEqual(r.log.filter((l) => l[0] === 'element').length, 1);
  },
  'a mid-song stall switches at the playhead'() {
    const r = rig();
    r.b.play('A.wav', null);
    r.hooks().stalled(93.5);
    assert.deepStrictEqual(r.log[r.log.length - 1], ['element', '/sd/A.m4a', { startAt: 93.5, cushion: 4 }]);
  },
  'Always high quality never switches'() {
    const r = rig({ high: true });
    r.b.play('A.wav', null);
    r.hooks().tooSlow(0, 200);
    r.hooks().stalled(20);
    assert.ok(!r.log.some((l) => l[0] === 'element'));
  },
  'a WAV with no fast copy just keeps buffering'() {
    const r = rig({ fast: {} });
    r.b.play('A.wav', null);
    r.hooks().stalled(20);
    assert.ok(!r.log.some((l) => l[0] === 'element'));
  },
  'with Bluetooth on the fast copy plays straight away'() {
    const r = rig({ bt: true });
    r.b.play('A.wav', null);
    assert.deepStrictEqual(r.log, [['element', '/sd/A.m4a', { cushion: 4 }]]);
  }
});

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message); }
}
if (failed) process.exit(1); else console.log('all passed');
