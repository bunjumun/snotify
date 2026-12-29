/* Draws window-words.js in the windows under the shop boards: one sheet for each decade, one mesh for each piece of town. A change of decade changes the sheet, not the signs. */
import * as THREE from 'three';
import { SHOP } from './shop-spots.js';
import { HUNG, NEON, PAPER, TUBES, hungAt, isShop } from './window-words.js';

const W = 256, H = 192, COLS = 4, ROWS = 4, SEEN = 170, LIT = 1.5, DIM = 0.42, SHEETS = [['#f6ead2', '#b3202c'], ['#ffffff', '#17181b'], ['#f6d94c', '#17181b'], ['#c9e07a', '#1c2742'], ['#f3a6c2', '#2a1030'], ['#e8dcc0', '#143d33'], ['#ffffff', '#b3202c'], ['#8fd0c4', '#17181b']];
const fit = (g, t, y, size, face, wide) => { let s = size; do { g.font = face.replace('{}', s); s -= 2; } while (g.measureText(t).width > wide && s > 10); return [t, y]; };
function neon(g, words, color) {
  const rows = words.split('/'), step = rows.length > 1 ? 66 : 0; g.strokeStyle = g.shadowColor = color; g.lineWidth = 5; g.shadowBlur = 14; g.beginPath(); g.roundRect(14, 14, W - 28, H - 28, 26); g.stroke(); g.lineWidth = 3;
  rows.forEach((r, k) => { const [t, y] = fit(g, r, H / 2 + (k - (rows.length - 1) / 2) * step, rows.length > 1 ? 62 : 84, '700 {}px "Avenir Next","Arial Rounded MT Bold",Helvetica,sans-serif', W - 64); g.strokeText(t, W / 2, y); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText(t, W / 2, y); g.shadowBlur = 14; });
}
function paper(g, words, [back, ink]) {
  g.fillStyle = back; g.fillRect(12, 12, W - 24, H - 24); g.fillStyle = ink; const [big, ...rest] = words.split('/'); g.fillText(...fit(g, big, 52, 58, '900 {}px Impact,"Arial Narrow",sans-serif', W - 48).toSpliced(1, 0, W / 2)); rest.forEach((r, k) => g.fillText(...fit(g, r, 104 + k * 42, 38, '700 {}px "Marker Felt","Comic Sans MS",cursive', W - 48).toSpliced(1, 0, W / 2)));
  g.fillStyle = 'rgba(255,255,255,.7)'; for (const x of [22, W - 58]) g.fillRect(x, 6, 36, 14);
}
function sheet(decade) {
  const c = document.createElement('canvas'); c.width = W * COLS; c.height = H * ROWS; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 16; i++) { g.save(); g.translate((i % COLS) * W, Math.floor(i / COLS) * H); if (i < 8) neon(g, NEON[decade][i], TUBES[i]); else paper(g, PAPER[decade][i - 8], SHEETS[i - 8]); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class WindowSignsView {
  /** spotsOf(key): the boards of a piece of town, as shopSpots gives them. */
  constructor(spotsOf) { this.spotsOf = spotsOf; this.meshes = []; this.decade = null; this.count = 0; this.mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 }); }
  setEra(decade) { if (decade === this.decade) return; this.mat.map?.dispose(); this.decade = decade; this.mat.map = sheet(decade); this.mat.needsUpdate = true; }
  build(key) {
    const spots = this.spotsOf(key).filter((s) => isShop(s.name)); if (!spots.length) return null; const pos = [], uv = [], col = [], ranges = new Map(), back = SHOP.off - HUNG.off;
    for (const s of spots) {
      const from = ranges.get(s.id)?.[0] ?? pos.length / 3;
      for (const p of hungAt(s, this.count++)) { const n = p.neon ? p.tile : p.tile + 8, c = p.neon ? LIT : DIM, u0 = n % COLS, v0 = Math.floor(n / COLS); for (const [i, j] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { pos.push(p.x - s.n[0] * back + s.u[0] * i * HUNG.w / 2, HUNG.y + j * HUNG.h / 2, p.z - s.n[1] * back + s.u[1] * i * HUNG.w / 2); uv.push((u0 + (1 - i) / 2) / COLS, 1 - (v0 + (1 - j) / 2) / ROWS); col.push(c, c, c); } }
      ranges.set(s.id, [from, pos.length / 3 - from]);
    }
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mat); m.userData.ranges = ranges; this.meshes.push(m); return m;
  }
  update(x, z) { for (const m of this.meshes) { const { center: c, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
