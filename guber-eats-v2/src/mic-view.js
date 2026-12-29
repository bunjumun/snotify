/* The open mics of the decade: a big microphone turning over the curb, the room's name on a board, and notes in the air while you play. */
import * as THREE from 'three';
import { RecordView } from './record-view.js';
const STEEL = new THREE.MeshStandardMaterial({ color: '#8d949b', roughness: 0.35, metalness: 0.4 }), GRILLE = new THREE.MeshStandardMaterial({ color: '#4a4d54', roughness: 0.6 }), BAND = new THREE.MeshBasicMaterial({ color: '#d9b04a' });
export class MicView extends RecordView {
  constructor(mics) { super(mics); this.head = new THREE.SphereGeometry(0.85, 24, 16); this.stem = new THREE.CylinderGeometry(0.52, 0.32, 2.3, 24); this.band = new THREE.CylinderGeometry(0.88, 0.88, 0.16, 24); }
  top(spin) { const tilt = new THREE.Group(); for (const [g, m, y] of [[this.head, GRILLE, 0.95], [this.band, BAND, 0.85], [this.stem, STEEL, -0.45]]) { const p = new THREE.Mesh(g, m); p.position.y = y; tilt.add(p); } tilt.rotation.z = 0.5; spin.add(tilt); }
  title(s) { return `${s.name} open mic`; }
  update(decade, x, z, time) { super.update(decade, x, z, time); for (const { s, spin } of this.made) spin.position.y = 7.1 + (this.stores.on === s ? Math.abs(Math.sin(time * 6)) * 0.5 : 0); }
}
