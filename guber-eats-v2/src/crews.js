/* Sends one group from crew-kinds.js at a time along a block near the van, and makes them hop aside when it comes at them. Nobody is ever hurt. No rendering. */
import { around } from './behind.js';
import { CREWS } from './crew-kinds.js';

const PACE = 1.15, NEAR = 45, FAR = 170, GONE = 230, REST = [14, 40], CURB = 1.55, MEET = 24, LEAP = 2.3, SCARE = 3, ROOM = 5, BACK = 1.6, WET = 0.65;
export class Crews {
  /** free(x, z): open sidewalk? kinds, pace: who, and how fast in m/s. */
  constructor(graph, free, rng, { kinds = CREWS, pace = PACE } = {}) { Object.assign(this, { graph, free, rng, kinds, pace, crew: null, rest: 5, bag: [], decade: 0, met: new Set() }); }
  /** now(): what the weather is up to, as in bulletins.js. Those groups are out more often than not while it lasts, and never otherwise. */
  pick(decade, now = () => []) { const is = now(), out = this.kinds.filter((c) => c.sky && around(c, decade) && c.sky.some((s) => is.includes(s))); if (out.length && this.rng() < WET) return out[Math.floor(this.rng() * out.length)]; if (decade !== this.decade) { this.decade = decade; this.bag = []; } if (!this.bag.length) { this.bag = this.kinds.filter((c) => !c.sky && around(c, decade)); for (let i = this.bag.length - 1; i > 0; i -= 1) { const j = Math.floor(this.rng() * (i + 1)); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } } return this.bag.pop(); }
  at(e, side, d) { const p = e.st.at(d), off = side * (e.st.width / 2 + CURB); return { x: p.x - Math.cos(p.h) * off, z: p.z + Math.sin(p.h) * off, h: p.h }; }
  /** A block long enough and clear the whole way, out of arm's reach but not out of sight. */
  start(view, decade, now) {
    const kind = this.pick(decade, now), n = kind.people().length, long = (n - 1) * kind.gap, fit = this.graph.edges.filter((e) => e.open && e.st.cls !== 0 && e.st.cls !== 3 && e.len > long + 30 && (() => { const p = e.st.at(e.len / 2), m = Math.hypot(p.x - view.x, p.z - view.z); return m > NEAR && m < FAR; })());
    for (let t = 0; t < 8 && fit.length; t += 1) { const e = fit[Math.floor(this.rng() * fit.length)], side = this.rng() < 0.5 ? 1 : -1; let ok = true; for (let d = 4; d < e.len - 4 && ok; d += 2) { const p = this.at(e, side, d); ok = this.free(p.x, p.z); } if (!ok) continue; this.crew = { kind, e, side, dir: 1, d: long + 5, long, members: Array.from({ length: n }, () => ({ hop: 0, out: 0, x: 0, z: 0, h: 0, step: this.rng() * 6 })), told: false }; this.place(0); return true; }
    if (!kind.sky) this.bag.push(kind); return false;
  }
  place(dt) {
    const c = this.crew; c.members.forEach((m, i) => { const p = this.at(c.e, c.side, c.dir > 0 ? c.d - i * c.kind.gap : c.d + (c.members.length - 1 - i) * c.kind.gap), out = c.side * (m.out > 0 ? LEAP * Math.min(1, (BACK - m.out) / 0.3, m.out / 0.5) : 0); m.out = Math.max(0, m.out - dt); m.step += dt * PACE * 5; Object.assign(m, { x: p.x - Math.cos(p.h) * out, z: p.z + Math.sin(p.h) * out, h: p.h + (c.dir > 0 ? 0 : Math.PI), y: Math.abs(Math.sin(m.step)) * 0.05 + (m.out > BACK - 0.45 ? Math.sin((BACK - m.out) / 0.45 * Math.PI) * 0.6 : 0), roll: Math.sin(m.step) * 0.05 }); });
  }
  /** Returns { title, line } when you meet them, or when they had to jump. */
  update(dt, car, decade, now) {
    if (dt <= 0) return null; const c = this.crew;
    if (!c) { this.rest -= dt; if (this.rest <= 0) this.rest = this.start(car, decade, now) ? 0 : 3; return null; }
    const p = c.members[0]; if (decade !== this.decade || Math.min(...c.members.map((m) => Math.hypot(m.x - car.x, m.z - car.z))) > GONE) { this.crew = null; this.rest = REST[0] + this.rng() * (REST[1] - REST[0]); return null; }
    c.d += c.dir * this.pace * dt; if (c.dir > 0 && c.d > c.e.len - 4) c.dir = -1, c.d = c.e.len - 4 - c.long; else if (c.dir < 0 && c.d < 4) c.dir = 1, c.d = 4 + c.long; this.place(dt);
    let hit = false; if (car.speed > SCARE && car.grounded !== false) for (const m of c.members) { const dx = m.x - car.x, dz = m.z - car.z, s = car.speed; if (m.out <= 0 && Math.hypot(dx, dz) < ROOM + s * 0.1 && (dx * car.vx + dz * car.vz) / s > -2 && Math.abs(dx * car.vz - dz * car.vx) / s < 2.6) { m.out = BACK; hit = true; } }
    if (hit && !c.jumped) { c.jumped = c.told = true; return { title: c.kind.name, line: c.kind.said }; }
    if (!c.told && Math.hypot(p.x - car.x, p.z - car.z) < MEET) { c.told = true; return { title: c.kind.name, line: c.kind.line }; } return null;
  }
}
