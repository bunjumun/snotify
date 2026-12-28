/* Ghost signs: old painted ads high on brick walls. One sheet for all of town; every decade a little more of the paint is gone. */
import * as THREE from 'three';
import { FlyerView } from './flyers-view.js';
import { onWall } from './flyer-spots.js';
import { FLAKED, GHOSTS } from './ghost-words.js';
import { mulberry32 } from './util.js';

const COLS = 4, ROWS = 6, W = 640, H = 320, SEEN = 330, OUT = 0.06, HIGHEST = 13, UNDER_ROOF = 1.1;
export const SIGN = { w: 7.4, h: 3.7 };
const GROUND = ['#6f7f86', '#8a4a3a', '#d8c9a4', '#3f5a4a', '#b98a3a', '#4a4a52'], INK = ['#f0e6cc', '#f0e0bc', '#6a2a22', '#efe3c4', '#2c2620', '#e8d9b0'], FACE = ['900 {}px Georgia,"Times New Roman",serif', '900 {}px Impact,"Arial Narrow",sans-serif', 'italic 900 {}px Georgia,serif'];
function paint(g, x, y, text, i) {
  const lines = text.split('/'), k = (i * 5 + (i >> 2)) % 6, small = lines.pop(), face = FACE[i % 3], big = 188 / lines.length; g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.translate(x, y); g.fillStyle = GROUND[k]; g.fillRect(6, 6, W - 12, H - 12); g.strokeStyle = g.fillStyle = INK[k]; g.lineWidth = 8; g.strokeRect(20, 20, W - 40, H - 40); g.textAlign = 'center'; g.textBaseline = 'middle';
  const put = (t, cy, size, f) => { let s = size; do { g.font = f.replace('{}', s); s -= 3; } while (g.measureText(t).width > W - 84 && s > 16); g.fillText(t, W / 2, cy); }; lines.forEach((t, n) => put(t, 38 + big * (n + 0.5), big * 0.98, face)); put(small, 262, 40, 'italic 700 {}px Georgia,serif'); g.restore();
}
/** Takes paint away: brick courses show first, then whole patches. The alpha left is how long a spot will hold. */
function weather(g) {
  const w = COLS * W, h = ROWS * H, img = g.getImageData(0, 0, w, h), d = img.data, rng = mulberry32(1911), cell = 20, gw = Math.ceil(w / cell) + 2, grid = Float32Array.from({ length: gw * (Math.ceil(h / cell) + 2) }, () => rng());
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = (y * w + x) * 4; if (!d[i + 3]) continue; const fx = x / cell, fy = y / cell, a = Math.floor(fx), b = Math.floor(fy), u = fx - a, v = fy - b, at = (p, q) => grid[(b + q) * gw + a + p], patch = (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v, joint = y % 13 < 2 || (x + (Math.floor(y / 13) % 2) * 20) % 40 < 2 ? 0.22 : 0; d[i + 3] = Math.max(1, Math.min(255, 255 * (0.18 + patch * 0.95 - joint + (rng() - 0.5) * 0.16))); }
  g.putImageData(img, 0, 0);
}
export class GhostView extends FlyerView {
  constructor(o) {
    super(o); this.mat.dispose(); const c = document.createElement('canvas'); c.width = COLS * W; c.height = ROWS * H; const g = c.getContext('2d', { willReadFrequently: true }); GHOSTS.forEach((t, i) => paint(g, (i % COLS) * W, Math.floor(i / COLS) * H, t, i)); weather(g);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; this.mat = new THREE.MeshStandardMaterial({ map, roughness: 0.95, alphaTest: FLAKED[1990] });
  }
  setEra(decade) { this.mat.alphaTest = FLAKED[decade]; }
  build(key) {
    const here = (this.byPiece.get(key) || []).map((s) => ({ i: s.i, ...onWall(this.query, s) })).filter((s) => s.b).sort((a, b) => a.b.id - b.b.id); this.byPiece.delete(key); if (!here.length) return null; const pos = [], nor = [], uv = [], ranges = new Map();
    for (const s of here) { const from = ranges.get(s.b.id)?.[0] ?? pos.length / 3, tile = (s.i * 7) % GHOSTS.length, u = tile % COLS, v = Math.floor(tile / COLS), S = Math.sin(s.h), C = Math.cos(s.h), y = Math.min(s.b.h - UNDER_ROOF, HIGHEST) - SIGN.h / 2;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const p = a * SIGN.w / 2; pos.push(s.x + C * p + S * OUT, y + b * SIGN.h / 2, s.z - S * p + C * OUT); nor.push(S, 0, C); uv.push((u + (a + 1) / 2 * 0.98 + 0.01) / COLS, 1 - (v + (1 - b) / 2 * 0.98 + 0.01) / ROWS); } ranges.set(s.b.id, [from, pos.length / 3 - from]); }
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); const m = new THREE.Mesh(g, this.mat); m.receiveShadow = true; m.userData.ranges = ranges; g.computeBoundingSphere(); this.meshes.push(m); return m;
  }
  update(x, z) { for (const m of this.meshes) { const { center: c, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
