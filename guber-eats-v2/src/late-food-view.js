/* A big donut, burger or slice turning over each place that is still open after the gig, with a ring where to pull up. */
import * as THREE from 'three';
import { Config } from './config.js';
import { LATE } from './late-food.js';

const mat = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.4, roughness: 0.7 }), part = (g, c) => { const m = new THREE.Mesh(g, mat(c)); m.frustumCulled = false; return m; };
const ICONS = {
  donut: () => [part(new THREE.TorusGeometry(0.85, 0.42, 14, 32), 0xc98a4a), part(new THREE.TorusGeometry(0.85, 0.4, 14, 32).translate(0, 0, 0.09), 0xf08ab4), ...Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = 0.7 + (i % 3) * 0.14; return part(new THREE.BoxGeometry(0.05, 0.18, 0.05).rotateZ(i * 1.7).translate(Math.cos(a) * r, Math.sin(a) * r, 0.5), [0xffffff, 0xffd23f, 0x4fc3d9][i % 3]); })],
  burger: () => [[1, 1.05, 0.32, -0.55, 0xd49a52], [1.08, 1.08, 0.26, -0.26, 0x5a3420], [1.2, 1.2, 0.08, -0.08, 0xf4c13d], [1.22, 1.15, 0.1, 0.02, 0x6fae4a]].map(([t, b, h, y, c]) => part(new THREE.CylinderGeometry(t, b, h, 28).translate(0, y, 0), c)).concat(part(new THREE.SphereGeometry(1.05, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.72, 1).translate(0, 0.07, 0), 0xd49a52)),
  slice: () => { const wedge = (r, d) => { const s = new THREE.Shape(); s.moveTo(0, -1.3); s.lineTo(r, 0.95); s.lineTo(-r, 0.95); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); }; return [part(wedge(0.95, 0.18), 0xf0b545), part(new THREE.CylinderGeometry(0.2, 0.2, 2.1, 14).rotateZ(Math.PI / 2).translate(0, 1.05, 0.1), 0xb8732f), ...[[0, 0.45], [-0.35, 0.6], [0.3, 0.1], [0, -0.45]].map(([x, y]) => part(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 16).rotateX(Math.PI / 2).translate(x, y, 0.09), 0xb3202c))]; },
};
export class LateFoodView {
  constructor(late) {
    this.late = late; this.group = new THREE.Group(); this.key = null; this.made = [];
    this.ring = new THREE.RingGeometry(LATE.radius - 1, LATE.radius - 0.5, 48).rotateX(-Math.PI / 2); this.glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.8, 1.1), transparent: true, opacity: 0.6, depthWrite: false });
  }
  clear() { for (const { icon } of this.made) for (const m of icon.children) { m.geometry.dispose(); m.material.dispose(); } this.group.clear(); this.made = []; }
  update(time) {
    const key = this.late.on ? this.late.list : null;
    if (key !== this.key) { this.key = key; this.clear(); for (const s of key || []) { const icon = new THREE.Group(), ring = new THREE.Mesh(this.ring, this.glow); icon.add(...ICONS[s.icon]()); icon.scale.setScalar(1.5); ring.position.set(s.x, Config.curb + 0.06, s.z); this.group.add(icon, ring); this.made.push({ s, icon }); } }
    for (const { s, icon } of this.made) { icon.position.set(s.x, 6.4 + Math.sin(time * 1.8 + s.z) * 0.2, s.z); icon.rotation.y = time * 0.9; }
  }
}
