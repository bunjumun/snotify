/* The DOINK trip, brought over from v1: drawn up the DOINK, shot out of the top, flown over the roofs to the next stop (and the one after, while time lasts), set down with a dash in the bank. New here: it banks, rolls and loops. No rendering. */
import { Config } from './config.js';
import { angDiff, clamp, damp, dampAngle, lerp } from './util.js';

const F = Config.flight, TURN = Math.PI * 2, smooth = (u) => u * u * (3 - 2 * u);
/** Dealt from a shuffled bag, so all of them turn up. dur: seconds. lift: metres the van rises on the way round. */
export const TRICKS = [{ id: 'roll', name: 'Barrel roll', dur: 0.9, roll: 1, pitch: 0, lift: 2 }, { id: 'loop', name: 'Loop the loop', dur: 1.3, roll: 0, pitch: -1, lift: 20 }, { id: 'screw', name: 'Corkscrew', dur: 1.5, roll: 2, pitch: 0, lift: 6 }];
/** Where the lit end of a DOINK is; they lean a little (the same lean as DoinkView draws). */
export function tipOf(d) { const L = Config.doink.height + 2.7, a = Math.sin(d.lean) * 0.1, c = Math.cos(d.lean) * 0.1, x = -Math.sin(c) * L, y = Math.cos(c) * L, z = -x * Math.sin(d.lean); return { x: d.x + x * Math.cos(d.lean), y: Config.curb + y * Math.cos(a) - z * Math.sin(a), z: d.z + y * Math.sin(a) + z * Math.cos(a) }; }

