/* Draws the big item being delivered (haul.js) on the ride: strapped to the roof, or on a trailer that follows. */
import * as THREE from 'three';
import { BED, MOUNTS, bigOf, drag, placeOf, strapped, trailer } from './haul.js';
import { solidsToGeometry } from './locals-view.js';

const REACH = 1.9;
export class HaulView {
  /** ride: its id. group: its model. top: the height of the roof, for rides that do not say. */
  constructor(ride, group, top) { this.ride = ride; this.at = { y: top, ...MOUNTS[ride] }; this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }); this.hitch = new THREE.Group(); group.add(this.hitch); this.item = null; this.heading = null; this.where = null; }
  /** item: what the order says, or null. Returns where a new big item went: 'roof', 'trailer' or 'inside', else null. */
  update(dt, car, item) {
    const big = bigOf(item), fresh = (big?.item || null) !== this.item; if (fresh) this.show(big);
    if (this.where === 'trailer') { this.heading = drag(this.heading ?? car.h, car, REACH, dt); this.hitch.rotation.y = this.heading - car.h; } else this.heading = null;
    return fresh && big ? this.where : null;
  }
  show(big) {
    for (const m of [...this.hitch.children]) { m.geometry.dispose(); this.hitch.remove(m); } this.item = big?.item || null; this.where = big ? placeOf(big, this.ride) : null; this.hitch.rotation.y = 0; if (!big || this.where === 'inside') return;
    const add = (solids, y, z) => { const m = new THREE.Mesh(solidsToGeometry(solids), this.mat); m.position.set(0, y, z); m.castShadow = true; this.hitch.add(m); }, T = this.at.tow;
    if (T) { this.hitch.position.set(0, 0, T.z); add(trailer(REACH, T.y), 0, -REACH); add(strapped(big), BED, -REACH); } else { this.hitch.position.set(0, 0, 0); add(strapped(big), this.at.y, this.at.z); }
  }
}
