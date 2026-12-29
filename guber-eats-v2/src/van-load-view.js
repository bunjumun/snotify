/* Ties van-load.js to the van. Built again only when something new comes on board. */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';
import { carried } from './van-load.js';

const W = 256, H = 96, COLS = 3, ROWS = 4, WIDE = 0.5, TALL = 0.19, PAPERS = [['#f2c230', '#17181b'], ['#ffffff', '#b3202c'], ['#17181b', '#f7f5ee'], ['#8fc4dc', '#17181b'], ['#b3202c', '#fff6df'], ['#3f7a4a', '#fff6df']];
/** Middles of the stickers on the back doors: metres right of the middle, and up. All above the tail lights. */
const SPOTS = [[-0.62, 1.16], [0.62, 1.17], [0.02, 1.2], [-0.6, 1.42], [0.6, 1.4], [-0.03, 1.45], [0.64, 1.64], [-0.63, 1.66], [0.05, 1.68], [-0.6, 1.9], [0.62, 1.88], [0, 1.92]];
function sheet(words) {
  const c = document.createElement('canvas'); c.width = W * COLS; c.height = H * ROWS; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  words.forEach((t, i) => { const [back, ink] = PAPERS[i % PAPERS.length], rows = t.split('/'); g.save(); g.translate((i % COLS) * W, Math.floor(i / COLS) * H); g.fillStyle = back; g.fillRect(0, 0, W, H); g.fillStyle = ink; rows.forEach((r, k) => { let s = rows.length > 1 ? 40 : 66; do { g.font = `900 ${s}px Impact,"Arial Narrow",sans-serif`; s -= 2; } while (g.measureText(r).width > W - 20 && s > 10); g.fillText(r, W / 2, H / 2 + (k - (rows.length - 1) / 2) * 42 + 2); }); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export class VanLoadView {
  /** van: the group buildVan gives. rack: {y, z} of the roof rack. */
  constructor(van, rack) { this.van = van; this.rack = rack; this.group = new THREE.Group(); this.count = -1; this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }); this.paper = new THREE.MeshStandardMaterial({ roughness: 0.6, color: 0xc0c0c0, polygonOffset: true, polygonOffsetFactor: -2 }); van.add(this.group); }
  /** Returns the names of what was just tied on. */
  update(life) {
    const { load, stickers } = carried(life), count = load.length * 100 + stickers.length; if (count === this.count) return []; const had = Math.max(0, Math.floor(this.count / 100)), fresh = this.count < 0 ? [] : load.slice(had).map((l) => l.name); this.count = count; this.clear(); const back = -this.van.userData.S.len / 2;
    for (const on of ['roof', 'tail']) { const solids = load.filter((l) => l.on === on).flatMap((l) => l.make()); if (!solids.length) continue; const m = new THREE.Mesh(solidsToGeometry(solids), this.mat); m.castShadow = true; m.userData.roof = on === 'roof'; m.visible = !(this.big && m.userData.roof); m.position.set(0, on === 'roof' ? this.rack.y : 0, on === 'roof' ? this.rack.z : back - 0.16); this.group.add(m); }
    if (stickers.length) {
      this.paper.map = sheet(stickers); this.paper.needsUpdate = true; const pos = [], uv = [], nor = [];
      stickers.forEach((_, i) => { const [x, y] = SPOTS[i], a = Math.sin(i * 7.3) * 0.16, c = Math.cos(a), s = Math.sin(a); for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const u = p * WIDE / 2, v = q * TALL / 2; pos.push(-(x + u * c - v * s), y + u * s + v * c, back - 0.014 - i * 0.0008); nor.push(0, 0, -1); uv.push((i % COLS + (p + 1) / 2) / COLS, 1 - (Math.floor(i / COLS) + (1 - q) / 2) / ROWS); } });
      const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); this.group.add(new THREE.Mesh(g, this.paper));
    }
    return fresh;
  }
  /** Room for something big: what was on the roof, speakers too, goes inside for now. */
  clearRoof(on) { this.big = on; if (this.van.userData.pa) this.van.userData.pa.visible = !on; for (const m of this.group.children) if (m.userData.roof) m.visible = !on; }
  clear() { for (const m of [...this.group.children]) { m.geometry.dispose(); this.group.remove(m); } this.paper.map?.dispose(); this.paper.map = null; }
}
