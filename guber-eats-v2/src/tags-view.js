/* Paint on real walls: alleys and the sides of the freeway cuts. One sheet a decade, one mesh a piece of town. Hung the same way as the flyers. */
import * as THREE from 'three';
import { onWall } from './flyer-spots.js';
import { FlyerView } from './flyers-view.js';
import { tagsOf } from './tag-words.js';
import { mulberry32 } from './util.js';

const COLS = 4, ROWS = 8, W = 512, H = 224, SEEN = 190, OUT = 0.07, FACE = ['900 {}px Impact,"Arial Narrow",sans-serif', '800 {}px "Marker Felt","Comic Sans MS",cursive', 'italic 900 {}px "Arial Black",Impact,sans-serif', '700 {}px "Bradley Hand","Marker Felt",cursive'];
const FILL = ['#d83a3a', '#3fa3d8', '#f0c93a', '#59b36a', '#e86fa8', '#8f979d', '#8a5ad0', '#e8742a', '#4ad0c0'], EDGE = ['#141418', '#f4f1e8', '#2a1030', '#101c4a'];
function paint(g, x, y, word, i, rng) {
  const kind = word[0], text = word.replace(/^[!~]/, ''), fill = FILL[(i * 4 + 1) % FILL.length], edge = EDGE[(i * 3) % EDGE.length]; g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.translate(x + W / 2, y + H / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const face = FACE[kind === '!' ? 0 : i % FACE.length], fit = (t, wide, tall) => { let s = tall; do { g.font = face.replace('{}', s); s -= 4; } while (g.measureText(t).width > wide && s > 24); return s; };
  const words = text.split(' '), cut = text.length > 10 && words.length > 1 ? words.reduce((b, _, k) => (k && Math.abs(words.slice(0, k).join(' ').length - text.length / 2) < Math.abs(words.slice(0, b).join(' ').length - text.length / 2) ? k : b), 1) : 0, rows = cut ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : [text];
  const letters = (draw) => { const size = Math.min(...rows.map((t) => fit(t, W - 84, cut ? 92 : 150))), r = mulberry32(i * 31 + 5); g.font = face.replace('{}', size); rows.forEach((row, line) => { const wide = [...row].map((c) => g.measureText(c).width * 0.96), y0 = cut ? (line - 0.5) * size * 0.98 : 0; let at = -wide.reduce((a, b) => a + b, 0) / 2; [...row].forEach((c, k) => { g.save(); g.translate(at + wide[k] / 2, y0 + (r() - 0.5) * size * 0.14); g.rotate((r() - 0.5) * 0.18); draw(c, size); g.restore(); at += wide[k]; }); }); };
  if (kind !== '~' || text) {
    if (kind === '!') { const size = Math.min(...rows.map((t) => fit(t, W - 60, cut ? 90 : 120))); g.font = face.replace('{}', size); g.fillStyle = ['#17181c', '#b3202c', '#f2f0ea'][i % 3]; rows.forEach((t, k) => g.fillText(t, 0, cut ? (k - 0.5) * size * 1.02 : 0)); g.globalCompositeOperation = 'destination-out'; for (let k = -6; k <= 6; k += 1) g.fillRect(k * 40 - 2, -100, 4, 200); g.globalCompositeOperation = 'source-over'; } // a stencil, with its bridges
    else if (i % 3 === 0) { g.strokeStyle = fill; g.lineWidth = 4; letters((c, s) => { g.strokeStyle = g.fillStyle = fill; g.fillText(c, 0, 0); if (s > 60) g.fillRect(-2, s * 0.3, 4, 24 + ((c.charCodeAt(0) * 7) % 40)); }); g.lineWidth = 9; g.beginPath(); g.moveTo(-190, 74); g.quadraticCurveTo(0, 96, 200, 62); g.stroke(); } // one can, one pass, some drips
    else { letters((c, s) => { g.strokeStyle = edge; g.lineWidth = s * 0.23; g.strokeText(c, 5, 7); }); letters((c, s) => { g.strokeStyle = '#f4f1e8'; g.lineWidth = s * 0.13; g.strokeText(c, 0, 0); }); letters((c) => { g.fillStyle = fill; g.fillText(c, 0, 0); }); letters((c, s) => { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-s * 0.12, -s * 0.24, s * 0.05, 0, 7); g.fill(); }); } // a proper piece with an outline
  }
  if (kind === '~') { g.fillStyle = ['#8d8f8c', '#a39a88', '#7d8288', '#998f86'][i % 4]; const w = text ? 210 : 400, o = text ? -120 : 0; for (let k = 0; k < 5; k += 1) g.fillRect(o - w / 2 + rng() * 24, -84 + k * 33, w - rng() * 36, 36); } // the city's grey roller, and it never quite matches
  g.restore();
}
function sheet(decade) { const c = document.createElement('canvas'); c.width = COLS * W; c.height = ROWS * H; const g = c.getContext('2d'), rng = mulberry32(decade + 3); tagsOf(decade).forEach((t, i) => paint(g, (i % COLS) * W, Math.floor(i / COLS) * H, t, i, rng)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export class TagsView extends FlyerView {
  /** low: [[x, z, heading]] on the sides of the freeway cuts, which belong to no building. */
  constructor({ text, low, query, homeOf }) { super({ text, query, homeOf }); this.mat.dispose(); this.mat = new THREE.MeshStandardMaterial({ roughness: 0.85, alphaTest: 0.4 }); this.low = new Map(); low.forEach(([x, z, h], i) => { const k = homeOf(x, z); if (!this.low.has(k)) this.low.set(k, []); this.low.get(k).push({ x, z, h, i }); }); }
  setEra(decade) { if (decade === this.decade) return; this.mat.map?.dispose(); this.decade = decade; this.mat.map = sheet(decade); this.mat.needsUpdate = true; }
  build(key) {
    const here = (this.byPiece.get(key) || []).map((s) => ({ i: s.i, ...onWall(this.query, s) })).filter((s) => s.b).sort((a, b) => a.b.id - b.b.id), low = this.low.get(key) || []; this.byPiece.delete(key); if (!here.length && !low.length) return null; const pos = [], nor = [], uv = [], ranges = new Map();
    const hang = (s, y0, big) => { const rng = mulberry32(s.i * 131 + 11), w = (2.1 + rng() * 1.5) * big, h = w * H / W, y = y0 + h / 2 + rng() * 0.5, tile = Math.floor(rng() * COLS * ROWS), tilt = (rng() - 0.5) * 0.12, u = tile % COLS, v = Math.floor(tile / COLS), S = Math.sin(s.h), C = Math.cos(s.h); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const p = a * w / 2 * Math.cos(tilt) - b * h / 2 * Math.sin(tilt), q = a * w / 2 * Math.sin(tilt) + b * h / 2 * Math.cos(tilt); pos.push(s.x + C * p + S * OUT, y + q, s.z - S * p + C * OUT); nor.push(S, 0, C); uv.push((u + (a + 1) / 2 * 0.98 + 0.01) / COLS, 1 - (v + (1 - b) / 2 * 0.98 + 0.01) / ROWS); } };
    for (const s of here) { const from = ranges.get(s.b.id)?.[0] ?? pos.length / 3; hang(s, 0.22, 1); ranges.set(s.b.id, [from, pos.length / 3 - from]); } for (const s of low) hang(s, -5.5, 1.7);
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); const m = new THREE.Mesh(g, this.mat); m.receiveShadow = true; m.userData.ranges = ranges; g.computeBoundingSphere(); this.meshes.push(m); return m;
  }
  update(x, z) { for (const m of this.meshes) { const { center: c, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
