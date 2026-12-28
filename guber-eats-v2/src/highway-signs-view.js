/* Draws highway-signs.js down in the cuts: posts and beams, green boards, one sheet of words that is drawn again for each decade. */
import * as THREE from 'three';
import { Config } from './config.js';
import { JOKES, gantries } from './highway-signs.js';
import { box, cyl } from './local-shapes.js';
import { solidsToGeometry } from './locals-view.js';

const CELL = [384, 216], COLS = 6, BOARD = { w: 4.3, h: 2.42, y: 5.75, gap: 0.25 }, STEEL = 0x8f979d, FACE = '"Avenir Next","Helvetica Neue",Arial,sans-serif', SMALL = { w: 0.34, h: 0.6, y: 1.35 }, MINI = [48, 84], MANY = 24;
const fit = (g, t, x, y, size, wide, weight = 700) => { let s = size; do { g.font = `${weight} ${s}px ${FACE}`; s -= 2; } while (g.measureText(t).width > wide && s > 14); g.fillText(t, x, y); };
function green(g, text) {
  const [W, H] = CELL, joke = !text.includes('|'); g.fillStyle = '#0c5a3c'; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#f3efe4'; g.lineWidth = 6; g.strokeRect(9, 9, W - 18, H - 18); g.textAlign = 'center'; g.textBaseline = 'middle'; const rows = (joke ? text : text.split('|')[1]).split('/');
  if (joke) { rows.forEach((t, i) => fit(g, t, W / 2, H / 2 + (i - (rows.length - 1) / 2) * 70, 54, W - 50)); return; }
  g.fillRect(34, 32, 84, 76); g.beginPath(); g.moveTo(34, 106); g.quadraticCurveTo(76, 146, 118, 106); g.fill(); g.fillStyle = '#17304f'; fit(g, text.split('|')[0], 76, 76, 52, 74, 800); g.fillStyle = '#f3efe4'; fit(g, rows[0], 246, 72, 54, 230); fit(g, rows[1], W / 2, 164, 58, W - 56);
}
export class HighwaySignsView {
  constructor({ freeway, bounds, covered, streetAt }) {
    const found = gantries(freeway, bounds, covered, streetAt); this.found = found; this.group = new THREE.Group(); this.words = [...new Set(found.gantries.flatMap((g) => g.words).filter((w) => typeof w === 'string'))]; const n = this.words.length + JOKES[1990].length; this.rows = Math.ceil(n / COLS); this.canvas = document.createElement('canvas'); this.canvas.width = CELL[0] * COLS; this.canvas.height = CELL[1] * this.rows; this.map = new THREE.CanvasTexture(this.canvas); this.map.colorSpace = THREE.SRGBColorSpace; this.map.anisotropy = 8;
    const y0 = Config.trenchY, solids = [], pos = [], nor = [], uv = [];
    const face = (P, nx, nz, w, h, y, u0, v0, u1, v1, at) => { for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { at.pos.push(P.x + nz * p * w / 2 + nx * 0.03, y + q * h / 2, P.z - nx * p * w / 2 + nz * 0.03); at.nor.push(nx, 0, nz); at.uv.push(p < 0 ? u0 : u1, q < 0 ? v1 : v0); } };
    for (const g of found.gantries) {
      const nx = -Math.sin(g.h), nz = -Math.cos(g.h), at = (o) => ({ x: g.x + nz * o, z: g.z - nx * o }), top = y0 + BOARD.y; for (const s of [-1, 1]) { const p = at(s * g.half); solids.push(cyl(p.x, y0 + 3.4, p.z, 0.16, 0.2, 6.8, STEEL)); } for (const dy of [-0.55, 0.55]) solids.push(box(g.x - nx * 0.2, top + dy, g.z - nz * 0.2, g.half * 2, 0.16, 0.16, STEEL, 0, g.h));
      const two = g.half * 2 > BOARD.w * 2 + 0.4, k = two ? 1 : Math.min(1, (g.half * 2 - 0.3) / (BOARD.w * 2 + BOARD.gap)); g.words.forEach((w, i) => { const cell = typeof w === 'string' ? this.words.indexOf(w) : this.words.length + w, c = cell % COLS, r = Math.floor(cell / COLS), p = at((i ? 1 : -1) * (BOARD.w * k + BOARD.gap) / 2); solids.push(box(p.x - nx * 0.05, top, p.z - nz * 0.05, BOARD.w * k, BOARD.h * k, 0.06, STEEL, 0, g.h)); face(p, nx, nz, BOARD.w * k, BOARD.h * k, top, c / COLS, 1 - r / this.rows, (c + 1) / COLS, 1 - (r + 1) / this.rows, { pos, nor, uv }); });
    }
    const labels = [...new Set(found.markers.map((m) => m.words))], mRows = Math.ceil(labels.length / MANY), c = document.createElement('canvas'); c.width = MINI[0] * MANY; c.height = MINI[1] * mRows; const g = c.getContext('2d'), small = { pos: [], nor: [], uv: [] }; g.textAlign = 'center'; g.textBaseline = 'middle';
    labels.forEach((t, i) => { const x = (i % MANY) * MINI[0], y = Math.floor(i / MANY) * MINI[1], [a, b] = t.split('/'); g.fillStyle = '#0c5a3c'; g.fillRect(x, y, ...MINI); g.fillStyle = '#f3efe4'; fit(g, a, x + 24, y + 24, 26, 42); fit(g, b, x + 24, y + 58, 26, 42); });
    for (const m of found.markers) { const i = labels.indexOf(m.words), u = (i % MANY) / MANY, v = 1 - Math.floor(i / MANY) / mRows, nx = -Math.sin(m.h), nz = -Math.cos(m.h); solids.push(box(m.x - nx * 0.03, y0 + 0.8, m.z - nz * 0.03, 0.06, 1.6, 0.04, STEEL, 0, m.h)); face(m, nx, nz, SMALL.w, SMALL.h, y0 + SMALL.y, u, v, u + 1 / MANY, v - 1 / mRows, small); }
    const flat = (d, map) => { const b = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', d.pos, 3], ['normal', d.nor, 3], ['uv', d.uv, 2]]) b.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return new THREE.Mesh(b, new THREE.MeshStandardMaterial({ map, roughness: 0.45, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.16 })); }, mini = new THREE.CanvasTexture(c); mini.colorSpace = THREE.SRGBColorSpace;
    const steel = new THREE.Mesh(solidsToGeometry(solids), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })); steel.castShadow = true; this.group.add(steel, flat({ pos, nor, uv }, this.map), flat(small, mini));
  }
  setEra(decade) { if (decade === this.decade) return; this.decade = decade; const g = this.canvas.getContext('2d'); [...this.words, ...JOKES[decade]].forEach((t, i) => { g.save(); g.translate((i % COLS) * CELL[0], Math.floor(i / COLS) * CELL[1]); green(g, t); g.restore(); }); this.map.needsUpdate = true; }
}
