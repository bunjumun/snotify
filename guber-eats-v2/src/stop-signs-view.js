/* Draws stop-signs.js: one sheet for each decade, every stop in one mesh. A stop that has been run over loses its sign until it stands again. */
import * as THREE from 'three';
import { ROUTES, TIMES, signFor } from './stop-signs.js';

const W = 160, H = 210, COLS = 8, PER = 24 * 3, FACE = 'Impact,"Arial Narrow",sans-serif', GONE = -50;
/** Height, half width, half height and how far in front of the pole: the sign, then the timetable, each on both sides. */
const PANELS = [{ y: 2.4, w: 0.23, h: 0.3, front: 0.082, back: 0.034 }, { y: 1.45, w: 0.17, h: 0.225, front: 0.062, back: -0.042 }];
const fit = (g, t, y, size, face = FACE) => { let s = size; do { g.font = `900 ${s}px ${face}`; s -= 2; } while (g.measureText(t).width > W - 18 && s > 8); g.fillText(t, W / 2, y); };
function sheet(decade) {
  const c = document.createElement('canvas'); c.width = W * COLS; c.height = H * 2; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  const tile = (i, row, paper, draw) => { g.save(); g.translate(i * W, row * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.fillStyle = paper; g.fillRect(0, 0, W, H); draw(); g.restore(); };
  ROUTES.forEach((t, i) => tile(i, 0, decade < 2010 ? '#1f4f93' : '#17335f', () => { const [n, ...to] = t === '1/2 HOURLY' ? ['1/2', 'HOURLY'] : t.split('/'); g.fillStyle = '#f7f5ee'; fit(g, 'BUS STOP', 24, 30); g.fillRect(12, 46, W - 24, 96); g.fillStyle = '#1f4f93'; fit(g, n, 97, 92); g.fillStyle = '#c4333b'; g.fillRect(0, 154, W, 56); g.fillStyle = '#fff'; fit(g, to[0], 184, 34); }));
  TIMES[decade].forEach((t, i) => { const [head, ...rest] = t.split('/'), lit = decade >= 2010 && i === 0; tile(i, 1, lit ? '#101417' : '#f4efe2', () => { g.fillStyle = lit ? '#ff9a2a' : '#1f4f93'; if (!lit) { g.fillRect(0, 0, W, 42); g.fillStyle = '#fff'; } fit(g, head, 23, 30); g.fillStyle = lit ? '#ff9a2a' : '#23252b'; rest.forEach((r, k) => fit(g, r, 72 + k * 36, 30, 'Georgia,serif')); }); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export class StopSignsView {
  constructor(items, streetAt, groundAt) {
    this.slots = new Map(items.map((it, i) => [it, i])); this.hidden = new Set(); const pos = [], nor = [], uv = [];
    items.forEach((it, i) => { const { route, times } = signFor(streetAt(it.x, it.z), i), s = Math.sin(it.h), c = Math.cos(it.h), y0 = groundAt(it.x, it.z);
      PANELS.forEach((p, row) => { for (const k of [1, -1]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const u = a * p.w * k, d = k > 0 ? p.front : p.back; pos.push(it.x + u * c + d * s, y0 + p.y + b * p.h, it.z - u * s + d * c); nor.push(s * k, 0, c * k); uv.push(((row ? times : route) + (a + 1) / 2) / COLS, 1 - (row + (1 - b) / 2) / 2); } }); });
    const g = new THREE.BufferGeometry(); for (const [n, a, i] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, i)); this.stand = Float32Array.from(pos); this.mat = new THREE.MeshStandardMaterial({ roughness: 0.6, color: 0xb0b0b0 }); this.group = new THREE.Mesh(g, this.mat); this.decade = null;
  }
  setEra(decade) { if (decade === this.decade) return; this.map?.dispose(); this.decade = decade; this.mat.map = this.map = sheet(decade); this.mat.needsUpdate = true; }
  show(it, on) { const { position: p } = this.group.geometry.attributes, at = this.slots.get(it) * PER; for (let k = 0; k < PER; k++) p.array[at + k] = on ? this.stand[at + k] : GONE; p.needsUpdate = true; if (on) this.hidden.delete(it); else this.hidden.add(it); }
  /** fallen: whatever lies flat at the moment. */
  update(fallen) { for (const it of this.hidden) if (!it.down) this.show(it, true); for (const it of fallen) if (this.slots.has(it) && !this.hidden.has(it)) this.show(it, false); }
}
