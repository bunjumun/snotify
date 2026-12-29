/* Draws what drifts on the rivers near the van, rocking a little with the water. */
import { placed } from './behind.js';
import { Config } from './config.js';
import { NearView } from './near-view.js';
import { RIVER_BY } from './river-kinds.js';
import { RIVER_LIST } from './river-list.js';

const BOB = 0.05, SWELL = 1.3; // metres up and down, and how fast
export class RiverView extends NearView {
  constructor() { super((it, decade) => ((it.kind.from || 0) <= decade + 9 && (it.kind.to ?? 9999) >= decade ? placed(it, Config.waterY) : [])); for (const [id, x, z, h] of RIVER_LIST) this.add({ x, z, h, kind: RIVER_BY[id] }); this.time = 0; }
  update(dt, x, z, decade) { super.update(dt, x, z, decade); this.time += Math.min(dt, 0.1); let i = 0; for (const m of this.meshes.values()) { m.position.y = Math.sin(this.time * SWELL + i++) * BOB; m.updateMatrix(); } }
}
