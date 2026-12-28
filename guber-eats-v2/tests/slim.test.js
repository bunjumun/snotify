import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';

const THREE = await import('three'), { packNormals, slim } = await import('../src/slim.js');
const mesh = (n) => { const g = new THREE.SphereGeometry(1, n, n).toNonIndexed(); return new THREE.Mesh(g, new THREE.MeshBasicMaterial()); };
test('directions survive in a third of the room', () => { const m = mesh(20), was = m.geometry.attributes.normal.array.slice(), now = packNormals(was); assert.equal(now.byteLength * 3, was.byteLength); for (let i = 0; i < was.length / 3; i++) for (const k of [0, 1, 2]) assert.ok(Math.abs(now[i * 4 + k] / 127 - was[i * 3 + k]) < 0.005); });
test('positions stay, the rest goes once it is uploaded', () => { const m = slim(mesh(20)), a = m.geometry.attributes; assert.ok(a.normal.normalized && a.normal.itemSize === 4); for (const k of ['normal', 'uv']) { a[k].onUploadCallback(); assert.equal(a[k].array, null); } a.position.onUploadCallback(); assert.ok(a.position.array.length > 0); assert.ok(m.geometry.boundingSphere); });
test('small and shared shapes are left alone', () => { const s = mesh(4), i = new THREE.InstancedMesh(mesh(20).geometry, new THREE.MeshBasicMaterial(), 2); slim(s); slim(i); assert.equal(s.geometry.attributes.normal.itemSize, 3); assert.equal(i.geometry.attributes.normal.itemSize, 3); });
test('a slimmed building can still fall, and the tile keeps its buffers', async () => {
  const { fallingShape, letGo } = await import('../src/gentrify-view.js'), g = slim(mesh(20)).geometry; for (const k of ['normal', 'uv']) g.attributes[k].onUploadCallback();
  const old = fallingShape(g, 30, 60); assert.deepEqual([old.drawRange.start, old.drawRange.count], [30, 60]); assert.notEqual(old.attributes.position, g.attributes.position); g.attributes.position.array.fill(0); assert.ok(old.attributes.position.array.some((v) => v)); assert.equal(old.attributes.normal, g.attributes.normal);
  let held = null; old.addEventListener('dispose', () => { held = Object.keys(old.attributes); }); letGo(old); assert.deepEqual(held, ['position']); assert.ok(g.attributes.normal);
});
