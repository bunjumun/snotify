/* What is up in the sky: a small plane with a banner, a blimp on game years, balloons, jets on their way to somewhere else, and starlings at dusk. */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';
import { ball, box, cyl } from './local-shapes.js';
import { litTexture } from './signs.js';
import { mulberry32 } from './util.js';

const Q = Math.PI / 2, WHITE = 0xf4f0e6;
/** The banner, by decade. Every word is a joke. */
export const BANNERS = { 1990: ['PAGE ME, BRENDA', 'OHIO: IT IS FINE', 'WET T-SHIRTS, DRY CEREAL'], 2000: ['LOFTS FROM THE 190s', 'WILL YOU ADD ME, KAREN', 'BURN YOUR OWN CD'], 2010: ['LUXURY LIVING, NO PARKING', 'FOLLOW THIS PLANE', 'BRUNCH: IT IS LUNCH'], 2020: ['RENT IS DUE', 'THIS PLANE HAS A PODCAST', 'NOW HIRING PILOT'] };
const BLIMP = { 1990: 'BUDGET TIRE', 2000: 'GAME DAY', 2010: 'GUBER', 2020: 'GUBER EATS THE SKY' };
const plane = [cyl(0, 0, 0, 0.75, 0.35, 7, WHITE, -Q), box(0, 0.85, 0.8, 11, 0.16, 1.5, 0xc8202c), box(0, 0.2, -3.2, 3.6, 0.12, 0.8, 0xc8202c), box(0, 0.9, -3.3, 0.12, 1.5, 0.9, 0xc8202c), box(0, 0.6, 0.9, 1, 0.6, 1.5, 0x22303c), ...[-0.9, 0.9].map((x) => ball(x, -1, 1.2, 0.3, 1, 0x222222)), box(0, 0, 3.7, 2.4, 0.12, 0.08, 0x555555)];
/** Balls whose outline is one smooth 30 by 14 metre ellipsoid. */
const hull = Array.from({ length: 13 }, (_, i) => { const z = (i - 6) * 1.95; return ball(0, 0, z, 7 * Math.sqrt(1 - z * z / 176), 1, 0xd8dce0); });
const blimp = [...hull, box(0, -7, 1, 1.8, 1.7, 5, 0x44505c), box(0, 0, -12, 9, 0.3, 3.4, 0x2f5fb0), box(0, 0, -12, 0.3, 9, 3.4, 0x2f5fb0)];
const balloon = (c, d) => [ball(0, 9, 0, 5, 1.1, c), ...Array.from({ length: 6 }, (_, i) => box(Math.cos(i * 1.047) * 4.7, 9.2, Math.sin(i * 1.047) * 4.7, 0.9, 5, 0.9, d, 0, -i * 1.047)), cyl(0, 4.4, 0, 0.8, 2.9, 2.2, d), box(0, 0.6, 0, 1.7, 1.3, 1.7, 0x7a5230), ...[-0.7, 0.7].flatMap((x) => [-0.7, 0.7].map((z) => cyl(x, 2.3, z, 0.03, 0.03, 2.6, 0x333333)))];
const jet = [cyl(0, 0, 0, 1.6, 1.2, 30, WHITE, -Q), box(6.5, 0, -1, 15, 0.4, 4, WHITE, 0, 0.45), box(-6.5, 0, -1, 15, 0.4, 4, WHITE, 0, -0.45), box(0, 3, -13, 0.4, 6, 3.4, 0x2f5fb0), box(0, 0.6, -13.4, 9, 0.3, 2.4, WHITE)];
const FACE = 'Impact,"Arial Narrow",sans-serif', letters = (text, w, h, ink, paper) => litTexture(w, h, (g) => { if (paper) { g.fillStyle = paper; g.fillRect(0, 0, w, h); } g.fillStyle = ink; g.font = `900 ${h * 0.74}px ${FACE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h * 0.54, w * 0.96); }, 0.35);

export class SkyTraffic {
  constructor(seed = 7) {
    this.rng = mulberry32(seed); this.group = new THREE.Group(); this.t = 0; this.decade = null; const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), put = (g) => { const m = new THREE.Mesh(solidsToGeometry(g), mat); m.frustumCulled = true; const o = new THREE.Group(); o.add(m); this.group.add(o); return o; };
    this.plane = put(plane); this.blimp = put(blimp); this.jet = put(jet); this.balloons = [[0xe04a3a, 0xf6c945], [0x3f7fc4, 0xf4f0e6], [0x4fae6a, 0xf08ab0]].map(([a, b]) => put(balloon(a, b)));
    this.cloth = new THREE.PlaneGeometry(46, 5.4, 24, 1).rotateY(-Q).translate(0, 0, -36); this.flat = this.cloth.attributes.position.array.slice(); this.banner = [0, 1].map((k) => { const g = k ? this.cloth.clone() : this.cloth, m = new THREE.Mesh(g, null); this.plane.add(m); return m; }); this.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 9.6).rotateX(Q).translate(0, 0, -8.3), new THREE.MeshBasicMaterial({ color: 0x333333 })); this.plane.add(this.rope);
    this.sides = [1, -1].map((k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(15, 4).rotateY(k * Q).translate(k * 7.08, 0.4, 0.5), null); this.blimp.add(m); return m; }); this.trail = new THREE.Mesh(new THREE.PlaneGeometry(5, 420).rotateX(-Q).translate(0, 0, -228), new THREE.MeshBasicMaterial({ color: 0xffe3cf, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })); this.jet.add(this.trail);
    const N = 420; this.birds = new THREE.InstancedMesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.9, 0.28, -0.1, 0, 0, 0.35, 0, 0, -0.2, 0.9, 0.28, -0.1, 0, 0, -0.2, 0, 0, 0.35], 3)), new THREE.MeshBasicMaterial({ color: 0x241a24, side: THREE.DoubleSide }), N); this.birds.frustumCulled = false; this.group.add(this.birds); this.flock = Array.from({ length: N }, () => [this.rng() * 6.283, this.rng(), this.rng() * 2 - 1, 0.7 + this.rng() * 0.6]); this.M = new THREE.Matrix4();
  }
  setEra(decade) {
    if (decade === this.decade) return; this.decade = decade; for (const m of [...this.banner, ...this.sides]) { m.material?.map?.dispose(); m.material?.dispose(); } const text = BANNERS[decade][Math.floor(this.rng() * 3)], paint = letters(text, 1024, 120, '#c8202c', '#fbf6e6'); this.banner[0].material = paint; const back = this.banner[1]; back.material = paint; if (!this.turned) { this.turned = true; const uv = back.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); const ix = back.geometry.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; }
    const side = letters(BLIMP[decade], 1024, 270, '#17306b', '#d8dce0'); for (const m of this.sides) m.material = side;
  }
  /** Everything circles the middle of town far enough out to be seen from the street. */
  update(dt, x, z) {
    this.t += dt; const t = this.t, ring = (o, cx, cz, r, y, w, a) => { const k = a + t * w; o.position.set(cx + Math.sin(k) * r, y, cz + Math.cos(k) * r); o.rotation.set(0, k + (w > 0 ? Q : -Q), 0); };
    ring(this.plane, x * 0.7, z * 0.85, 340, 212, 0.075, 1); this.plane.rotation.z = -0.12; ring(this.blimp, -900, -4300, 420, 165, -0.012, 2); /* over the stadium */ this.balloons.forEach((b, i) => { b.position.set(-1500 + i * 520 + Math.sin(t * 0.02 + i) * 90, 120 + i * 34 + Math.sin(t * 0.11 + i * 2) * 9, z * 0.6 - 700 + i * 260 + Math.cos(t * 0.017 + i) * 120); b.rotation.y = t * 0.05 + i; });
    const run = (t * 95) % 9000 - 4500; this.jet.position.set(x * 0.5 + run, 620, z * 0.5 - 500 - run * 0.35); this.jet.rotation.y = Math.atan2(1, -0.35);
    const wave = (g, dir) => { const p = g.attributes.position, a = this.flat; for (let i = 0; i < p.count; i++) p.setX(i, Math.sin(a[i * 3 + 2] * 0.22 + t * 5) * 0.55 * Math.min(1, (-a[i * 3 + 2] - 13) / 12) + dir); p.needsUpdate = true; }; wave(this.banner[0].geometry, -0.02); wave(this.banner[1].geometry, 0.02);
    const cx = -520 + Math.sin(t * 0.05) * 130, cz = Math.min(500, Math.max(-7000, z)) - 60 + Math.cos(t * 0.041) * 130, cy = 62 + Math.sin(t * 0.13) * 16, stretchy = 1 + Math.sin(t * 0.31) * 0.55; this.flock.forEach(([a, r, h, s], i) => { const k = a + t * 0.55 * s, R = 26 * Math.sqrt(r), px = Math.sin(k) * R * stretchy, pz = Math.cos(k) * R / stretchy, py = h * 11 * Math.cos(k * 0.5 + t * 0.4) + Math.sin(px * 0.09 + t) * 5, c = Math.cos(k + Q), q = Math.sin(k + Q), f = 0.7 + Math.sin(t * 14 + a * 9) * 0.6; this.M.set(c, 0, q, cx + px, 0, f, 0, cy + py, -q, 0, c, cz + pz, 0, 0, 0, 1); this.birds.setMatrixAt(i, this.M); }); this.birds.instanceMatrix.needsUpdate = true;
  }
}
