/* Draws regulars.js, only near the van and only in their decade. */
import { NearView } from './near-view.js';
import { placed } from './behind.js';

const CURB = 0.12;
export class RegularsView extends NearView {
  constructor(all, groundAt) { super((r, decade) => (r.decade === decade ? placed({ x: r.x, z: r.z, h: r.h, kind: { make: () => r.p.make(r.n) } }, (groundAt(r.x, r.z) || 0) + CURB) : [])); for (const r of all) this.add(r); }
}
