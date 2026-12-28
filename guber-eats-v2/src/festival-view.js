/* Draws festivals.js. Where a festival's things go is worked out the first time the van comes near, by when the buildings are there. */
import { placed } from './behind.js';
import { PIECES } from './festival-kinds.js';
import { layShow, STAGES } from './festivals.js';
import { NearView } from './near-view.js';

export class FestivalView extends NearView {
  /** free(x, z, r): open ground? groundAt(x, z): its height. */
  constructor(free, groundAt) {
    super((it, decade) => { if (it.s[6] > decade + 9 || it.s[7] < decade) return []; it.things ||= layShow(it.s, free); return it.things.flatMap((t) => placed({ x: t.x, z: t.z, h: t.h, kind: { make: PIECES[t.id] } }, groundAt(t.x, t.z))); });
    for (const s of STAGES) this.add({ x: s[3], z: s[4], s });
  }
}
