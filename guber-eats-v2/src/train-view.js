/* Tracks, trains and crossing signals. */
import * as THREE from 'three';
import { CAR, LINES, Trains, along } from './train.js';
import { solidsToGeometry } from './locals-view.js';
import { box, cyl, ball } from './local-shapes.js';

const CHUNK = 420, SEEN = 1100, MAX = 64, Q = Math.PI / 2, STEEL = 0x9aa0a6, DARK = 0x26282c, WHITE = 0xffffff, L = CAR, C = new THREE.Color(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4();
const TAGS = ['DOINK', 'RENT!', 'LOAD IN 5PM', 'HI MOM', 'BASS', 'WHO DREW THIS'], PAINT = [0x8a3b2c, 0x7a4a30, 0x3f5a6b, 0x55604a, 0xa8752e, 0x5a4a5c, 0x8f8a80, 0x6b2f33], ENGINE = [0x24476b, 0x2a2c33, 0xc9a227];
const trucks = [-1, 1].flatMap((e) => [-1, 1].flatMap((k) => [-0.75, 0.75].map((x) => cyl(x, 0.55, e * (L / 2 - 2.4) + k * 0.85, 0.42, 0.42, 0.16, DARK, 0, 0, Q)))), frame = [box(0, 1.05, 0, 2.7, 0.25, L, DARK), box(0, 1, L / 2 + 0.4, 0.3, 0.25, 0.8, DARK), ...trucks];
/** White is where each car's own paint goes. */
const KINDS = [
  [...frame, box(0, 2.6, -1.4, 2.1, 2.7, L - 4.6, WHITE), box(0, 2.9, L / 2 - 2.6, 2.9, 3.4, 2.4, WHITE), box(0, 1.9, L / 2 - 0.8, 2.3, 1.5, 1.4, WHITE), box(0, 3.95, L / 2 - 1.38, 2.3, 0.75, 0.06, 0x18222c), ...[-1.46, 1.46].map((x) => box(x, 3.7, L / 2 - 2.6, 0.05, 0.75, 1.5, 0x18222c)), box(0, 4.1, -2, 1.2, 0.3, 5, DARK), ...[-0.35, 0.35].map((x) => ball(x, 2.95, L / 2 - 0.1, 0.17, 1, 0xfff3c0)), box(0, 1.35, L / 2 + 0.05, 2.7, 0.5, 0.1, 0xe6b422)],
  [...frame, box(0, 2.95, 0, 2.95, 3.5, L - 0.3, WHITE), box(0, 4.76, 0, 2.7, 0.14, L - 0.3, 0x8d8f92), ...[-1.5, 1.5].flatMap((x) => [box(x, 2.9, 0, 0.06, 3, 2.8, 0x6d665c), ...[-5.5, -3, 3, 5.5].map((z) => box(x, 2.95, z, 0.05, 3.4, 0.12, 0x5e5850))])],
  [...frame, cyl(0, 2.65, 0, 1.42, 1.42, L - 1.2, 0x2f3136, Q), box(0, 4.2, 0, 0.9, 0.4, 0.9, STEEL), box(0, 2.65, 0, 2.88, 0.35, L - 1.3, WHITE)],
  [...frame, box(0, 3, 0, 2.9, 2.6, L - 0.6, WHITE), ...[-4.6, -1.5, 1.5, 4.6].map((z) => box(0, 1.5, z, 1.5, 0.7, 1.6, DARK)), box(0, 4.3, 0, 1.8, 0.2, L - 1.5, 0x55524c), ...Array.from({ length: 7 }, (_, i) => box(0, 3, (i - 3) * 2.1, 2.98, 2.6, 0.12, 0x6a665e))],
  [box(0, 0.95, 0, 2.7, 0.3, L, DARK), ...trucks, box(0, 2.35, 0, 2.6, 2.5, L - 1.8, WHITE), box(0, 4.88, 0, 2.6, 2.5, L - 1.8, 0xb8bcc0), box(0, 3.6, 0, 2.66, 0.05, L - 1.8, DARK)],
];
function tagTexture(t, i) { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'); g.translate(256, 84); g.rotate(-0.04 + (i % 3) * 0.03); g.font = '900 104px "Marker Felt","Comic Sans MS",cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = ['#111', '#f7f3e4', '#2a1147'][i % 3]; g.strokeText(t, 0, 0, 440); g.lineWidth = 9; g.strokeStyle = '#fff'; g.strokeText(t, 0, 0, 440); g.fillStyle = ['#ff4fa0', '#38c6d9', '#ffd02e', '#7ddb5a', '#ff7a2a', '#b98cff'][i % 6]; g.fillText(t, 0, 0, 440); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; }

/** One stretch of track. Rails sit in the road at a crossing, and a girder deck carries them over water and the freeway. */
function stretch(line, from, to, onStreet) {
  const pos = [], nor = [], col = [], quad = (a, b, c, d, n, hex) => { C.set(hex); for (const p of [a, b, c, a, c, d]) { pos.push(...p); nor.push(...n); col.push(C.r, C.g, C.b); } };
  const at = (s) => { const p = along(line, s), f = Math.sin(p.h), g = Math.cos(p.h); return (x, y, z = 0) => [p.x + g * x + f * z, y, p.z - f * x + g * z]; };
  for (let s = from; s < to; s += 4) {
    const a = at(s), b = at(Math.min(s + 4, to)), m = along(line, s + 2), road = onStreet(m.x, m.z), over = !road && line.bridges.some(([p, q]) => s + 4 > p && s < q), y = road ? 0.02 : 0.24, up = [0, 1, 0], strip = (x0, x1, h, c) => quad(a(x0, h), b(x0, h), b(x1, h), a(x1, h), up, c);
    if (!road) { strip(-1.75, 1.75, y, over ? 0x4a4642 : 0x6f675e); for (const x of [-1.75, 1.75]) { const k = Math.sign(x), low = over ? -1.1 : 0, wide = over ? 0 : 0.5, n = [k * Math.cos(m.h), 0.4, -k * Math.sin(m.h)]; const e = [a(x, y), b(x, y), b(x + k * wide, low), a(x + k * wide, low)]; quad(...(k > 0 ? e : [e[1], e[0], e[3], e[2]]), n, over ? 0x3d4f52 : 0x5f584f); if (over) { const w = [a(x, 1.1), b(x, 1.1), b(x, y), a(x, y)]; for (const [q, d] of [[w, 1], [[w[1], w[0], w[3], w[2]], -1]]) quad(...q, [d * n[0], 0, d * n[2]], 0x3d4f52); } } for (let k = 0.4; k < 4; k += 1.2) { const t = at(s + k); quad(t(-1.3, y + 0.03, -0.14), t(-1.3, y + 0.03, 0.14), t(1.3, y + 0.03, 0.14), t(1.3, y + 0.03, -0.14), up, 0x46382c); } }
    for (const x of [-0.75, 0.75]) { strip(x - 0.05, x + 0.05, y + (road ? 0.02 : 0.15), 0xb9bec4); if (!road) for (const k of [-1, 1]) { const e = [a(x + k * 0.05, y + 0.15), b(x + k * 0.05, y + 0.15), b(x + k * 0.05, y), a(x + k * 0.05, y)]; quad(...(k > 0 ? e : [e[1], e[0], e[3], e[2]]), [k * Math.cos(m.h), 0, -k * Math.sin(m.h)], 0x6d5a4c); } }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); g.computeBoundingSphere(); return g;
}

export class TrainView {
  constructor(query) {
    this.group = new THREE.Group(); const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), under = (x, z) => query.onStreet(x, z);
    this.track = LINES.flatMap((line) => Array.from({ length: Math.ceil(line.length / CHUNK) }, (_, i) => ({ line, from: i * CHUNK, to: Math.min(line.length, (i + 1) * CHUNK), mid: along(line, (i + 0.5) * CHUNK), mesh: null }))); this.paint = paint; this.under = under;
    const many = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; this.group.add(o); return o; };
    this.cars = KINDS.map((k) => { const o = many(solidsToGeometry(k), paint, MAX); o.castShadow = true; o.setColorAt(0, C.set(WHITE)); return o; });
    const side = new THREE.PlaneGeometry(5.6, 1.75), both = [Q, -Q].map((r) => side.clone().rotateY(r).translate(Math.sign(r) * 1.56, 2.5, -4.2)); this.tags = TAGS.map((t, i) => { const map = tagTexture(t, i), m = new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }); return both.map((g) => many(g, m, 16)); });
    const N = LINES.reduce((s, l) => s + l.crossings.length, 0) * 2; this.posts = many(solidsToGeometry([cyl(0, 1.7, 0, 0.07, 0.07, 3.4, STEEL), box(0, 3.2, 0.06, 1.5, 0.22, 0.05, WHITE, 0, 0, 0.75), box(0, 3.2, 0.09, 1.5, 0.22, 0.05, WHITE, 0, 0, -0.75), box(0, 2.35, 0.03, 1.1, 0.1, 0.08, DARK), ...[-0.42, 0.42].map((x) => cyl(x, 2.35, 0.06, 0.2, 0.2, 0.1, DARK, Q)), box(0, 0.75, -0.25, 0.5, 1.1, 0.5, STEEL)]), paint, N); this.arms = many(solidsToGeometry(Array.from({ length: 8 }, (_, i) => box(-0.3 - i * 0.5, 0, 0.18, 0.5, 0.13, 0.07, i % 2 ? WHITE : 0xc8202c))), paint, N);
    this.lamps = [-0.42, 0.42].map((x) => many(new THREE.CircleGeometry(0.17, 12).translate(x, 2.35, 0.13), new THREE.MeshStandardMaterial({ color: 0x4a0a0a, emissive: 0xff2010, emissiveIntensity: 0 }), N));
    this.gates = LINES.flatMap((l) => l.crossings.flatMap((c) => [0, Math.PI].map((turn) => { const h = c.h + turn, f = Math.sin(h), g = Math.cos(h), r = c.w / 2 + 0.7; return { c, open: 1, x: c.x - f * 5 - g * r, z: c.z - g * 5 + f * r, h: h + Math.PI, wide: Math.min(1.35, c.w / 8.4) }; })));
    this.gates.forEach((g, i) => { M.makeRotationY(g.h).setPosition(g.x, 0.1, g.z); for (const o of [this.posts, ...this.lamps]) o.setMatrixAt(i, M); }); for (const o of [this.posts, ...this.lamps, this.arms]) o.count = N;
  }
  /** x, z: the camera. */
  update(dt, time, trains, x, z) {
    let built = 0; for (const t of this.track) { const near = Math.hypot(t.mid.x - x, t.mid.z - z) < SEEN; if (near && !t.mesh && !built) { built = 1; t.mesh = new THREE.Mesh(stretch(t.line, t.from, t.to, this.under), this.paint); t.mesh.receiveShadow = true; this.group.add(t.mesh); } if (t.mesh) t.mesh.visible = near; }
    const n = this.cars.map(() => 0), tagged = this.tags.map(() => 0); for (const c of trains.rolling()) {
      if (Math.hypot(c.x - x, c.z - z) > SEEN) continue; const o = this.cars[c.kind], i = n[c.kind]; if (i >= MAX) continue; n[c.kind] += 1; M.makeRotationY(c.h).setPosition(c.x, 0.2, c.z); o.setMatrixAt(i, M); o.setColorAt(i, C.set(c.kind ? PAINT[c.paint % PAINT.length] : ENGINE[c.paint % ENGINE.length]));
      const t = c.paint % 11; if (c.kind === 1 && t < TAGS.length && tagged[t] < 16) { for (const m of this.tags[t]) m.setMatrixAt(tagged[t], M); tagged[t] += 1; }
    }
    this.cars.forEach((o, k) => { o.count = n[k]; o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; }); this.tags.forEach((two, k) => { for (const m of two) { m.count = tagged[k]; m.instanceMatrix.needsUpdate = true; } });
    const blink = Math.floor(time * 2.2) % 2; this.lamps.forEach((o, k) => { o.material.emissiveIntensity = blink === k ? 2.4 : 0; }); this.gates.forEach((g, i) => { g.open += ((g.c.shut ? 0 : 1) - g.open) * Math.min(1, dt * 1.6); M.makeRotationY(g.h).setPosition(g.x, 1.05, g.z); M2.makeRotationZ(-g.open * 1.45).scale(this.scale(g.wide)); this.arms.setMatrixAt(i, M.multiply(M2)); M.makeRotationY(g.h).setPosition(g.x, g.c.shut ? 0.1 : -50, g.z); for (const o of this.lamps) o.setMatrixAt(i, M); }); for (const o of [this.arms, ...this.lamps]) o.instanceMatrix.needsUpdate = true;
  }
  scale(w) { return (this.size ||= new THREE.Vector3()).set(w, 1, 1); }
}
export { Trains };
