import assert from 'node:assert/strict';
import test from 'node:test';
import { JOBS } from '../src/job-list.js';
import { around, unpack } from '../src/street-props.js';
import { JOB_KINDS } from '../src/job-kinds.js';

test('more plywood goes up every decade, and each wall belongs to one of them', () => { const n = ['ply90', 'ply00', 'ply10', 'ply20'].map((k) => unpack(JOBS[k]).length); for (let i = 1; i < 4; i++) assert.ok(n[i] > n[i - 1], `${n}`); for (const d of [1990, 2000, 2010, 2020]) assert.equal(JOB_KINDS.filter((k) => k.id.startsWith('ply') && around(k, d)).length, 1); });
test('a wall is at least three panels long', () => { const all = ['ply90', 'ply00', 'ply10', 'ply20', 'jobscaf', 'jobscafman'].flatMap((k) => unpack(JOBS[k])); for (const p of all) assert.ok(all.some((o) => o !== p && Math.hypot(o.x - p.x, o.z - p.z) < 2.9), `${p.x},${p.z}`); });
