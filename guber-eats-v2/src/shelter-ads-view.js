/* Draws shelter-ads.js: one sheet of eight for each decade, every shelter in one mesh. */
import * as THREE from 'three';
import { ADS, adFor, facesOf } from './shelter-ads.js';

const COLS = 4, W = 256, H = 420, WIDE = 0.43, TALL = 0.7, UP = 1.35, LOOK = [['#f2c62e', '#17181b'], ['#27508f', '#fff6df'], ['#b3202c', '#fff6df'], ['#f4ecd8', '#6d1a4a'], ['#2f6b46', '#f3e08a'], ['#17181b', '#e8683a'], ['#6d4a8a', '#fff6df'], ['#e8683a', '#17181b']];
const fit = (g, t, y, size, face) => { let s = size; do { g.font = `900 ${s}px ${face}`; s -= 2; } while (g.measureText(t).width > W - 28 && s > 9); g.fillText(t, W / 2, y); };
function sheet(ads) {
  const c = document.createElement('canvas'); c.width = COLS * W; c.height = 2 * H; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  ads.forEach((ad, i) => {
    const [paper, ink] = LOOK[i], [big, ...rest] = ad.split('/'), words = big.split(' '), rows = words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [big];
    g.save(); g.translate((i % COLS) * W, Math.floor(i / COLS) * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.fillStyle = paper; g.fillRect(0, 0, W, H); g.fillStyle = ink; rows.forEach((t, k) => fit(g, t, 46 + k * 54, 60, 'Impact,"Arial Narrow",sans-serif'));
    g.save(); g.translate(W / 2, 212); g.globalAlpha = 0.9; for (let k = 0; k < 9; k += 1) { g.rotate(Math.PI * 2 / 9); g.beginPath(); g.moveTo(-9 - i, -34); g.lineTo(0, -68); g.lineTo(9 + i, -34); g.fill(); } g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.restore();
    rest.forEach((t, k) => fit(g, t, 318 + k * 38, 32, 'Georgia,serif')); g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(5, 5, W - 10, H - 10); g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class ShelterAdsView {
  constructor(shelters, groundAt) {
    const pos = [], nor = [], uv = []; shelters.forEach((s, i) => facesOf(s).forEach((f, k) => { const n = adFor(i, k), u = n % COLS, v = Math.floor(n / COLS), y = groundAt(s.x, s.z) + UP;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(f.x + f.nz * a * WIDE, y + b * TALL, f.z - f.nx * a * WIDE); nor.push(f.nx, 0, f.nz); uv.push((u + (a + 1) / 2) / COLS, 1 - (v + (1 - b) / 2) / 2); } }));
    const g = new THREE.BufferGeometry(); for (const [n, a, i] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, i));
    this.mat = new THREE.MeshStandardMaterial({ roughness: 0.5, color: 0x909090, emissive: 0xffffff, emissiveIntensity: 0.3 }); this.group = new THREE.Mesh(g, this.mat); this.decade = null;
  }
  setEra(decade) { if (decade === this.decade) return; this.decade = decade; this.paint(); }
  paint() { this.map?.dispose(); this.mat.map = this.mat.emissiveMap = this.map = sheet(ADS[this.decade].map((ad, i) => this.news?.[i] ?? ad)); this.mat.needsUpdate = true; }
  /** One panel in eight now says this. words: [big, second, small]. */
  notice(words) { this.turn = ((this.turn ?? -1) + 1) % 3; const at = [2, 6, 4][this.turn], small = words[2].split(' '), half = Math.ceil(small.length / 2); this.news = { ...this.news, [at]: [`${words[0]}`, words[1], small.slice(0, half).join(' '), small.slice(half).join(' ')].filter(Boolean).join('/') }; this.paint(); }
}
