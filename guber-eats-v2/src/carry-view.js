/* Loading in: while the van stands in the ring at the gig, the band walks from it to the door with the gear you found. */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';
import { SHAPES } from './load-in-view.js';

export const CARRY = { time: 4.5, each: 0.62, apart: 0.19, start: 2.3, hands: [[0, 0.72, 0.5], [0, 0.72, -0.5]] };
/** Who carries what: gear dealt out one at a time, so three people never leave with one empty. */
export const loads = (mates, gear) => mates.map((m, i) => ({ who: m, what: gear.filter((_, n) => n % mates.length === i) }));
/** How far along the walk number i is, 0 to 1, when the whole thing is k along. */
export const along = (k, i) => Math.min(1, Math.max(0, (k - i * CARRY.apart) / CARRY.each));
export class CarryView {
  constructor(groundAt) { this.groundAt = groundAt; this.group = new THREE.Group(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }); this.made = []; this.meshes = new Map(); }
  mesh(id) { if (!this.meshes.has(id)) this.meshes.set(id, solidsToGeometry(SHAPES[id]())); const m = new THREE.Mesh(this.meshes.get(id), this.mat); m.castShadow = true; return m; }
  build(mates, gear) { this.made = loads(mates, gear).map(({ who, what }) => { const g = new THREE.Group(); g.add(this.mesh(who)); what.forEach((id, n) => { const m = this.mesh(id), [x, y, z] = CARRY.hands[n % 2]; m.scale.setScalar(0.72); m.position.set(x, y, z); g.add(m); }); this.group.add(g); return g; }); }
  /** k: how much of the load-in is done, 0 when there is none. door: {x, z}. */
  update(k, car, door, mates, gear) {
    if (!(k > 0) || !door) { if (this.made.length) { this.group.clear(); this.made = []; } return; } if (!this.made.length) this.build(mates, gear);
    const L = Math.hypot(door.x - car.x, door.z - car.z) || 1, ux = (door.x - car.x) / L, uz = (door.z - car.z) / L, len = Math.max(0.5, L - CARRY.start - 0.6);
    this.made.forEach((g, i) => { const a = along(k, i), d = CARRY.start + a * len, side = (i - 1) * 0.35, x = car.x + ux * d + uz * side, z = car.z + uz * d - ux * side, step = a * len * 2.6; g.visible = a > 0 && a < 1; g.position.set(x, (this.groundAt(x, z) || 0) + Math.abs(Math.sin(step)) * 0.07, z); g.rotation.set(0, Math.atan2(ux, uz), Math.sin(step) * 0.06); });
  }
}
