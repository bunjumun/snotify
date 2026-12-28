/* Draws bumpers.js: one sheet for each decade, one mesh for the parked cars of each piece of town. */
import * as THREE from 'three';
import { PLATES, stickersOf, wears } from './bumpers.js';

const COLS = 4, ROWS = 8, W = 256, H = 96, SEEN = 60, BACK = { sedan: 2.41, suv: 2.485 }, PAPER = ['#f4ecd8', '#17181b', '#b3202c', '#27508f', '#f2c62e', '#2f6b46', '#e8683a', '#6d4a8a'], PALE = new Set(['#f4ecd8', '#f2c62e']);
const fit = (g, t, x, y, size, face) => { let s = size; do { g.font = `900 ${s}px ${face}`; s -= 2; } while (g.measureText(t).width > W - 26 && s > 9); g.fillText(t, x, y); };
function sheet(decade) {
  const c = document.createElement('canvas'); c.width = COLS * W; c.height = ROWS * H; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  [...PLATES.map((t) => ({ t, plate: true })), ...stickersOf(decade).map((t) => ({ t }))].forEach(({ t, plate }, i) => {
    const x = (i % COLS) * W, y = Math.floor(i / COLS) * H; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    if (plate) { g.fillStyle = '#f2f0e8'; g.fillRect(0, 0, W, H); g.fillStyle = decade < 2000 ? '#2d5a9a' : '#b3202c'; g.fillRect(0, 0, W, 20); g.fillStyle = '#fff'; g.font = '700 15px Georgia,serif'; g.fillText('OHIO', W / 2, 11); g.fillStyle = '#1c2742'; fit(g, t, W / 2, 58, 54, '"Courier New",monospace'); g.strokeStyle = '#8a8d91'; g.lineWidth = 5; g.strokeRect(0, 0, W, H); }
    else { const p = PAPER[(i * 3 + 1) % PAPER.length], [a, b] = t.split('/'); g.fillStyle = p; g.fillRect(0, 0, W, H); g.fillStyle = PALE.has(p) ? '#17181b' : '#fff6df'; fit(g, a, W / 2, b ? 32 : 50, 38, 'Impact,"Arial Narrow",sans-serif'); if (b) fit(g, b, W / 2, 70, 30, 'Impact,"Arial Narrow",sans-serif'); }
    g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class BumperView {
  constructor() { this.meshes = []; this.map = null; this.decade = null; this.mat = new THREE.MeshStandardMaterial({ roughness: 0.6, color: 0xa8a8a8 }); }
  setEra(decade) { if (decade === this.decade) return; this.map?.dispose(); this.decade = decade; this.mat.map = this.map = sheet(decade); this.mat.needsUpdate = true; }
  /** cars: {x, z, h, suv}. Gives the mesh, or null. */
  build(cars) {
    const pos = [], nor = [], uv = []; for (const c of cars) { const s = Math.sin(c.h), k = Math.cos(c.h), back = BACK[c.suv ? 'suv' : 'sedan'], y0 = c.suv ? 0.66 : 0.58;
      for (const w of wears(c)) { const plate = w.tile < PLATES.length, hw = plate ? 0.24 : 0.27, hh = plate ? 0.09 : 0.1, u = w.tile % COLS, v = Math.floor(w.tile / COLS); // seen from behind, right is minus x
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const px = -(a * hw + w.side), py = y0 + b * hh; pos.push(c.x + px * k - back * s, py, c.z - px * s - back * k); nor.push(-s, 0, -k); uv.push((u + (a + 1) / 2 * 0.98 + 0.01) / COLS, 1 - (v + (1 - b) / 2 * 0.98 + 0.01) / ROWS); } } }
    if (!pos.length) return null; const g = new THREE.BufferGeometry(); for (const [n, a, i] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, i)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mat); this.meshes.push(m); return m;
  }
  update(x, z) { for (const m of this.meshes) { const { center: c, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
