import assert from 'node:assert/strict';
import test from 'node:test';
import { LINES, REMEMBER, Remember } from '../src/remember.js';
import { THEN, nameIn } from '../src/then-names.js';
const board = { x: 0, z: 0, name: 'Condado Tacos', salt: 3 }, car = { x: 5, z: 0, speed: 0 };
const stand = (r, decade, boards = [board], c = car) => { for (let t = 0; t < 200; t += 0.5) { const s = r.update(0.5, c, decade, () => boards); if (s) return s; } return null; };
test('somebody says what it was, once, in the decade it changed', () => { const r = new Remember(() => 0), s = stand(r, 2010); assert.ok(s.line.includes(nameIn(board.name, 2000, 3))); assert.ok(!/[{}]/.test(s.line)); assert.equal(stand(r, 2010), null); });
test('nothing is said in the first decade, at speed, or where nothing changed', () => { assert.equal(stand(new Remember(() => 0), 1990), null); assert.equal(stand(new Remember(() => 0), 2010, [board], { ...car, speed: 20 }), null); assert.equal(stand(new Remember(() => 0), 2010, [{ ...board, name: "Dick's Den" }]), null); });
test('every line fits with the longest signs', () => { const long = Object.values(THEN).flatMap((k) => Object.values(k).flat()).sort((a, b) => b.length - a.length)[0]; for (const l of LINES) { assert.ok(l.includes('{old}')); assert.ok(l.replaceAll('{old}', long).replaceAll('{now}', long).length < 120, l); assert.ok(!/[—–]/.test(l)); } assert.ok(REMEMBER.gap > 30); });
