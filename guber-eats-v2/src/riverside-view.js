/* Draws riverside-kinds.js on the banks near the van, trackside-kinds.js by the railroad and party-kinds.js by the small streets. A fifth number in a row says which decades it is there, as bits. They stay put. Only what a kind calls solid stops a van. */
import { placed } from './behind.js';
import { NearView } from './near-view.js';
import { inYears, RIVERSIDE_BY } from './riverside-kinds.js';
import { RIVERSIDE_LIST } from './riverside-list.js';

export class RiversideView extends NearView {
  /** stand(x, z, r): make a spot solid. */
  constructor(groundAt, { list = RIVERSIDE_LIST, by = RIVERSIDE_BY, stand = null } = {}) {
    super((it, decade) => (it.people(decade).length ? placed(it, groundAt(it.x, it.z)) : []));
    /** For BusTalk: who can be spoken to. */
    this.stops = list.map(([id, x, z, h, decades = 15]) => ({ x, z, h, kind: by[id], people: (decade) => (inYears(by[id], decade) && decades & (1 << (decade - 1990) / 10) ? [1] : []) })); for (const s of this.stops) { this.add(s); const S = Math.sin(s.h), C = Math.cos(s.h); for (const [a, b, r] of s.kind.solid || []) stand?.(s.x + a * C + b * S, s.z - a * S + b * C, r); }
  }
  /** What the one at x, z says. */
  said(x, z) { const s = this.stops.find((o) => o.x === x && o.z === z); return s ? [s.kind.said] : []; }
}
