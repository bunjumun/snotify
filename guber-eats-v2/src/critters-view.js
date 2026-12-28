/* The animals as instanced solids: a body each, and wings that beat. */
import * as THREE from 'three';
import { SPECIES } from './critters.js';
import { solidsToGeometry } from './locals-view.js';
import { MORE_BODY } from './critter-bodies.js';
import { ball, box, cyl } from './local-shapes.js';

const GREY = 0x7d828c, BODY = {
  pigeon: [ball(0, 0.16, 0, 0.12, 0.85, GREY), ball(0, 0.17, -0.12, 0.08, 0.6, 0x5d626b), ball(0, 0.3, 0.1, 0.06, 1.1, 0x3f6f62), box(0, 0.29, 0.18, 0.02, 0.02, 0.06, 0x2a2a2a), box(0, 0.15, -0.24, 0.1, 0.02, 0.14, 0x4a4e57)],
  goose: [ball(0, 0.42, 0, 0.27, 0.85, 0x7a6a56), ball(0, 0.44, -0.25, 0.2, 0.7, 0xe8e2d2), ball(0, 0.42, 0.2, 0.2, 0.9, 0xb8a88e), cyl(0, 0.75, 0.32, 0.07, 0.05, 0.55, 0x17171a, 0.15), ball(0, 1.04, 0.38, 0.09, 1, 0x17171a), box(0, 1.02, 0.4, 0.19, 0.07, 0.07, 0xf2eee2), box(0, 1.03, 0.5, 0.06, 0.05, 0.13, 0x17171a), ...[-0.08, 0.08].map((x) => cyl(x, 0.12, 0, 0.02, 0.02, 0.24, 0x2a2a2a))],
  squirrel: [ball(0, 0.13, 0, 0.09, 1, 0x8a5a34), ball(0, 0.15, -0.1, 0.09, 0.9, 0x8a5a34), ball(0, 0.24, 0.1, 0.065, 1, 0x8a5a34), ball(0, 0.27, -0.22, 0.085, 1.9, 0xa8744a), ball(0, 0.42, -0.26, 0.075, 1, 0xa8744a), ...[-0.03, 0.03].map((x) => box(x, 0.32, 0.09, 0.025, 0.05, 0.02, 0x6a4326))],
  crow: [ball(0, 0.2, 0, 0.14, 0.85, 0x15161a), ball(0, 0.21, -0.14, 0.1, 0.55, 0x15161a), ball(0, 0.34, 0.13, 0.08, 1, 0x1b1c22), box(0, 0.33, 0.24, 0.03, 0.03, 0.11, 0x2a2a2a), ...[-0.05, 0.05].map((x) => cyl(x, 0.05, 0, 0.012, 0.012, 0.1, 0x2a2a2a))],
  rabbit: [ball(0, 0.15, -0.05, 0.13, 0.95, 0x9a8468), ball(0, 0.26, 0.12, 0.08, 1, 0x9a8468), ...[-0.03, 0.03].map((x) => box(x, 0.42, 0.09, 0.03, 0.2, 0.03, 0xb39a7c, -0.2)), ball(0, 0.15, -0.19, 0.05, 1, 0xf2eee2)],
  raccoon: [ball(0, 0.24, 0, 0.2, 0.85, 0x7a7770), ball(0, 0.25, -0.16, 0.18, 0.85, 0x6b6862), ball(0, 0.35, 0.22, 0.13, 0.9, 0x9a968c), box(0, 0.37, 0.32, 0.22, 0.06, 0.05, 0x1c1c1e), ball(0, 0.31, 0.35, 0.045, 1, 0xe8e2d2), ...[-0.08, 0.08].map((x) => ball(x, 0.47, 0.2, 0.04, 1, 0x4a4844)), ...[0, 1, 2, 3].map((i) => cyl(0, 0.26 + i * 0.04, -0.38 - i * 0.09, 0.07, 0.07, 0.1, i % 2 ? 0x1c1c1e : 0x8a867c, Math.PI / 2))],
  deer: [ball(0, 0.92, 0, 0.27, 0.9, 0x9a6b42), ball(0, 0.94, -0.36, 0.25, 0.9, 0x9a6b42), ball(0, 0.95, 0.3, 0.22, 1, 0x9a6b42), cyl(0, 1.25, 0.52, 0.09, 0.13, 0.6, 0x9a6b42, 0.5), ball(0, 1.55, 0.72, 0.12, 1, 0x9a6b42), box(0, 1.5, 0.87, 0.1, 0.1, 0.18, 0x7d5535), ...[-0.12, 0.12].map((x) => box(x, 1.68, 0.66, 0.12, 0.07, 0.03, 0x9a6b42, 0, 0, x * 3)), ball(0, 1.02, -0.62, 0.07, 1.4, 0xf2eee2), ...[-0.13, 0.13].flatMap((x) => [-0.45, 0.32].map((z) => cyl(x, 0.38, z, 0.045, 0.03, 0.78, 0x7d5535)))],
  ...MORE_BODY };
const WING = { sparrow: [0.13, 0.07, 0.08, 0x6a4a34], duck: [0.42, 0.18, 0.3, 0x6a6258], pigeon: [0.3, 0.14, 0.2, 0x8f949e], goose: [0.75, 0.3, 0.5, 0x6a5b49], crow: [0.42, 0.18, 0.25, 0x15161a] }, M = new THREE.Matrix4(), R = new THREE.Matrix4(), T = new THREE.Matrix4();
export class CritterView {
  constructor() {
    this.group = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), many = (g, n) => { const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; this.group.add(o); return o; };
    this.sets = SPECIES.map((s) => { const n = s.n * s.flocks, w = WING[s.id]; return { s, body: many(solidsToGeometry(BODY[s.id]), n), wings: w ? [-1, 1].map((k) => many(solidsToGeometry([box(k * w[0] / 2, 0, 0, w[0], 0.02, w[1], w[3])]), n)) : [], w }; });
  }
  update(flocks, x, z) {
    for (const { s, body, wings, w } of this.sets) { let n = 0; for (const f of flocks) { if (f.kind !== s || Math.hypot(f.x - x, f.z - z) > 140) continue; for (const c of f.list) { const up = f.away && s.fly, hop = f.away && !s.fly ? Math.abs(Math.sin(c.peck * 5)) * 0.16 : 0, nod = up ? -0.15 : f.away ? 0 : Math.max(0, Math.sin(c.peck * 2.3)) * (s.fly ? 0.45 : 0.1); M.makeRotationY(c.h).multiply(R.makeRotationX(nod)).setPosition(c.x, f.y + c.y + hop, c.z); body.setMatrixAt(n, M); wings.forEach((o, i) => { const k = i ? 1 : -1; T.makeTranslation(0, w[2], 0); R.makeRotationZ(k * (up ? Math.sin(c.peck * (s.id === 'goose' ? 5 : 9)) * 0.9 : -1.35)); o.setMatrixAt(n, T.multiply(R).premultiply(M)); }); n += 1; } } for (const o of [body, ...wings]) { o.count = n; o.instanceMatrix.needsUpdate = true; } }
  }
}
