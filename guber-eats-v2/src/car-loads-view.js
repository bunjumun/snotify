/* Draws car-loads.js on the parked cars near the van. */
import { placed } from './behind.js';
import { loadOf, seatOf } from './car-loads.js';
import { NearView } from './near-view.js';

export class CarLoadsView extends NearView {
  constructor() {
    super((it, decade) => { const kind = loadOf(it, decade), at = kind && seatOf(kind.on, it.slot, decade); if (!at) return []; const [a, y, b] = at, S = Math.sin(it.h), C = Math.cos(it.h); return placed({ x: it.x + a * C + b * S, z: it.z - a * S + b * C, h: it.h, kind }, y); });
    /** For BusTalk. Grows as the town loads. */
    this.stops = [];
  }
  /** cars: { x, z, h, slot } */
  park(cars) { for (const c of cars) { if (!loadOf(c, 1990) && !loadOf(c, 2010) && !loadOf(c, 2020)) continue; const s = { x: c.x, z: c.z, h: c.h, slot: c.slot, people: (decade) => { const k = loadOf(c, decade); return k && seatOf(k.on, c.slot, decade) ? [1] : []; } }; this.stops.push(s); this.add(s); } }
  said(x, z, decade) { const k = loadOf({ x, z }, decade); return k ? [k.said] : []; }
}
