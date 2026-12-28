/* Draws overhead.js, a block at a time near the van. */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';
import { polesOf, solidsOf } from './overhead.js';

const CELL = 90, SHOW = 200, DROP = 340;
export class OverheadView {
  /** blocked(x, z): something stands there. stand(x, z): make it solid. */
  constructor({ streetsOf, groundAt, blocked, stand }) { Object.assign(this, { streetsOf, groundAt, blocked, stand }); this.group = new THREE.Group(); this.cells = new Map(); this.meshes = new Map(); this.decade = null; this.look = 0; this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); }
  /** A piece of town has its buildings: work out where its poles go. Nothing to show yet. */
  build(key) { for (const st of this.streetsOf(key)) for (const p of polesOf(st, (x, z) => !this.blocked(x, z))) { const k = `${Math.floor(p.x / CELL)},${Math.floor(p.z / CELL)}`; if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(p); this.meshes.delete(k); this.stand(p.x, p.z); } return null; }
  drop(k) { const m = this.meshes.get(k); if (m) { this.group.remove(m); m.geometry.dispose(); } this.meshes.delete(k); }
  update(dt, x, z, decade) {
    if (decade !== this.decade) { this.decade = decade; for (const k of [...this.meshes.keys()]) this.drop(k); this.look = 0; } this.look -= dt; if (this.look > 0) return; this.look = 0.15;
    const far = (k) => { const [i, j] = k.split(',').map(Number); return Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - z); }, i0 = Math.floor(x / CELL), j0 = Math.floor(z / CELL); let best = null;
    for (let i = i0 - 3; i <= i0 + 3; i += 1) for (let j = j0 - 3; j <= j0 + 3; j += 1) { const k = `${i},${j}`; if (!this.cells.has(k) || this.meshes.has(k)) continue; const d = far(k); if (d < SHOW + CELL / 2 && (!best || d < best.d)) best = { k, d }; }
    if (best) { const y = (p) => this.groundAt(p.x, p.z), m = new THREE.Mesh(solidsToGeometry(this.cells.get(best.k).flatMap((p) => solidsOf(p, y(p), p.next ? y(p.next) : 0, decade))), this.mat); m.castShadow = true; m.matrixAutoUpdate = false; this.group.add(m); this.meshes.set(best.k, m); }
    for (const [k, m] of this.meshes) { const d = far(k); if (d > DROP) this.drop(k); else m.visible = d < SHOW + CELL / 2; }
  }
}
