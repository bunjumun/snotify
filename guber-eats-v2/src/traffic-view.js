/* Draws the moving cars and the order beacons. */
import * as THREE from 'three';
import { Config } from './config.js';
import { carParts, PAINTS } from './props.js';

const UP = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1);

export class TrafficView {
  constructor(count) {
    this.group = new THREE.Group(); this.sets = {}; const std = (o) => new THREE.MeshStandardMaterial(o), lit = () => new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mats = { paint: std({ roughness: 0.28, metalness: 0.45 }), dark: std({ color: 0x0c0e12, roughness: 0.08, metalness: 0.75 }), tyre: std({ color: 0x0b0b0c, roughness: 0.8 }), lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.7, 2.0) }), tail: lit() };
    for (const kind of ['sedan', 'suv']) { const geo = carParts(kind); this.sets[kind] = Object.entries(mats).map(([k, mat]) => { const m = new THREE.InstancedMesh(geo[k], mat, count); m.frustumCulled = false; m.castShadow = k === 'paint' || k === 'dark'; m.receiveShadow = k !== 'lamp' && k !== 'tail'; m.count = 0; if (k === 'paint' || k === 'tail') m.setColorAt(0, new THREE.Color()); m.userData.part = k; this.group.add(m); return m; }); }
    this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.paints = PAINTS.map((c) => new THREE.Color(c)); this.tail = [new THREE.Color(0.55, 0.03, 0.02), new THREE.Color(4.2, 0.16, 0.08)];
  }
  update(cars, x, z) {
    for (const [kind, parts] of Object.entries(this.sets)) {
      let n = 0; for (const c of cars) { if (c.kind !== kind || Math.hypot(c.x - x, c.z - z) > Config.propFar + 60) continue; this.M.compose(this.p.set(c.x, 0, c.z), this.q.setFromAxisAngle(UP, c.h), ONE); for (const m of parts) { m.setMatrixAt(n, this.M); if (m.userData.part === 'paint') m.setColorAt(n, this.paints[Math.floor(c.paint * this.paints.length)]); else if (m.userData.part === 'tail') m.setColorAt(n, this.tail[c.braking ? 1 : 0]); } n += 1; }
      for (const m of parts) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    }
  }
}

/** A soft column of light with a ring on the road: amber for a pickup, green for a drop-off. */
class Beacon {
  constructor(geo, color) {
    const glow = (k) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color) }, uK: { value: k } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 uC; uniform float uK; varying vec2 vU; void main() { float a = pow(max(1. - vU.y, 0.), 2.2) * uK; gl_FragColor = vec4(uC * a, a); }' });
    this.group = new THREE.Group(); this.column = new THREE.Mesh(geo.column, glow(0.34)); this.ring = new THREE.Mesh(geo.ring, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.5), transparent: true, opacity: 0.85, depthWrite: false })); this.ring.position.y = Config.curb + 0.06; this.group.add(this.column, this.ring);
  }
}
export class Beacons {
  constructor() {
    const column = new THREE.CylinderGeometry(3.6, 3.6, 70, 28, 1, true); column.translate(0, 35, 0); const ring = new THREE.RingGeometry(Config.order.radius - 2.1, Config.order.radius - 1.5, 56); ring.rotateX(-Math.PI / 2); const geo = { column, ring };
    this.group = new THREE.Group(); this.make = () => new Beacon(geo, 0xff7a1a); this.pick = Array.from({ length: Config.order.board }, this.make); this.drop = new Beacon(geo, 0x3dff8a); for (const b of [...this.pick, this.drop]) { b.group.visible = false; this.group.add(b.group); }
  }
  update(orders, time) {
    const pulse = 1 + Math.sin(time * 3.6) * 0.05, show = (b, p) => { b.group.visible = !!p; if (!p) return; b.group.position.set(p.x, 0, p.z); b.ring.scale.set(pulse, 1, pulse); };
    while (this.pick.length < orders.board.length) { const b = this.make(); this.pick.push(b); this.group.add(b.group); }
    this.pick.forEach((b, i) => show(b, orders.order ? null : orders.board[i])); show(this.drop, orders.order?.to || (orders.target?.kind === 'gig' ? orders.target : null));
  }
}
