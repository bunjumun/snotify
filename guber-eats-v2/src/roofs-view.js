/* What stands on real roofs: steeples, domes, a bell tower, a clock. One mesh for every piece of town, and it knows which corners belong to which building, so a steeple goes when its church does. */
import * as THREE from 'three';
import { solidsToGeometry } from './locals-view.js';
import { ball, box, cyl } from './local-shapes.js';
import { tallestAt } from './finds.js';

const WHITE = 0xf0e8d6, SLATE = 0x4a4f58, BRICK = 0x8c4a38, GOLD = 0xd9b04a, COPPER = 0x86b39f, DARK = 0x3d4044, STONE = 0xcfc6b5, Q = Math.PI / 4;
const four = (y, r, h, c, top = 0.02) => cyl(0, y, 0, r, top, h, c, 0, Q), cross = (y, k = 1, c = GOLD) => [box(0, y + 0.8 * k, 0, 0.14 * k, 1.6 * k, 0.14 * k, c), box(0, y + 1.05 * k, 0, 0.85 * k, 0.14 * k, 0.14 * k, c)];
const louvres = (y, w) => [0, 1, 2, 3].map((i) => box(Math.sin(i * Math.PI / 2) * (w / 2), y, Math.cos(i * Math.PI / 2) * (w / 2), i % 2 ? 0.12 : w * 0.5, w * 0.7, i % 2 ? w * 0.5 : 0.12, SLATE));
export const ROOF = {
  /** The Statehouse never got its dome: a round drum with a low cone, which people call the hatbox. */
  drum: () => [box(0, 0.8, 0, 26, 3, 26, STONE), cyl(0, 6, 0, 10.6, 10.6, 9, 0xe0d8c6), ...Array.from({ length: 14 }, (_, i) => box(Math.cos(i * 0.4488) * 10.55, 6, Math.sin(i * 0.4488) * 10.55, 0.9, 6.6, 1.1, STONE, 0, -i * 0.4488)), ...Array.from({ length: 14 }, (_, i) => box(Math.cos((i + 0.5) * 0.4488) * 10.5, 6.2, Math.sin((i + 0.5) * 0.4488) * 10.5, 0.4, 4.2, 1.6, SLATE, 0, -(i + 0.5) * 0.4488)), cyl(0, 10.9, 0, 11.4, 11.4, 0.9, STONE), cyl(0, 12.6, 0, 10.8, 0.6, 2.6, SLATE)],
  plant: () => [box(0, 2, 0, 17, 5, 13, SLATE), box(0, 4.7, 0, 17.6, 0.4, 13.6, DARK), ...[-5, 0, 5].map((x) => cyl(x, 5.4, 0, 1.7, 1.7, 1.3, STONE)), cyl(7, 9, 4, 0.12, 0.06, 9, WHITE)],
  masts: () => [box(0, 2, 0, 20, 5, 15, SLATE), ...[-6, 6].flatMap((x) => [cyl(x, 12, 0, 0.35, 0.12, 17, WHITE), ...[8, 13, 18].map((y) => cyl(x, y, 0, 0.36, 0.3, 1.2, 0xc4333b)), ball(x, 20.6, 0, 0.45, 1, 0xff3b2a)]), cyl(0, 6, 4, 2.2, 0.6, 1.4, WHITE, 0.9)],
  steeple: () => [box(0, 1.6, 0, 3.4, 5.2, 3.4, BRICK), box(0, 4.3, 0, 3.8, 0.3, 3.8, STONE), box(0, 5.9, 0, 2.7, 3, 2.7, WHITE), ...louvres(5.9, 2.72), four(11.4, 2.1, 8, SLATE), ...cross(15.2)],
  belfry: () => [box(0, 0.9, 0, 2.2, 3.8, 2.2, WHITE), ...louvres(1.6, 2.22), four(4.5, 1.9, 3.4, SLATE), ...cross(6, 0.8)],
  spire: () => [box(0, 0.8, 0, 2, 3.6, 2, WHITE), cyl(0, 7, 0, 1.05, 0.02, 9, WHITE)],
  cross: () => cross(0, 2, STONE),
  horn: () => [box(0, 0.5, 0, 1.8, 3, 1.8, WHITE), ...[0, 1, 2, 3, 4, 5].map((i) => cyl(0, 2.6 + i * 0.9, 0, 0.62 - i * 0.1, 0.54 - i * 0.1, 0.92, i % 2 ? 0xf7c4dc : 0xe86fa8)), ball(0, 7.6, 0, 0.16, 1, GOLD)],
  dome: () => [cyl(0, 0.9, 0, 3.6, 3.6, 3.4, STONE), ...Array.from({ length: 10 }, (_, i) => box(Math.cos(i * 0.628) * 3.55, 1.2, Math.sin(i * 0.628) * 3.55, 0.5, 1.7, 0.5, SLATE, 0, -i * 0.628)), ball(0, 2.6, 0, 3.6, 0.85, GOLD), ...cross(5.6, 1.1)],
  belltower: () => [cyl(0, 4, 0, 2.6, 2.6, 10, 0xa8825f), ...Array.from({ length: 8 }, (_, i) => box(Math.cos(i * Q) * 2.5, 7, Math.sin(i * Q) * 2.5, 0.5, 2.4, 0.9, DARK, 0, -i * Q)), cyl(0, 9.2, 0, 2.9, 2.9, 0.4, STONE), cyl(0, 11.6, 0, 3, 0.05, 4.6, 0x7d3f2f)],
  clock: () => [box(0, 4, 0, 4.4, 10, 4.4, BRICK), box(0, 9.2, 0, 4.9, 0.5, 4.9, STONE), ...[0, 1, 2, 3].flatMap((i) => { const s = Math.sin(i * Math.PI / 2), c = Math.cos(i * Math.PI / 2); return [cyl(s * 2.24, 6.6, c * 2.24, 1.4, 1.4, 0.1, WHITE, Math.PI / 2 * Math.abs(c), 0, Math.PI / 2 * Math.abs(s)), box(s * 2.32, 7, c * 2.32, 0.12, 1, 0.12, DARK), box(s * 2.32 + c * 0.3, 6.6, c * 2.32 - s * 0.3, 0.1 + Math.abs(c) * 0.6, 0.12, 0.1 + Math.abs(s) * 0.6, DARK)]; }), four(12, 3.4, 5.2, SLATE), cyl(0, 15.6, 0, 0.05, 0.05, 2.4, GOLD)],
  flagtop: () => [cyl(0, 3, 0, 0.1, 0.06, 8, WHITE), box(1.1, 6.2, 0, 2.1, 0.45, 0.04, 0xb3273a), box(1.1, 5.75, 0, 2.1, 0.45, 0.04, WHITE), box(1.1, 5.3, 0, 2.1, 0.45, 0.04, 0x27406f)],
  /** The main library's book tower. */
  library: () => [box(0, 17, 0, 30, 36, 17, STONE), ...Array.from({ length: 10 }, (_, i) => box(0, 3 + i * 3.4, 0, 30.2, 1.5, 15.4, SLATE)), ...Array.from({ length: 10 }, (_, i) => box(0, 3 + i * 3.4, 0, 28.4, 1.5, 17.2, SLATE)), ...[-15, -9, -3, 3, 9, 15].map((x) => box(x, 17, 0, 1, 36, 17.5, 0xe0d8c6)), box(0, 35.6, 0, 31, 1.4, 18, STONE), box(0, 37.6, 0, 14, 2.8, 8, SLATE)],
  /** The arena's long curved roof, most of it sunk in the building. */
  barrel: () => [cyl(0, -34, 0, 52, 52, 186, 0xb4b9bd, 0, 0, Math.PI / 2), ...[-93.2, 93.2].map((x) => box(x, 0, 0, 0.8, 3, 78, SLATE)), ...[-60, -30, 0, 30, 60].map((x) => cyl(x, -34, 0, 52.3, 52.3, 1.2, 0x8e959a, 0, 0, Math.PI / 2))],
  planetarium: () => [cyl(0, 1, 0, 12.4, 12.4, 3, STONE), ball(0, 2.2, 0, 12, 0.8, 0xdfe5ea), cyl(0, 11.9, 0, 0.2, 0.05, 2.4, GOLD)],
  tank: () => [...[-1.3, 1.3].flatMap((x) => [-1.3, 1.3].map((z) => box(x, 2, z, 0.2, 5, 0.2, DARK))), cyl(0, 6, 0, 2.2, 2.2, 3.6, 0x8a6540), ...[4.6, 6, 7.4].map((y) => cyl(0, y, 0, 2.25, 2.25, 0.1, DARK)), cyl(0, 8.5, 0, 2.4, 0.1, 1.5, SLATE)],
  stacks: () => [-6, 0, 6].flatMap((x) => [cyl(x, 9, 0, 1.6, 1.2, 20, 0xb98f73), cyl(x, 18, 0, 1.32, 1.28, 1, 0x7d3f2f)]),
  radio: () => [...[0, 1, 2].map((i) => cyl(Math.cos(i * 2.094) * 0.6, 8, Math.sin(i * 2.094) * 0.6, 0.07, 0.07, 18, 0xc4333b, Math.sin(i * 2.094) * -0.05, 0, Math.cos(i * 2.094) * 0.05)), ...Array.from({ length: 8 }, (_, i) => cyl(0, i * 2.1, 0, 0.7 - i * 0.05, 0.7 - i * 0.05, 0.08, i % 2 ? WHITE : 0xc4333b)), ball(0, 17.2, 0, 0.3, 1, 0xff3b2a), cyl(1.2, 2, 0, 0.9, 0.3, 0.5, WHITE, 0, 0, -1.2)],
};

