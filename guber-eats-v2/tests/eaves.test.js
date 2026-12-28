import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { EAVES, hangs, onEave } = await import('../src/eaves.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('everything on a porch edge is real numbers, stays on the porch and is not too many faces', () => { for (const k of EAVES) for (const w of [3.2, 5, 9]) { const l = k.make(w, 0.4); for (const s of l) assert.ok(Array.isArray(s) && s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && Math.abs(s[1]) < w / 2 + 0.3 && s[2] > 0 && s[2] < 3.6, `${k.id} ${w} ${s}`); assert.ok(solidsToGeometry(l).attributes.position.count < 20000, `${k.id} ${w}`); } assert.equal(new Set(EAVES.map((k) => k.id)).size, EAVES.length); });
test('one wide porch in four, the same each time, and only things of the decade', () => { let n = 0; const seen = new Set(); for (let i = 0; i < 4000; i += 1) { const p = { x: i * 7.3, z: i * -3.1, w: 6 }; if (!hangs(p)) continue; n += 1; for (const d of [1990, 2000, 2010, 2020]) { const { kind } = onEave(p, d); assert.equal(kind, onEave(p, d).kind); assert.ok((kind.from ?? 0) <= d + 9 && (kind.to ?? 9999) >= d); seen.add(kind.id); } } assert.ok(n > 900 && n < 1250, `${n}`); assert.equal(seen.size, EAVES.length); assert.ok(!hangs({ x: 1, z: 1, w: 2 })); });
