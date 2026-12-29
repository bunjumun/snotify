/* Draws the witnesses of trails.js, only near the van and only in their decade. */
import { NearView } from './near-view.js';
import { placed } from './behind.js';

const CURB = 0.12;
export class TrailsView extends NearView {
  constructor(all, groundAt) { super((s, decade) => (s.decade === decade ? placed(s, (groundAt(s.x, s.z) || 0) + CURB) : [])); for (const s of all) this.add(s); }
}