export class Flight {
  /** target(): the next stop, {x, z, kind}. ground(x, z): height of the street. roof(x, z, y): the building there that reaches y, or null. pose(x, z, h): the nearest right lane. */
  constructor({ target, ground, roof, pose, rng = Math.random }) { Object.assign(this, { target, ground, roof, pose, rng }); this.phase = null; this.level = 0; this.deck = []; }
  get on() { return this.phase !== null; }
  /** Too high up for anything on the street to notice. */
  get aloft() { return this.on && !(this.leg?.wait > 0); }
  start(car, d) { Object.assign(this, { phase: 'pull', t: 0, air: 0, d, tip: tipOf(d), from: { x: car.x, y: car.y, z: car.z }, leg: null, trick: null, level: 0, bank: 0, v: 0, y: car.y, clipT: 0, clips: 0, restT: 0.5 }); d.holds = true; this.hold(car); }
  hold(car) { Object.assign(car, { vx: 0, vz: 0, vy: 0, speed: 0, vf: 0, vl: 0, yawRate: 0, grounded: false, drifting: false, boostT: 0 }); }
  /** Returns what happened: launch, clip, trick, touch, landed. */
  update(dt, car) {
    if (!this.on) return []; this.t += dt; const ev = [], tip = this.tip;
    if (this.phase === 'pull') { const u = clamp(this.t / F.pull, 0, 1); this.hold(car); car.x = lerp(this.from.x, tip.x, u); car.z = lerp(this.from.z, tip.z, u); this.y = car.y = lerp(this.from.y, tip.y, smooth(u)); car.pitch = -Math.PI / 2 * u; car.roll = 0; if (u >= 1) { this.next('rise'); this.top = tip.y + F.pop; ev.push({ type: 'launch' }); } return ev; }
    if (this.phase === 'rise') { const u = clamp(this.t / F.rise, 0, 1), e = smooth(u); this.level = e; this.hold(car); this.y = car.y = lerp(tip.y, this.top, e); car.pitch = -Math.PI / 2; car.roll = TURN * 2 * e; if (u >= 1) { car.roll = 0; this.d.holds = false; this.next('fly'); } return ev; }
    this.level = 1; this.air += dt; return this.fly(dt, car, ev);
  }
  next(phase) { this.phase = phase; this.t = 0; }
  /** Low enough to take the top off the tall ones: v1's rule, with the tallest quarter of what is on the way. */
  cruise(x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), tops = new Map(); for (let m = 0; m < L; m += 8) { const b = this.roof(x0 + (x1 - x0) * m / L, z0 + (z1 - z0) * m / L, 0); if (b) tops.set(b.id, b.h); } const hs = [...tops.values()].sort((a, b) => b - a), few = hs.slice(0, Math.max(1, Math.ceil(hs.length / 4))); return clamp(few.reduce((s, h) => s + h, 0) / few.length * F.cruiseFrac || 0, F.low, F.high); }
  plan(car) {
    const T = this.target(); if (!T) return null; const dist = Math.hypot(T.x - car.x, T.z - car.z), k = Math.min(1, F.maxLeg / Math.max(1, dist)), short = k < 1, p = short ? this.pose(car.x + (T.x - car.x) * k, car.z + (T.z - car.z) * k, car.h) : T;
    return { x: p.x, z: p.z, place: T.place, last: short || !['pickup', 'drop'].includes(T.kind), high: this.cruise(car.x, car.z, p.x, p.z), wait: 0 };
  }
  fly(dt, car, ev) {
    if (!this.leg) this.leg = this.plan(car); const L = this.leg; if (!L) return this.land(car, ev);
    if (L.wait > 0) { L.wait -= dt; if (L.wait > 0) return ev; if (L.last || this.air > F.time - F.minLeg || this.target()?.place === L.place) return this.land(car, ev); this.leg = null; return ev; }
    const dx = L.x - car.x, dz = L.z - car.z, dist = Math.hypot(dx, dz), ground = this.ground(car.x, car.z), h0 = car.h; if (dist > 1) car.h = dampAngle(car.h, Math.atan2(dx, dz), 5, dt);
    this.v = Math.min(F.speed, 20 + dist * 1.6, this.v + F.pull2 * dt); const step = Math.min(dist, this.v * dt), y0 = this.y; this.y += clamp(ground + Math.min(L.high, dist * F.glide) - this.y, -F.climb * 1.3 * dt, F.climb * dt); const ux = dx / Math.max(dist, 1e-3), uz = dz / Math.max(dist, 1e-3);
    car.x += ux * step; car.z += uz * step; Object.assign(car, { vx: ux * this.v, vz: uz * this.v, vy: 0, speed: this.v, vf: this.v, grounded: false }); const rate = angDiff(h0, car.h) / dt; this.bank = damp(this.bank, clamp(rate * 0.5, -0.8, 0.8), 6, dt);
    const spin = this.tumble(dt, dist, ev), nose = -Math.atan2((this.y - y0) / dt, Math.max(12, this.v)) * 0.6; car.y = this.y + spin.lift; this.nose = damp(this.nose ?? -1, nose, 6, dt); car.pitch = this.nose + spin.pitch; car.roll = this.bank + spin.roll; this.clip(dt, car, dist, ev);
    if (dist > 2.5 || this.y - ground > 1.2) return ev; this.hold(car); this.v = 0; this.trick = null; this.nose = 0; Object.assign(car, { x: L.x, z: L.z, y: ground, grounded: true, pitch: 0, roll: 0 }); this.y = ground; this.bank = 0; L.wait = F.wait; ev.push({ type: 'touch' }); return ev;
  }
  /** The player's own trick, on the dash button. side: -1 or 1, the way it turns. */
  show(side = 1) { if (this.phase !== 'fly' || this.trick || this.leg?.wait > 0 || !this.leg || this.v < 30) return null; return this.begin(side, true); }
  begin(side, mine) { if (!this.deck.length) this.deck = TRICKS.map((k) => [this.rng(), k]).sort((a, b) => a[0] - b[0]).map(([, k]) => k); const [k, ...rest] = this.deck; this.deck = rest; this.trick = { k, side, mine, t: 0 }; return k; }
  tumble(dt, dist, ev) {
    this.restT -= dt; if (!this.trick && this.restT <= 0 && this.v > 40 && dist > this.v * 1.6 + 60) this.begin(this.rng() < 0.5 ? -1 : 1, false); const T = this.trick; if (!T) return { roll: 0, pitch: 0, lift: 0 };
    T.t += dt; const u = clamp(T.t / T.k.dur, 0, 1), e = smooth(u); if (u >= 1) { this.trick = null; this.restT = F.rest; ev.push({ type: 'trick', name: T.k.name, mine: T.mine }); return { roll: 0, pitch: 0, lift: 0 }; }
    return { roll: TURN * T.k.roll * T.side * e, pitch: TURN * T.k.pitch * e, lift: T.k.lift * (1 - Math.cos(TURN * u)) / 2 };
  }
  /** A roof in the way: that building is finished. Not on the way down, or every customer would lose their house. */
  clip(dt, car, dist, ev) { this.clipT = Math.max(0, this.clipT - dt); if (this.clipT > 0 || this.clips >= F.clips || dist < F.spare || this.y < this.leg.high * 0.8) return; const b = this.roof(car.x, car.z, this.y); if (!b || b === this.last) return; this.last = b; this.clipT = F.gap; this.clips += 1; ev.push({ type: 'clip', building: b }); }
  /** Down for good: on the road, facing along it, with the wheel back in your hands. */
  land(car, ev) { const p = this.pose(car.x, car.z, car.h); car.reset(this.leg ? car.x : p.x, this.leg ? car.z : p.z, p.h); car.y = this.ground(car.x, car.z); this.d.holds = false; Object.assign(this, { phase: null, leg: null, trick: null, level: 0 }); const banked = Math.min(F.bankMax, car.dashBank + F.bank) - car.dashBank; car.dashBank += banked; ev.push({ type: 'landed', banked, cash: F.cash }); return ev; }
}
