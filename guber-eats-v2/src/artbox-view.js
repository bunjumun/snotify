/* The signal boxes of artbox-paint.js, one mesh for all of town. Neighbours in the list never wear the same painting. */
import * as THREE from 'three';
import { ARTBOXES } from './artbox-list.js';
import { ART_FROM, KINDS, paintBox } from './artbox-paint.js';
import { unpack } from './street-props.js';

const COLS = 4, W = 256, H = 320, WIDE = 0.45, DEEP = 0.29, TALL = 1.35, FLOOR = 0.12, STEP = 5; // half width, half depth; STEP has no factor in common with 16
export const artFor = (i) => (i * STEP) % KINDS;
function sheet(decade) {
  const c = document.createElement('canvas'); c.width = COLS * W; c.height = KINDS / COLS * H; const g = c.getContext('2d');
  for (let i = 0; i < KINDS; i += 1) { g.save(); g.translate((i % COLS) * W, Math.floor(i / COLS) * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); paintBox(g, i, decade); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Four painted sides and a lid that borrows one pixel of the top edge. */
export function boxes(spots) {
  const pos = [], nor = [], uv = [], rows = KINDS / COLS;
  spots.forEach((s, i) => {
    const k = artFor(i), S = Math.sin(s.h), C = Math.cos(s.h), at = (x, z) => [s.x + C * x + S * z, s.z - S * x + C * z], tex = (u, v) => uv.push((k % COLS + 0.01 + u * 0.98) / COLS, 1 - (Math.floor(k / COLS) + 0.01 + (1 - v) * 0.98) / rows);
    for (const [w, d, a] of [[WIDE, DEEP, 0], [DEEP, WIDE, Math.PI / 2], [WIDE, DEEP, Math.PI], [DEEP, WIDE, -Math.PI / 2]]) { const c = Math.cos(a), n = Math.sin(a), nx = C * n + S * c, nz = -S * n + C * c;
      for (const [p, q] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { const [x, z] = at(c * p * w + n * d, -n * p * w + c * d); pos.push(x, FLOOR + q * TALL, z); nor.push(nx, 0, nz); tex((p + 1) / 2, q); } }
    for (const [p, q] of [[-1, 1], [1, 1], [1, -1], [-1, 1], [1, -1], [-1, -1]]) { const [x, z] = at(p * WIDE, q * DEEP); pos.push(x, FLOOR + TALL, z); nor.push(0, 1, 0); tex(0.5, 0.99); }
  });
  const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); return g;
}
export class ArtBoxView {
  constructor() { this.spots = unpack(ARTBOXES); this.mat = new THREE.MeshStandardMaterial({ roughness: 0.6 }); this.group = new THREE.Mesh(boxes(this.spots), this.mat); this.group.castShadow = this.group.receiveShadow = true; this.painted = null; }
  setEra(decade) { const p = decade >= ART_FROM; if (p === this.painted) return; this.painted = p; this.mat.map?.dispose(); this.mat.map = sheet(decade); this.mat.needsUpdate = true; }
  /** What the van runs into: [x, z, radius, height]. */
  posts() { return this.spots.map((s) => [s.x, s.z, WIDE, FLOOR + TALL]); }
}
