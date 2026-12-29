/* Draws buskers.js, only near the van and only in their decade. */
import { NearView } from './near-view.js';
import { placed } from './behind.js';

const CURB = 0.12;
export class BuskerView extends NearView {
  constructor(all, groundAt) { super((b, decade) => (b.decade === decade ? placed({ x: b.x, z: b.z, h: b.h, kind: b.p }, (groundAt(b.x, b.z) || 0) + CURB) : [])); for (const b of all) this.add(b); }
}
