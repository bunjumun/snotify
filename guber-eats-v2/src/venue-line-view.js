/* Draws venue-line.js on the sidewalk by the door of every venue that is open. */
import { placed } from './behind.js';
import { NAME, sideDoor } from './bernies.js';
import { NearView } from './near-view.js';
import { lineAt } from './venue-line.js';
import { isOpen } from './venues.js';

const WALK = 0.12; // height of the sidewalk
/** Metres of straight wall to one side of a spot on building b, along [ux, uz]. */
export function roomAlong(s, ux, uz) { let best = 0; s.b.pts.forEach((p, i) => { const q = s.b.pts[(i + 1) % s.b.pts.length], off = Math.abs((p[0] - s.x) * s.nx + (p[1] - s.z) * s.nz) + Math.abs((q[0] - s.x) * s.nx + (q[1] - s.z) * s.nz); if (off < 0.3) best = Math.max(best, (p[0] - s.x) * ux + (p[1] - s.z) * uz, (q[0] - s.x) * ux + (q[1] - s.z) * uz); }); return best; }
export class VenueLineView extends NearView {
  /** clear(x, z): may somebody stand here? */
  constructor(clear) {
    super((it, decade) => { const { v, s } = it; if (s.gone || !isOpen(v, decade)) return []; const h = Math.atan2(s.nx, s.nz), S = Math.sin(h), C = Math.cos(h);
      return lineAt(v, decade, roomAlong(s, -C, S)).flatMap((p) => { const x = s.x + p.x * C + p.z * S, z = s.z - p.x * S + p.z * C; return clear(x, z) ? placed({ x, z, h: h + p.h, kind: p }, WALK) : []; }); });
    this.known = new Set();
  }
  /** venues with a wall by now, and where: the spots of VenueView. */
  open(venues, spots) { for (const v of venues) { const front = spots.get(v.id), s = (v.name === NAME && front && sideDoor(front)) || front; if (!s || this.known.has(v.id)) continue; this.known.add(v.id); this.add({ x: s.x, z: s.z, v, s }); } }
  /** A building fell: whoever stood there has gone home. */
  fall() { this.redo((it) => it.s.gone); }
}
