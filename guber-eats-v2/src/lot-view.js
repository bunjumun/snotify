/* Draws lots.js: white lines and oil on the asphalt, one mesh for each piece of town, and says where the cars stand. */
import * as THREE from 'three';
import { DEEP, STALL, carsOf, stallAt, unpack } from './lots.js';

const LIFT = 0.068, LINE = 0.055, SEEN = 330, WHITE = [0.5, 0.49, 0.45], OIL = [0.016, 0.016, 0.018], OILY = 0.35, SIDES = 7;
export class LotView {
  constructor(rows) { this.packed = rows; this.meshes = []; this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
  rows(key) { return this.packed[key] ? unpack(this.packed[key]) : []; }
  cars(key) { return this.rows(key).flatMap(carsOf); }
  build(key) {
    const rows = this.rows(key); if (!rows.length) return null; const pos = [], col = [], index = [], point = (x, z, c) => { pos.push(x, LIFT, z); col.push(...c); return pos.length / 3 - 1; }, face = (a, b, c) => { const [ax, az, bx, bz, cx, cz] = [a, b, c].flatMap((i) => [pos[i * 3], pos[i * 3 + 2]]); index.push(...((bz - az) * (cx - ax) - (bx - ax) * (cz - az) > 0 ? [a, b, c] : [a, c, b])); };
    for (const r of rows) {
      const s = Math.sin(r.h), c = Math.cos(r.h), at = (u, v) => [r.x + s * u + c * v, r.z + c * u - s * v], quad = (u0, u1, v0, v1) => { const q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => point(...at(u, v), WHITE)); face(q[0], q[1], q[2]); face(q[0], q[2], q[3]); };
      for (let i = 0; i <= r.n; i++) quad(i * STALL - LINE, i * STALL + LINE, 0, r.side * DEEP); quad(-LINE, r.n * STALL + LINE, -LINE, LINE);
      for (let i = 0; i < r.n; i++) { const p = stallAt(r, i), k = Math.abs(Math.sin(p.x * 3.7 + p.z * 9.1) * 9173.3) % 1; if (k > OILY) continue; const mid = point(p.x, p.z, OIL), rim = Array.from({ length: SIDES }, (_, j) => { const a = j / SIDES * 6.283, d = 0.22 + 0.5 * (Math.abs(Math.sin(a * 2.3 + k * 60)) * 0.6 + k); return point(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, OIL); }); rim.forEach((v, j) => face(mid, v, rim[(j + 1) % SIDES])); }
    }
    const g = new THREE.BufferGeometry(), nor = new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)); for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(index); g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mat); m.receiveShadow = true; m.userData.ranges = new Map(); /* belongs to no building */ this.meshes.push(m); return m;
  }
  update(x, z) { for (const m of this.meshes) { const { center: c, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
