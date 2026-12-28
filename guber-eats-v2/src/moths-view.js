/* Draws moths.js: one cloud of points. Registered with the city builder to hear where the lamp posts are. */
import * as THREE from 'three';
import { CLEAR } from './dusk-life.js';
import { EACH, headOf, LAMPS, moth, nearest } from './moths.js';

export class MothsView {
  /** spotsOf(key): the lamp posts of a piece of town, [{x, z, h}]. */
  constructor(spotsOf) {
    Object.assign(this, { spotsOf, lamps: [], near: [], look: 0, t: 0 }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LAMPS * EACH * 3), 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.085, color: 0xfff0cf })); this.points.frustumCulled = false; this.points.visible = false;
  }
  build(key) { this.lamps = [...this.lamps, ...this.spotsOf(key)]; return null; }
  update(dt, x, z, sky) {
    this.t += dt; this.look -= dt; if (this.look <= 0) { this.look = 0.5; this.near = nearest(this.lamps, x, z).map((l) => ({ ...headOf(l), seed: Math.round(l.x + l.z) })); }
    const p = this.points, at = p.geometry.attributes.position; p.visible = this.near.length > 0 && CLEAR.test(sky); if (!p.visible) return;
    this.near.forEach((h, k) => { for (let i = 0; i < EACH; i += 1) { const m = moth(i, this.t, h.seed); at.setXYZ(k * EACH + i, h.x + m.x, h.y + m.y, h.z + m.z); } }); at.needsUpdate = true; p.geometry.setDrawRange(0, this.near.length * EACH);
  }
}
