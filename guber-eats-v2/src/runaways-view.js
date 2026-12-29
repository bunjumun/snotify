/* Draws the one thing that has got away (runaways.js). */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';

export class RunawayView {
  constructor(groundAt) { this.groundAt = groundAt; this.group = new THREE.Group(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }); this.mesh = null; this.kind = null; this.t = 0; }
  update(dt, now) {
    if (this.kind !== (now?.kind ?? null)) { if (this.mesh) { this.group.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; } this.kind = now?.kind ?? null; if (this.kind) { this.mesh = new THREE.Mesh(solidsToGeometry(this.kind.make()), this.mat); this.mesh.castShadow = true; this.mesh.rotation.order = 'YXZ'; this.group.add(this.mesh); } }
    if (!now) return; this.t += dt; const m = this.mesh, k = this.kind, still = now.done > 0, t = this.t; let y = (this.groundAt(now.x, now.z) || 0) + 0.05, rx = 0, rz = 0, h = now.h;
    if (k.move === 'roll') { y += k.r; rx = now.run / k.r; } else if (k.move === 'slide') { h += now.run * 0.12; rz = still ? 0 : Math.sin(t * 9) * 0.02; } else if (k.move === 'gallop') { if (!still) { y += Math.abs(Math.sin(t * 7)) * 0.22; rx = Math.sin(t * 7) * 0.07; } } else if (k.move === 'fly') { y += k.high + Math.sin(t * 1.4) * (k.high > 2 ? 0.8 : 0.25); rz = Math.sin(t * 1.1) * 0.09; rx = Math.sin(t * 0.8) * 0.05; } else if (!still) { y += Math.abs(Math.sin(t * 9)) * 0.08; rz = Math.sin(t * 9) * 0.04; }
    m.position.set(now.x, y, now.z); m.rotation.set(rx, h, rz);
  }
}
