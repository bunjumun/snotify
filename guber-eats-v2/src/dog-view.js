/* The dog from dog.js: brown, big ears, legs that run. */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';
import { ball, box, cyl } from './local-shapes.js';

const FUR = 0xa06a3c, DARK = 0x4a3020, PALE = 0xe8d8bc, Q = Math.PI / 2;
const BODY = [cyl(0, 0.5, 0, 0.17, 0.2, 0.75, FUR, Q), ball(0, 0.52, 0.36, 0.21, 1, FUR), ball(0, 0.5, 0.42, 0.15, 1, PALE), ball(0, 0.82, 0.52, 0.16, 1, FUR), box(0, 0.77, 0.7, 0.13, 0.12, 0.2, PALE), ball(0, 0.81, 0.81, 0.04, 1, 0x17171a), ...[-0.15, 0.15].map((x) => box(x, 0.83, 0.48, 0.05, 0.22, 0.13, DARK, 0, 0, x * 2)), ...[-0.07, 0.07].map((x) => ball(x, 0.88, 0.65, 0.025, 1, 0x17171a)), box(0, 0.68, 0.74, 0.06, 0.03, 0.14, 0xe0708a, 0.5), cyl(0, 0.66, 0.46, 0.17, 0.17, 0.05, 0xb3202c, 0.6), cyl(0, 0.68, -0.48, 0.03, 0.05, 0.42, FUR, -0.6)];
export class DogView {
  constructor() { this.group = new THREE.Group(); this.group.visible = false; const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), add = (solids, x, y, z) => { const m = new THREE.Mesh(solidsToGeometry(solids), mat); m.position.set(x, y, z); m.castShadow = true; this.group.add(m); return m; }; add(BODY, 0, 0, 0); this.legs = [[-0.11, 0.28], [0.11, 0.28], [-0.11, -0.28], [0.11, -0.28]].map(([x, z]) => add([cyl(0, -0.2, 0, 0.045, 0.035, 0.42, FUR)], x, 0.42, z)); }
  update(dog, y) {
    this.group.visible = dog.state !== 'home'; if (!this.group.visible) return; const run = dog.state === 'run', bob = run ? Math.abs(Math.sin(dog.step)) * 0.12 : 0; this.group.position.set(dog.x, y + bob, dog.z); this.group.rotation.set(run ? Math.sin(dog.step) * 0.08 : -0.4, dog.h, 0, 'YXZ');
    this.legs.forEach((l, i) => { l.rotation.x = run ? Math.sin(dog.step + (i > 1 ? 2.4 : 0) + (i % 2) * 0.5) * 0.9 : i > 1 ? 1.2 : 0.4; });
  }
}