export class RoofView {
  /** rows: [x, z (decimetres), heading, kind]. homeOf(x, z): the piece of town it belongs to. */
  constructor({ rows, query, homeOf }) {
    this.query = query; this.byPiece = new Map(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    for (const [x, z, h, kind] of rows) { const k = homeOf(x / 10, z / 10); if (!this.byPiece.has(k)) this.byPiece.set(k, []); this.byPiece.get(k).push({ x: x / 10, z: z / 10, h, kind }); }
  }
  under(x, z) { return tallestAt(this.query, x, z); }
  build(key) {
    const out = { position: [], normal: [], color: [] }, ranges = new Map(), spot = new THREE.Object3D(), here = (this.byPiece.get(key) || []).map((r) => ({ ...r, b: this.under(r.x, r.z) })).filter((r) => r.b).sort((a, b) => a.b.id - b.b.id); this.byPiece.delete(key); if (!here.length) return null;
    for (const r of here) {
      const g = solidsToGeometry(ROOF[r.kind]()), from = ranges.get(r.b.id)?.[0] ?? out.position.length / 3; spot.position.set(r.x, r.b.h, r.z); spot.rotation.y = r.h; spot.updateMatrix(); g.applyMatrix4(spot.matrix);
      for (const k of Object.keys(out)) for (const v of g.attributes[k].array) out[k].push(v); g.dispose(); ranges.set(r.b.id, [from, out.position.length / 3 - from]);
    }
    const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(out)) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); const m = new THREE.Mesh(g, this.mat); m.castShadow = m.receiveShadow = true; m.userData.ranges = ranges; return m;
  }
}
