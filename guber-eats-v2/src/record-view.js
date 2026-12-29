/* The record stores of the decade: a big record turning over the curb and the shop's name on a board under it. */
import * as THREE from 'three';
import { litTexture, writeSign } from './signs.js';

const SEE = 380, LABELS = ['#d9694a', '#3f9fa8', '#d9b04a', '#8a5aa8'];
export class RecordView {
  constructor(stores) {
    this.stores = stores; this.group = new THREE.Group(); this.decade = null; this.made = []; this.disc = new THREE.CylinderGeometry(1.5, 1.5, 0.07, 48).rotateX(Math.PI / 2); this.mid = new THREE.CylinderGeometry(0.5, 0.5, 0.09, 32).rotateX(Math.PI / 2); this.hole = new THREE.CylinderGeometry(0.07, 0.07, 0.1, 12).rotateX(Math.PI / 2); this.groove = new THREE.TorusGeometry(1, 0.012, 4, 48); this.board = new THREE.PlaneGeometry(4.6, 0.95); this.ringShape = new THREE.RingGeometry(5.9, 6.3, 48).rotateX(-Math.PI / 2);
    this.black = new THREE.MeshStandardMaterial({ color: '#17181b', emissive: '#17181b', roughness: 0.35 }); this.gray = new THREE.MeshBasicMaterial({ color: '#4a4d54' }); this.ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.1, 1.3), transparent: true, opacity: 0.5, depthWrite: false });
  }
  /** What turns over the curb. */
  top(spin, label) { spin.add(new THREE.Mesh(this.disc, this.black), new THREE.Mesh(this.mid, label), new THREE.Mesh(this.hole, this.black)); for (const k of [0.75, 1, 1.25]) for (const z of [0.04, -0.04]) { const r = new THREE.Mesh(this.groove, this.gray); r.scale.set(k, k, 1); r.position.z = z; spin.add(r); } }
  title(s) { return s.name; }
  build(s, i) {
    const g = new THREE.Group(), spin = new THREE.Group(), label = new THREE.MeshBasicMaterial({ color: LABELS[i % LABELS.length] }); this.top(spin, label); spin.position.y = 7.1;
    const mat = litTexture(736, 152, (c) => { c.fillStyle = '#1b1c20'; c.fillRect(0, 0, 736, 152); c.strokeStyle = LABELS[i % LABELS.length]; c.lineWidth = 8; c.strokeRect(6, 6, 724, 140); writeSign(c, this.title(s), 368, 78, 92, '#f2e6cc', 680); }, 0.7), names = new THREE.Group(); for (const r of [0, Math.PI]) { const b = new THREE.Mesh(this.board, mat); b.rotation.y = r; b.position.set(0, 0, r ? -0.02 : 0.02); names.add(b); } names.position.y = 4.9; names.rotation.y = s.at.e.st.at(s.at.d).h;
    const ring = new THREE.Mesh(this.ringShape, this.ringMat); ring.position.y = 0.17; g.add(spin, names, ring); g.position.set(s.x, 0, s.z); this.group.add(g); return { s, g, spin, ring, label, mat };
  }
  clear() { for (const m of this.made) { this.group.remove(m.g); m.label.dispose(); m.mat.map?.dispose(); m.mat.dispose(); } this.made = []; }
  update(decade, x, z, time) {
    if (decade !== this.decade) { this.decade = decade; this.clear(); this.made = this.stores.open(decade).map((s, i) => this.build(s, i)); }
    for (const { s, g, spin, ring } of this.made) { g.visible = Math.hypot(s.x - x, s.z - z) < SEE; if (!g.visible) continue; spin.rotation.y = time * 0.7; ring.visible = this.stores.left.get(s.id) !== 'done'; }
  }
}
