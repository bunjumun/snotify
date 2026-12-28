import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { SKY_KINDS, SkyOdd, flying } = await import('../src/sky-odd.js'), { DJS, DjTalk } = await import('../src/djs.js'), { Radio } = await import('../src/radio.js'), { TOWER_WORDS, bannerSpots } = await import('../src/tower-banners.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('everything up there is real numbers and has a short line, with plenty in every decade', () => { for (const k of SKY_KINDS) { assert.ok(k.line.length < 90 && !/[—–]/.test(k.line), k.id); for (const s of k.make()) assert.ok(s.slice(1).every((v) => v === undefined || Number.isFinite(v)), `${k.id} ${s}`); assert.ok(solidsToGeometry(k.make()).attributes.position.count < 18000, k.id); } for (const d of [1990, 2000, 2010, 2020]) assert.ok(SKY_KINDS.filter((k) => flying(k, d)).length >= 11); });
test('a few drift by at a time, right for the decade, and each speaks once', () => { const s = new SkyOdd(3), said = []; for (let t = 0; t < 12000; t += 1) { const l = s.update(0.1, { x: 0, z: t * 0.4, h: 0 }, 1990); if (l) said.push(l); assert.ok(s.up.length <= 3 && s.up.every((u) => flying(u.kind, 1990))); assert.equal(new Set(s.up.map((u) => u.kind)).size, s.up.length); } assert.ok(said.length > 5, `${said.length}`); assert.equal(new Set(said).size, said.length); s.update(0.1, { x: 0, z: 0, h: 0 }, 2020); assert.ok(s.up.every((u) => flying(u.kind, 2020))); });
test('each DJ tells their story in order, and the radio lets them in', () => {
  for (const list of Object.values(DJS)) for (const d of list) { assert.equal(d.lines.length, 10); assert.ok(d.who.length < 29, d.who); for (const l of d.lines) assert.ok(l.length < 96 && !/[—–]/.test(l), l); }
  const talk = new DjTalk(), marv = DJS[1990][0], heard = Array.from({ length: 20 }, () => talk.next(1990)).filter((x) => x.who === marv.who).map((x) => x.line); assert.deepEqual(heard, marv.lines);
  const r = new Radio(() => 0.9), got = []; for (let t = 0; t < 1200; t += 1) { const n = r.update(1, 0, 0, 1990); if (n) got.push(n); } assert.ok(got.some((n) => n.dj) && got.some((n) => n.ad));
});
test('a highrise gets banners outside its walls', () => { const spots = bannerSpots({ pts: [[0, 0], [20, 0], [20, 12], [0, 12]] }, 40); assert.equal(spots.length, 4); for (const s of spots) assert.ok(s.x < 0 || s.x > 20 || s.z < 0 || s.z > 12, `${s.x},${s.z}`); assert.ok(TOWER_WORDS.every((w) => w.split('|').every((l) => l.length < 13))); });
