/* Bedsheets on the bridge railings, painted in a kitchen, read at sixty-five. One mesh for all of them, one sheet of words a decade. */
import * as THREE from 'three';
import { sheetsOf } from './banner-words.js';
import { mulberry32 } from './util.js';

const COLS = 4, ROWS = 4, W = 512, H = 208, CLOTH = ['#ece6d6', '#dfe6ea', '#f0dfd2', '#e4e8d6'], PAINT = ['#b3202c', '#17181c', '#27508f', '#2f6f42'], STEPS = 6;
function sheet(decade) {
  const c = document.createElement('canvas'); c.width = COLS * W; c.height = ROWS * H; const g = c.getContext('2d'), rng = mulberry32(decade); g.textAlign = 'center'; g.textBaseline = 'middle';
  sheetsOf(decade).forEach((t, i) => { const x = (i % COLS) * W, y = Math.floor(i / COLS) * H, rows = t.split('/'); g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.fillStyle = CLOTH[(i * 3) % 4]; g.fillRect(x, y, W, H); for (let k = 0; k < 9; k += 1) { g.fillStyle = `rgba(60,50,40,${0.03 + rng() * 0.05})`; g.fillRect(x + rng() * W, y, 6 + rng() * 26, H); } g.fillStyle = PAINT[(i * 5 + 1) % 4]; rows.forEach((r, k) => { let s = rows.length > 1 ? 92 : 128; do { g.font = `900 ${s}px "Marker Felt","Comic Sans MS",Impact,sans-serif`; s -= 4; } while (g.measureText(r).width > W - 44); g.save(); g.translate(x + W / 2, y + H / 2 + (k - (rows.length - 1) / 2) * 92); g.rotate((rng() - 0.5) * 0.06); g.fillText(r, 0, 0); g.restore(); }); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class BridgeBannersView {
  /** rows: [x, z, heading out over the freeway]. */
  constructor(rows) {
    const pos = [], uv = [], nor = []; rows.forEach(([x, z, h], i) => { const rng = mulberry32(i * 17 + 3), w = 3.4 + rng() * 1.4, tall = w * H / W, tile = (i * 5 + Math.floor(rng() * 3)) % (COLS * ROWS), S = Math.sin(h), C = Math.cos(h), at = (a, b) => { const sag = Math.sin(a * Math.PI) * 0.14 * b, bulge = 0.1 + Math.sin(a * Math.PI) * 0.12 * (1 - b); return [x + C * (a - 0.5) * w + S * bulge, 1.02 - (1 - b) * tall - sag, z - S * (a - 0.5) * w + C * bulge]; };
      for (let k = 0; k < STEPS; k++) for (const [p, b] of [[k, 0], [k + 1, 0], [k + 1, 1], [k, 0], [k + 1, 1], [k, 1]]) { const a = p / STEPS; pos.push(...at(a, b)); nor.push(S, 0, C); uv.push((tile % COLS + 0.01 + a * 0.98) / COLS, 1 - (Math.floor(tile / COLS) + 0.01 + (1 - b) * 0.98) / ROWS); } });
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); this.mat = new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide }); this.group = new THREE.Mesh(g, this.mat); this.group.castShadow = true;
  }
  setEra(decade) { if (decade === this.decade) return; this.decade = decade; this.mat.map?.dispose(); this.mat.map = sheet(decade); this.mat.needsUpdate = true; }
}
