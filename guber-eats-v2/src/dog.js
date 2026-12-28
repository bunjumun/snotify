/* A loose dog. Now and then it comes off a porch, runs beside the van for a block, then sits down, satisfied. It always keeps clear: nobody can hurt it. No rendering here. */
const WAIT = [50, 110], RUN = [9, 14], TOP = 13, KEEP = 3.4, SLOW = 3, FAST = 17, GONE = 110;
export const DOG_LINE = ['Loose dog', 'He does not want the food. He wants the van'];
export class Dog {
  constructor(city, rng) { Object.assign(this, { city, rng, state: 'home', t: this.between(WAIT, rng) / 2, x: 0, z: 0, h: 0, pace: 0, step: 0, side: 1, met: false, bark: 0 }); }
  between([a, b], rng = this.rng) { return a + rng() * (b - a); }
  open(x, z) { return !this.city.pointInBuilding(x, z, 0, 0.5); }
  /** Beside the van: `back` metres behind its middle, `out` to the side. */
  beside(car, back, out) { const s = Math.sin(car.h), c = Math.cos(car.h); return [car.x - s * back + c * out * this.side, car.z - c * back - s * out * this.side]; }
  /** Returns 'met' the first time, 'bark' when it barks, or null. car: x, z, h, vx, vz. */
  update(dt, car) {
    const speed = Math.hypot(car.vx || 0, car.vz || 0), d = Math.hypot(this.x - car.x, this.z - car.z); this.t -= dt;
    if (this.state === 'home') {
      if (this.t > 0 || speed < SLOW || speed > FAST) return null; this.side = this.rng() < 0.5 ? -1 : 1; const [x, z] = this.beside(car, 16, 7), s = this.city.street(x, z); if (!s?.street.name || !this.open(x, z)) { this.t = 2; return null; }
      Object.assign(this, { state: 'run', t: this.between(RUN), x, z, h: car.h, pace: speed, bark: 0.6 }); if (this.met) return null; this.met = true; return 'met';
    }
    if (this.state === 'sit') { this.pace = 0; if (d > GONE) { this.state = 'home'; this.t = this.between(WAIT); } return this.clear(car); }
    if (this.t <= 0 || speed > FAST + 4 || d > 45) { this.state = 'sit'; return null; }
    const [gx, gz] = this.beside(car, 1.5, KEEP + 0.8), gap = Math.hypot(gx - this.x, gz - this.z), want = Math.min(TOP + 4, speed + gap * 1.2, gap / Math.max(dt, 0.001)); this.pace += (want - this.pace) * Math.min(1, dt * 6);
    if (gap > 0.2) { const nx = this.x + (gx - this.x) / gap * Math.min(gap, this.pace * dt), nz = this.z + (gz - this.z) / gap * Math.min(gap, this.pace * dt); if (!this.open(nx, nz)) { this.state = 'sit'; return null; } this.h = gap > 1 ? Math.atan2(gx - this.x, gz - this.z) : car.h; this.x = nx; this.z = nz; } this.step += dt * (4 + this.pace); this.clear(car);
    this.bark -= dt; if (this.bark <= 0) { this.bark = 0.9 + this.rng() * 1.6; return 'bark'; } return null;
  }
  /** Always out of the way: pushed aside before the van can reach it. */
  clear(car) { const dx = this.x - car.x, dz = this.z - car.z, d = Math.hypot(dx, dz); if (d >= KEEP) return null; const k = d > 0.01 ? KEEP / d : 0; this.x = car.x + (k ? dx * k : KEEP); this.z = car.z + dz * k; return null; }
}
