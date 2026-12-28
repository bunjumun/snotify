/* The brick streets of brick-list.js, laid just over the tar, one mesh for each piece of town. */
import * as THREE from 'three';
import { mulberry32 } from './util.js';

const LIFT = 0.012, PX = 512, METRES = 2.4, ROWS = 24, ACROSS = 12, WIDER = 0.3, SEEN = 420;
function bricks() {
  const c = document.createElement('canvas'); c.width = c.height = PX; const g = c.getContext('2d'), rng = mulberry32(614), w = PX / ACROSS, h = PX / ROWS; g.fillStyle = '#3a2d27'; g.fillRect(0, 0, PX, PX);
  for (let r = 0; r < ROWS; r++) for (let k = -1; k <= ACROSS; k++) { const old = rng(), x = (k + (r % 2) / 2) * w; g.fillStyle = old < 0.05 ? '#5c5550' : `hsl(${9 + (k * 7 + r * 3 + ACROSS * 9) % ACROSS * 0.7},${26 + old * 16}%,${32 + old * 15}%)`; g.fillRect(x + 1.6, r * h + 1.6, w - 3.2, h - 3.2); if (k === -1 || k === ACROSS) continue; g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 1.6, r * h + h - 4.5, w - 3.2, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
export class BrickView {
  /** rows: BRICKS. homeOf(x, z): the piece of town a spot belongs to. */
  constructor({ rows, homeOf }) { this.homes = new Map(); this.live = []; this.mat = new THREE.MeshStandardMaterial({ map: bricks(), vertexColors: true, roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); for (const [w, ...flat] of rows) { const pts = []; for (let i = 0; i < flat.length; i += 2) pts.push([flat[i] / 10, flat[i + 1] / 10]); const mid = pts[pts.length >> 1], k = homeOf(...mid); if (!this.homes.has(k)) this.homes.set(k, []); this.homes.get(k).push({ w: w / 10 + WIDER, pts }); } }
  build(key) {
    const mine = this.homes.get(key); if (!mine) return null; const pos = [], uv = [], nor = [], col = [];
    for (const { w, pts } of mine) {
      const side = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); let run = 0;
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), P = (k, o) => [pts[k][0] + side[k][0] * o, pts[k][1] + side[k][1] * o, k === i ? run + l : run, o], q = [P(i - 1, -w / 2), P(i - 1, w / 2), P(i, w / 2), P(i, -w / 2)], shade = 0.86 + 0.2 * Math.abs(Math.sin(a[0] * 0.37 + a[1] * 0.11));
        for (const k of [0, 1, 2, 0, 2, 3]) { const [x, z, s, o] = q[k]; pos.push(x, LIFT, z); nor.push(0, 1, 0); uv.push(o / METRES, s / METRES); col.push(shade, shade, shade); } run += l;
      }
    }
    const g = new THREE.BufferGeometry(); for (const [n, v, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); const p = g.attributes.position.array; if (new THREE.Vector3().crossVectors(new THREE.Vector3(p[3] - p[0], 0, p[5] - p[2]), new THREE.Vector3(p[6] - p[0], 0, p[8] - p[2])).y < 0) for (const n of ['position', 'uv', 'color']) { const at = g.attributes[n], s = at.itemSize, r = at.array; for (let i = 0; i < r.length; i += s * 3) for (let k = 0; k < s; k++) [r[i + k], r[i + s + k]] = [r[i + s + k], r[i + k]]; }
    g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mat); m.receiveShadow = true; m.userData.ranges = new Map(); this.live.push(m); return m;
  }
  update(x, z) { for (const m of this.live) { const { center, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(center.x - x, center.z - z) - radius < SEEN; } }
}
