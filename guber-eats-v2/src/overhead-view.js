/* Draws overhead.js, a block at a time near the van. */
import { NearView } from './near-view.js';
import { polesOf, solidsOf } from './overhead.js';

export class OverheadView extends NearView {
  /** blocked(x, z): something stands there. stand(x, z): make it solid. */
  constructor({ streetsOf, groundAt, blocked, stand }) { const y = (p) => groundAt(p.x, p.z); super((p, decade) => solidsOf(p, y(p), p.next ? y(p.next) : 0, decade)); Object.assign(this, { streetsOf, blocked, stand }); }
  /** A piece of town has its buildings: work out where its poles go. Nothing to show yet. */
  build(key) { for (const st of this.streetsOf(key)) for (const p of polesOf(st, (x, z) => !this.blocked(x, z))) { this.add(p); this.stand(p.x, p.z); } return null; }
}
