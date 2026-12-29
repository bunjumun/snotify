/* Skating around the real city (the user's idea): walk out of a skate room with the board under you and your ride waits at the curb. Same physics as the rides, plus ollies, flips, spins and bails. No rendering. */
import { angDiff } from './util.js';

/** clock: how fast an order's time runs while you push. cam and drive as in rides.js. */
export const BOARD = { drive: { maxSpeed: 21, accel: 17, brake: 30, boostMax: 29, boostImpulse: 8, reverseMax: 3, steer: 3.3, radius: 0.45, ram: 0.2 }, cam: { dist: 6.4, height: 2.7 }, clock: 0.55 };
const JUMP = [0.7, 1.8] /* metres, tapped and held */, CHARGE = 0.45, SPIN = 5.6, FLIP = 0.42, DOWN = 1.3, HARD = 7 /* m/s into something */, CROOKED = 0.95, NEAR = 4.6, AWAY = 9, HOLD = 0.6, SLOW = 3.5, TIP = 0.6, FLIPS = ['Kickflip', 'Heelflip', 'Pop Shove-It', '360 Flip'];
const LINES = ['The sidewalk won', 'You are fine. The board is fine. The food is not discussed', 'Somebody filmed that', 'That pebble has done this before', 'A child said ouch for you'];

