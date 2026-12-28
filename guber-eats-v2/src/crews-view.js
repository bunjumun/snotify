/* Draws the group crews.js is walking: one mesh each. */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';

export class CrewsView {
  constructor() { this.group = new THREE.Group(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); this.crew = null; }
  update(crew, groundAt) {
    if (crew !== this.crew) { for (const m of [...this.group.children]) { this.group.remove(m); m.geometry.dispose(); } this.crew = crew; if (crew) for (const solids of crew.kind.people()) { const m = new THREE.Mesh(solidsToGeometry(solids), this.mat); m.castShadow = true; m.rotation.order = 'YXZ'; this.group.add(m); } }
    if (crew) this.group.children.forEach((m, i) => { const p = crew.members[i]; m.position.set(p.x, groundAt(p.x, p.z) + p.y, p.z); m.rotation.set(0, p.h, p.roll); });
  }
}
