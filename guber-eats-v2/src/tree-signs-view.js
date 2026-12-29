/* Draws tree-signs.js: one painted sheet for each decade, one mesh for each piece of town. A change of decade changes the sheet, not the nails. */
import * as THREE from 'three';
import { COLS, ROWS, signOn, signsOf } from './tree-signs.js';
import { mulberry32 } from './util.js';

const W = 256, H = 192, SEEN = 120, ROOTS = 0.1, WOODS = ['#c69a64', '#b98850', '#e9e2cf', '#d8c49a', '#7a5a3a', '#f0ece0'], PAINTS = ['#1a1512', '#9c1f22', '#1f3f7a', '#1a1512', '#f2ead6', '#2c5a34'];
function board(g, x, y, text, i, rng) {
  const k = i % WOODS.length, lines = text.split('/'); g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.translate(x, y); g.fillStyle = WOODS[k]; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(60,35,15,.16)'; for (let n = 0; n < 9; n += 1) g.fillRect(0, rng() * H, W, 1 + rng() * 3); g.fillStyle = PAINTS[k];
  const step = Math.min(66, 160 / lines.length); lines.forEach((t, n) => { let s = Math.min(64, step * 0.95); do { g.font = `800 ${s}px "Marker Felt","Chalkboard SE","Comic Sans MS",cursive`; s -= 2; } while (g.measureText(t).width > W - 26 && s > 12); g.save(); g.translate(W / 2 + (rng() - 0.5) * 8, H / 2 + (n - (lines.length - 1) / 2) * step); g.rotate((rng() - 0.5) * 0.07); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); });
  if (rng() < 0.4) { const dx = W * (0.2 + rng() * 0.6); g.fillRect(dx, H * 0.86, 3, 10 + rng() * 18); } g.fillStyle = '#55504a'; for (const [nx, ny] of [[W / 2 - 8, 12], [W / 2 + 6, H - 12]]) { g.beginPath(); g.arc(nx, ny, 4, 0, 7); g.fill(); } g.restore();
}
function sheet(decade) { const c = document.createElement('canvas'); c.width = COLS * W; c.height = ROWS * H; const g = c.getContext('2d'), rng = mulberry32(decade + 5); signsOf(decade).forEach((t, i) => board(g, (i % COLS) * W, Math.floor(i / COLS) * H, t, i, rng)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export class TreeSignsView {
  /** street(x, z): the nearest one. */
  constructor(street) { this.street = street; this.group = new THREE.Group(); this.decade = null; this.mat = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.1 }); }
  setEra(decade) { if (decade === this.decade) return; this.mat.map?.dispose(); this.decade = decade; this.mat.map = this.mat.emissiveMap = sheet(decade); this.mat.needsUpdate = true; }
  /** trees: a piece of town's, as treeSpots gives them. */
  plant(trees) {
    const pos = [], nor = [], uv = [];
    for (const t of trees) {
      const s = signOn(t.x, t.z, this.street(t.x, t.z)); if (!s) continue; const w = s.wide, h = w * H / W, S = Math.sin(s.h), C = Math.cos(s.h), out = 0.21 * (t.s || 1) + 0.03, u = s.tile % COLS, v = Math.floor(s.tile / COLS), ct = Math.cos(s.tilt), st = Math.sin(s.tilt);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const px = (a * w * ct - b * h * st) / 2, py = (a * w * st + b * h * ct) / 2; pos.push(t.x + C * px + S * out, ROOTS + s.y + py, t.z - S * px + C * out); nor.push(S, 0, C); uv.push((u + 0.01 + (a + 1) * 0.49) / COLS, 1 - (v + 0.01 + (1 - b) * 0.49) / ROWS); }
    }
    if (!pos.length) return; const g = new THREE.BufferGeometry(); for (const [k, l, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, n)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mat); m.receiveShadow = true; this.group.add(m);
  }
  update(x, z) { for (const m of this.group.children) { const { center: c, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
