/* Saving on the radio box and points for the ship's drive, with a stand-in for the box. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings } from './world.js';
import { BoxSaves, MARCH_LEVEL, SLOTS, eventUrl, levelOf } from '../src/box.js';
import { ERAS } from '../src/eras.js';
import { summary, unpack } from '../src/save.js';

const run = { v: 1, buildings: buildings.length, ride: 'van', era: '2010s', first: '1990s', done: 1, finished: false, wallet: 42.5, delivered: 7, missed: 0, taken: [[5, 1]], stash: 3, files: 1, skate: [], x: 1, z: 2, h: 0 };
/** Behaves like the firmware: files under /game/, one upload at a time. */
const fakeBox = (files = new Map(), over = null) => async (url, o = {}) => { const hit = over?.(url, o); if (hit) return hit; const reply = (status, text) => ({ status, ok: status < 300, text: async () => text, json: async () => JSON.parse(text) }); if (url.startsWith('/api/sd/game-upload?path=')) { files.set(decodeURIComponent(url.split('path=')[1]), o.body); return reply(200, '{"ok":true}'); } assert.equal(o.cache, 'no-store', 'the box lets browsers keep files for an hour'); const f = files.get(url.replace('/game/', '')); return f === undefined ? reply(404, '') : reply(200, f); };

test('a run saved on one device is the same run on another', async () => {
  const files = new Map(), a = new BoxSaves(buildings.length, fakeBox(files)), b = new BoxSaves(buildings.length, fakeBox(files)); assert.ok((await a.list()).every((s) => s.run === null)); await a.write(2, '  Pedal   Steel Player Of Note ', run);
  const list = await b.list(); assert.equal(list.length, SLOTS.length); assert.deepEqual(list[1].run, unpack(JSON.stringify(run), buildings.length)); assert.equal(list[1].name, 'Pedal Steel Play'); assert.equal(list[0].run, null); assert.match(summary(list[1].run), /2010s, 1 of 6 delivered, \$42\.50/); for (const k of files.keys()) assert.match(k, /^[A-Za-z0-9._/-]+$/);
});
test('a refusal, a silent loss and a damaged slot are all told apart from success', async () => {
  const busy = new BoxSaves(5, fakeBox(new Map(), (u) => u.startsWith('/api') && { ok: false, status: 503, json: async () => ({ error: 'another upload is already in progress' }) })); await assert.rejects(busy.write(1, 'a', run), /another upload/);
  const lost = new BoxSaves(5, fakeBox(new Map(), (u) => u.startsWith('/api') && { ok: true, status: 200 })); await assert.rejects(lost.write(1, 'a', run), /did not keep/); const down = new BoxSaves(5, fakeBox(new Map(), () => ({ ok: false, status: 500 }))); await assert.rejects(down.list(), /500/);
  const bad = new BoxSaves(5, fakeBox(new Map([['guber-eats-v2/saves/1.json', '{oops'], ['guber-eats-v2/saves/2.json', '{"name":"x","run":{"v":9}}']]))), l = await bad.list(); assert.equal(l[0].run, null); assert.equal(l[1].run, null);
});
test('drive points use level numbers the box accepts and no other game has', () => { const ids = [...ERAS.map(levelOf), MARCH_LEVEL], others = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 16]; assert.equal(new Set(ids).size, 5); for (const i of ids) assert.ok(i >= 0 && i <= 31 && !others.includes(i)); assert.equal(eventUrl(20, 'clear', false), '/api/alignment/event?source=level&id=20&result=clear'); assert.match(eventUrl(20, 'attempt', true), /&demo=1$/); });
