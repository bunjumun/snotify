/* Draws court-list.js: one mesh a court, made when the van comes near and thrown away when it is far off. */
import * as THREE from 'three';
import { Config } from './config.js';
import { courtPoles, courtSolids } from './court-kinds.js';
import { COURTS } from './court-list.js';
import { solidsToGeometry } from './locals-view.js';

const NEAR = 420, FAR = 520, LIFT = 0.015;
const fromCourt = ([, x, z, , , h], u, v) => { const s = Math.sin(h), c = Math.cos(h); return [x + u * c + v * s, z - u * s + v * c]; };
export class CourtsView {
  constructor() { this.group = new THREE.Group(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }); this.up = new Map(); this.decade = 2000; this.last = [1e9, 1e9]; }
  /** Poles for the collision grid: [x, z, r, h]. They stand in the same place in every decade, playgrounds aside, which have none here. */
  posts() { return COURTS.flatMap((c, i) => (c[0] === 'play' ? [] : courtPoles(courtSolids(c[0], c[3], c[4], i, 2000)).map(([u, v, r, h]) => [...fromCourt(c, u, v), r, h]))); }
  drop(i) { const m = this.up.get(i); this.group.remove(m); m.geometry.dispose(); this.up.delete(i); }
  setEra(decade) { if (decade === this.decade) return; this.decade = decade; for (const i of [...this.up.keys()]) this.drop(i); this.last = [1e9, 1e9]; }
  /** One new court at most a call, so no frame has to build two. */
  update(x, z) {
    if (Math.hypot(x - this.last[0], z - this.last[1]) < 12) return; let made = false;
    for (let i = 0; i < COURTS.length; i++) {
      const [kind, cx, cz, w, l, h] = COURTS[i], d = Math.hypot(cx - x, cz - z); if (this.up.has(i)) { if (d > FAR) this.drop(i); continue; } if (made || d > NEAR) continue; made = true;
      const m = new THREE.Mesh(solidsToGeometry(courtSolids(kind, w, l, i, this.decade)), this.mat); m.position.set(cx, Config.curb + LIFT, cz); m.rotation.y = h; m.castShadow = m.receiveShadow = true; m.updateMatrixWorld(); m.matrixAutoUpdate = false; this.group.add(m); this.up.set(i, m);
    }
    if (!made) this.last = [x, z];
  }
  dispose() { for (const i of [...this.up.keys()]) this.drop(i); this.mat.dispose(); }
}
