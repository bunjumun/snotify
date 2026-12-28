/* Draws bus-people.js at every bus stop and shelter near the van. */
import { placed } from './behind.js';
import { waiting } from './bus-people.js';
import { NearView } from './near-view.js';

const WALK = 0.12; // height of the sidewalk
export class BusPeopleView extends NearView {
  /** stops: street-props.js items of kind stop and shelter. clear(x, z): may somebody stand here? */
  constructor(stops, clear) {
    super((it, decade) => { if (it.t.down) return []; const S = Math.sin(it.t.h), C = Math.cos(it.t.h); return it.people(decade).flatMap((p) => { const x = it.x + p.x * C + p.z * S, z = it.z - p.x * S + p.z * C; return it.roof || clear(x, z) ? placed({ x, z, h: it.t.h + p.h, kind: p }, WALK) : []; }); });
    this.stops = stops.map((t, i) => ({ t, x: t.x, z: t.z, roof: t.kind.id === 'shelter', people: (decade) => waiting(i, decade, t.kind.id === 'shelter') })); for (const s of this.stops) this.add(s);
  }
}
