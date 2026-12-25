/* Draws the baggies near the van: a clear green bag with buds in it, turning over a ring on the road. */
import * as THREE from 'three';
import { Config } from './config.js';

const SHOW = 380, MAX = 160;
const pouch = () => { const g = new THREE.BoxGeometry(1.5, 1.9, 1, 6, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), top = (y + 0.95) / 1.9; p.setZ(i, p.getZ(i) * (1.12 - top) * (1.25 - Math.abs(x) * 0.8)); } g.computeVertexNormals(); return g; };
const buds = () => { const parts = [[-0.36, -0.55, 0], [0.34, -0.52, 0], [0, -0.2, 0], [0, -0.66, 0]].map(([x, y, z], i) => new THREE.IcosahedronGeometry(0.3 - i * 0.02, 1).scale(1, 1, 0.62).toNonIndexed().translate(x, y, z)), g = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.Float32BufferAttribute(parts.flatMap((q) => [...q.attributes[k].array]), 3)); return g; };

export class BaggieView {
  constructor(list) {
    this.list = list; this.group = new THREE.Group(); const ring = new THREE.RingGeometry(1.5, 2, 32).rotateX(-Math.PI / 2);
    const make = (g, m) => { const q = new THREE.InstancedMesh(g, m, MAX); q.frustumCulled = false; q.count = 0; this.group.add(q); return q; };
    this.buds = make(buds(), new THREE.MeshStandardMaterial({ color: 0x4f9a34, emissive: 0x16400c, roughness: 0.9 }));
    this.bag = make(pouch(), new THREE.MeshStandardMaterial({ color: 0xc8ffd0, emissive: 0x2f9c46, emissiveIntensity: 0.55, roughness: 0.15, transparent: true, opacity: 0.5, depthWrite: false }));
    this.ring = make(ring, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 0.7), transparent: true, opacity: 0.3, depthWrite: false }));
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0);
  }
  /** `show` is false once the stash is full or a trip is on: nothing to pick up then. */
  update(time, x, z, show) {
    let n = 0; const near = show ? this.list.filter((b) => b.out <= 0 && Math.abs(b.x - x) < SHOW && Math.abs(b.z - z) < SHOW).slice(0, MAX) : [];
    for (const b of near) {
      const k = 0.8 + b.worth * 0.16; this.q.setFromAxisAngle(this.up, time * 1.6 + b.x); this.m.compose(this.p.set(b.x, 1.35 * k + 0.25 + Math.sin(time * 2.2 + b.z) * 0.15, b.z), this.q, this.s.setScalar(k)); this.bag.setMatrixAt(n, this.m); this.buds.setMatrixAt(n, this.m);
      this.m.compose(this.p.set(b.x, Config.curb + 0.02, b.z), this.q, this.s.setScalar(k)); this.ring.setMatrixAt(n, this.m); n += 1;
    }
    for (const mesh of [this.bag, this.buds, this.ring]) { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; }
  }
}
