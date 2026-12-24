// Tests for data/game-window.js. Run: node test/game-window.test.js
'use strict';
const assert = require('assert');
const G = require('../data/game-window.js');

assert.strictEqual(G.describe({ status: 200 }).ready, true);
assert.strictEqual(G.describe({ status: 404 }).ready, false);
assert.ok(/copy the game folder/i.test(G.describe({ status: 404 }).note));
assert.ok(/no sd card/i.test(G.describe({ status: 503 }).note));
assert.strictEqual(G.describe(null).ready, false);   // request failed: not ready, never "fine"

function page() {
  const link = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; } };
  const note = { textContent: '' };
  return { link, note, el: (id) => ({ gameLaunch: link, gameNote: note })[id] };
}

(async () => {
  let p = page();
  let d = await G.attach(p.el, (url, init) => {
    assert.strictEqual(url, '/game/index.html');
    assert.strictEqual(init.headers.Range, 'bytes=0-0');
    return Promise.resolve({ status: 200 });
  });
  assert.strictEqual(d.ready, true);
  assert.strictEqual(p.link.attrs['aria-disabled'], undefined);

  p = page();
  d = await G.attach(p.el, () => Promise.reject(new Error('offline')));
  assert.strictEqual(d.ready, false);
  assert.strictEqual(p.link.attrs['aria-disabled'], 'true');
  assert.ok(p.note.textContent.length > 0);
  // Kelpie is a separate pack: it can be there without the others, and the others without it.
  for (const [game, kelpie] of [[200, 404], [404, 206]]) {
    p = page(); const k = page().link;
    d = await G.attach((id) => (id === 'kelpieLaunch' ? k : p.el(id)), (url) => Promise.resolve({ status: url === '/game/kelpie/index.html' ? kelpie : game }));
    assert.strictEqual(p.link.attrs['aria-disabled'], game === 200 ? undefined : 'true');
    assert.strictEqual(k.attrs['aria-disabled'], kelpie === 206 ? undefined : 'true');
    assert.strictEqual(d.ready, game === 200);
  }
  // Guber Eats v2 is copied to the card on its own: lit only when its own page answers.
  for (const status of [200, 404]) {
    p = page(); const v2 = page().link;
    await G.attach((id) => (id === 'guber2Launch' ? v2 : p.el(id)), (url) => Promise.resolve({ status: url === '/game/guber-eats-v2/index.html' ? status : 200 }));
    await new Promise((r) => setImmediate(r));
    assert.strictEqual(v2.attrs['aria-disabled'], status === 200 ? undefined : 'true');
  }
  console.log('game-window: ok');
})();
