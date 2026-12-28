/* Draws behind.js a block at a time near the van. A building's things are worked out the first time its block is drawn, by when everything around it is there. */
import { around, behind, placed } from './behind.js';
import { NearView } from './near-view.js';

export class BehindView extends NearView {
  /** stand(x, z, r): make a spot solid. The rest as in behind(). */
  constructor({ groundAt, stand, streetAt, free, busy }) {
    super((it, decade) => { if (this.gone.has(it.b.id)) return []; if (!it.things) { it.things = behind(it.b, { streetAt, free, busy }); for (const t of it.things) if (!t.up && !t.front && !t.kind.soft) stand(t.x, t.z, t.kind.r * 0.6); } return it.things.filter((t) => around(t.kind, decade)).flatMap((t) => placed(t, t.up ? it.b.h : groundAt(t.x, t.z))); });
    this.gone = new Set();
  }
  build(key, houses) { for (const b of houses) this.add({ b, x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, things: null }); return null; }
  /** The house came down: so did its yard. */
  clear(b) { this.gone.add(b.id); this.redo((it) => it.b.id === b.id); }
}
