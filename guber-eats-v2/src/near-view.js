/* Draws small fixed things a block at a time, only near the van, and lets go of them when it leaves. Used for the wires (overhead.js) and for backyards and rooftops (behind.js). */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';

const CELL = 90, SHOW = 200, DROP = 340, keyOf = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;

export class NearView {
  /** solidsOf(item, decade): what to draw for one item, in world metres. */
  constructor(solidsOf) { this.solidsOf = solidsOf; this.group = new THREE.Group(); this.cells = new Map(); this.meshes = new Map(); this.decade = null; this.look = 0; this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); }
  add(item) { const k = keyOf(item.x, item.z); if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(item); this.drop(k); }
  drop(k) { const m = this.meshes.get(k); if (m) { this.group.remove(m); m.geometry.dispose(); } this.meshes.delete(k); }
  /** Something there has changed: draw it again. */
  redo(test) { for (const [k, items] of this.cells) if (this.meshes.has(k) && items.some(test)) this.drop(k); }
  update(dt, x, z, decade) {
    if (decade !== this.decade) { this.decade = decade; for (const k of [...this.meshes.keys()]) this.drop(k); this.look = 0; } this.look -= dt; if (this.look > 0) return; this.look = 0.15;
    const far = (k) => { const [i, j] = k.split(',').map(Number); return Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - z); }, i0 = Math.floor(x / CELL), j0 = Math.floor(z / CELL); let best = null;
    for (let i = i0 - 3; i <= i0 + 3; i += 1) for (let j = j0 - 3; j <= j0 + 3; j += 1) { const k = `${i},${j}`; if (!this.cells.has(k) || this.meshes.has(k)) continue; const d = far(k); if (d < SHOW + CELL / 2 && (!best || d < best.d)) best = { k, d }; }
    if (best) { const solids = this.cells.get(best.k).flatMap((p) => this.solidsOf(p, decade)), m = new THREE.Mesh(solidsToGeometry(solids), this.mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.group.add(m); this.meshes.set(best.k, m); }
    for (const [k, m] of this.meshes) { const d = far(k); if (d > DROP) this.drop(k); else m.visible = d < SHOW + CELL / 2; }
  }
}
