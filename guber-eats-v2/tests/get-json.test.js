/* Map downloads off a box that drops connections. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { getJson } from '../src/get-json.js';
import { Music } from '../src/music.js';

const good = { ok: true, status: 200, json: async () => ({ a: 1 }) }, cut = { ok: true, status: 200, json: async () => { throw new TypeError('Failed to fetch'); } }, wait = async () => {};
const quiet = async (f) => { const w = console.warn; console.warn = () => {}; try { return await f(); } finally { console.warn = w; } };
test('a download that breaks off halfway is tried again, past the browser cache', () => quiet(async () => {
  const asked = [], answers = [cut, { ok: false, status: 503 }, good]; assert.deepEqual(await getJson('x', { tries: 4, wait, fetchFn: async (u, o) => { asked.push(o.cache); return answers.shift(); } }), { a: 1 }); assert.deepEqual(asked, [undefined, 'reload', 'reload']);
}));
test('it gives up after its tries, and says why', () => quiet(async () => { let n = 0; await assert.rejects(getJson('x', { tries: 3, wait, fetchFn: async () => { n += 1; return { ok: false, status: 404 }; } }), /answered 404/); assert.equal(n, 3); n = 0; await assert.rejects(getJson('x', { wait, fetchFn: async () => { n += 1; return cut; } }), /Failed to fetch/); assert.equal(n, 1); }));
test('a download that goes quiet is ended, before or after it has answered', () => quiet(async () => {
  const hang = (signal) => new Promise((_, no) => { signal.addEventListener('abort', () => no(new Error('aborted'))); });
  await assert.rejects(getJson('x', { limit: 20, fetchFn: (u, o) => hang(o.signal) }), /took too long/); await assert.rejects(getJson('x', { limit: 20, fetchFn: async (u, o) => ({ ok: true, json: () => hang(o.signal) }) }), /took too long/);
}));
test('the song waits for the city, and still comes if the city never does', async () => {
  for (const end of ['resolve', 'reject']) { let asked = 0, go; const after = new Promise((yes, no) => { go = end === 'resolve' ? yes : no; }), m = new Music({ after, audio: () => ({ addEventListener() {}, paused: true }), fetchFn: async () => { asked += 1; return { status: 404 }; } }); await new Promise((r) => { setTimeout(r, 5); }); assert.equal(asked, 0); go(); await m.ready; assert.equal(asked, 1); }
});
