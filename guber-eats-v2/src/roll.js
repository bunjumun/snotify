/* How anything that chases or races on the open road moves: army trucks and rival vans. Free steering, walls, and cars in the way pushed aside. No rendering. */
import { Traffic } from './traffic.js';
import { clamp } from './util.js';

/** The part of a vehicle's state that rolling uses. */
export const rolling = () => ({ v: 0, vx: 0, vz: 0, kx: 0, kz: 0, spin: 0, dazed: 0, nearCd: 0, stuck: 0, route: null });
/** t moves for dt seconds, turning by up to `want` and heading for `top` m/s. apart(p) may push the new place away from its friends. */
export function roll(t, dt, { want, top, city, cars, apart = null, keen = true }) {
  t.h += clamp(want * 4, -2.4, 2.4) * dt * Math.min(1, t.v / 3 + 0.3); t.v = clamp(top, t.v - 20 * dt, t.v + 13 * dt); const x0 = t.x, z0 = t.z, k = Math.max(0, 1 - 4 * dt);
  const p = { x: t.x + (Math.sin(t.h) * t.v + t.kx * 0.4) * dt, z: t.z + (Math.cos(t.h) * t.v + t.kz * 0.4) * dt }; t.kx *= k; t.kz *= k; t.spin = 0; apart?.(p);
  if (city.collide(p, 1.3, 0, false).length) t.v = Math.min(t.v, Math.max(5, t.v - 30 * dt)); t.x = p.x; t.z = p.z; t.vx = (t.x - x0) / dt; t.vz = (t.z - z0) / dt;
  t.stuck = keen && top > 5 && Math.hypot(t.vx, t.vz) < 1.5 ? t.stuck + dt : 0;
  if (t.v > 3) for (const c of cars) { const dx = c.x - t.x, dz = c.z - t.z, d = Math.hypot(dx, dz); if (d > 0.01 && d < 4 && c.dazed <= 0) Traffic.shove(c, dx / d, dz / d, t.v * 0.7, 1); }
}
/** Slow down in time for the bends in a route. */
export function bends(t, route, ahead, angDiff, top) { let v = top; for (const m of [10, 20, 32]) { const q = ahead(route, Math.min(route.dist, m)), b = q.h === null ? 0 : Math.abs(angDiff(t.h, q.h)); if (b > 0.5) v = Math.min(v, Math.sqrt(81 + 2 * 12 * Math.max(0, m - 10))); } return v; }
