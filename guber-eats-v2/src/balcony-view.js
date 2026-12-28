/* Draws balconies.js near the van. */
import { balconySpots, furnished } from './balconies.js';
import { placed } from './behind.js';
import { NearView } from './near-view.js';

export class BalconyView extends NearView {
  /** query(): the city, once there is one. */
  constructor(query) { super((it, decade) => (this.gone.has(it.id) ? [] : placed({ ...it, kind: { make: () => furnished(it.seed, decade) } }, it.y))); this.query = query; this.gone = new Set(); }
  build(key, blds) { const q = this.query(); for (const b of blds) for (const s of balconySpots(b, (x, z) => q.street(x, z)?.d ?? 99, (x, z) => q.pointInBuilding(x, z, 5, 0.1))) this.add({ ...s, id: b.id }); return null; }
  /** The building came down. */
  clear(b) { this.gone.add(b.id); this.redo((it) => it.id === b.id); }
}
