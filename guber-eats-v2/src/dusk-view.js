/* Draws dusk-life.js: one draw call for each kind of thing. */
import * as THREE from 'three';
import { BATS, bat, CLEAR, DRONES, drone, FLIES, firefly, GEESE, goosePlace, leader } from './dusk-life.js';
import { ball, box, cyl } from './local-shapes.js';
import { solidsToGeometry } from './locals-view.js';

const WINGS = [-0.9, 0.28, -0.1, 0, 0, 0.35, 0, 0, -0.2, 0.9, 0.28, -0.1, 0, 0, -0.2, 0, 0, 0.35], RIGHT = Math.PI / 2;
const DRONE = [box(0, 0, 0, 0.7, 0.2, 0.7, 0x2b2d31), ...[-0.65, 0.65].flatMap((x) => [-0.65, 0.65].flatMap((z) => [cyl(x, 0.14, z, 0.42, 0.42, 0.03, 0x8d949b), box(x / 2, 0.02, z / 2, 0.1, 0.07, 0.95, 0x2b2d31, 0, Math.sign(x * z) * RIGHT / 2)])), box(0, -0.65, 0, 0.03, 0.9, 0.03, 0xf2f0ea), box(0, -1.25, 0, 0.55, 0.6, 0.4, 0xb98d55), ball(0, -0.12, 0.36, 0.09, 1, 0xc4333b)];
/** A soft round dot, so a firefly is not a square. */
function dot() { const n = 32, a = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const r = Math.hypot(i % n - 15.5, Math.floor(i / n) - 15.5) / 15.5, k = Math.max(0, 1 - r); a.set([255, 255, 255, Math.round(255 * Math.min(1, k * k * 2.2))], i * 4); } const t = new THREE.DataTexture(a, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export class DuskView {
  constructor(city) {
    this.city = city; this.t = 0; this.group = new THREE.Group(); const flat = (g, color, n) => { const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), n); m.frustumCulled = false; this.group.add(m); return m; }, wings = () => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(WINGS, 3));
    this.bats = flat(wings(), 0x140f18, BATS); this.geese = flat(wings(), 0x2a2230, GEESE);
    this.drones = new THREE.InstancedMesh(solidsToGeometry(DRONE), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), DRONES); this.lights = flat(new THREE.SphereGeometry(0.28, 6, 4), 0xff3b30, DRONES); this.drones.frustumCulled = this.drones.visible = this.lights.visible = false; this.group.add(this.drones);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FLIES * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(FLIES * 3), 3)); this.flies = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.34, map: dot(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.flies.frustumCulled = false; this.group.add(this.flies);
    this.M = new THREE.Matrix4(); this.E = new THREE.Euler(0, 0, 0, 'YXZ'); this.Q = new THREE.Quaternion(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3();
  }
  setEra(decade) { this.drones.visible = this.lights.visible = decade >= 2020; }
  set(mesh, i, p, h, w, flap, roll = 0) { this.M.compose(this.P.set(p.x, p.y, p.z), this.Q.setFromEuler(this.E.set(0, h, roll)), this.S.set(w, w * flap, w)); mesh.setMatrixAt(i, this.M); }
  update(dt, x, z, sky) {
    this.t += dt; const t = this.t, warm = CLEAR.test(sky); this.flies.visible = this.bats.visible = warm;
    for (let v = 0, n = GEESE / 2; v < 2; v++) { const a = leader(v, t, z), s = Math.sin(a.h), c = Math.cos(a.h); for (let i = 0; i < n; i++) { const g = goosePlace(i); this.set(this.geese, v * n + i, { x: a.x + c * g.side - s * g.back, y: a.y + Math.sin(t * 0.7 + i) * 0.4, z: a.z - s * g.side - c * g.back }, a.h, 1.35, 1 + Math.sin(t * 7 + i) * 1.6); } } this.geese.instanceMatrix.needsUpdate = true;
    if (this.drones.visible) { for (let i = 0; i < DRONES; i++) { const p = drone(i, t, x, z); this.set(this.drones, i, p, p.h, 1, 1); this.set(this.lights, i, p, 0, p.blink ? 1 : 0.001, 1); } this.drones.instanceMatrix.needsUpdate = this.lights.instanceMatrix.needsUpdate = true; }
    if (!warm) return;
    for (let i = 0; i < BATS; i++) { const p = bat(i, t, x, z); this.set(this.bats, i, p, p.h, 0.42, 1 + p.flap * 1.8, Math.sin(t * 3 + i) * 0.5); } this.bats.instanceMatrix.needsUpdate = true;
    const { position, color } = this.flies.geometry.attributes; for (let i = 0; i < FLIES; i++) { const f = firefly(i, t, x, z), on = f.glow > 0 && !this.city.onStreet(f.x, f.z, 1) && !this.city.pointInBuilding(f.x, f.z, 0, 0.3) ? f.glow : 0; if (on) position.setXYZ(i, f.x, (this.city.groundAt(f.x, f.z) || 0) + f.y, f.z); color.setXYZ(i, on * 1.5, on * 1.7, on * 0.25); } position.needsUpdate = color.needsUpdate = true;
  }
}
