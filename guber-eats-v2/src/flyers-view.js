/* Flyers taped to real walls: one sheet of thirty-two for each decade, one mesh for each piece of town. A change of decade changes the sheet, not the walls. */
import * as THREE from 'three';
import { onWall } from './flyer-spots.js';
import { ALWAYS, BY_DECADE } from './flyer-words.js';
import { unpack } from './street-props.js';
import { mulberry32 } from './util.js';

const SEEN = 110, COLS = 8, ROWS = 4, W = 224, H = 288, PAPER = ['#f2ead6', '#f6d94c', '#f08a4b', '#8fd0c4', '#f3a6c2', '#c9e07a', '#ffffff', '#b9c8ec'], INK = ['#17120f', '#17120f', '#2a1030', '#101c4a'];
const TYPE = ['900 {}px Impact,"Arial Narrow",sans-serif', '700 {}px "Courier New",monospace', '900 {}px Georgia,serif', '800 {}px "Marker Felt","Comic Sans MS",cursive'];
export const TILES = COLS * ROWS, wordsOf = (decade) => [...ALWAYS, ...BY_DECADE[decade]];

/** One flyer: paper, a copied-looking picture, the words, and four bits of tape. */
function draw(g, x, y, text, i, rng) {
  const [big, ...rest] = text.split('/'), paper = PAPER[(i * 5 + Math.floor(i / COLS) * 3 + 2) % PAPER.length], ink = INK[i % INK.length], face = TYPE[i % TYPE.length]; g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.fillStyle = paper; g.fillRect(x, y, W, H); g.translate(x, y); g.fillStyle = g.strokeStyle = ink;
  const type = (t, cy, size) => { let s = size; do { g.font = face.replace('{}', s); s -= 2; } while (g.measureText(t).width > W - 22 && s > 10); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, cy); };
  if (i % 3 === 1) { g.fillRect(0, 0, W, 84); g.fillStyle = paper; type(big, 44, 46); g.fillStyle = ink; } else type(big, 44, 46);
  g.save(); g.translate(W / 2, 138); const art = Math.floor(rng() * 6); g.lineWidth = 5;
  if (art === 0) { g.rotate(-0.5); g.beginPath(); g.ellipse(-22, 0, 24, 20, 0, 0, 7); g.ellipse(6, 0, 17, 15, 0, 0, 7); g.fill(); g.fillRect(10, -4, 66, 8); g.fillRect(72, -8, 16, 16); } // a guitar
  else if (art === 1) { g.beginPath(); g.arc(0, -4, 34, 0, 7); g.fill(); g.fillRect(-18, 20, 36, 22); g.fillStyle = paper; for (const k of [-13, 13]) { g.beginPath(); g.arc(k, -6, 9, 0, 7); g.fill(); } for (const k of [-9, 0, 9]) g.fillRect(k - 1, 26, 3, 16); } // a skull
  else if (art === 2) { g.fillRect(-52, -24, 104, 48); g.fillStyle = paper; for (const k of [-25, 25]) { g.beginPath(); g.arc(k, 2, 12, 0, 7); g.fill(); } g.fillRect(-40, -18, 80, 5); } // a cassette
  else if (art === 3) { for (let k = 0; k < 12; k += 1) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(8, -3); g.lineTo(48, 0); g.lineTo(8, 3); g.fill(); } g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); } // a star
  else if (art === 4) { g.fillRect(-46, -18, 74, 40); g.fillRect(28, -4, 20, 26); g.fillStyle = paper; g.fillRect(31, 0, 12, 10); g.fillStyle = ink; for (const k of [-26, 26]) { g.beginPath(); g.arc(k, 24, 11, 0, 7); g.fill(); } } // the van
  else { for (let k = -3; k <= 3; k += 1) { g.beginPath(); g.moveTo(-60, k * 10); for (let u = -60; u <= 60; u += 6) g.lineTo(u, k * 10 - Math.max(0, 34 - Math.abs(u) * 0.9) * Math.abs(Math.sin(u * 0.3 + k * 1.7)) * 0.5); g.lineWidth = 2.5; g.stroke(); } } // a mountain of noise
  g.restore(); rest.forEach((t, k) => type(t, 204 + k * 30, 27)); g.fillStyle = 'rgba(255,255,255,.55)'; for (const [tx, ty] of [[0, 0], [W - 26, 0], [0, H - 14], [W - 26, H - 14]]) g.fillRect(tx, ty, 26, 14); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, H * 0.5); g.lineTo(W, H * 0.5); g.stroke(); g.restore();
}
function sheet(decade) { const c = document.createElement('canvas'); c.width = COLS * W; c.height = ROWS * H; const g = c.getContext('2d'), rng = mulberry32(decade); wordsOf(decade).forEach((t, i) => draw(g, (i % COLS) * W, Math.floor(i / COLS) * H, t, i, rng)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

export class FlyerView {
  /** text: five bytes a wall spot, see tools/flyers.mjs. homeOf(x, z): the piece of town it belongs to. */
  constructor({ text, query, homeOf }) { this.query = query; this.byPiece = new Map(); this.sheets = new Map(); this.meshes = []; this.decade = null; this.mat = new THREE.MeshStandardMaterial({ roughness: 0.9, emissiveIntensity: 0.12, emissive: 0xffffff }); unpack(text).forEach((s, i) => { const k = homeOf(s.x, s.z); if (!this.byPiece.has(k)) this.byPiece.set(k, []); this.byPiece.get(k).push({ ...s, i }); }); }
  setEra(decade) { if (decade === this.decade) return; this.sheets.get(this.decade)?.dispose(); this.decade = decade; if (!this.sheets.has(decade)) this.sheets.set(decade, sheet(decade)); this.mat.map = this.mat.emissiveMap = this.sheets.get(decade); this.mat.needsUpdate = true; }
  build(key) {
    const here = (this.byPiece.get(key) || []).map((s) => ({ i: s.i, ...onWall(this.query, s) })).filter((s) => s.b).sort((a, b) => a.b.id - b.b.id); this.byPiece.delete(key); if (!here.length) return null; const pos = [], nor = [], uv = [], ranges = new Map();
    for (const s of here) {
      const rng = mulberry32(s.i * 101 + 7), big = rng() < 0.18, w = big ? 0.95 : 0.56, h = w * H / W, y = (big ? 1.6 : 1.15 + rng() * 0.75), tile = Math.floor(rng() * TILES), tilt = (rng() - 0.5) * 0.18, sin = Math.sin(s.h), cos = Math.cos(s.h), from = ranges.get(s.b.id)?.[0] ?? pos.length / 3, u = tile % COLS, v = Math.floor(tile / COLS), out = 0.05 + rng() * 0.03;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const px = a * w / 2 * Math.cos(tilt) - b * h / 2 * Math.sin(tilt), py = a * w / 2 * Math.sin(tilt) + b * h / 2 * Math.cos(tilt); pos.push(s.x + cos * px + sin * out, y + py, s.z - sin * px + cos * out); nor.push(sin, 0, cos); uv.push((u + (a + 1) / 2 * 0.99 + 0.005) / COLS, 1 - (v + (1 - b) / 2 * 0.99 + 0.005) / ROWS); }
      ranges.set(s.b.id, [from, pos.length / 3 - from]);
    }
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); const m = new THREE.Mesh(g, this.mat); m.receiveShadow = true; m.userData.ranges = ranges; g.computeBoundingSphere(); this.meshes.push(m); return m;
  }
  /** Paper this small is a speck from two blocks away: do not draw it there. */
  update(x, z) { for (const m of this.meshes) { const { center: c, radius } = m.geometry.boundingSphere; m.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
