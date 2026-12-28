/* One name goes up all over town, with its first letter blurred out under a sloppy X of red duct tape, the way campus crosses out its M's
   before the Michigan game: "*exner". Signs on building fronts, banners on lamp posts, and the same
   treatment for the name wherever the map itself uses it (street and place names on the screen). */
import * as THREE from 'three';
import { SIGN } from './sign-spots.js';
import { once } from './util.js';

export const NAME = /\bWexner/g;
const WORDS = ['*EXNER CENTER', 'THE *EXNER BUILDING', '*EXNER HALL', '*EXNER PLAZA', '*EXNER & *EXNER', '*EXNER PARKING', 'A *EXNER PROPERTY', '*EXNER LOFTS'], LOFTS = WORDS.length - 1, W = 1024, ROW = 128, INKS = [['#f4efe4', '#1a1a1e'], ['#8b9097', '#15161a'], ['#20242c', '#f3e7c8'], ['#0f3d5c', '#fff']];

/** A letter nobody is meant to read: drawn tiny, then stretched. */
function smudge(g, x, y, w, h, ink) {
  const c = document.createElement('canvas'); c.width = 6; c.height = 6; const s = c.getContext('2d'); s.fillStyle = ink; s.font = '900 7px Helvetica,Arial,sans-serif'; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText('W', 3, 3.5, 6); g.imageSmoothingEnabled = true; g.drawImage(c, x, y, w, h); g.globalAlpha = 0.5; g.drawImage(c, x - w * 0.06, y, w * 1.12, h); g.globalAlpha = 1;
  for (const [turn, dx, k] of [[0.86, 0.03, 1.2], [-0.7, -0.03, 1.12]]) tape(g, x + w * (0.5 + dx), y + h / 2, Math.hypot(w, h) * k, h * 0.25, turn);
}
/** A strip of duct tape: red, creased across, torn at both ends. */
function tape(g, cx, cy, len, wide, turn) {
  g.save(); g.translate(cx, cy); g.rotate(turn); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = wide * 0.2; g.shadowOffsetY = wide * 0.08; const shine = g.createLinearGradient(0, -wide / 2, 0, wide / 2); [[0, '#a3101c'], [0.25, '#ee3f46'], [0.55, '#d8202c'], [1, '#960d18']].forEach(([k, c]) => shine.addColorStop(k, c)); g.fillStyle = shine;
  const teeth = 5, end = (s) => Array.from({ length: teeth + 1 }, (_, i) => [s * (len / 2 - (i % 2) * wide * 0.12), s * (i / teeth - 0.5) * wide]); g.beginPath(); [...end(1), ...end(-1)].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(80,0,8,.35)'; g.lineWidth = Math.max(0.6, wide * 0.05); for (let k = -0.4; k < 0.45; k += 0.13) { g.beginPath(); g.moveTo(len * k, -wide * 0.46); g.lineTo(len * k + wide * 0.1, wide * 0.46); g.stroke(); } g.restore();
}
/** Write text centred at cx, cy, every * as a smudge. */
function write(g, text, cx, cy, size, ink, max) {
  g.font = `900 ${size}px Helvetica,Arial,sans-serif`; const gap = size * 0.98, parts = text.split('*'), width = (list) => list.reduce((s, p) => s + g.measureText(p).width, 0) + gap * (list.length - 1), full = width(parts), k = Math.min(1, max / full);
  g.save(); g.translate(cx, cy); g.scale(k, k); let x = -full / 2; g.fillStyle = ink; g.textAlign = 'left'; g.textBaseline = 'middle'; parts.forEach((p, i) => { if (i) { smudge(g, x, -size * 0.46, size * 0.94, size * 0.86, ink); x += gap; } g.fillText(p, x, 0); x += g.measureText(p).width; }); g.restore();
}
const texture = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const lit = (map, glow = 0.32) => new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: glow, roughness: 0.6 });
/** For other signs: a glowing painted material, and the lettering that smudges a *. */
export const litTexture = (w, h, paint, glow) => lit(texture(w, h, paint), glow);
export { write as writeSign };
const boards = once(() => lit(texture(W, ROW * WORDS.length, (g) => WORDS.forEach((t, i) => { const [bg, ink] = INKS[i % INKS.length]; g.fillStyle = bg; g.fillRect(0, i * ROW, W, ROW); write(g, t, W / 2, (i + 0.5) * ROW + 5, 92, ink, W * 0.93); }))));

