/* Draws the sidewalk's small things: one mesh for every block of them, built when the van comes near, plus whatever is flying through the air and the water from broken hydrants. */
import * as THREE from 'three';
import { slim } from './slim.js';
import { solidsToGeometry } from './locals-view.js';
import { CELL, around } from './street-props.js';

const SHOW = 240, DROP = 420, FLYING = 14, SPRAY = 220, JET = 14, GRAVITY = 14;

const DOWN = -6; // what lies on the freeway is looked up from down there, or it would stand on the bridge above it
export class StreetPropsView {
  constructor(props, groundAt) {
    this.props = props; this.groundAt = groundAt; this.group = new THREE.Group(); this.blocks = new Map(); this.shapes = new Map(); this.flying = []; this.jets = []; this.look = 0; this.decade = null; this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
    this.water = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 5, 4), new THREE.MeshBasicMaterial({ color: 0xbfe0ee, transparent: true, opacity: 0.75 }), SPRAY); this.water.count = 0; this.water.frustumCulled = false; this.group.add(this.water);
  }
  shape(kind) { if (!this.shapes.has(kind.id)) this.shapes.set(kind.id, solidsToGeometry(kind.make())); return this.shapes.get(kind.id); }
  /** Everything of one block in one mesh. from: where each piece's corners begin, so a fallen one can be taken out. */
  build(key, items) {
    const here = items.filter((i) => around(i.kind, this.decade)); if (!here.length) { this.blocks.set(key, { mesh: null, from: new Map() }); return; }
    const total = here.reduce((n, i) => n + this.shape(i.kind).attributes.position.count, 0) * 3, pos = new Float32Array(total), nor = new Float32Array(total), col = new Float32Array(total), from = new Map(); let o = 0;
    for (const it of here) {
      const g = this.shape(it.kind), P = g.attributes.position.array, N = g.attributes.normal.array, s = Math.sin(it.h), c = Math.cos(it.h), y = this.groundAt(it.x, it.z, it.kind.low ? DOWN : 0); from.set(it, [o, P.length]); col.set(g.attributes.color.array, o);
      for (let i = 0; i < P.length; i += 3) { pos[o + i] = it.x + P[i] * c + P[i + 2] * s; pos[o + i + 1] = y + P[i + 1]; pos[o + i + 2] = it.z - P[i] * s + P[i + 2] * c; nor[o + i] = N[i] * c + N[i + 2] * s; nor[o + i + 1] = N[i + 1]; nor[o + i + 2] = N[i + 2] * c - N[i] * s; } o += P.length;
    }
    const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.BufferAttribute(v, 3)); g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, this.mat); mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; this.group.add(slim(mesh)); this.blocks.set(key, { mesh, from, gone: new Map() }); for (const it of here) if (it.down) this.take(it, key);
  }
  drop(key) { const b = this.blocks.get(key); if (b.mesh) { this.group.remove(b.mesh); b.mesh.geometry.dispose(); } this.blocks.delete(key); }
  /** Lift a piece out of its block, or put it back. */
  take(it, key, out = true) {
    const b = this.blocks.get(key), at = b?.from.get(it); if (!at) return; const a = b.mesh.geometry.attributes.position, [o, n] = at;
    if (out && !b.gone.has(it)) { b.gone.set(it, a.array.slice(o, o + n)); a.array.fill(0, o, o + n); for (let i = o; i < o + n; i += 3) { a.array[i] = it.x; a.array[i + 2] = it.z; a.array[i + 1] = -3; } } else if (!out && b.gone.has(it)) { a.array.set(b.gone.get(it), o); b.gone.delete(it); }
    a.addUpdateRange(o, n); a.needsUpdate = true;
  }
  keyOf(it) { return `${Math.floor(it.x / CELL)},${Math.floor(it.z / CELL)}`; }
  /** The van hit it: off it goes. */
  fling(it, car) {
    this.take(it, this.keyOf(it)); const m = new THREE.Mesh(this.shape(it.kind), this.mat); m.position.set(it.x, this.groundAt(it.x, it.z, it.kind.low ? DOWN : 0), it.z); m.rotation.y = it.h; m.castShadow = true; this.group.add(m); const v = Math.hypot(car.vx, car.vz), side = Math.sign((it.x - car.x) * car.vz - (it.z - car.z) * car.vx) || 1;
    this.flying.push({ m, x: car.vx * 1.05 + car.vz * 0.22 * side, y: 3 + v * 0.22, z: car.vz * 1.05 - car.vx * 0.22 * side, spin: 3 + v * 0.25, t: 0 }); if (this.flying.length > FLYING) this.group.remove(this.flying.shift().m);
    if (it.kind.id === 'hydrant') { this.jets.push({ x: it.x, z: it.z, t: 0 }); if (this.jets.length > 2) this.jets.shift(); }
  }
  update(dt, x, z, decade) {
    if (decade !== this.decade) { this.decade = decade; for (const k of [...this.blocks.keys()]) this.drop(k); this.look = 0; }
    for (const f of this.flying) { f.t += dt; const p = f.m.position, floor = this.groundAt(p.x, p.z, p.y) + 0.15; f.y -= GRAVITY * dt; p.x += f.x * dt; p.y += f.y * dt; p.z += f.z * dt; if (p.y < floor && f.y < 0) { p.y = floor; f.y *= -0.35; f.x *= 0.6; f.z *= 0.6; f.spin *= 0.5; } f.m.rotation.x += f.spin * dt; f.m.rotation.z += f.spin * 0.6 * dt; if (f.t > 5) this.group.remove(f.m); }
    if (this.flying.some((f) => f.t > 5)) this.flying = this.flying.filter((f) => f.t <= 5); this.spray(dt);
    this.look -= dt; if (this.look > 0) return; this.look = 0.2; const due = [], C = CELL, i0 = Math.floor(x / C), j0 = Math.floor(z / C);
    for (let i = i0 - 2; i <= i0 + 2; i++) for (let j = j0 - 2; j <= j0 + 2; j++) { const key = `${i},${j}`, items = this.props.cells.get(key); if (!items || this.blocks.has(key)) continue; const d = Math.hypot((i + 0.5) * C - x, (j + 0.5) * C - z); if (d < SHOW + C / 2) due.push([d, key, items]); }
    if (due.length) { const [, key, items] = due.sort((a, b) => a[0] - b[0])[0]; this.build(key, items); }
    for (const [key, b] of this.blocks) { const [i, j] = key.split(',').map(Number), d = Math.hypot((i + 0.5) * C - x, (j + 0.5) * C - z); if (d > DROP) { this.drop(key); continue; } if (!b.mesh) continue; b.mesh.visible = d < SHOW + C / 2; for (const it of [...b.gone.keys()]) if (!it.down) this.take(it, key, false); }
  }
  /** Water: drops that go up from each broken hydrant and fall round it, worked out from the clock alone. */
  spray(dt) {
    const w = this.water; if (!this.jets.length) { w.count = 0; return; } for (const j of this.jets) j.t += dt; this.jets = this.jets.filter((j) => j.t < JET); const M = new THREE.Matrix4(), each = Math.floor(SPRAY / Math.max(1, this.jets.length)); let n = 0;
    for (const j of this.jets) for (let i = 0; i < each; i++) { const t = (j.t * 0.9 + i / each * 1.6) % 1.6, a = i * 2.4, power = Math.min(1, (JET - j.t) / 3), up = (9.5 + (i % 5) * 0.5) * power, out = 0.5 + (i % 7) * 0.22, s = 0.8 + (i % 3) * 0.6; M.makeScale(s, s * 1.6, s).setPosition(j.x + Math.cos(a) * out * t, Math.max(0.1, up * t - 7 * t * t), j.z + Math.sin(a) * out * t); w.setMatrixAt(n++, M); }
    w.count = n; w.instanceMatrix.needsUpdate = true;
  }
}
