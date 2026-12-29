/* What a DOINK flight leaves behind it (smoke, through the dust of GentrifyView), and the Digital DOINK: a glitching cyan and magenta wire one, from v1. */
import * as THREE from 'three';
import { Config } from './config.js';

export class FlightView {
  /** puff(x, y, z, count, spread): smoke. */
  constructor(puff) {
    this.puff = puff; this.owed = 0; const H = Config.doink.height, glow = (color, opacity, o = {}) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...o }), cone = new THREE.CylinderGeometry(1.9, 1.1, H, 10, 8, true), at = (g, m, y) => { const q = new THREE.Mesh(g, m); q.position.y = y; return q; };
    this.wire = at(cone, glow(new THREE.Color(0.1, 1.5, 1.35), 0.95, { wireframe: true }), H / 2 + 1.6); this.fill = at(cone, glow(0xff2fd0, 0.35, { side: THREE.DoubleSide }), H / 2 + 1.6); this.beam = at(new THREE.CylinderGeometry(1.4, 1.4, 200, 12, 1, true), glow(0x19ffe6, 0.25, { side: THREE.DoubleSide, fog: false }), H + 104);
    this.group = new THREE.Group(); this.group.add(this.wire, this.fill, this.beam); this.group.visible = false;
  }
  update(dt, time, flight, car, digital) {
    if (flight.aloft && dt) { this.owed += dt * (flight.phase === 'fly' ? 26 : 45); const n = Math.floor(this.owed); this.owed -= n; if (n) this.puff(car.x - Math.sin(car.h) * 2, car.y + 0.6, car.z - Math.cos(car.h) * 2, n, 1.6); }
    this.group.visible = !!digital; if (!digital) return; const on = Math.sin(time * 31) > 0.2, jump = Math.random() < dt * 6 ? (Math.random() - 0.5) * 1.8 : 0; this.group.position.set(digital.x + jump, Config.curb, digital.z);
    this.wire.visible = on || Math.sin(time * 7) > 0; this.fill.visible = !on; this.wire.scale.set(1 + Math.random() * 0.12, 1 + Math.sin(time * 3) * 0.05, 1); this.beam.material.opacity = 0.06 + 0.1 * Math.abs(Math.sin(time * 17));
  }
}
