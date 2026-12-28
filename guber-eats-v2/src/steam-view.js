/* Draws steam.js: soft dots, all in one draw call. */
import * as THREE from 'three';
import { PUFFS, VENTS, nearest, puff, ventsOf } from './steam.js';

const LOOK = 0.8, SIZE = 2.6, THICK = 0.24, TINT = [0.95, 0.86, 0.84];
function soft() { const n = 64, a = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const r = Math.hypot(i % n - 31.5, Math.floor(i / n) - 31.5) / 31.5, k = Math.max(0, 1 - r); a.set([255, 255, 255, Math.round(255 * k * k * (3 - 2 * k))], i * 4); } const t = new THREE.DataTexture(a, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export class SteamView {
  constructor(streets, groundAt) { this.vents = ventsOf(streets); this.groundAt = groundAt; this.t = 0; this.look = 0; this.near = []; const g = new THREE.BufferGeometry(), n = VENTS * PUFFS; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); this.points = new THREE.Points(g, new THREE.PointsMaterial({ size: SIZE, map: soft(), vertexColors: true, transparent: true, depthWrite: false })); this.points.frustumCulled = false; this.points.visible = false; }
  update(dt, x, z, sky) {
    this.t += dt; this.look -= dt; if (this.look <= 0) { this.look = LOOK; this.near = nearest(this.vents, x, z, sky); } this.points.visible = this.near.length > 0; if (!this.near.length) return; const { position, color } = this.points.geometry.attributes;
    for (let i = 0; i < VENTS; i++) { const v = this.near[i], y = v ? this.groundAt(v.x, v.z) || 0 : -40; for (let k = 0; k < PUFFS; k++) { const n = i * PUFFS + k; if (!v) { color.setXYZW(n, 0, 0, 0, 0); continue; } const p = puff(v, k, this.t); position.setXYZ(n, p.x, y + p.y, p.z); color.setXYZW(n, ...TINT, p.thick * THICK); } } position.needsUpdate = color.needsUpdate = true;
  }
}
