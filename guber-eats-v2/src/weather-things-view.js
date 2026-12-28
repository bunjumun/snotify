/* Draws weather-things.js near the van. They rise out of the ground as the snow or the rain comes down, and sink as it goes. */
import * as THREE from 'three';
import { placed } from './behind.js';
import { NearView } from './near-view.js';
import { unpack } from './street-props.js';
import { LAWNS, PUDDLES } from './weather-list.js';
import { dealt, FALLEN, leafy, SNOWED, SOAKED } from './weather-things.js';

const GRASS = 0.1, ROAD = 0.03, FIRST = 0.25, FULL = 0.65;
/** 0: not there, 1: all there. */
export const grown = (v) => Math.max(0, Math.min(1, (v - FIRST) / (FULL - FIRST)));
const at = (s, kind, y) => placed({ x: s.x, z: s.z, h: s.h, kind }, y);
export class WeatherThingsView {
  constructor() {
    const lawns = unpack(LAWNS), of = (spots, solids) => { const v = new NearView(solids); for (const s of spots) v.add(s); return v; };
    this.snow = of(lawns, (s, d) => at(s, dealt(SNOWED, s.x, s.z, d), GRASS)); this.leaves = of(lawns.filter((s) => leafy(s.x, s.z)), (s, d) => at(s, dealt(FALLEN, s.x, s.z, d, 1), GRASS)); this.wet = of(unpack(PUDDLES), (s, d) => at(s, dealt(SOAKED, s.x, s.z, d, 2), ROAD)); this.wet.mat.roughness = 0.25;
    this.group = new THREE.Group(); this.group.add(this.snow.group, this.leaves.group, this.wet.group);
  }
  update(dt, x, z, decade, w) {
    const snow = grown(w.snow); for (const [v, k] of [[this.snow, snow], [this.leaves, 1 - snow], [this.wet, grown(w.wet) * (1 - snow)]]) { v.group.visible = k > 0.01; v.group.scale.y = Math.max(0.01, k); if (v.group.visible) v.update(dt, x, z, decade); }
  }
}
