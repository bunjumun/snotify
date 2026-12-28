import assert from 'node:assert/strict';
import test from 'node:test';
import { pieces } from './world.js';
import { TREE_THINGS, inTree } from '../src/tree-things.js';
import { pairs } from '../src/util.js';

const trees = [...pieces.values()].flatMap((p) => pairs(p.trees));
test('about one tree in twelve has something in it, and every thing is somewhere', () => { const got = trees.map(([x, z]) => inTree(x, z, 2020)).filter(Boolean); assert.ok(got.length > trees.length * 0.06 && got.length < trees.length * 0.11, `${got.length} of ${trees.length}`); for (const t of TREE_THINGS) assert.ok(got.filter((g) => g === t).length > 40, t.id); });
test('no yarn on a trunk in the 1990s', () => { assert.ok(!trees.some(([x, z]) => ['yarnbomb', 'drone', 'forsale'].includes(inTree(x, z, 1990)?.id))); });
test('nothing hangs through the pavement or above the crown', () => { for (const s of [0.75, 1, 1.4]) for (const t of TREE_THINGS) for (const p of t.make(s)) assert.ok(p[2] > 0.1 && p[2] < 6.5 * s, `${t.id} ${p[2]}`); });
