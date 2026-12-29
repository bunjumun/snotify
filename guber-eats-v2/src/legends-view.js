/* Draws the legends picked for this run (legends.js), from further off than other things. */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';

const SHOW = 420;
export class LegendsView {
  constructor(groundAt) { this.groundAt = groundAt; this.group = new THREE.Group(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); this.meshes = new Map(); }
  update(all, x, z) {
    for (const l of all) {
      const near = Math.hypot(l.x - x, l.z - z) < SHOW; let m = this.meshes.get(l); if (m) { m.visible = near; continue; } if (!near) continue;
      m = new THREE.Mesh(solidsToGeometry(l.kind.make()), this.mat); m.position.set(l.x, this.groundAt(l.x, l.z) || 0, l.z); m.rotation.y = l.h; m.castShadow = m.receiveShadow = true; this.meshes.set(l, m); this.group.add(m);
    }
  }
}
