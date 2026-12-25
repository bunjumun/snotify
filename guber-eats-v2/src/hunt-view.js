/* Draws the Bernstain folders, the army trucks and the whistle. */
import * as THREE from 'three';
import { Config } from './config.js';

const SHOW = 420, MAX = 60;
const std = (o) => new THREE.MeshStandardMaterial(o), at = (g, x, y, z) => g.translate(x, y, z);
function canvas(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d')); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const folder = () => canvas(256, 320, (c) => {
  c.fillStyle = '#e8c46a'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#d3ac4f'; c.fillRect(0, 0, 256, 44); c.fillStyle = '#b3262c'; c.fillRect(16, 120, 224, 52); c.fillStyle = '#fff'; c.font = '800 30px Helvetica,Arial,sans-serif'; c.textAlign = 'center'; c.fillText('TOP SECRET', 128, 157);
  c.fillStyle = '#5a4a22'; c.font = '700 27px Helvetica,Arial,sans-serif'; c.fillText('BERNSTAIN', 128, 226); c.fillRect(40, 248, 176, 6); c.fillRect(40, 268, 140, 6); });
const dazzle = () => canvas(256, 256, (c) => { c.fillStyle = '#5c6536'; c.fillRect(0, 0, 256, 256); [['#20240f', -40], ['#a8a878', 20], ['#20240f', 90], ['#a8a878', 160], ['#20240f', 215]].forEach(([k, x], i) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 34, 0); c.lineTo(x + (i % 2 ? 110 : -30), 256); c.lineTo(x + (i % 2 ? 66 : -74), 256); c.fill(); }); });

class Folders {
  constructor(list) {
    this.list = list; this.group = new THREE.Group(); const make = (g, m) => { const q = new THREE.InstancedMesh(g, m, MAX); q.frustumCulled = false; q.count = 0; this.group.add(q); return q; }, map = folder(), edge = std({ color: 0xd3ac4f, roughness: 0.8 }), face = std({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.7 });
    this.body = make(new THREE.BoxGeometry(1.6, 2, 0.16), [edge, edge, edge, edge, face, face]); this.ring = make(new THREE.RingGeometry(1.7, 2.2, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.4), transparent: true, opacity: 0.4, depthWrite: false }));
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0);
  }
  update(time, x, z, show) {
    let n = 0; for (const b of show ? this.list : []) {
      if (n >= MAX || b.out > 0 || Math.abs(b.x - x) > SHOW || Math.abs(b.z - z) > SHOW) continue; const k = 0.95 + b.worth * 0.22; this.q.setFromAxisAngle(this.up, time * 1.2 + b.z); this.m.compose(this.p.set(b.x, k + 0.4 + Math.sin(time * 2 + b.x) * 0.15, b.z), this.q, this.s.setScalar(k)); this.body.setMatrixAt(n, this.m);
      this.m.compose(this.p.set(b.x, Config.curb + 0.02, b.z), this.q, this.s); this.ring.setMatrixAt(n, this.m); n += 1; }
    for (const mesh of [this.body, this.ring]) { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; }
  }
}
function truck(mats) {
  const g = new THREE.Group(), add = (geo, m) => { const q = new THREE.Mesh(geo, m); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  add(at(new THREE.BoxGeometry(2.35, 1.5, 3.7), 0, 1.65, -0.95), mats.skin); add(at(new THREE.BoxGeometry(2.25, 1.35, 1.3), 0, 1.6, 1.5), mats.skin); add(at(new THREE.BoxGeometry(2.1, 0.75, 1), 0, 1.2, 2.6), mats.skin); add(at(new THREE.BoxGeometry(2.3, 0.3, 5.9), 0, 0.75, 0.1), mats.dark); add(at(new THREE.BoxGeometry(1.9, 0.5, 0.06), 0, 1.92, 2.17), mats.glass);
  for (const x of [-1.05, 1.05]) for (const z of [-1.9, -0.7, 2.1]) add(at(new THREE.CylinderGeometry(0.52, 0.52, 0.36, 18).rotateZ(Math.PI / 2), x, 0.52, z), mats.dark);
  for (const x of [-0.78, 0.78]) { add(at(new THREE.BoxGeometry(0.3, 0.22, 0.06), x, 1.25, 3.12), mats.lamp); add(at(new THREE.BoxGeometry(0.3, 0.16, 0.06), x, 1.15, -2.83), mats.tail); }
  const gun = add(at(new THREE.CylinderGeometry(0.62, 0.72, 0.45, 14), 0, 2.62, 0), mats.skin); gun.position.z = -0.6; const barrel = new THREE.Mesh(at(new THREE.CylinderGeometry(0.09, 0.09, 2.2, 10).rotateX(Math.PI / 2), 0, 2.68, 1.3), mats.dark); barrel.castShadow = true; gun.add(barrel); g.userData.gun = gun; return g;
}
function whistle() {
  const g = new THREE.Group(), w = new THREE.Group(), steel = std({ color: 0xd8dde6, roughness: 0.18, metalness: 0.9, emissive: 0x39414d, emissiveIntensity: 0.6 }), hole = std({ color: 0x111418 }), beam = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.35), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  w.add(new THREE.Mesh(at(new THREE.CylinderGeometry(2.2, 2.2, 2.6, 32).rotateX(Math.PI / 2), -1.5, 0, 0), steel), new THREE.Mesh(at(new THREE.BoxGeometry(4.8, 1.3, 2.4), 2.2, 1.45, 0), steel), new THREE.Mesh(at(new THREE.BoxGeometry(1, 0.5, 1.8), 0.4, 2.05, 0), hole), new THREE.Mesh(at(new THREE.TorusGeometry(0.8, 0.16, 10, 24), -4.4, 0.6, 0), steel));
  w.position.y = 7; w.traverse((o) => { o.castShadow = true; }); const floor = new THREE.Mesh(new THREE.RingGeometry(Config.hunt.whistle - 1.2, Config.hunt.whistle, 48).rotateX(-Math.PI / 2), beam); floor.position.y = Config.curb + 0.05; g.add(w, new THREE.Mesh(at(new THREE.CylinderGeometry(4, 4, 200, 24, 1, true), 0, 100, 0), beam), floor); g.userData.spin = w; g.visible = false; return g;
}

export class HuntView {
  constructor(files) {
    this.group = new THREE.Group(); this.folders = new Folders(files); this.whistle = whistle(); const mats = { skin: std({ map: dazzle(), roughness: 0.75 }), dark: std({ color: 0x15160f, roughness: 0.8 }), glass: std({ color: 0x0c0e12, roughness: 0.1, metalness: 0.7 }), lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.4, 3.4) }), tail: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.1, 0.05) }) };
    this.trucks = Array.from({ length: Config.hunt.trucks }, () => { const t = truck(mats); t.visible = false; return t; }); this.group.add(this.folders.group, this.whistle, ...this.trucks);
  }
  update(time, car, hunt, show) {
    this.folders.update(time, car.x, car.z, show); this.whistle.visible = !!hunt.whistle; if (hunt.whistle) { this.whistle.position.set(hunt.whistle.x, 0, hunt.whistle.z); this.whistle.userData.spin.rotation.y = time * 1.1; this.whistle.userData.spin.position.y = 7 + Math.sin(time * 1.6) * 0.8; }
    this.trucks.forEach((m, i) => { const t = hunt.trucks[i]; m.visible = !!t; if (!t) return; m.position.set(t.x, 0, t.z); m.rotation.y = t.h; m.userData.gun.rotation.y = hunt.on ? Math.atan2(car.x - t.x, car.z - t.z) - t.h : 0; });
  }
}
