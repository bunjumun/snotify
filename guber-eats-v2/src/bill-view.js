/* Six posters for tonight's show, wheatpasted on the wall beside the venue's door. Drawn again when the venue, the decade or the size of the crowd changes. */
import * as THREE from 'three';
import { BILL, HEADLINER, billFor, stripFor } from './bill-words.js';
import { litTexture, writeSign } from './signs.js';

const W = 1.05, H = 1.5, COLS = 3, SEE = 260, PX = 256, PY = 366, PAPERS = [['#f2c230', '#17120f'], ['#f7efe0', '#a81f2d'], ['#17181b', '#f29a3a']];
export const SIZE = { w: W * COLS + 0.3, h: H * 2 + 0.1, y: 1.95, out: 0.05 };
/** Middle of the posters: along the wall from the door, the first place with wall behind all of it and nothing in front. s: {x, z, nx, nz}. solid(x, z): is that inside a building? */
export function wallSpace(s, solid) {
  for (const a of [3.4, -3.4, 5, -5, 7, -7]) { const at = (u, out) => [s.x + s.nz * u + s.nx * out, s.z - s.nx * u + s.nz * out], us = [-1, -0.5, 0, 0.5, 1].map((k) => a + k * SIZE.w / 2); if (us.every((u) => solid(...at(u, -0.35)) && !solid(...at(u, 0.4)))) { const [x, z] = at(a, SIZE.out); return { x, z, h: Math.atan2(s.nx, s.nz) }; } }
  return null;
}
function poster(g, x, y, [paper, ink], venue, decade, k) {
  const names = billFor(decade), B = BILL[decade], mid = x + PX / 2, max = PX - 26; g.save(); g.beginPath(); g.rect(x, y, PX, PY); g.clip(); g.fillStyle = paper; g.fillRect(x, y, PX, PY); g.fillStyle = ink; g.fillRect(x, y, PX, 44); writeSign(g, 'TONIGHT', mid, y + 24, 30, paper, max); writeSign(g, HEADLINER, mid, y + 82, 62, ink, max);
  g.save(); g.translate(mid, y + 140); g.fillStyle = ink; for (let i = 0; i < 16; i += 1) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(10, -4); g.lineTo(32 + (i % 2) * 12, 0); g.lineTo(10, 4); g.fill(); } g.restore();
  names.forEach((n, i) => writeSign(g, `${i === 0 ? 'with ' : 'and '}${n}`, mid, y + 200 + i * 23, 20, ink, max)); writeSign(g, venue, mid, y + 304, 25, ink, max); writeSign(g, B.price, mid, y + 329, 18, ink, max); writeSign(g, B.small, mid, y + 350, 13, ink, max); g.fillStyle = `rgba(20,15,10,${0.03 + (k % 3) * 0.03})`; g.fillRect(x, y, PX, PY); g.restore();
}
export class BillView {
  constructor(query) { this.query = query; this.group = new THREE.Group(); this.key = ''; this.mesh = null; this.at = null; this.geo = new THREE.PlaneGeometry(SIZE.w, SIZE.h); }
  /** target: where the big arrow points. front(venue): its wall spot, once that street has loaded. n: how many are coming. */
  update(target, decade, n, front, x, z) {
    const near = target?.kind === 'gig' && Math.hypot(target.x - x, target.z - z) < SEE, v = near ? target.place.venue : null, s = v && front(v), key = s ? `${v.id},${decade},${stripFor(n)}` : ''; if (key === this.key) return; this.key = key; this.clear(); if (!s) return;
    this.at = wallSpace(s, (X, Z) => !!this.query.pointInBuilding(X, Z, 1.5, 0)); if (!this.at) return;
    const w = PX * COLS + 72, h = PY * 2 + 24, mat = litTexture(w, h, (g) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 6; i += 1) poster(g, 18 + (i % COLS) * (PX + 18), 6 + Math.floor(i / COLS) * (PY + 12), PAPERS[(i + Math.floor(i / COLS)) % PAPERS.length], v.name, decade, i); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.09); g.fillStyle = '#f7efe0'; g.fillRect(-w * 0.44, -34, w * 0.88, 68); g.strokeStyle = '#a81f2d'; g.lineWidth = 5; g.strokeRect(-w * 0.44 + 6, -28, w * 0.88 - 12, 56); writeSign(g, stripFor(n), 0, 3, 48, '#a81f2d', w * 0.8); g.restore(); }, 0.22);
    mat.transparent = true; mat.polygonOffset = true; mat.polygonOffsetFactor = -2; this.mesh = new THREE.Mesh(this.geo, mat); this.mesh.position.set(this.at.x, (this.query.groundAt(this.at.x, this.at.z) || 0) + SIZE.y, this.at.z); this.mesh.rotation.y = this.at.h; this.group.add(this.mesh);
  }
  clear() { if (!this.mesh) return; this.group.remove(this.mesh); this.mesh.material.map?.dispose(); this.mesh.material.dispose(); this.mesh = this.at = null; }
}
