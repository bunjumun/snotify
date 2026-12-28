/* Draws garages.js near the van. */
import { placed } from './behind.js';
import { doorOf, garageDoor, kindOf } from './garages.js';
import { NearView } from './near-view.js';

export class GarageView extends NearView {
  /** query(): the city, once there is one. */
  constructor(query) { super((it, decade) => { this.decade = decade; return this.gone.has(it.id) ? [] : placed({ ...it, kind: { make: () => doorOf(it, decade) } }, it.y); }); this.query = query; this.gone = new Set(); this.decade = null; this.stops = []; }
  build(key, blds) {
    const q = this.query(), alley = (x, z) => { const s = q.street(x, z); return s?.street.cls === 3 ? s.d : Infinity; }, clear = (x, z, near) => !q.pointInBuilding(x, z, 1, 0.1) && (near || !q.onStreet(x, z, 0.1));
    for (const b of blds) {
      const g = garageDoor(b, alley, clear); if (!g) continue; const it = { ...g, y: q.groundAt(g.x, g.z) || 0, id: b.id }; this.add(it); if (!g.room) continue;
      this.stops.push({ x: it.x, z: it.z, it, people: (decade) => (!this.gone.has(b.id) && kindOf(it, decade).open ? [1] : []) }); const s = Math.sin(g.h), c = Math.cos(g.h); q.post(g.x + s * 0.75, g.z + c * 0.75, 0.7, 1.8, () => !this.gone.has(b.id) && this.decade !== null && !!kindOf(it, this.decade).open);
    } return null;
  }
  /** What somebody says at the open garage at (x, z), if it is open. */
  said(x, z, decade) { const g = this.stops.find((p) => p.x === x && p.z === z), k = g && !this.gone.has(g.it.id) && kindOf(g.it, decade); return k?.said ? [k.said] : []; }
  /** The building came down. */
  clear(b) { this.gone.add(b.id); this.redo((it) => it.id === b.id); }
}
