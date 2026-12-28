/* Draws the people on the sidewalks and the rival vans. */
import * as THREE from 'three';
import { Config } from './config.js';
import { Figures, HAIR, SHIRTS, SKINS, cap, many, tint } from './march-view.js';
import { paint } from './rides-view.js';
import { mulberry32 } from './util.js';
import { buildVan } from './van.js';
import { Walkers } from './walkers.js';

const MAX = Config.people.count, SHOW = 420, LOOK = { year: 2020, accent: '#35c96b', night: false, plate: '5 STARS', name: 'top rated' };

export class PeopleView {
  constructor(query) { this.query = query; this.group = new THREE.Group(); this.figures = new Figures(this.group, MAX, { legs: (i) => ['#2f3a52', '#4a4a4f', '#6a5a44', '#23252b'][i % 4], torso: (i) => SHIRTS[(i * 5 + 3) % 8], head: (i) => SKINS[(i * 7 + 2) % 6] }); this.hair = many(this.group, cap(1.72, 0.17, 0.46), paint('#ffffff', { roughness: 0.95 }), MAX); for (let i = 0; i < MAX; i += 1) this.hair.setColorAt(i, tint(HAIR[(i * 3 + 1) % 8])); }
  update(list, x, z) {
    let n = 0; for (const w of list) { if (n >= MAX || Math.hypot(w.x - x, w.z - z) > Config.people.gone) continue; const { flat, up } = Walkers.pose(w), y = this.query.groundAt(w.x, w.z); this.figures.put(n, w.x, y + up + flat * 0.2, w.z, w.h, flat ? 0 : Math.sin(w.step), false, flat * 2.6, flat * 1.5); this.hair.setMatrixAt(n, this.figures.b); n += 1; }
    this.figures.done(n); this.hair.count = n; this.hair.instanceMatrix.needsUpdate = true;
  }
}

/** Newer and cleaner than yours. The green bag on the roof shows that it carries an order. */
export class RivalView {
  constructor(count) {
    this.group = new THREE.Group(); const bag = new THREE.BoxGeometry(1, 0.9, 1), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 2.4, 0.8) });
    this.vans = Array.from({ length: count }, (_, i) => { const g = new THREE.Group(), v = buildVan(LOOK, mulberry32(31 + i), 'middle'), b = new THREE.Mesh(bag, glow); b.position.y = 3.6; g.add(v, b); g.visible = false; this.group.add(g); return { g, v, b, roll: 0 }; });
  }
  update(dt, time, rivals, x, z) {
    rivals.vans.forEach((r, i) => { const { g, v, b } = this.vans[i], o = this.vans[i]; g.visible = r.placed && Math.hypot(r.x - x, r.z - z) < SHOW; if (!g.visible) return; const f = r.fly; g.position.set(r.x, f ? f.y : 0, r.z); g.rotation.set(f ? f.t * 5 : 0, r.h + (f ? f.t * 3 : 0), 0, 'YXZ'); b.visible = !!r.order; b.rotation.y = time * 2; b.position.y = 3.6 + Math.sin(time * 4) * 0.15; o.roll += r.v * dt / 0.42; v.userData.wheels.forEach((w) => { w.rotation.x = o.roll; }); v.userData.speakers.update(0, time); });
  }
}
