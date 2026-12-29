/* Draws tree-things.js near the van. */
import { placed } from './behind.js';
import { LOCALS } from './local-list.js';
import { NearView } from './near-view.js';
import { inTree } from './tree-things.js';

const ROOTS = 0.1; // trees stand this high, see props.js
const CLEAR = 2.8; // metres to a find: nothing swings into it
export class TreeThingsView extends NearView {
  constructor() { super((t, decade) => { const kind = inTree(t.x, t.z, decade); return kind ? placed({ x: t.x, z: t.z, h: t.a, kind, c: t.s }, ROOTS) : []; }); }
  /** trees: a piece of town's, as treeSpots gives them. */
  plant(trees) { for (const t of trees) if (inTree(t.x, t.z, 9999) && !LOCALS.some((l) => Math.abs(l[3] - t.x) < CLEAR && Math.abs(l[4] - t.z) < CLEAR)) this.add(t); }
}
