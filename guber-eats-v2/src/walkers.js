/* People on the sidewalks. They walk up and down the block, and dive out of the way of anything that drives like you do. Nobody is ever hurt. No rendering. */
import { shoutFor } from './shouts.js';
import { Config } from './config.js';
import { kindOf } from './walker-kinds.js';

const P = Config.people, WEIGHT = [3, 1.6, 0.35];

export class Walkers {
  constructor(graph, city, rng, count = P.count) { Object.assign(this, { graph, city, rng, count, list: [], look: 0, next: 0, born: 0, quiet: 0, decade: 2020, stops: [] }); }
  spot(w, d) { const st = w.e.st, p = st.at(d), off = w.side * (st.width / 2 + P.off); return { x: p.x - Math.cos(p.h) * off, z: p.z + Math.sin(p.h) * off, h: p.h + (w.dir > 0 ? 0 : Math.PI) }; }
  free(p) { return !this.city.onStreet(p.x, p.z, 0.4) && !this.city.pointInBuilding(p.x, p.z, 0, 0.5) && this.city.groundAt(p.x, p.z) > 0; }
  /** New people come out where you are not looking, or far enough off. */
  fill(view, first) {
    if (this.list.length >= this.count) return; const near = this.graph.edges.filter((e) => e.open && e.len > 24 && Math.hypot(e.st.at(e.len / 2).x - view.x, e.st.at(e.len / 2).z - view.z) < P.far), weigh = (e) => e.len * WEIGHT[e.st.cls], total = near.reduce((s, e) => s + weigh(e), 0); if (!total) return; const most = Math.min(this.count, total / P.spread);
    for (let tries = 0; this.list.length < most && tries < this.count * 2; tries += 1) {
      let r = this.rng() * total, e = near[0]; for (e of near) { r -= weigh(e); if (r <= 0) break; } const w = { e, side: this.rng() < 0.5 ? 1 : -1, dir: this.rng() < 0.5 ? 1 : -1, d: 6 + this.rng() * (e.len - 12), pace: P.pace[0] + this.rng() * (P.pace[1] - P.pace[0]), step: this.rng() * 6, look: this.next, dive: 0, ox: 0, oz: 0 }, p = this.spot(w, w.d), m = Math.hypot(p.x - view.x, p.z - view.z), seen = (p.x - view.x) * Math.sin(view.h) + (p.z - view.z) * Math.cos(view.h) > -5;
      if (m > P.far || (first ? m < 8 : seen && m < P.hidden) || !this.free(p)) continue; this.next = (this.next + 1) % P.count; w.kind = kindOf(this.born, this.decade); this.born += 1; w.pace *= w.kind?.pace ?? 1; this.list.push(Object.assign(w, p)); if (this.stops.length) this.queue(w);
    }
  }
  /** car: the player at street level. Returns shout when somebody had to jump. */
  update(dt, car, view) {
    const ev = []; this.look -= dt; if (this.look <= 0) { this.look = 0.5; const first = !this.list.length; this.list = this.list.filter((w) => w.e.open && Math.hypot(w.x - view.x, w.z - view.z) < P.gone); this.fill(view, first); } if (dt <= 0) return ev; this.quiet -= dt; const curb = car.speed > P.scare && !this.city.onStreet(car.x, car.z, 0.5);
    for (const w of this.list) {
      if (w.dive > 0) { this.dive(w, dt); continue; }
      const dx = w.x - car.x, dz = w.z - car.z, m = Math.hypot(dx, dz); if (car.speed > P.scare && car.grounded && m < (curb ? 13 : 4.5) + car.speed * 0.12 && this.coming(car, dx, dz)) { this.jump(w, car, dx, dz); if (curb && m < 9 && this.quiet <= 0) { this.quiet = P.quiet; this.said = shoutFor(this.rng, w, this.decade, this.said, this.now?.() || []); ev.push({ type: 'shout', line: this.said }); } continue; }
      if (w.wait > 0) { w.wait -= dt; w.step = 0; w.h = w.faces; continue; }
      const was = Math.floor(w.d), d = w.d + w.dir * w.pace * dt; if (Math.floor(d) !== was && (d < 3 || d > w.e.len - 3 || !this.free(this.spot(w, d + w.dir)))) w.dir = -w.dir; else w.d = d; if (Math.floor(d) !== was && !w.waited) this.queue(w); const p = this.spot(w, w.d), k = Math.exp(-2.5 * dt); w.ox *= k; w.oz *= k; Object.assign(w, { x: p.x + w.ox, z: p.z + w.oz, h: p.h, step: w.step + Math.min(w.pace, 2.6) * dt * 3.4 });
    }
    return ev;
  }
  /** At a bus stop some stand a while and look down the road. Everybody keeps their distance. */
  queue(w) {
    const at = this.stops.find((s) => Math.hypot(s.x - w.x, s.z - w.z) < P.stop); if (!at) return; if (this.list.some((o) => o !== w && o.wait > 0 && Math.hypot(o.x - w.x, o.z - w.z) < P.apart)) return;
    w.waited = true; if (this.rng() < P.ride) { w.wait = P.wait[0] + this.rng() * (P.wait[1] - P.wait[0]); w.faces = at.h + (this.rng() - 0.5) * 1.4; }
  }
  /** Is the van's path going to pass within arm's reach? */
  coming(car, dx, dz) { const f = (dx * car.vx + dz * car.vz) / (car.speed || 1), side = Math.abs(dx * car.vz - dz * car.vx) / (car.speed || 1); return f > -2 && side < 3.4; }
  /** Sideways out of its way, whichever side they are already on. */
  jump(w, car, dx, dz) { const s = car.speed || 1, nx = car.vz / s, nz = -car.vx / s, k = dx * nx + dz * nz >= 0 ? 1 : -1, v = P.leap + car.speed * 0.12; Object.assign(w, { dive: P.down, vx: nx * k * v, vz: nz * k * v, h: Math.atan2(nx * k, nz * k) }); }
  dive(w, dt) {
    w.dive -= dt; if (P.down - w.dive > P.air) return; const p = { x: w.x + w.vx * dt, z: w.z + w.vz * dt }; if (this.city.collide(p, 0.4, 0, false).length) w.vx = w.vz = 0; w.ox += p.x - w.x; w.oz += p.z - w.z; w.x = p.x; w.z = p.z;
  }
  /** 0 upright to 1 flat on the ground, and how high off it: for drawing. */
  static pose(w) { if (w.dive <= 0) return { flat: 0, up: 0 }; const t = P.down - w.dive; return { flat: Math.min(1, t / 0.25, w.dive / 0.5), up: t < P.air ? Math.sin(t / P.air * Math.PI) * 0.7 : 0 }; }
}
