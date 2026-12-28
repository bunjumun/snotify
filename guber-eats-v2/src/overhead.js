/* Utility poles and the wires between them, down the alleys behind the houses. Downtown's are underground. Crows, a pair of shoes and strings of lights hang on some. No rendering. */
import { ball, box, cyl } from './local-shapes.js';
import { thingAt } from './line-things.js';
import { areaOf } from './order-words.js';
import { mulberry32 } from './util.js';

const SPAN = 36, END = 5, SIDE = 0.45, BURIED = /Downtown|Arena|Scioto|German/, LIGHTS = /Short North|Italian|SoHud|Brewery/;
const LIGHTS_FROM = 2010, TALL = 9.2, ARM = 1.05, SAG = 0.9, PARTS = 5, WOOD = 0x5b4a3a, WIRE = 0x17181b;

/** The poles of an alley, in order: {x, z, h, last, can, crows, shoes, lights}. free(x, z): is there room for one? A pole that has none is left out, and the wire goes on to the next. */
export function polesOf(st, free) {
  if (st.cls !== 3 || st.length < SPAN + 2 * END) return []; const mid = st.at(st.length / 2), area = areaOf(mid.x, mid.z); if (BURIED.test(area)) return [];
  const [x0, z0] = st.pts[0], rng = mulberry32((Math.round(x0 * 10) * 83492791) ^ (Math.round(z0 * 10) * 2971215073)), side = rng() < 0.5 ? 1 : -1, n = Math.round((st.length - 2 * END) / SPAN), step = (st.length - 2 * END) / n, out = [];
  for (let i = 0; i <= n; i += 1) { const p = st.at(END + i * step), off = side * (st.width / 2 + SIDE), x = p.x - Math.cos(p.h) * off, z = p.z + Math.sin(p.h) * off, r = [rng(), rng(), rng(), rng()]; if (!free(x, z)) continue; out.push({ x, z, h: p.h, can: r[0] < 0.3, crows: r[1] < 0.16 ? 2 + Math.floor(r[1] * 40) : 0, shoes: r[2] < 0.05, lights: LIGHTS.test(area) && r[3] < 0.4, next: null }); }
  if (out.length < 2) return []; out.forEach((p, i) => { const q = out[i + 1]; if (q && Math.hypot(q.x - p.x, q.z - p.z) < SPAN * 2.2) p.next = q; }); return out;
}

const lerp = (a, b, t) => a + (b - a) * t;

/** The pole, its crossarm, and all that hangs between it and the next one. */
export function solidsOf(p, y0, y1, decade) {
  const across = p.h, out = [cyl(p.x, y0 + TALL / 2, p.z, 0.12, 0.17, TALL, WOOD), box(p.x, y0 + TALL - 0.55, p.z, ARM * 2, 0.13, 0.11, WOOD, 0, across)]; if (p.can) out.push(cyl(p.x + Math.sin(p.h) * 0.36, y0 + TALL - 1.8, p.z + Math.cos(p.h) * 0.36, 0.27, 0.27, 0.95, 0x8d9499));
  const q = p.next; if (!q) return out; const on = (k, y, t, sag = SAG) => [lerp(p.x + Math.cos(p.h) * k, q.x + Math.cos(q.h) * k, t), lerp(y0, y1, t) + y - sag * 4 * t * (1 - t), lerp(p.z - Math.sin(p.h) * k, q.z - Math.sin(q.h) * k, t)];
  const run = (k, y, thick, sag) => { for (let i = 0; i < PARTS; i += 1) { const a = on(k, y, i / PARTS, sag), b = on(k, y, (i + 1) / PARTS, sag), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], long = Math.hypot(dx, dy, dz); out.push(box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, thick, thick, long, WIRE, Math.atan2(-dy, dz), Math.asin(dx / long))); } };
  for (const k of [-ARM * 0.9, ARM * 0.9]) run(k, TALL - 0.45, 0.03, SAG); run(0, TALL - 2.5, 0.055, SAG * 1.2);
  for (let i = 0; i < p.crows; i += 1) { const [x, y, z] = on(ARM * 0.9, TALL - 0.45, 0.32 + i * 0.026); out.push(ball(x, y + 0.13, z, 0.1, 1.25, 0x121317), ball(x, y + 0.29, z, 0.055, 1, 0x121317)); }
  if (p.shoes) { const [x, y, z] = on(0, TALL - 2.5, 0.45, SAG * 1.2); for (const s of [-0.12, 0.12]) out.push(box(x + s, y - 0.25, z, 0.015, 0.5, 0.015, 0xeeeeea), box(x + s, y - 0.56, z + 0.05, 0.1, 0.12, 0.29, 0xd8d4c8), box(x + s, y - 0.62, z + 0.05, 0.11, 0.03, 0.31, 0xb3202c)); }
  if (!p.shoes) { const thing = thingAt(p.x, p.z, decade); if (thing) out.push(...thing.make((t) => on(0, TALL - 2.5, t, SAG * 1.2), Math.atan2(q.x - p.x, q.z - p.z))); }
  if (p.lights && decade >= LIGHTS_FROM) run(0, TALL - 4.12, 0.02, 0.7); if (p.lights && decade >= LIGHTS_FROM) for (let i = 1; i < 22; i += 1) { const [x, y, z] = on(0, TALL - 4.2, i / 22, 0.7); out.push(ball(x, y, z, 0.06, 1.2, 0xffd27a)); }
  return out;
}
