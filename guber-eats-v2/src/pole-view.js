/* Draws pole-words.js on the lamp posts: one sheet a decade, one mesh a piece of town. */
import * as THREE from 'three';
import { areaOf } from './order-words.js';
import { sheetsOn, stickersOn, wornBy } from './pole-words.js';

const COLS = 8, W = 256, S = 168, P = 336, HIGH = 2 * (S + P), SEEN = 95, OFF = 0.115, CURB = 0.12;
const PAINT = [['#17181b', '#f2f0ea'], ['#f2c62e', '#17181b'], ['#c4333b', '#fff6df'], ['#f2f0ea', '#b3202c'], ['#27508f', '#f3e08a'], ['#e86fa8', '#17181b'], ['#3f7a4a', '#fff6df'], ['#e8742a', '#17181b']], PAPER = ['#f7f4ea', '#f7f4ea', '#f6e58a', '#bfe0c8', '#f7f4ea', '#f3b9cf', '#bcd8ee', '#f7f4ea'], FACES = ['Impact,"Arial Narrow",sans-serif', '"Marker Felt","Comic Sans MS",cursive', '"Courier New",monospace', '"Arial Black",Impact,sans-serif'];
function sheet(decade) {
  const c = document.createElement('canvas'); c.width = COLS * W; c.height = HIGH; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = (t, x, y, size, face, wide = W - 34) => { let s = size; do { g.font = `900 ${s}px ${face}`; s -= 2; } while (g.measureText(t).width > wide && s > 9); g.fillText(t, x, y); };
  stickersOn(decade).forEach((t, i) => { const x = (i % COLS) * W, y = Math.floor(i / COLS) * S, [back, ink] = PAINT[(i * 3 + (decade / 10)) % PAINT.length], rows = t.split('/'); g.fillStyle = back; if (i % 5 === 2) { g.beginPath(); g.ellipse(x + W / 2, y + S / 2, W / 2 - 4, S / 2 - 4, 0, 0, 7); g.fill(); } else g.fillRect(x + 4, y + 4, W - 8, S - 8); g.strokeStyle = ink; g.lineWidth = 5; if (i % 5 !== 2) g.strokeRect(x + 12, y + 12, W - 24, S - 24); g.fillStyle = ink; rows.forEach((r, k) => fit(r, x + W / 2, y + S / 2 + (k - (rows.length - 1) / 2) * 54, rows.length > 1 ? 52 : 76, FACES[i % 4], W - (i % 5 === 2 ? 70 : 46))); });
  sheetsOn(decade).forEach((t, i) => { const x = (i % COLS) * W, y = 2 * S + Math.floor(i / COLS) * P, [head, ...rest] = t.split('/'); g.fillStyle = PAPER[(i * 3 + 1) % 8]; g.fillRect(x + 4, y + 4, W - 8, P - 70); g.fillStyle = '#1b1c20'; fit(head, x + W / 2, y + 44, 44, FACES[i % 4]); rest.forEach((r, k) => fit(r, x + W / 2, y + 192 + k * 36, 32, FACES[(i + 1) % 3]));
    g.save(); g.translate(x + W / 2, y + 120); g.fillStyle = g.strokeStyle = '#3a3b42'; g.lineWidth = 5; if (/CAT/.test(head)) { g.beginPath(); g.arc(0, 6, 34, 0, 7); g.moveTo(-32, -4); g.lineTo(-28, -46); g.lineTo(-6, -26); g.moveTo(32, -4); g.lineTo(28, -46); g.lineTo(6, -26); g.fill(); g.fillStyle = '#f6f3e8'; g.fillRect(-18, -4, 9, 9); g.fillRect(9, -4, 9, 9); } else if (i % 3 === 0) { g.beginPath(); g.ellipse(-26, 20, 22, 26, 0, 0, 7); g.ellipse(-2, 6, 16, 18, 0, 0, 7); g.fill(); g.fillRect(4, -8, 74, 9); } else if (i % 3 === 1) { g.fillRect(-6, -40, 9, 66); g.beginPath(); g.ellipse(-16, 28, 20, 14, -0.3, 0, 7); g.fill(); g.fillRect(0, -40, 34, 12); } else { g.strokeRect(-46, -34, 92, 68); g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); } g.restore();
    for (let k = 0; k < 8; k += 1) if ((k * 5 + i * 3) % 7 > 1) { g.fillStyle = PAPER[(i * 3 + 1) % 8]; g.fillRect(x + 6 + k * 31, y + P - 64, 28, 60); g.fillStyle = '#1b1c20'; g.fillRect(x + 14 + k * 31, y + P - 56, 4, 40); g.fillRect(x + 22 + k * 31, y + P - 56, 4, 32); } }); // some tabs are gone already
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export class PoleView {
  /** spotsOf(key): the lamp posts of a piece of town, [{x, z}]. */
  constructor(spotsOf) { this.spotsOf = spotsOf; this.meshes = []; this.decade = null; this.mat = new THREE.MeshStandardMaterial({ roughness: 0.85, alphaTest: 0.4, color: 0xd8d8d8 }); }
  setEra(decade) { if (decade === this.decade) return; this.mat.map?.dispose(); this.decade = decade; this.mat.map = sheet(decade); this.mat.needsUpdate = true; }
  build(key) {
    const pos = [], nor = [], uv = [];
    for (const l of this.spotsOf(key)) for (const s of wornBy(l.x, l.z, areaOf(l.x, l.z))) {
      const w = (s.sheet ? 0.36 : 0.26) * s.size, h = w * (s.sheet ? P : S) / W, u = s.tile % COLS, row = Math.floor(s.tile / COLS), top = s.sheet ? 2 * S + row * P : row * S, tall = s.sheet ? P : S, sn = Math.sin(s.a), cs = Math.cos(s.a);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const p = a * w / 2 * Math.cos(s.tilt) - b * h / 2 * Math.sin(s.tilt), q = a * w / 2 * Math.sin(s.tilt) + b * h / 2 * Math.cos(s.tilt); pos.push(l.x + cs * p + sn * OFF, CURB + s.y + q, l.z - sn * p + cs * OFF); nor.push(sn, 0, cs); uv.push((u + (a + 1) / 2) / COLS, 1 - (top + (1 - b) / 2 * tall) / HIGH); }
    }
    if (!pos.length) return null; const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mat); m.receiveShadow = true; m.userData.ranges = new Map(); this.meshes.push(m); return m;
  }
  update(x, z) { for (const m of this.meshes) { const { center: c, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
