/* Draws riverside-kinds.js on the banks near the van, and trackside-kinds.js by the railroad. They stay put. Only what a kind calls solid stops a van. */
import { placed } from './behind.js';
import { NearView } from './near-view.js';
import { inYears, RIVERSIDE_BY } from './riverside-kinds.js';
import { RIVERSIDE_LIST } from './riverside-list.js';

export class RiversideView extends NearView {
  /** stand(x, z, r): make a spot solid. */
  constructor(groundAt, { list = RIVERSIDE_LIST, by = RIVERSIDE_BY, stand = null } = {}) {
    super((it, decade) => (inYears(it.kind, decade) ? placed(it, groundAt(it.x, it.z)) : []));
    /** For BusTalk: who can be spoken to. */
    this.stops = list.map(([id, x, z, h]) => ({ x, z, h, kind: by[id], people: (decade) => (inYears(by[id], decade) ? [1] : []) })); for (const s of this.stops) { this.add(s); const S = Math.sin(s.h), C = Math.cos(s.h); for (const [a, b, r] of s.kind.solid || []) stand?.(s.x + a * C + b * S, s.z - a * S + b * C, r); }
  }
  /** What the one at x, z says. */
  said(x, z) { const s = this.stops.find((o) => o.x === x && o.z === z); return s ? [s.kind.said] : []; }
}
