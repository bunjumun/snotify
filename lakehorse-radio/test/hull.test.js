// The panel pictures' loader (data/hull.js). Run: node test/hull.test.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const hull = require('../data/hull.js');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'data', 'hull.css'), 'utf8');

function rig(failing) {
  const log = [];
  let open = 0, most = 0;
  return {
    log, most: () => most,
    load: (url) => {
      open += 1; most = Math.max(most, open);
      return new Promise((ok, no) => setImmediate(() => { open -= 1; (url.includes(failing) ? no : ok)(); }));
    },
    show: (name) => log.push(name),
    warn: (text) => log.push('warn ' + text)
  };
}

(async () => {
  let r = rig('nothing');
  await hull.dress(hull.PARTS, r.load, r.show, r.warn);
  assert.deepStrictEqual(r.log, hull.PARTS.map((p) => p.name), 'every picture is shown, in order');
  assert.strictEqual(r.most(), 1, 'only one request at a time');

  r = rig('screens.webp');
  await hull.dress(hull.PARTS, r.load, r.show, r.warn);
  assert.ok(!r.log.includes('--hull-screens'), 'a missing picture is not shown');
  assert.strictEqual(r.log.filter((l) => l.startsWith('warn')).length, 1, 'and is reported once');
  assert.ok(r.log.includes('--hull-switches'), 'the ones after it still load');

  r = rig('webp');
  await hull.dress(hull.PARTS, r.load, r.show, r.warn);
  assert.strictEqual(r.log.filter((l) => l.startsWith('warn')).length, hull.PARTS.length, 'no card: all reported, none thrown');

  const names = (shape, asked) => hull.needed(hull.PARTS, shape, asked || []).map((p) => p.file);
  assert.ok(!names('wide').includes('deck.webp') && !names('tall').includes('dash.webp'), 'each shape skips the other one\'s pictures');
  assert.deepStrictEqual(names('tall', names('tall')), [], 'nothing is asked for twice');

  for (const part of hull.PARTS) {
    assert.ok(fs.existsSync(path.join(root, 'skin', 'hull', part.file)), part.file + ' is baked');
    assert.ok(css.includes('var(' + part.name + ', none)'), part.name + ' is used, with a fallback');
  }
  const used = new Set(css.match(/--hull-[a-z]+/g));
  assert.deepStrictEqual([...used].sort(), hull.PARTS.map((p) => p.name).sort(), 'the stylesheet names no picture that is not loaded');
  console.log('hull: all passed');
})().catch((e) => { console.error(e); process.exit(1); });
