/* Draws the march: the crowd, the police lines, gas, water tables and you, a courier on foot. Plain shapes, a few instanced meshes. */
import * as THREE from 'three';
import { Config } from './config.js';
import { box, canvas, lettering, paint, person, pivot, put } from './rides-view.js';

const M = Config.march, MAX = M.max; export const SKINS = ['#8d5a3c', '#5b3a29', '#c99470', '#e6b893', '#6f4630', '#a9714f'], HAIR = ['#1c1512', '#3a2417', '#17120f', '#7a4a24', '#2a1d18', '#c9a45c', '#5b5560', '#b8483e'], SHIRTS = ['#d9b44a', '#3f6fa8', '#b8483e', '#e9e2d2', '#4a7d5b', '#7a5aa0', '#2c2c34', '#d9823b']; const SIGNS = ['BLACK LIVES MATTER', 'NO JUSTICE NO PEACE', 'WE ARE STILL HERE', 'JUSTICE'], COPS = 34, CLOUDS = 14, PUFFS = 14;
export const tint = (hex) => new THREE.Color(hex);
/** One soft puff. */
const smoke = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(0.45, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
/** Many of one shape. set(i, matrix), then done(count). */
export function many(group, geo, mat, max) { const q = new THREE.InstancedMesh(geo, mat, max); q.frustumCulled = false; q.castShadow = true; q.count = 0; group.add(q); return q; }

/** Several shapes, each with its own colour, as one. */
function join(parts) {
  const g = new THREE.BufferGeometry(), all = parts.map(([p, c]) => [p.index ? p.toNonIndexed() : p, tint(c)]); for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.Float32BufferAttribute(all.flatMap(([p]) => [...p.attributes[k].array]), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(all.flatMap(([p, c]) => Array.from({ length: p.attributes.position.count }, () => [c.r, c.g, c.b]).flat()), 3)); return g;
}
const strap = (y, r) => new THREE.TorusGeometry(r * 1.05, r * 0.1, 6, 24).rotateX(Math.PI / 2).translate(0, y, 0), front = (y, r, from, to, out = 1.13) => new THREE.SphereGeometry(r * out, 18, 10, 0, Math.PI, Math.PI * from, Math.PI * (to - from)).translate(0, y, 0);
/** A cloth mask from the nose to under the chin, with loops that show from behind. For a head of radius r at height y, facing +z. */
const mask = (y, r) => join([[front(y, r, 0.42, 0.9), '#ffffff'], [strap(y - r * 0.05, r), '#ffffff']]);
const goggles = (y, r) => join([[front(y, r, 0.3, 0.44, 1.2), '#7fd0e6'], [strap(y + r * 0.35, r), '#17181b']]);
/** A gas mask: grey rubber, one wide tinted visor and a filter on each cheek. Never two round pale eyes on a dark head, which reads as a caricature. */
const respirator = (y, r) => join([[front(y, r, 0.46, 0.95, 1.2), '#8a9186'], [front(y, r, 0.26, 0.47, 1.24), '#2f7f96'], [strap(y + r * 0.45, r), '#5d635b'], [strap(y - r * 0.2, r), '#5d635b'], ...[-1, 1].map((s) => [new THREE.CylinderGeometry(r * 0.36, r * 0.36, r * 0.3, 14).rotateX(Math.PI / 2).rotateY(s * 0.9).translate(s * r * 0.98, y - r * 0.5, r * 0.85), '#d0568c'])]);
/** Hair, or a police helmet, over the top and back of the head. */
export const cap = (y, r, down) => new THREE.SphereGeometry(r * 1.1, 16, 8, 0, Math.PI * 2, 0, Math.PI * down).rotateX(-0.45).translate(0, y, 0);
/** What somebody in the crowd wears over the mouth and eyes. */
const gear = (id) => (id % 6 === 4 ? 'respirator' : id % 3 === 1 ? 'goggles' : 'mask');
const cloth = (color) => paint(color, { side: THREE.DoubleSide, roughness: 0.9, vertexColors: true }), MASKS = ['#f2efe8', '#8fc7dd', '#17181b', '#d8412f', '#e8c24a', '#f2efe8'];
/** People as four instanced parts. */
export class Figures {
  constructor(group, max, { legs, torso, head, extra }) {
    this.legs = many(group, new THREE.BoxGeometry(0.17, 0.8, 0.2).translate(0, -0.4, 0), paint('#ffffff'), max * 2); this.torso = many(group, new THREE.CapsuleGeometry(0.23, 0.42, 4, 10).scale(1, 1, 0.72).translate(0, 1.16, 0), paint('#ffffff'), max); this.head = many(group, new THREE.SphereGeometry(0.17, 14, 10).translate(0, 1.72, 0), paint('#ffffff'), max); this.arms = many(group, new THREE.BoxGeometry(0.11, 0.6, 0.13).translate(0, -0.27, 0), paint('#ffffff'), max * 2);
    for (let i = 0; i < max; i++) { const c = tint(torso(i)); this.torso.setColorAt(i, c); this.head.setColorAt(i, tint(head(i))); for (const k of [0, 1]) { this.legs.setColorAt(i * 2 + k, tint(legs(i))); this.arms.setColorAt(i * 2 + k, extra ? tint(extra) : c); } }
    this.b = new THREE.Matrix4(); this.t = new THREE.Matrix4(); this.r = new THREE.Matrix4(); this.e = new THREE.Euler(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.one = new THREE.Vector3(1, 1, 1);
  }
  /** swing: walking phase, 0 when standing. pose: 'sit' for people blinded by gas. arms: how far they are raised. lean: 0 upright, a quarter turn flat on the face. */
  put(i, x, y, z, h, swing, sit = false, arms = 0, lean = 0) {
    const B = this.b.compose(this.v.set(x, sit ? y - 0.62 : y, z), this.q.setFromEuler(this.e.set(sit ? 0.25 : lean, h, 0, 'YXZ')), this.one); this.torso.setMatrixAt(i, B); this.head.setMatrixAt(i, B);
    for (const k of [0, 1]) { const s = k ? 1 : -1; this.legs.setMatrixAt(i * 2 + k, this.t.multiplyMatrices(B, this.r.makeRotationX(sit ? -1.45 : swing * s * 0.6).setPosition(s * 0.11, 0.82, 0))); this.arms.setMatrixAt(i * 2 + k, this.t.multiplyMatrices(B, this.r.makeRotationX(sit ? -2.5 : -arms - swing * s * 0.45).setPosition(s * 0.29, 1.42, 0))); }
  }
  hide(i) { const z = this.zero ??= new THREE.Matrix4().makeScale(0, 0, 0); this.torso.setMatrixAt(i, z); this.head.setMatrixAt(i, z); for (const k of [0, 1]) { this.legs.setMatrixAt(i * 2 + k, z); this.arms.setMatrixAt(i * 2 + k, z); } }
  done(n) { this.torso.count = this.head.count = n; this.legs.count = this.arms.count = n * 2; for (const m of [this.torso, this.head, this.legs, this.arms]) m.instanceMatrix.needsUpdate = true; }
}

export class MarchView {
  constructor(query) {
    this.query = query; const g = this.group = new THREE.Group(); this.crowd = new Figures(g, MAX, { legs: (i) => ['#2f3a52', '#4a4a4f', '#6a5a44'][i % 3], torso: (i) => SHIRTS[(i * 5) % 8], head: (i) => SKINS[(i * 7) % 6] }); this.masks = many(g, mask(1.72, 0.17), cloth('#ffffff'), MAX); for (let i = 0; i < MAX; i++) this.masks.setColorAt(i, tint(MASKS[(i * 5) % 6])); this.goggles = many(g, goggles(1.72, 0.17), cloth('#ffffff'), MAX); this.respirators = many(g, respirator(1.72, 0.17), cloth('#ffffff'), MAX);
    this.signs = SIGNS.map((t) => { const m = many(g, new THREE.BoxGeometry(1.15, 0.72, 0.03).translate(0, 2.55, 0.2), canvas(512, 320, (c) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#17120f'; c.textAlign = 'center'; c.font = '900 84px Helvetica,Arial,sans-serif'; const w = t.split(' '), rows = w.length > 3 ? [w.slice(0, 2).join(' '), w.slice(2).join(' ')] : w; rows.forEach((r, i) => c.fillText(r, 256, 188 + (i - (rows.length - 1) / 2) * 92, 470)); }), MAX); return m; }); this.sticks = many(g, new THREE.BoxGeometry(0.04, 1.1, 0.04).translate(0, 1.85, 0.18), paint('#9a7a4f'), MAX);
    this.cops = new Figures(g, COPS, { legs: () => '#14161c', torso: () => '#1b2029', head: (i) => SKINS[(i * 5) % 6], extra: '#1b2029' }); this.hair = many(g, cap(1.72, 0.17, 0.46), paint('#ffffff', { roughness: 0.95 }), MAX); for (let i = 0; i < MAX; i++) this.hair.setColorAt(i, tint(HAIR[(i * 3) % 8])); this.helmets = many(g, cap(1.74, 0.19, 0.5), paint('#2b3a5c', { roughness: 0.35 }), COPS); this.copMasks = many(g, respirator(1.72, 0.17), cloth('#ffffff'), COPS); this.shields = many(g, new THREE.BoxGeometry(0.62, 1.2, 0.04).translate(0, 1.1, 0.5), new THREE.MeshStandardMaterial({ color: 0x9fb4c4, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.5 }), COPS);
    this.puffs = many(g, new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: smoke(), color: 0xcdbfa6, transparent: true, opacity: 0.55, depthWrite: false }), CLOUDS * PUFFS); this.puffs.castShadow = false; this.cans = many(g, new THREE.CylinderGeometry(0.09, 0.09, 0.32, 10).rotateZ(Math.PI / 2).translate(0, 0.1, 0), paint('#8f959c', { metalness: 0.7, roughness: 0.3 }), CLOUDS); this.rings = many(g, new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.7, 0.25), transparent: true, opacity: 0.75, depthWrite: false }), CLOUDS); this.rings.castShadow = false;
    this.gate = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 0.8), transparent: true, opacity: 0.35, depthWrite: false })); this.gates = [this.gate, this.gate.clone(), this.gate.clone()]; g.add(...this.gates);
    this.tables = [0, 1, 2].map(() => { const t = new THREE.Group(), white = paint('#f4efe4'); put(t, box(2, 0.08, 0.8), white, 0, 0.8, 0); for (const x of [-0.9, 0.9]) for (const z of [-0.3, 0.3]) put(t, box(0.06, 0.8, 0.06), paint('#555555'), x, 0.4, z); t.userData.jugs = [-0.7, -0.35, 0, 0.35, 0.7].map((x) => put(t, box(0.2, 0.3, 0.2), paint('#bfe3f2', { roughness: 0.2 }), x, 1, 0)); put(t, box(1.7, 0.42, 0.03), lettering('FREE WATER', 512, 128, '#2f7f86', '#f6ead2', 84), 0, 0.52, 0.42); put(t, box(1.7, 0.42, 0.03), lettering('FREE WATER', 512, 128, '#2f7f86', '#f6ead2', 84), 0, 0.52, -0.42, 0, Math.PI); g.add(t); return t; });
    this.me = new THREE.Group(); this.body = person(this.me, 0, 0.86, 0, 0, SKINS[0], '#f0a92c'); this.body.add(new THREE.Mesh(mask(0.84, 0.165), cloth('#f2efe8'))); put(this.me, box(0.52, 0.5, 0.42), paint('#d8412f'), 0, 1.3, -0.42); put(this.me, box(0.44, 0.16, 0.02), lettering('GUBER', 256, 96, '#d8412f', '#f6ead2', 64), 0, 1.36, -0.64, 0, Math.PI); this.jug = put(this.me, box(0.17, 0.28, 0.17), paint('#bfe3f2', { roughness: 0.2 }), 0.36, 0.95, 0.24); this.splash = many(g, new THREE.SphereGeometry(0.07, 6, 5), paint('#cfefff', { emissive: 0x335566 }), 24); g.add(this.me); this.splashAge = 9;
    this.mat = new THREE.Matrix4(); this.pos = new THREE.Vector3(); this.scl = new THREE.Vector3(); this.rot = new THREE.Quaternion(); this.faces = []; this.facing = new THREE.Quaternion(); this.spin = new THREE.Quaternion(); this.fwd = new THREE.Vector3(0, 0, 1);
  }
  y(x, z) { return this.query.groundAt(x, z); }
  spot(m, i, x, y, z, k, h = 0, kz = k) { m.setMatrixAt(i, this.mat.compose(this.pos.set(x, y, z), this.rot.setFromAxisAngle(this.up ??= new THREE.Vector3(0, 1, 0), h), this.scl.set(k, k, kz))); }
  pour() { this.splashAge = 0; }
  /** Smoke always faces whoever is looking. */
  face(q) { this.facing.copy(q); }
  update(dt, M0, time) {
    const { way } = M0, at = (o) => way.at(o.s, o.u), n = [0, 0, 0, 0]; let sticks = 0, gog = 0, res = 0; const none = this.none ??= new THREE.Matrix4().makeScale(0, 0, 0);
    for (const q of M0.people) {
      const c = q.id; // everybody keeps their own place in the list, and so their own clothes
      if (q.state === 'taken' || (q.state === 'safe' && (q.gone = (q.gone || 0) + dt) > 2.5)) { this.crowd.hide(c); this.hair.setMatrixAt(c, none); this.masks.setMatrixAt(c, none); continue; } if (q.state === 'safe') { q.s += 3 * dt; } const p = at(q), y = this.y(p.x, p.z), down = q.state === 'down', walk = q.state === 'safe' || q.moving, h = this.faces[q.id] = p.h; this.crowd.put(c, p.x, y, p.z, h, walk ? Math.sin(time * 9 + q.id) : 0, down, q.id % 3 ? 0 : 2.4); const B = this.crowd.b;
      this.hair.setMatrixAt(c, B); const wears = gear(c); this.masks.setMatrixAt(c, wears === 'respirator' ? none : B); if (wears === 'goggles') this.goggles.setMatrixAt(gog++, B); if (wears === 'respirator') this.respirators.setMatrixAt(res++, B); if (!(q.id % 3) && !down) { const k = (q.id / 3) % 4; this.signs[k].setMatrixAt(n[k]++, B); this.sticks.setMatrixAt(sticks++, B); }
    }
    const c = M0.people.length; this.crowd.done(c); this.hair.count = c; this.masks.count = c; this.goggles.count = gog; this.respirators.count = res; this.sticks.count = sticks; this.signs.forEach((s, i) => { s.count = n[i]; });
    let k = 0; const cop = (s, u, back, i) => { if (k >= COPS) return; const p = way.at(s, u); this.cops.put(k, p.x, this.y(p.x, p.z), p.z, p.h + (back ? Math.PI : 0), back ? 0 : Math.sin(time * 6 + i) * 0.7, false, 1.1); this.copMasks.setMatrixAt(k, this.cops.b); this.helmets.setMatrixAt(k, this.cops.b); this.shields.setMatrixAt(k++, this.cops.b); };
    const H = M0.half(M0.line), rows = Math.min(16, Math.ceil(H * 2 / 1.25)); for (let i = 0; i < rows; i++) cop(M0.line, -H + (i + 0.5) * H * 2 / rows, false, i);
    this.gates.forEach((g, j) => { const o = M0.kettles[j]; g.visible = !!o && o.age >= 0 && !o.through; if (!o || o.age < 0 || o.s < M0.line) return; const [a, b] = M0.gap(o), W = M0.half(o.s), p = way.at(o.s, (a + b) / 2); if (g.visible) { g.position.set(p.x, this.y(p.x, p.z) + 0.05, p.z); g.rotation.y = p.h; g.scale.set(b - a, 1, 3); } for (let u = -W + 0.5; u < W; u += 1.15) if (u < a - 0.2 || u > b + 0.2) cop(o.s, u, true, u); });
    this.cops.done(k); this.shields.count = this.copMasks.count = this.helmets.count = k;
    let f = 0, r = 0, e = 0; for (const a of M0.canisters.slice(0, CLOUDS)) { const p = at(a), y = this.y(p.x, p.z); if (a.age < 0) { const t = -a.age / Config.march.fuse, s = way.at(a.s - t * 26, a.u); this.spot(this.cans, e++, s.x, y + Math.sin(t * Math.PI) * 9 + 0.1, s.z, 1.6, time * 14); this.spot(this.rings, r++, p.x, y + 0.08, p.z, Config.march.gasRadius * (1 - t * 0.35)); continue; } this.spot(this.cans, e++, p.x, y, p.z, 1.6, a.seed * 6); for (let i = 0; i < PUFFS && a.r > 0.1; i++) { const w = i * 2.4 + a.seed * 9 + a.age * 0.25, d = a.r * 0.62 * Math.sqrt(i / PUFFS), k0 = a.r * (0.36 + (i % 3) * 0.07); this.puffs.setMatrixAt(f++, this.mat.compose(this.pos.set(p.x + Math.sin(w) * d, y + a.r * (0.2 + (i % 4) * 0.07) + Math.sin(w * 3 + time) * 0.2, p.z + Math.cos(w) * d), this.rot.copy(this.facing).multiply(this.spin.setFromAxisAngle(this.fwd, w)), this.scl.setScalar(k0))); } }
    for (const [m, v] of [[this.puffs, f], [this.rings, r], [this.cans, e]]) m.count = v;
    this.tables.forEach((t, i) => { const o = M0.tables[i]; t.visible = !!o; if (!o) return; const p = at(o); t.position.set(p.x, this.y(p.x, p.z), p.z); t.rotation.y = p.h; t.userData.jugs.forEach((j) => { j.visible = !o.used; }); });
    const P = M0.p, p = at(P), y = this.y(p.x, p.z), move = Math.hypot(P.v, P.side), turn = move > 0.6 ? p.h + Math.atan2(-P.side, P.v) : this.turn ?? p.h; this.turn = this.turn === undefined ? turn : this.turn + Math.atan2(Math.sin(turn - this.turn), Math.cos(turn - this.turn)) * Math.min(1, dt * 10); this.me.position.set(p.x, y, p.z); this.me.rotation.y = this.turn; this.stride = (this.stride || 0) + move * dt * 1.9; const sw = Math.sin(this.stride) * Math.min(1, move / 3) * 0.8; this.body.legs?.forEach((l, i) => { l.rotation.x = i ? sw : -sw; });
    this.splashAge += dt; let d = 0; if (this.splashAge < 0.6) for (; d < 24; d++) { const w = d * 2.4, v = 1.2 + (d % 5) * 0.5, t = this.splashAge; this.spot(this.splash, d, p.x + Math.sin(w) * v * t * 3, y + 1.2 + v * t * 1.6 - 6 * t * t, p.z + Math.cos(w) * v * t * 3, 1); } this.splash.count = d;
    for (const m of [this.masks, this.hair, this.helmets, this.goggles, this.respirators, this.copMasks, this.sticks, ...this.signs, this.shields, this.puffs, this.rings, this.cans, this.splash]) m.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.group.removeFromParent(); this.group.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } o.dispose?.(); }); }
}
