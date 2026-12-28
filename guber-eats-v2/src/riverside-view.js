/* Draws riverside-kinds.js on the banks near the van. They stay put, and are not solid. */
import { placed } from './behind.js';
import { NearView } from './near-view.js';
import { inYears, RIVERSIDE_BY } from './riverside-kinds.js';
import { RIVERSIDE_LIST } from './riverside-list.js';

export class RiversideView extends NearView {
  constructor(groundAt) {
    super((it, decade) => (inYears(it.kind, decade) ? placed(it, groundAt(it.x, it.z)) : []));
    /** For BusTalk: who can be spoken to. */
    this.stops = RIVERSIDE_LIST.map(([id, x, z, h]) => ({ x, z, h, kind: RIVERSIDE_BY[id], people: (decade) => (inYears(RIVERSIDE_BY[id], decade) ? [1] : []) })); for (const s of this.stops) this.add(s);
  }
  /** What the one at x, z says. */
  said(x, z) { const s = this.stops.find((o) => o.x === x && o.z === z); return s ? [s.kind.said] : []; }
}
