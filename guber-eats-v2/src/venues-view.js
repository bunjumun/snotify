/* The signs of the music venues: a lit blade over the sidewalk, readable from both ends of the street. All of them are one mesh, laid out
   again when a decade ends, a piece of town opens or a building falls. */
import * as THREE from 'three';
import { litTexture, writeSign } from './signs.js';
import { ERAS } from './eras.js';
import { LEASE, VENUES, signText, wallAt } from './venues.js';

const COLS = 4, CW = 512, CH = 256, BLADE = { w: 4.4, h: 2.2, y: 4.7, gap: 0.35, thick: 0.12 }, NEON = ['#ff5a36', '#ffd23f', '#5dffa0', '#58c8ff', '#ff6fb5'];

/** Long names go on two lines, broken at the space nearest the middle. */
const inLines = (t) => { if (t.includes('|')) return t.split('|'); if (t.length < 11 || !t.includes(' ')) return [t]; const cuts = [...t].flatMap((c, i) => (c === ' ' ? [i] : [])), k = cuts.sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))[0]; return [t.slice(0, k), t.slice(k + 1)]; };

export class VenueView {
  constructor() {
    this.group = new THREE.Group(); this.spots = new Map(); this.era = ERAS[0].decade; this.mesh = null; this.texts = [LEASE, ...new Set(VENUES.map((v) => v.name))]; this.rows = Math.ceil(this.texts.length / COLS);
    this.mat = litTexture(CW * COLS, CH * this.rows, (g) => this.texts.forEach((t, i) => this.paint(g, t, (i % COLS) * CW, Math.floor(i / COLS) * CH, i)), 0.85);
  }
  paint(g, text, x, y, i) {
    const lease = i === 0, ink = lease ? '#c8102e' : '#fff6df', lines = inLines(text); g.fillStyle = lease ? '#f4efe4' : '#17120f'; g.fillRect(x, y, CW, CH); g.strokeStyle = lease ? '#c8102e' : NEON[i % NEON.length]; g.lineWidth = 12; g.strokeRect(x + 14, y + 14, CW - 28, CH - 28);
    lines.forEach((l, k) => writeSign(g, l, x + CW / 2, y + CH * (k + 0.5 + (lines.length > 1 ? (k ? -0.12 : 0.12) : 0)) / lines.length + 4, lines.length > 1 ? 98 : 150, ink, CW - 70));
  }
  /** Find the walls of the venues among buildings that have just been built. Returns the ids of the buildings that have one. */
  add(buildings) { const out = new Set(); for (const v of VENUES) { if (this.spots.has(v.id)) continue; const w = wallAt(buildings, v.x, v.z); if (w) { this.spots.set(v.id, w); out.add(w.b.id); } } if (out.size) { this.build(); this.onChange?.(); } return out; }
  /** The building is a tower now: its signs come down. Returns the venues that were in it. */
  fall(id) { const gone = VENUES.filter((v) => this.spots.get(v.id)?.b.id === id && !this.spots.get(v.id).gone); for (const v of gone) this.spots.get(v.id).gone = true; if (gone.length) { this.build(); this.onChange?.(true); } return gone; }
  setEra(era) { if (era === this.era) return; this.era = era; this.build(); }
  build() {
    const pos = [], nor = [], uv = [];
    for (const v of VENUES) {
      const s = this.spots.get(v.id), text = s && !s.gone && signText(v, this.era); if (!text) continue; const i = this.texts.indexOf(text), u0 = (i % COLS) / COLS, u1 = u0 + 1 / COLS, v1 = 1 - Math.floor(i / COLS) / this.rows, v0 = v1 - 1 / this.rows;
      for (const side of [1, -1]) { // each face looks along the street, and its text runs left to right for whoever faces it
        const n = [-s.nz * side, 0, s.nx * side], P = (out, y, u, w) => { pos.push(s.x + s.nx * out + n[0] * BLADE.thick, y, s.z + s.nz * out + n[2] * BLADE.thick); nor.push(...n); uv.push(u, w); }, a = BLADE.gap, b = a + BLADE.w, y0 = BLADE.y, y1 = y0 + BLADE.h, near = side > 0 ? u1 : u0, far = side > 0 ? u0 : u1;
        const quad = [[a, y0, near, v0], [b, y0, far, v0], [b, y1, far, v1], [a, y0, near, v0], [b, y1, far, v1], [a, y1, near, v1]]; for (const q of side > 0 ? quad.reverse() : quad) P(...q);
      }
    }
    if (this.mesh) { this.group.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; } if (!pos.length) return; const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    this.mesh = new THREE.Mesh(g, this.mat); this.group.add(this.mesh);
  }
}
