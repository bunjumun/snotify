/* Sticks van-wear.js on the van. Built again only when something new gives out. */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';
import { wornBy } from './van-wear.js';

export class VanWearView {
  constructor(van) { this.van = van; this.count = -1; this.mesh = null; this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1 }); }
  /** Returns the newest repair, once, or null. */
  update(knocks, towers) {
    const worn = wornBy(knocks, towers); if (worn.length === this.count) return null; const first = this.count < 0; this.count = worn.length; if (this.mesh) { this.van.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; }
    if (!worn.length) return null; this.mesh = new THREE.Mesh(solidsToGeometry(worn.flatMap((w) => w.make())), this.mat); this.van.add(this.mesh); return first ? null : worn.at(-1);
  }
}
