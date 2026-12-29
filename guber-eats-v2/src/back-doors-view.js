/* Draws back-doors.js behind every venue with room there. */
import { backWall, behindVenue } from './back-doors.js';
import { placed } from './behind.js';
import { NearView } from './near-view.js';

const APART = 4.5; // metres between two venues that share a building
export class BackDoorView extends NearView {
  /** clear(x, z): room to stand. groundAt(x, z). shown(x, z): on show from a real street. block(x, z, r, up): makes a spot solid while up() is true. */
  constructor(clear, groundAt, block, shown) { super((it, decade) => { this.decade = decade; const kind = !it.s.gone && behindVenue(it.v, decade); return kind ? placed({ ...it, kind }, it.y) : []; }); Object.assign(this, { clear, groundAt, block, shown, decade: null, stops: [] }); this.known = new Set(); }
  /** venues with a wall by now, and where: the spots of VenueView. */
  open(venues, spots) {
    for (const v of venues) {
      const s = spots.get(v.id); if (!s || this.known.has(v.id)) continue; this.known.add(v.id); const at = backWall(s, (x, z) => this.clear(x, z) && !this.stops.some((p) => Math.hypot(p.x - x, p.z - z) < APART), this.shown); if (!at) continue; const it = { ...at, y: this.groundAt(at.x, at.z) || 0, v, s }; this.add(it);
      this.stops.push({ x: at.x, z: at.z, it, people: (decade) => (!s.gone && behindVenue(v, decade) ? [1] : []) }); const S = Math.sin(at.h), C = Math.cos(at.h); this.block(at.x + S + C * 1.7, at.z + C - S * 1.7, 0.9, () => !s.gone && this.decade !== null && !!behindVenue(v, this.decade));
    }
  }
  said(x, z, decade) { const p = this.stops.find((q) => q.x === x && q.z === z), k = p && !p.it.s.gone && behindVenue(p.it.v, decade); return k ? [k.said] : []; }
  /** A building fell. */
  fall() { this.redo((it) => it.s.gone); }
}
