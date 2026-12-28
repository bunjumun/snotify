/* Puts a number on every front door and hangs a mailbox beside it, for the doors that buildings.js made. One mesh for each piece of town. */
import * as THREE from 'three';
import { numberOf } from './house-numbers.js';

const SIGNS = '0123456789h', PX = 64, W = 0.15, H = 0.23, STEP = 0.155, SIDE = 0.86, UP = 1.5, ON = { up: 1.06, off: 0.135 }, BOX = { w: 0.34, h: 0.24, d: 0.13, drop: 0.36 }, SEEN = 150, INKS = [[0.95, 0.93, 0.86], [0.09, 0.09, 0.1], [0.85, 0.66, 0.26]], BOXES = [[0.1, 0.1, 0.11], [0.55, 0.1, 0.1], [0.75, 0.74, 0.7], [0.16, 0.24, 0.16]];
function digits() {
  const c = document.createElement('canvas'); c.width = PX * (SIGNS.length + 1); c.height = PX * 1.5; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...SIGNS].forEach((s, i) => { g.font = `700 ${s === 'h' ? 56 : 92}px Georgia,"Times New Roman",serif`; g.fillText(s === 'h' ? '\u00bd' : s, (i + 0.5) * PX, PX * 0.78, PX - 4); }); g.fillRect(PX * SIGNS.length, 0, PX, c.height);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
export class HouseNumbersView {
  constructor() { this.live = []; this.mat = new THREE.MeshStandardMaterial({ map: digits(), alphaTest: 0.45, vertexColors: true, roughness: 0.5 }); }
  build(key, blds = []) {
    const pos = [], nor = [], uv = [], col = [], ranges = new Map(), N = SIGNS.length + 1;
    const quad = (P, n, tile, ink) => { for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { pos.push(...P(p, q)); nor.push(...n); uv.push(tile < 0 ? (N - 0.5) / N : (tile + 0.04 + p * 0.92) / N, tile < 0 ? 0.5 : q); col.push(...ink); } };
    for (const b of blds) {
      if (!b.door) continue; const { x, z, n, up } = b.door, from = pos.length / 3, t = [n[1], -n[0]], text = numberOf(x, z, n, b.seed), ink = INKS[Math.floor(b.seed * 89) % INKS.length], paint = BOXES[Math.floor(b.seed * 53) % BOXES.length], at = (a, y, o) => [x + t[0] * a + n[0] * o, up + y, z + t[1] * a + n[1] * o], left = -text.length * STEP / 2;
      [...text].forEach((s, i) => quad((p, q) => at(left + i * STEP + p * W, ON.up + (q - 0.5) * H, ON.off), [n[0], 0, n[1]], SIGNS.indexOf(s), ink));
      const y0 = UP - BOX.drop - BOX.h, a0 = SIDE - BOX.w / 2, d = BOX.d + 0.02; quad((p, q) => at(a0 + p * BOX.w, y0 + q * BOX.h, d), [n[0], 0, n[1]], -1, paint); quad((p, q) => at(a0 + p * BOX.w, y0 + BOX.h + (1 - q) * 0.05, 0.02), [0, 1, 0], -1, paint); quad((p, q) => at(a0 + p * BOX.w, y0 + BOX.h + q * 0.05, d - q * BOX.d), [0, 1, 0], -1, paint);
      for (const s of [0, 1]) quad((p, q) => at(a0 + s * BOX.w, y0 + q * BOX.h, s ? d - p * BOX.d : 0.02 + p * BOX.d), [t[0] * (s ? 1 : -1), 0, t[1] * (s ? 1 : -1)], -1, paint); ranges.set(b.id, [from, pos.length / 3 - from]);
    }
    if (!pos.length) return null; const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mat); m.userData.ranges = ranges; this.live.push(m); return m;
  }
  update(x, z) { for (const m of this.live) { const { center, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(center.x - x, center.z - z) - radius < SEEN; } }
}
