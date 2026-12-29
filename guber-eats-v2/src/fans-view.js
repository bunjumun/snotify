/* The crowd you got together (crowd.js), standing outside tonight's venue when you pull up, one person per head. */
import * as THREE from 'three';
import { placed } from './behind.js';
import { box, person, reaching } from './local-shapes.js';
import { solidsToGeometry } from './locals-view.js';

export const FANS = { most: 30, see: 260, step: 0.85, rows: [1.75, 2.5, 3.25], reach: 14 };
const SHIRTS = [0x24262b, 0x7a4a8a, 0x3f6fa8, 0xb3402c, 0x3f7a4a, 0xd9b04a, 0x8c4a38, 0x5f86a0], CARD = 0xb98f5a;
/** Where n people fit near a door: s is {x, z, nx, nz}, out along the normal; clear(x, z) says who may stand there. Nearest the door first. */
export function spotsAt(s, n, clear) {
  const out = []; for (let i = 1; i * FANS.step < FANS.reach; i += 1) for (const side of [1, -1]) for (const [r, d] of FANS.rows.entries()) { const a = side * (i * FANS.step + (r % 2) * 0.4 + 0.5), x = s.x + s.nx * d + s.nz * a, z = s.z + s.nz * d - s.nx * a; if (out.length < n && clear(x, z)) out.push({ x, z }); }
  return out;
}
/** In the way of the band, who walk from the van to the door? */
export function inLane(x, z, a, b, wide = 1.1) { const dx = b.x - a.x, dz = b.z - a.z, t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < wide; }
/** One person: most just stand there, some wave, one in seven holds up a piece of cardboard. */
export const fan = (i) => { const c = SHIRTS[i % SHIRTS.length]; if (i % 7 === 2) return [...reaching(person(0, 0, 0, c), 2.7, 2.7), box(0, 2.15, 0.27, 0.75, 0.45, 0.03, CARD)]; return i % 3 === 1 ? person(0, 0, 0, c, { arms: [0.15, 2.7] }) : person(0, 0, 0, c, { arms: [0.2, 0.2], k: 0.94 + (i % 4) * 0.03 }); };
export class FansView {
  constructor(query) { this.query = query; this.group = new THREE.Group(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); this.mesh = null; this.key = ''; this.clear = (x, z) => !query.onStreet(x, z, 0) && !query.pointInBuilding(x, z, 1, 0.3) && !query.collide({ x, z }, 0.3, 0, false).length; }
  /** target: where the big arrow points. front(venue): its wall spot, once that street has loaded. */
  update(target, n, front, x, z) {
    const on = target?.kind === 'gig' && n > 0 && Math.hypot(target.x - x, target.z - z) < FANS.see, s = on ? front(target.place.venue) || this.curb(target) : null, key = s ? `${Math.round(s.x)},${Math.round(s.z)},${n}` : ''; if (key === this.key) return; this.key = key;
    if (this.mesh) { this.group.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; } if (!s) return;
    const solids = spotsAt(s, Math.min(n, FANS.most), (X, Z) => this.clear(X, Z) && !inLane(X, Z, s, target)).flatMap((p, i) => placed({ ...p, h: Math.atan2(target.x - p.x, target.z - p.z), kind: { make: () => fan(i) } }, this.query.groundAt(p.x, p.z) || 0.12)); if (!solids.length) return; this.mesh = new THREE.Mesh(solidsToGeometry(solids), this.mat); this.mesh.castShadow = true; this.group.add(this.mesh);
  }
  /** A basement show: they stand on the sidewalk, on whichever side has room. */
  curb(t) { const s = this.query.street(t.x, t.z); if (!s) return null; const side = Math.sign((t.x - s.x) * Math.cos(s.h) - (t.z - s.z) * Math.sin(s.h)) || 1, nx = -Math.cos(s.h) * side, nz = Math.sin(s.h) * side, out = s.street.width / 2 + 4; return { x: s.x - nx * out, z: s.z - nz * out, nx, nz }; }
}
