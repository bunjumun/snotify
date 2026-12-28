/* Draws corner-signs.js: green blades with the street names, and the red faces of the stop signs. One mesh each for the whole town. What has been run over loses its sign until it stands again. */
import * as THREE from 'three';
import { STUCK } from './corner-signs.js';

const W = 256, H = 40, COLS = 8, GONE = -50, BLADE = { w: 1.35, h: 0.24, y: [2.78, 2.5] }, STOP = { size: 0.4, y: 2.2, px: 160 }, SIDES = 2, PER_CORNER = 2 * SIDES * 6, PER_STOP = SIDES * 6, FACE = '700 {}px "Avenir Next","Helvetica Neue",Arial,sans-serif', QUAD = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
const print = (g, t, x, y, size, wide) => { let s = size; do { g.font = FACE.replace('{}', s); s -= 1; } while (g.measureText(t).width > wide && s > 12); g.fillText(t, x, y); };
function names(list) {
  const rows = Math.ceil(list.length / COLS), c = document.createElement('canvas'); c.width = W * COLS; c.height = H * rows; const g = c.getContext('2d'); g.fillStyle = '#0d5a3a'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = g.fillStyle = '#f2f4ee'; g.lineWidth = 2; g.textAlign = 'center'; g.textBaseline = 'middle';
  list.forEach((t, i) => { const x = (i % COLS) * W, y = Math.floor(i / COLS) * H; g.strokeRect(x + 4, y + 4, W - 8, H - 8); print(g, t, x + W / 2, y + H / 2 + 1, 27, W - 24); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.onUpdate = () => { c.width = c.height = 1; t.onUpdate = null; }; return { map: t, rows };
}
function octagons() {
  const P = STOP.px, n = STUCK.length + 1, c = document.createElement('canvas'); c.width = P * n; c.height = P; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; const eight = (r) => { g.beginPath(); for (let k = 0; k < 8; k++) g.lineTo(P / 2 + Math.cos((k + 0.5) * Math.PI / 4) * r, P / 2 + Math.sin((k + 0.5) * Math.PI / 4) * r); g.closePath(); g.fill(); };
  for (let i = 0; i < n; i++) { g.save(); g.translate(i * P, 0); if (i === STUCK.length) { g.fillStyle = '#8f979d'; eight(P * 0.52); } else { g.fillStyle = '#f2f0ea'; eight(P * 0.52); g.fillStyle = '#b3202c'; eight(P * 0.485); g.fillStyle = '#f2f0ea'; print(g, 'STOP', P / 2, P / 2 - (STUCK[i] ? 8 : 0), 54, P - 24); if (STUCK[i]) { g.translate(P / 2, P * 0.72); g.rotate(-0.05); g.fillRect(-P * 0.4, -13, P * 0.8, 26); g.fillStyle = '#17181b'; print(g, STUCK[i], 0, 1, 22, P * 0.74); } } g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const mesh = (pos, nor, uv, mat) => { const g = new THREE.BufferGeometry(); for (const [n, a, i] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, i)); const m = new THREE.Mesh(g, mat); m.userData.stand = Float32Array.from(pos); return m; };
export class CornerSignsView {
  /** corners, stops: the poles, from StreetProps. blades: two [name, heading] for each corner. */
  constructor({ corners, stops, blades, list, groundAt }) {
    this.group = new THREE.Group(); this.hidden = new Set(); this.at = new Map(); const { map, rows } = names(list);
    const pos = [], nor = [], uv = []; corners.forEach((it, i) => { this.at.set(it, { k: 0, from: i * PER_CORNER, n: PER_CORNER }); const y0 = groundAt(it.x, it.z);
      blades[i].forEach(([n, h], b) => { const dx = Math.sin(h), dz = Math.cos(h), u0 = n % COLS, v0 = Math.floor(n / COLS); for (const s of [1, -1]) for (const [p, q] of QUAD) { const nx = dz * s, nz = -dx * s, a = p * BLADE.w / 2; pos.push(it.x + nz * a + nx * 0.038, y0 + BLADE.y[b] + q * BLADE.h / 2, it.z - nx * a + nz * 0.038); nor.push(nx, 0, nz); uv.push((u0 + (p + 1) / 2) / COLS, 1 - (v0 + (1 - q) / 2) / rows); } }); });
    const sp = [], sn = [], su = [], tiles = STUCK.length + 1; stops.forEach((it, i) => { this.at.set(it, { k: 1, from: i * PER_STOP, n: PER_STOP }); const y0 = groundAt(it.x, it.z); for (const s of [1, -1]) { const nx = Math.sin(it.h) * s, nz = Math.cos(it.h) * s, tile = s > 0 ? (i * 5) % STUCK.length : STUCK.length; for (const [p, q] of QUAD) { const a = p * STOP.size; sp.push(it.x + nz * a + nx * 0.012, y0 + STOP.y + q * STOP.size, it.z - nx * a + nz * 0.012); sn.push(nx, 0, nz); su.push((tile + (p + 1) / 2) / tiles, (q + 1) / 2); } } });
    this.meshes = [mesh(pos, nor, uv, new THREE.MeshStandardMaterial({ map, roughness: 0.5, color: 0xd0d0d0 })), mesh(sp, sn, su, new THREE.MeshStandardMaterial({ map: octagons(), roughness: 0.45, color: 0xd8d8d8, alphaTest: 0.5 }))]; this.group.add(...this.meshes);
  }
  show(it, on) { const { k, from, n } = this.at.get(it), m = this.meshes[k], p = m.geometry.attributes.position; for (let i = from * 3; i < (from + n) * 3; i++) p.array[i] = on ? m.userData.stand[i] : GONE; p.needsUpdate = true; if (on) this.hidden.delete(it); else this.hidden.add(it); }
  /** fallen: whatever lies flat at the moment. */
  update(fallen) { for (const it of this.hidden) if (!it.down) this.show(it, true); for (const it of fallen) if (this.at.has(it) && !this.hidden.has(it)) this.show(it, false); }
}
