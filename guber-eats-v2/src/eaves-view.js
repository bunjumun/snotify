/* Draws eaves.js near the van, on the porches that buildings.js made. */
import { placed } from './behind.js';
import { EDGE, LIFT, hangs, onEave } from './eaves.js';
import { NearView } from './near-view.js';

export class EavesView extends NearView {
  constructor() { super((it, decade) => (this.gone.has(it.id) ? [] : placed({ x: it.x + Math.sin(it.h) * EDGE, z: it.z + Math.cos(it.h) * EDGE, h: it.h, kind: { make: () => onEave(it, decade).solids } }, it.y - LIFT))); this.gone = new Set(); }
  build(key, blds) { for (const b of blds) if (b.porch && hangs(b.porch)) this.add({ ...b.porch, id: b.id }); return null; }
  /** The house came down. */
  clear(b) { this.gone.add(b.id); this.redo((it) => it.id === b.id); }
}