class Boards {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.ranges = new Map(); }
  /** A sign on wall a to b, seen from outside. word: which row of the texture. */
  add(id, a, b, y, size, word) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, n = [uz, 0, -ux], cx = (a[0] + b[0]) / 2 + n[0] * SIGN.off, cz = (a[1] + b[1]) / 2 + n[2] * SIGN.off, w = size * 4, h = size / 2, from = this.pos.length / 3, v1 = 1 - word / WORDS.length, v0 = v1 - 1 / WORDS.length;
    const P = (s, t) => { this.pos.push(cx + ux * w * s, y + h * t, cz + uz * w * s); this.nor.push(...n); this.uv.push(s < 0 ? 1 : 0, t < 0 ? v0 : v1); }; for (const [s, t] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) P(s, t); this.ranges.set(id, [from, 6]);
  }
  mesh() { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['uv', this.uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); const m = new THREE.Mesh(g, boards()); m.receiveShadow = true; m.userData.ranges = this.ranges; return m; }
}
export function buildSigns(spots) { if (!spots.length) return null; const s = new Boards(); for (const p of spots) s.add(p.id, p.a, p.b, p.y, p.size, Math.min(p.word, LOFTS - 1)); return s.mesh(); }
/** Every gentrification tower is a *EXNER LOFTS, on up to three faces so one of them meets the street. */
export function towerSign(b, h) {
  const walls = b.pts.map((p, i) => { const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { p, q, L, nx: (q[1] - p[1]) / L, nz: (p[0] - q[0]) / L }; }).sort((m, n) => n.L - m.L), faces = [], s = new Boards();
  for (const w of walls) if (faces.length < 3 && !faces.some((f) => f.nx * w.nx + f.nz * w.nz > 0.5) && (w.L > 5 || !faces.length)) faces.push(w);
  for (const f of faces) { const size = Math.min(3.2, f.L * 0.9 / 8); s.add(b.id, f.p, f.q, h - 1.4 - size / 2, size, LOFTS); } return s.mesh();
}

/** The lamp post banner: geometry reads the right way from both sides. */
export const bannerPart = once(() => {
  const map = texture(128, 384, (g) => { g.fillStyle = '#3a3f47'; g.fillRect(0, 0, 128, 384); g.fillStyle = '#f4efe4'; g.fillRect(0, 0, 128, 14); g.fillRect(0, 370, 128, 14); g.save(); g.translate(64, 192); g.rotate(-Math.PI / 2); write(g, '*EXNER', 0, 5, 88, '#fff', 330); g.restore(); });
  const a = new THREE.PlaneGeometry(0.75, 2.25).toNonIndexed(), b = a.clone().rotateY(Math.PI), g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], n)); g.rotateY(Math.PI / 2).translate(0, 4.4, 0.55); return { geo: g, mat: lit(map), far: 300 };
});

/** Put text in an element, the name's first letter blurred and taped over. */
export function writeText(el, text) {
  if (!text.includes('Wexner')) { el.textContent = text; return; }
  const bits = text.split(NAME), out = []; bits.forEach((t, i) => { if (i) { const w = document.createElement('span'); w.className = 'redact'; const l = document.createElement('i'); l.textContent = 'W'; w.append(l); w.setAttribute('aria-label', 'redacted'); out.push(w, 'exner'); } out.push(t); }); el.replaceChildren(...out);
}
