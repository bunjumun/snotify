/* Skating around the real city (the user's idea): walk out of a skate room with the board under you and your ride waits at the curb. Same physics as the rides, plus ollies, flips, spins and bails. No rendering. */
import { angDiff } from './util.js';

/** clock: how fast an order's time runs while you push. cam and drive as in rides.js. */
export const BOARD = { drive: { maxSpeed: 21, accel: 17, brake: 30, boostMax: 29, boostImpulse: 8, reverseMax: 3, steer: 3.3, radius: 0.45, ram: 0.2 }, cam: { dist: 6.4, height: 2.7 }, clock: 0.55 };
const JUMP = [0.7, 1.8] /* metres, tapped and held */, CHARGE = 0.45, SPIN = 5.6, FLIP = 0.42, DOWN = 1.3, HARD = 7 /* m/s into something */, CROOKED = 0.95, NEAR = 4.6, AWAY = 9, HOLD = 0.6, SLOW = 3.5, TIP = 0.6, FLIPS = ['Kickflip', 'Heelflip', 'Pop Shove-It', '360 Flip'];
const LINES = ['The sidewalk won', 'You are fine. The board is fine. The food is not discussed', 'Somebody filmed that', 'That pebble has done this before', 'A child said ouch for you'];

export class TownBoard {
  /** parked: {x, z, h} of the ride you left. */
  constructor(parked, rng = Math.random) { Object.assign(this, { parked, rng, charge: 0, flipT: 0, flips: [], spun: 0, down: 0, far: false, wait: 0, uses: new Map(), name: '', air: false, bails: 0 }); }
  /** Before the physics: turns what is held into pushes, pops and spins. Gives back what the physics should see. */
  steer(dt, inp, car) {
    const out = { ...inp, hand: false }; this.flipT = Math.max(0, this.flipT - dt);
    if (this.down > 0) { this.down -= dt; const k = Math.exp(-4 * dt); car.vx *= k; car.vz *= k; this.charge = 0; return { throttle: 0, brake: 0, steer: 0, hand: false }; }
    if (!car.grounded) { this.air = true; const a = inp.steer * SPIN * dt; car.h += a; this.spun += a; this.charge = 0; return out; }
    if (inp.hand) { this.charge = Math.min(CHARGE, this.charge + dt); return out; }
    if (this.charge > 0) { const h = JUMP[0] + (JUMP[1] - JUMP[0]) * this.charge / CHARGE; car.vy = Math.sqrt(2 * car.spec.gravity * h); car.grounded = false; car.airTime = 0; Object.assign(this, { charge: 0, spun: 0, flips: [], air: true, popped: true }); }
    return out;
  }
  /** The flip button. False on the ground, where it is a push instead. */
  flip(car) { if (car.grounded || this.down > 0) return false; if (this.flipT > 0) return true; this.name = FLIPS[Math.floor(this.rng() * FLIPS.length)]; this.flips = [...this.flips, this.name]; this.flipT = FLIP; return true; }
  /** After the physics: {trick, tip} for something landed, {bail} for something not, or null. */
  event(e, car) {
    if (e.type === 'land') return this.land(car); if ((e.type === 'impact' || e.type === 'crash') && e.speed > HARD && this.down <= 0) return this.bail(); return null;
  }
  bail() { this.down = DOWN; this.clear(); return { bail: LINES[this.bails++ % LINES.length] }; }
  clear() { Object.assign(this, { flips: [], spun: 0, flipT: 0, air: false, popped: false, charge: 0 }); }
  land(car) {
    const moving = Math.hypot(car.vx, car.vz) > 2, way = Math.atan2(car.vx, car.vz), off = moving ? Math.abs(angDiff(car.h, way)) : 0, crooked = Math.min(off, Math.PI - off);
    if (this.flipT > 0.06 || (crooked > CROOKED && Math.abs(this.spun) > 0.5)) return this.bail();
    const turn = Math.round(Math.abs(this.spun) / Math.PI) * 180, words = [turn ? String(turn) : '', ...this.flips].filter(Boolean), popped = this.popped, worth = this.flips.length + turn / 180; if (moving) car.h = way; this.clear(); if (!popped || !worth) return null;
    const trick = words.join(' + '), n = this.uses.get(trick) || 0; this.uses.set(trick, n + 1); return { trick, tip: worth * TIP / (1 + n * 0.5) };
  }
  /** Rolled up to your ride and stopped? Only counts once you have been away from it. */
  back(dt, car) { const m = Math.hypot(car.x - this.parked.x, car.z - this.parked.z); if (m > AWAY) this.far = true; this.wait = this.far && m < NEAR && car.speed < SLOW && car.grounded ? this.wait + dt : 0; return this.wait > HOLD; }
}
/** A place at the curb near x, z for something with these ends and this radius. free(x, z, r): nothing there. */
export function curbNear(street, free, x, z, { ends = [0], radius = 1 }) {
  const s = street(x, z); if (!s) return { x, z, h: 0 }; const h = s.h, side = [-Math.cos(h), Math.sin(h)], out = Math.max(0, s.street.width / 2 - radius - 0.4), put = (d) => ({ x: s.x + Math.sin(h) * d + side[0] * out, z: s.z + Math.cos(h) * d + side[1] * out, h });
  for (const d of [15, -15, 18, -18, 21, -21, 25, -25, 30, -30, 36, -36]) /* clear of the door's own ring, or getting in would send you back inside */ { const p = put(d); if (ends.every((e) => free(p.x + Math.sin(h) * e, p.z + Math.cos(h) * e, radius + 0.3))) return p; } return put(15);
}
