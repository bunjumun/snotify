/* Draws the bandmates waiting at the curb and the gear leaning on things. */
import * as THREE from 'three';
import { ball, box, cyl, person, reaching, ring } from './local-shapes.js';
import { solidsToGeometry } from './locals-view.js';

const DARK = 0x26282c, WOOD = 0x9a6a3c, STEEL = 0xb4bcc4, GOLD = 0xd9b04a, RED = 0xb3202c, CARD = 0xb98f5a, Q = Math.PI / 2, SEE = 230;
const axe = (x, y, z, c, lean = 0, k = 1) => [box(x, y, z, 0.46 * k, 0.5 * k, 0.1, c, 0, 0, lean), box(x - Math.sin(lean) * 0.75 * k, y + Math.cos(lean) * 0.75 * k, z, 0.09 * k, 1.1 * k, 0.06, WOOD, 0, 0, lean), box(x - Math.sin(lean) * 1.36 * k, y + Math.cos(lean) * 1.36 * k, z, 0.16 * k, 0.22 * k, 0.06, DARK, 0, 0, lean)];
export const SHAPES = {
  singer: () => [...reaching(person(0, 0, 0, 0x7a4a8a), 2.5, 0.9), cyl(0.7, 0.75, 0.2, 0.025, 0.025, 1.5, STEEL), ball(0.7, 1.55, 0.2, 0.09, 1, DARK), cyl(0.7, 0.03, 0.2, 0.25, 0.25, 0.05, DARK)],
  bassist: () => [...reaching(person(0, 0, 0, 0x3f6fa8), 0.3, 2.5), ...axe(0.62, 0.36, 0.2, GOLD, -0.1, 1.1)],
  drummer: () => [...reaching(person(0, 0, 0, 0xe0662e), 2.5, 2.5), cyl(0.85, 0.4, 0, 0.42, 0.42, 0.36, RED, Q), cyl(0.85, 0.4, 0.19, 0.38, 0.38, 0.02, 0xeeeae0, Q), cyl(-0.75, 0.24, 0.1, 0.22, 0.22, 0.4, RED)],
  guitar: () => axe(0, 0.5, 0, RED, -0.18, 1.35), amp: () => [box(0, 0.65, 0, 1.1, 1.3, 0.55, DARK), box(0, 0.55, 0.28, 0.95, 0.9, 0.02, 0x5a5d62), box(0, 1.14, 0.28, 0.95, 0.16, 0.02, GOLD), box(0, 1.36, 0, 0.4, 0.06, 0.08, STEEL)],
  strings: () => [box(0, 0.45, 0, 0.8, 0.8, 0.12, 0x2f8f8a), ring(0, 0.45, 0.08, 0.24, 0.035, GOLD), ring(0, 0.45, 0.09, 0.15, 0.03, STEEL)], cables: () => [0, 1, 2, 3].map((i) => ring((i % 2) * 0.16 - 0.08, 0.09 + i * 0.09, (i % 3) * 0.07, 0.42 - i * 0.03, 0.05, [DARK, RED, DARK, 0x3f6fa8][i], Q)),
  sticks: () => [cyl(-0.12, 0.7, 0, 0.045, 0.035, 1.5, WOOD, 0, 0, 0.35), cyl(0.12, 0.7, 0.08, 0.045, 0.035, 1.5, GOLD, 0, 0, -0.35)], merch: () => [box(0, 0.35, 0, 1, 0.7, 0.7, CARD), ...[-0.25, 0, 0.25].map((x, i) => box(x, 0.76, 0, 0.24, 0.16, 0.5, [DARK, 0x7a4a8a, DARK][i])), box(0, 0.4, 0.36, 0.6, 0.3, 0.01, 0xd8d0bc)],
};
export class LoadInView {
  constructor(query) { this.query = query; this.group = new THREE.Group(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }); this.glint = new THREE.MeshBasicMaterial({ color: '#7dffb0', transparent: true, opacity: 0.85 }); this.ringShape = new THREE.TorusGeometry(1.1, 0.05, 6, 32); this.made = []; this.turn = -1; }
  /** At the curb on the side of the street, facing it. */
  curb(p) { const s = this.query.street(p.x, p.z); if (!s) return { x: p.x, z: p.z, h: 0 }; const out = s.street.width / 2 + 1; for (const k of [1, -1]) { const x = s.x - Math.cos(s.h) * out * k, z = s.z + Math.sin(s.h) * out * k; if (!this.query.pointInBuilding(x, z, 1, 0.5)) return { x, z, h: Math.atan2(s.x - x, s.z - z) }; } return { x: s.x, z: s.z, h: s.h }; }
  build(it, at) { const g = new THREE.Group(), m = new THREE.Mesh(solidsToGeometry(SHAPES[it.id]()), this.mat), r = new THREE.Mesh(this.ringShape, this.glint); m.castShadow = true; r.rotation.x = Q; r.position.y = 0.06; g.add(m, r); g.position.set(at.x, this.query.groundAt(at.x, at.z) || 0.12, at.z); g.rotation.y = at.h; this.group.add(g); return { it, g, m }; }
  clear() { for (const { g, m } of this.made) { this.group.remove(g); m.geometry.dispose(); } this.made = []; }
  update(load, x, z, time) {
    if (load.turn !== this.turn) { this.turn = load.turn; this.clear(); this.todo = [...load.waiting.map((m) => [m, null]), ...load.missing.map((i) => [i, i])]; }
    this.todo = this.todo.filter(([it, at]) => { if (Math.hypot(it.x - x, it.z - z) > SEE) return true; this.made.push(this.build(it, at || this.curb(it))); return false; });
    for (const { g, m, it } of this.made) { g.visible = Math.hypot(it.x - x, it.z - z) < SEE + 40; m.position.y = it.says ? 0 : 0.12 + Math.abs(Math.sin(time * 2.2)) * 0.12; }
  }
}
