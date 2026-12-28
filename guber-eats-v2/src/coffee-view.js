/* Draws the coffee stops near the van: a big paper cup turning over the street, with a ring where to pull up. */
import * as THREE from 'three';
import { Config } from './config.js';

const SHOW = 420, MAX = 24, CUP = [[0.62, 0.8, 1.9, 0xf6ead2, 0], [0.75, 0.82, 0.75, 0x7a4522, 0.05], [0.9, 0.9, 0.2, 0x2a1a12, 1.02], [0.72, 0.8, 0.16, 0x2a1a12, 1.18]]; // bottom and top radius, height, colour, middle: cup, sleeve, lid, lid top

export class CoffeeView {
  constructor(coffee) {
    this.coffee = coffee; this.group = new THREE.Group(); const make = (g, m) => { const q = new THREE.InstancedMesh(g, m, MAX); q.frustumCulled = false; q.count = 0; this.group.add(q); return q; };
    this.cup = CUP.map(([r0, r1, h, color, y]) => make(new THREE.CylinderGeometry(r1, r0, h, 24).translate(0, y, 0), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.7 })));
    this.ring = make(new THREE.RingGeometry(Config.coffee.radius - 1, Config.coffee.radius - 0.5, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.15, 0.75), transparent: true, opacity: 0.55, depthWrite: false }));
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0);
  }
  update(time, x, z) {
    const near = this.coffee.left > 0 ? [] : this.coffee.list.filter((s) => this.coffee.serving(s) && Math.hypot(s.x - x, s.z - z) < SHOW).slice(0, MAX);
    near.forEach((s, i) => {
      this.q.setFromAxisAngle(this.up, time * 0.9 + s.x); this.m.compose(this.p.set(s.x, 5.6 + Math.sin(time * 1.8 + s.z) * 0.2, s.z), this.q, this.s.setScalar(1.35)); for (const c of this.cup) c.setMatrixAt(i, this.m);
      this.m.compose(this.p.set(s.x, Config.curb + 0.05, s.z), this.q, this.s.setScalar(1)); this.ring.setMatrixAt(i, this.m);
    });
    for (const mesh of [...this.cup, this.ring]) { mesh.count = near.length; mesh.instanceMatrix.needsUpdate = true; }
  }
}
