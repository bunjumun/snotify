import assert from 'node:assert/strict';
import test from 'node:test';
import { AREAS } from '../src/config.js';
import { LOCAL_FRONTS } from '../src/front-kinds.js';
import { areaOf } from '../src/order-words.js';
import { readBuildingsOf } from './front-world.js';

test('a yard that belongs to one neighborhood only stands there, and every one of them stands somewhere', () => { const seen = new Map(); for (const t of readBuildingsOf()) if (t.kind.where) { assert.ok(t.kind.where.test(areaOf((t.b.x0 + t.b.x1) / 2, (t.b.z0 + t.b.z1) / 2)), t.kind.id); seen.set(t.kind.id, (seen.get(t.kind.id) || 0) + 1); } for (const k of LOCAL_FRONTS) { assert.ok(seen.get(k.id) >= 5, `${k.id} ${seen.get(k.id)}`); assert.ok(AREAS.some((a) => k.where.test(a.name)), k.id); } });
