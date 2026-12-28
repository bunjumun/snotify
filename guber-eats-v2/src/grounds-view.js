/* The three fields: painted grass, stands with a crowd in them, posts, lights, boards, doors and the big ball. */
import * as THREE from 'three';
import { BALL, BASES, DOORS, FIELDS, LOW, fromField } from './grounds.js';
import { solidsToGeometry } from './locals-view.js';
import { ball, box, cyl } from './local-shapes.js';
import { litTexture } from './signs.js';
import { mulberry32 } from './util.js';

const WHITE = 0xf4f0e6, YELLOW = 0xf2c230, STEEL = 0x6f777d, FACE = 'Impact,"Arial Narrow",sans-serif', Q = Math.PI / 2, SEEN = 700;
/** The walls that look at a sealed field, from the map, in order. */
const WALLS = { gridiron: { top: 27, deep: 8, seats: ['#b3202c', '#9aa0a6'], line: [[-1625, -4447], [-1637, -4446], [-1649, -4434], [-1654, -4421], [-1657, -4410], [-1662, -4379], [-1664, -4362], [-1665, -4347], [-1663, -4313], [-1625, -4308], [-1603, -4305], [-1593, -4339], [-1588, -4370], [-1586, -4400], [-1586, -4412], [-1590, -4433], [-1596, -4443], [-1611, -4447], [-1625, -4447]] }, pitch: { top: 7.5, deep: 7, seats: ['#e8c61e', '#17181b'], line: [[-1385, -739], [-1432, -733], [-1416, -615], [-1385, -619], [-1338, -626], [-1355, -744], [-1385, -739]] } };
const canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mow = (g, w, h, n, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, h * i / n, w, h / n + 1); } };
const PAINT = {
  gridiron: (g, w, h) => {
    const k = w / 48.8, Y = 0.9144 * k; mow(g, w, h, 24, '#3c6b34', '#467a3c'); g.fillStyle = '#a81f2b'; g.fillRect(0, 0, w, Y * 10); g.fillRect(0, h - Y * 10, w, Y * 10); g.strokeStyle = g.fillStyle = '#f7f5ee'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
    for (let i = 0; i <= 20; i++) { const y = Y * (10 + i * 5); g.fillRect(0, y - 1.5, w, 3); } for (let i = 0; i < 100; i++) for (const x of [0.02, 0.35, 0.65, 0.96]) g.fillRect(w * x, Y * (10 + i), w * 0.02, 2);
    g.font = `900 ${Y * 4}px ${FACE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i < 10; i++) for (const [x, r] of [[0.16, Q], [0.84, -Q]]) { g.save(); g.translate(w * x, Y * (10 + i * 10)); g.rotate(r); g.fillText(String(Math.min(i, 10 - i) * 10).split('').join(' '), 0, 0); g.restore(); }
    for (const [y, r, t] of [[Y * 5.2, Math.PI, 'NO REFUNDS'], [h - Y * 5.2, 0, 'GUBER EATS']]) { g.save(); g.translate(w / 2, y); g.rotate(r); g.font = `900 ${Y * 7.4}px ${FACE}`; g.fillText(t, 0, 0, w * 0.9); g.restore(); }
    g.save(); g.translate(w / 2, h / 2); g.lineWidth = Y * 3.4; g.strokeStyle = '#f7f5ee'; const o = (s) => { g.beginPath(); for (const [x, y] of [[-6, -10], [6, -10], [10, -6], [10, 6], [6, 10], [-6, 10], [-10, 6], [-10, -6]]) g.lineTo(x * Y * 0.62 * s, y * Y * 0.8 * s); g.closePath(); g.stroke(); }; o(1); g.lineWidth = Y * 2.4; g.strokeStyle = '#a81f2b'; o(1); g.restore();
  },
  pitch: (g, w, h) => {
    const k = w / 64; mow(g, w, h, 18, '#3f7a3a', '#4b8a44'); g.strokeStyle = g.fillStyle = '#f7f5ee'; g.lineWidth = 0.16 * k * 1.6; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 9.15 * k, 0, 7); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 0.4 * k, 0, 7); g.fill();
    for (const [y, s] of [[0, 1], [h, -1]]) { for (const [a, d] of [[40.3, 16.5], [18.3, 5.5]]) g.strokeRect(w / 2 - a * k / 2, Math.min(y, y + s * d * k), a * k, d * k); g.beginPath(); g.arc(w / 2, y + s * 11 * k, 0.3 * k, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, y + s * 11 * k, 9.15 * k, s > 0 ? 0.64 : Math.PI + 0.64, s > 0 ? Math.PI - 0.64 : -0.64); g.stroke(); }
  },
  diamond: (g, w, h) => {
    const k = w / 140, at = (u, v) => [w / 2 - u * k, h - (v + 12) * k], wedge = (r) => { g.beginPath(); g.moveTo(...at(0, 0)); g.arc(...at(0, 0), r * k, -Q - Math.PI / 4, -Q + Math.PI / 4); g.closePath(); }; g.fillStyle = '#8f6238'; wedge(90); g.fill(); g.beginPath(); g.arc(...at(0, 0), 9 * k, 0, 7); g.fill();
    g.save(); wedge(86); g.clip(); mow(g, w, h, 16, '#417a3a', '#4c8a44'); g.restore(); g.fillStyle = '#9c6b3e'; g.save(); wedge(90); g.clip(); g.beginPath(); g.arc(...at(0, 18.4), 29 * k, 0, 7); g.fill(); g.restore(); g.beginPath(); g.arc(...at(0, 0), 5 * k, 0, 7); g.fill();
    g.fillStyle = '#4c8a44'; g.beginPath(); for (const [u, v] of [[0, 4.5], [-15.5, 19.4], [0, 34.4], [15.5, 19.4]]) g.lineTo(...at(u, v)); g.fill(); g.fillStyle = '#9c6b3e'; g.beginPath(); g.arc(...at(0, 18.4), 2.7 * k, 0, 7); g.fill();
    g.strokeStyle = g.fillStyle = '#f7f5ee'; g.lineWidth = 0.3 * k; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(...at(0, 0)); g.lineTo(...at(s * 62, 62)); g.stroke(); } for (const [u, v] of BASES) { const [x, y] = at(u, v); g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-0.6 * k, -0.6 * k, 1.2 * k, 1.2 * k); g.restore(); }
  },
};
const flat = (map, w, l, cy = 0) => { const g = new THREE.PlaneGeometry(w, l).rotateX(-Q).rotateY(Math.PI).translate(0, 0, cy); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: 0.95, transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })); };
const crowd = ([a, b]) => canvas(256, 256, (g, w, h) => { const rng = mulberry32(9); for (let r = 0; r < 16; r++) { g.fillStyle = r % 2 ? '#8b8f92' : '#a5a9ab'; g.fillRect(0, r * 16, w, 16); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, r * 16, w, 3); for (let i = 0; i < 24; i++) { if (rng() < 0.22) continue; const x = i * 10.6 + rng() * 3; g.fillStyle = rng() < 0.6 ? a : rng() < 0.6 ? b : ['#f4f0e6', '#2f5fb0', '#e6b422'][Math.floor(rng() * 3)]; g.fillRect(x, r * 16 + 6, 7, 9); g.fillStyle = ['#e7b98f', '#8d5a3b', '#c98f65'][Math.floor(rng() * 3)]; g.fillRect(x + 1.5, r * 16 + 2, 4, 5); } } });
function stands({ top, deep, line, seats }, f) {
  const pos = [], uv = []; let s = 0; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], k = (f.x - a[0]) * n[0] + (f.z - a[1]) * n[1] > 0 ? deep : -deep, q = [[a[0], top, a[1], s, 1], [b[0], top, b[1], s + L, 1], [b[0] + n[0] * k, 1.3, b[1] + n[1] * k, s + L, 0], [a[0] + n[0] * k, 1.3, a[1] + n[1] * k, s, 0]]; for (const j of [0, 2, 1, 0, 3, 2]) { pos.push(q[j][0], q[j][1], q[j][2]); uv.push(q[j][3] / 13, q[j][4] * (top > 12 ? 2 : 1)); } const w = [q[3], q[2]]; for (const [m, y, v] of [[0, 1.3, 0.06], [1, 1.3, 0.06], [1, 0, 0], [0, 1.3, 0.06], [1, 0, 0], [0, 0, 0]]) { pos.push(w[m][0], y, w[m][2]); uv.push(w[m][3] / 13, v); } s += L; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const map = crowd(seats); map.wrapS = map.wrapT = THREE.RepeatWrapping; return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.9 }));
}
const board = (lines, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), litTexture(512, Math.round(512 * h / w), (g, W, H) => { W = 512; H = Math.round(512 * h / w); g.fillStyle = '#10141a'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((t, i) => { g.fillStyle = i ? '#ffd24a' : '#f7f5ee'; g.font = `900 ${H / lines.length * 0.72}px ${FACE}`; g.fillText(t, W / 2, H * (i + 0.54) / lines.length, W * 0.92); }); }, 1.1)); m.material.side = THREE.DoubleSide; return m; };
const tower = (u, v, h, turn) => [cyl(u, h / 2, v, 0.5, 0.3, h, STEEL), box(u, h, v, 7, 3.4, 0.5, STEEL, 0, turn), ...[-2.6, -0.9, 0.9, 2.6].flatMap((k) => [-0.8, 0.8].map((y) => ball(u + Math.cos(turn) * k + Math.sin(turn) * 0.4, h + y, v - Math.sin(turn) * k + Math.cos(turn) * 0.4, 0.55, 1, 0xfff4cf)))];
const goalpost = (v) => [cyl(0, 1.5, v, 0.16, 0.16, 3, YELLOW), box(0, 3.05, v, 5.7, 0.16, 0.16, YELLOW), ...[-2.8, 2.8].map((x) => cyl(x, 7.6, v, 0.07, 0.07, 9.2, YELLOW))], net = (v, s) => [...[-3.66, 3.66].flatMap((x) => [cyl(x, 1.22, v, 0.08, 0.08, 2.44, WHITE), box(x, 1.2, v + s * 1.1, 0.04, 2.3, 2.1, 0xb9bec2)]), box(0, 2.44, v, 7.4, 0.14, 0.14, WHITE), box(0, 1.15, v + s * 2.1, 7.3, 2.2, 0.04, 0xb9bec2)];
const EXTRA = { gridiron: [...goalpost(-55), ...goalpost(55)], pitch: [...net(-52, -1), ...net(52, 1), ...[[-40, -46], [40, -46], [-40, 46], [40, 46]].flatMap(([u, v]) => tower(u, v, 17, u > 0 ? -Q : Q))], diamond: [...[[-52, 34], [52, 34], [-36, 84], [36, 84]].flatMap(([u, v]) => tower(u, v, 24, u > 0 ? -2.2 : 2.2)), ...[-1, 1].map((s) => cyl(s * 62, 8, 62, 0.16, 0.12, 16, YELLOW)), box(0, 1.1, -7, 15, 2.2, 0.3, 0x2f5a3f)] };
const BOARDS = { gridiron: [['RENT 41', 'TENANTS 0'], 15, 5, [0, 23, -64], 0], pitch: [['AWAY 1', 'HOME: PENDING'], 11, 3.6, [0, 9.2, -57], 0], diamond: [['INNING 9', 'TIPS 0'], 13, 5, [0, 10, 88], Math.PI] };

export class GroundsView {
  constructor() {
    this.group = new THREE.Group(); const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }); this.fields = FIELDS.map((f) => ({ f, group: null })); this.paint = paint; this.decade = 0;
    this.doors = DOORS.flatMap((d) => [d.out, d.in].map((at, i) => { const g = new THREE.Group(), frame = new THREE.Mesh(solidsToGeometry([box(-2.7, 2.1, 0, 0.5, 4.2, 0.7, YELLOW), box(2.7, 2.1, 0, 0.5, 4.2, 0.7, YELLOW), box(0, 4.3, 0, 5.9, 0.5, 0.7, YELLOW)]), paint), glow = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 4.1).translate(0, 2.05, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.15, 0.5), transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })), sign = board(i ? ['EXIT', 'PLEASE TIP'] : ['FIELD LEVEL', 'STAFF ONLY'], 5, 1.5); sign.position.set(0, 5.4, 0.1); g.add(frame, glow, sign); g.position.set(at.x, LOW, at.z); g.rotation.y = at.h; this.group.add(g); return { d, g }; }));
    this.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(BALL.r, 2), new THREE.MeshStandardMaterial({ map: canvas(256, 128, (g, w, h) => { g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#17181b'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((i + (j % 2) * 0.5) * w / 6 + 14, (j + 0.5) * h / 4, 11, 0, 7); g.fill(); } }), roughness: 0.6 })); this.ball.castShadow = true; this.group.add(this.ball);
  }
  raise(f) {
    const g = new THREE.Group(), park = f.id === 'diamond', map = canvas(...(park ? [1120, 832] : [512, Math.round(512 * f.l / f.w)]), PAINT[f.id]), face = park ? flat(map, 140, 104, 40) : flat(map, f.w, f.l); face.position.y = 0.05; face.receiveShadow = true; const extra = new THREE.Mesh(solidsToGeometry(EXTRA[f.id]), this.paint); extra.castShadow = true; g.add(face, extra); const [lines, w, h, at, turn] = BOARDS[f.id], b = board(lines, w, h); b.position.set(...at); b.rotation.y = turn; g.add(b);
    g.position.set(f.x, LOW, f.z); g.rotation.y = f.h; const all = new THREE.Group(); all.add(g); if (WALLS[f.id]) all.add(stands(WALLS[f.id], f)); this.group.add(all); return all;
  }
  /** x, z: the camera. A field is painted the first time you come near it. */
  update(grounds, decade, x, z) {
    for (const o of this.fields) { const on = o.f.from <= decade + 9 && Math.hypot(o.f.x - x, o.f.z - z) < SEEN; if (on && !o.group) o.group = this.raise(o.f); if (o.group) o.group.visible = on; } for (const { d, g } of this.doors) g.visible = d.from <= decade + 9 && Math.hypot(g.position.x - x, g.position.z - z) < 260;
    const f = this.fields[2], b = grounds.ball; this.ball.visible = !!f.group?.visible; if (this.ball.visible) { const p = fromField(f.f, b.u, b.v); this.ball.position.set(p.x, LOW + BALL.r, p.z); this.ball.rotation.set(b.roll * Math.cos(f.f.h), 0, -b.roll * Math.sin(f.f.h)); }
  }
}
