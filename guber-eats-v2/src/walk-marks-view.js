/* Draws walk-marks.js: one sheet a decade, one mesh a piece of town, laid on the sidewalk and seen only from close by. */
import * as THREE from 'three';
import { mulberry32 } from './util.js';
import { TINY, tinyOf } from './walk-marks.js';
import { PICTURES, thenPicture } from './walk-pictures.js';

const COLS = 8, ROWS = TINY.length / COLS, S = 192, SEEN = 60, LIFT = 0.012;
function sheet(decade) {
  const c = document.createElement('canvas'); c.width = COLS * S; c.height = ROWS * S; const g = c.getContext('2d');
  TINY.forEach((t, i) => { const tile = document.createElement('canvas'); tile.width = tile.height = S; const p = tile.getContext('2d'), rng = mulberry32(decade + i * 31), then = /^then(\d)$/.exec(t.id); p.translate(S / 2, S / 2); if (then) thenPicture(p, rng, +then[1], decade); else PICTURES[t.id](p, rng); g.drawImage(tile, (i % COLS) * S, Math.floor(i / COLS) * S); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export class WalkMarksView {
  /** streetsOf(key): the streets of a piece of town. floorAt(x, z): height of the sidewalk there, null where there is none. */
  constructor(streetsOf, floorAt) { Object.assign(this, { streetsOf, floorAt, meshes: [], decade: null }); this.mat = new THREE.MeshStandardMaterial({ roughness: 0.9, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
  setEra(decade) { if (decade === this.decade) return; this.mat.map?.dispose(); this.decade = decade; this.mat.map = sheet(decade); this.mat.needsUpdate = true; }
  build(key) {
    const here = this.streetsOf(key).flatMap(tinyOf).map((t) => ({ ...t, y: this.floorAt(t.x, t.z) })).filter((t) => t.y !== null); if (!here.length) return null; const pos = [], nor = [], uv = [], index = [];
    here.forEach(({ tile, x, y, z, h }, i) => { const { w, h: l } = TINY[tile], s = Math.sin(h), c = Math.cos(h), u = tile % COLS, v = Math.floor(tile / COLS); for (const [a, b] of [[1, -1], [-1, -1], [-1, 1], [1, 1]]) { pos.push(x + c * a * w / 2 + s * b * l / 2, y + LIFT, z - s * a * w / 2 + c * b * l / 2); nor.push(0, 1, 0); uv.push((u + (1 - a) / 2 * 0.98 + 0.01) / COLS, 1 - (v + (1 - b) / 2 * 0.98 + 0.01) / ROWS); } index.push(...[0, 1, 2, 0, 2, 3].map((k) => k + i * 4)); });
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(index); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, this.mat); m.receiveShadow = true; m.renderOrder = 1; m.userData.ranges = new Map(); /* belongs to no building */ this.meshes.push(m); return m;
  }
  update(x, z) { for (const m of this.meshes) { const { center: c, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
