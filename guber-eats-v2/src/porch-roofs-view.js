/* Draws porch-roofs.js near the van, on the porches that buildings.js made. */
import { placed } from './behind.js';
import { NearView } from './near-view.js';
import { onPorch } from './porch-roofs.js';

export class PorchRoofsView extends NearView {
  constructor() { super((it, decade) => { const kind = !this.gone.has(it.id) && onPorch(it, decade); return kind ? placed({ ...it, kind }, it.y) : []; }); this.gone = new Set(); }
  build(key, blds) { for (const b of blds) if (b.porch && onPorch(b.porch)) this.add({ ...b.porch, id: b.id }); return null; }
  /** The house came down. */
  clear(b) { this.gone.add(b.id); this.redo((it) => it.id === b.id); }
}