const GRIND = { reach: 0.75, lose: 1.3, along: 0.6 /* radians off the curb you may come in at */, slow: 3, y: 0.16, drag: 0.35, sway: 1.5, lean: 3.4, tip: 0.5 };
/** The curb beside x, z if you travel along it: {x, z, h}, or null. street(x, z) as in city-query.js. */
export function curbAt(street, x, z, way, reach = GRIND.reach) {
  const s = street(x, z); if (!s || !s.street.name || s.d < 0.5) return null; const edge = s.street.width / 2; if (Math.abs(s.d - edge) > reach) return null; const off = angDiff(s.h, way), a = Math.abs(off); if (Math.min(a, Math.PI - a) > GRIND.along) return null;
  return { x: s.x + (x - s.x) / s.d * edge, z: s.z + (z - s.z) / s.d * edge, h: a > Math.PI / 2 ? s.h + Math.PI : s.h };
}
export class TownBoard {
  /** parked: {x, z, h} of the ride you left. */
  constructor(parked, rng = Math.random, curb = () => null) { Object.assign(this, { parked, rng, curb, grind: null, news: null, charge: 0, flipT: 0, flips: [], spun: 0, down: 0, far: false, wait: 0, uses: new Map(), name: '', air: false, bails: 0 }); }
  /** Before the physics: turns what is held into pushes, pops and spins. Gives back what the physics should see. */
  steer(dt, inp, car) {
    const out = { ...inp, hand: false }; this.flipT = Math.max(0, this.flipT - dt);
    if (this.down > 0) { this.down -= dt; const k = Math.exp(-4 * dt); car.vx *= k; car.vz *= k; this.charge = 0; return { throttle: 0, brake: 0, steer: 0, hand: false }; }
    if (this.grind) return this.slide(dt, inp, car, out);
    if (!car.grounded) { this.air = true; const a = inp.steer * SPIN * dt; car.h += a; this.spun += a; this.charge = 0; return out; }
    if (inp.hand) { this.charge = Math.min(CHARGE, this.charge + dt); return out; }
    if (this.charge > 0) this.pop(car);
    return out;
  }
  pop(car, kept = []) { const h = JUMP[0] + (JUMP[1] - JUMP[0]) * this.charge / CHARGE; car.vy = Math.sqrt(2 * car.spec.gravity * h); car.grounded = false; car.airTime = 0; Object.assign(this, { charge: 0, spun: 0, flips: [], air: true, popped: true, kept }); }
  /** Along the curb: it steers for you, you keep the balance. Let go of a held jump to leave with the combo alive. */
  slide(dt, inp, car, out) {
    const g = this.grind, real = Math.hypot(car.vx, car.vz), speed = real < g.v * 0.5 ? 0 /* something is in the way */ : g.v * Math.exp(-GRIND.drag * dt), at = this.curb(car.x, car.z, car.h, GRIND.lose); g.t += dt; g.v = speed; g.bal += (g.bal * GRIND.sway + (this.rng() - 0.5) * 6) * dt - inp.steer * GRIND.lean * dt; if (Math.abs(g.bal) > 1) { this.news = this.bail(); return { ...out, steer: 0, throttle: 0 }; }
    const word = `Curb Grind ${g.t.toFixed(1)} s`, combo = [...g.words, word], worth = g.worth + g.t * GRIND.tip / TIP; if (inp.hand) this.charge = Math.min(CHARGE, this.charge + dt); else if (this.charge > 0) { this.grind = null; this.pop(car, [{ words: combo, worth }]); return out; }
    if (!at || speed < GRIND.slow) { this.grind = null; this.charge = 0; this.news = this.pay(combo, worth, 'Curb Grind'); return out; }
    Object.assign(car, { x: at.x, z: at.z, h: at.h, vx: Math.sin(at.h) * speed, vz: Math.cos(at.h) * speed }); return { throttle: 0, brake: 0, steer: 0, hand: false };
  }
  /** The same trick is worth less every time. */
  pay(words, worth, key = words.join(' + ')) { const n = this.uses.get(key) || 0; this.uses.set(key, n + 1); return { trick: words.join(' + '), tip: worth * TIP / (1 + n * 0.5) }; }
  /** Something that happened between landings, once. */
  take() { const n = this.news; this.news = null; return n; }
  /** The flip button. False on the ground, where it is a push instead. */
  flip(car) { if (car.grounded || this.down > 0) return false; if (this.flipT > 0) return true; this.name = FLIPS[Math.floor(this.rng() * FLIPS.length)]; this.flips = [...this.flips, this.name]; this.flipT = FLIP; return true; }
  /** After the physics: {trick, tip} for something landed, {bail} for something not, or null. */
  event(e, car) {
    if (e.type === 'land') return this.land(car); if ((e.type === 'impact' || e.type === 'crash') && e.speed > HARD && this.down <= 0) return this.bail(); return null;
  }
  bail() { this.down = DOWN; this.clear(); return { bail: LINES[this.bails++ % LINES.length] }; }
  clear() { Object.assign(this, { flips: [], spun: 0, flipT: 0, air: false, popped: false, charge: 0, grind: null, kept: [] }); }
  land(car) {
    const moving = Math.hypot(car.vx, car.vz) > 2, way = Math.atan2(car.vx, car.vz), off = moving ? Math.abs(angDiff(car.h, way)) : 0, crooked = Math.min(off, Math.PI - off);
    if (this.flipT > 0.06 || (crooked > CROOKED && Math.abs(this.spun) > 0.5)) return this.bail();
    const turn = Math.round(Math.abs(this.spun) / Math.PI) * 180, words = [turn ? String(turn) : '', ...this.flips].filter(Boolean), popped = this.popped, kept = this.kept || [], all = [...kept.flatMap((k) => k.words), ...words], worth = kept.reduce((a, k) => a + k.worth, 0) + this.flips.length + turn / 180; if (moving) car.h = way; this.clear(); if (!popped) return null;
    if (moving && this.curb(car.x, car.z, way)) { this.grind = { t: 0, v: Math.hypot(car.vx, car.vz), bal: (this.rng() - 0.5) * 0.3, words: all, worth }; return null; }
    return worth ? this.pay(all, worth) : null;
  }
  /** Rolled up to your ride and stopped? Only counts once you have been away from it. */
  back(dt, car) { const m = Math.hypot(car.x - this.parked.x, car.z - this.parked.z); if (m > AWAY) this.far = true; this.wait = this.far && m < NEAR && car.speed < SLOW && car.grounded ? this.wait + dt : 0; return this.wait > HOLD; }
}
/** A place at the curb near x, z for something with these ends and this radius. free(x, z, r): nothing there. */
export function curbNear(street, free, x, z, { ends = [0], radius = 1 }) {
  const s = street(x, z); if (!s) return { x, z, h: 0 }; const h = s.h, side = [-Math.cos(h), Math.sin(h)], out = Math.max(0, s.street.width / 2 - radius - 0.4), put = (d) => ({ x: s.x + Math.sin(h) * d + side[0] * out, z: s.z + Math.cos(h) * d + side[1] * out, h });
  for (const d of [15, -15, 18, -18, 21, -21, 25, -25, 30, -30, 36, -36]) /* clear of the door's own ring, or getting in would send you back inside */ { const p = put(d); if (ends.every((e) => free(p.x + Math.sin(h) * e, p.z + Math.cos(h) * e, radius + 0.3))) return p; } return put(15);
}
