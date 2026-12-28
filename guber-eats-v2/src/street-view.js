/* Draws the people on the sidewalks and the rival vans. */
import * as THREE from 'three';
import { Config } from './config.js';
import { Figures, HAIR, MASKS, SHIRTS, SKINS, cap, cloth, goggles, many, mask, tint } from './march-view.js';
import { paint } from './rides-view.js';
import { mulberry32 } from './util.js';
import { buildVan } from './van.js';
import { Walkers } from './walkers.js';
import { KINDS } from './walker-kinds.js';
import { solidsToGeometry } from './locals-view.js';

const MAX = Config.people.count, SHOW_KIT = 130, SHOW = 420, LOOK = { year: 2020, accent: '#35c96b', night: false, plate: '5 STARS', name: 'top rated' };

export class PeopleView {
  constructor(query) { this.query = query; this.group = new THREE.Group(); this.figures = new Figures(this.group, MAX, { legs: (i) => ['#2f3a52', '#4a4a4f', '#6a5a44', '#23252b'][i % 4], torso: (i) => SHIRTS[(i * 5 + 3) % 8], head: (i) => SKINS[(i * 7 + 2) % 6] }); this.hair = many(this.group, cap(1.72, 0.17, 0.46), paint('#ffffff', { roughness: 0.95 }), MAX); for (let i = 0; i < MAX; i += 1) this.hair.setColorAt(i, tint(HAIR[(i * 3 + 1) % 8]));
    /* Everybody wears a mask, and one in nine goggles as well. */
    this.masks = many(this.group, mask(1.72, 0.17), cloth('#ffffff'), MAX); for (let i = 0; i < MAX; i += 1) this.masks.setColorAt(i, tint(MASKS[(i * 5 + 1) % 6])); this.goggles = many(this.group, goggles(1.72, 0.17), cloth('#ffffff'), MAX); this.eyes = many(this.group, solidsToGeometry([-0.06, 0.06].map((x) => ['box', x, 1.765, 0.157, 0.035, 0.03, 0.02, 0x17181b, 0, 0, 0])), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), MAX);
    this.worn = [this.hair, this.masks, this.eyes]; }
  /** The dogs, the strollers, the gear. */
  carry(list, x, z) {
    this.things ||= KINDS.map((k) => ({ k, mesh: many(this.group, solidsToGeometry(k.shape), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), 24), n: 0 })); for (const t of this.things) t.n = 0;
    for (const w of list) {
      const t = w.kind && this.things.find((o) => o.k === w.kind); if (!t || t.n >= 24 || Math.hypot(w.x - x, w.z - z) > SHOW_KIT) continue; const { flat, up } = Walkers.pose(w), [side, ahead] = w.kind.at, s = Math.sin(w.h), c = Math.cos(w.h), P = this.spot ||= new THREE.Object3D(), hop = w.kind.up ? up : Math.abs(Math.sin(w.step * 1.7)) * 0.03;
      P.position.set(w.x + c * side + s * ahead, this.query.groundAt(w.x, w.z) + hop, w.z - s * side + c * ahead); P.rotation.set(w.kind.up ? flat * 1.5 : 0, w.h, 0, 'YXZ'); P.updateMatrix(); t.mesh.setMatrixAt(t.n, P.matrix); t.n += 1;
    }
    this.umbrellas ||= many(this.group, solidsToGeometry([['cyl', 0, 2.02, 0, 0.62, 0.05, 0.24, 0xffffff, 0, 0, 0], ['cyl', 0, 1.55, 0, 0.015, 0.015, 0.9, 0x2a2a2a, 0, 0, 0]]), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 }), MAX); let u = 0;
    if (this.rain > 0.15) for (const [i, w] of list.entries()) { if ((w.look + i) % 5 > 2 || w.dive > 0 || u >= MAX || Math.hypot(w.x - x, w.z - z) > SHOW_KIT) continue; const P = this.spot ||= new THREE.Object3D(); P.position.set(w.x, this.query.groundAt(w.x, w.z), w.z); P.rotation.set(0.12, w.h, 0, 'YXZ'); P.updateMatrix(); this.umbrellas.setMatrixAt(u, P.matrix); this.umbrellas.setColorAt(u, tint(['#c8281e', '#23252b', '#2f6f8f', '#f2c230', '#7a1f3d'][w.look % 5])); u += 1; }
    this.umbrellas.count = u; this.umbrellas.instanceMatrix.needsUpdate = true; if (this.umbrellas.instanceColor) this.umbrellas.instanceColor.needsUpdate = true;
    for (const t of this.things) { t.mesh.count = t.n; t.mesh.instanceMatrix.needsUpdate = true; }
  }
  update(list, x, z) {
    this.carry(list, x, z); let n = 0, g = 0; for (const w of list) { if (n >= MAX || Math.hypot(w.x - x, w.z - z) > Config.people.gone) continue; const { flat, up } = Walkers.pose(w), y = this.query.groundAt(w.x, w.z); this.figures.put(n, w.x, y + up + flat * 0.2, w.z, w.h, flat ? 0 : Math.sin(w.step), false, flat * 2.6, flat * 1.5); for (const m of this.worn) m.setMatrixAt(n, this.figures.b); if (n % 9 === 4) this.goggles.setMatrixAt(g++, this.figures.b); n += 1; }
    this.figures.done(n); for (const m of this.worn) m.count = n; this.goggles.count = g; for (const m of [...this.worn, this.goggles]) m.instanceMatrix.needsUpdate = true;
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
