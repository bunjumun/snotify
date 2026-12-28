import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { PAGES, SCRAPS, Scrapbook } = await import('../src/scrapbook.js');
const box = (kept = {}) => ({ kept, getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } });

test('every scrap has a line of its own, so the right one is always ticked', () => { const seen = new Map(); for (const p of PAGES) { assert.equal(new Set(p.items.map((i) => i.id)).size, p.items.length, p.id); assert.ok(!/[—–]/.test(p.name + p.full)); for (const i of p.items) for (const l of i.lines) { assert.ok(typeof l === 'string' && l.length > 5, `${p.id} ${i.id}`); assert.ok(!seen.has(l), `${l} is on ${seen.get(l)} and ${p.id}`); seen.set(l, p.id); } } assert.ok(SCRAPS > 300, `${SCRAPS}`); });
test('hearing a line keeps it, twice changes nothing, and it is still there next time', () => { const b = box(), s = new Scrapbook({ open: () => b }), l = PAGES[0].items[0].lines[0]; assert.equal(s.hear(l), null); s.hear(l); s.hear('nothing like this'); assert.equal(s.count, 1); assert.equal(new Scrapbook({ open: () => b }).count, 1); assert.equal(s.pages()[0].have, 1); });
test('the last one on a page says so, once', () => { const s = new Scrapbook({ open: () => box() }), p = PAGES.find((x) => x.id === 'party'), out = p.items.map((i) => s.hear(i.lines[0])); assert.equal(out.filter(Boolean).length, 1); assert.equal(out.at(-1), p); assert.equal(s.hear(p.items[0].lines[0]), null); });
test('a broken or missing store does not stop the game', () => { const w = console.warn; console.warn = () => {}; assert.equal(new Scrapbook({ open: () => { throw new Error('no'); } }).count, 0); assert.equal(new Scrapbook({ open: () => box({ 'guber-eats-v2.scraps': '{bad' }) }).count, 0); assert.equal(new Scrapbook({ open: () => box({ 'guber-eats-v2.scraps': '["old/thing"]' }) }).count, 0); console.warn = w; });
