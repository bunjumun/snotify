/* The title screen's choice of ride and of where to start: a button for each part of town, and a street map that shows where it is. */
import { rideOf } from './rides.js';

const $ = (id) => document.getElementById(id), SCALE = 2, INK = [['rgba(255,208,150,.95)', 1.7], ['rgba(255,190,140,.6)', 1.1], ['rgba(246,214,190,.28)', 0.8]];

export class Picker {
  constructor({ starts, rides, ride, streets, bounds, onPick }) {
    Object.assign(this, { starts, streets, bounds }); this.canvas = $('cityMap'); this.choice = starts.find((s) => s.id === 'downtown') || starts[0];
    this.ride = rideOf(ride); const picks = rides.map((r) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = r.name; b.addEventListener('click', () => choose(r)); $('rides').append(b); return b; }), choose = (r) => { this.ride = r; picks.forEach((b, i) => { b.classList.toggle('on', rides[i] === r); b.setAttribute('aria-pressed', rides[i] === r); }); $('rideNote').textContent = r.note; }; choose(this.ride);
    this.buttons = starts.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.name; b.addEventListener('click', () => onPick(s)); for (const t of ['pointerenter', 'focus']) b.addEventListener(t, () => this.show(s)); $('starts').append(b); return b; });
    const near = (e) => { const r = this.canvas.getBoundingClientRect(), [x0, z0, x1, z1] = bounds, x = x0 + (e.clientX - r.left) / r.width * (x1 - x0), z = z0 + (e.clientY - r.top) / r.height * (z1 - z0); return [...starts].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; };
    this.canvas.addEventListener('pointermove', (e) => { const s = near(e); if (s !== this.choice) this.show(s); }); this.canvas.addEventListener('click', (e) => onPick(near(e))); this.plan = this.draw(); this.show(this.choice);
  }
  /** The streets, once, on a canvas of their own. */
  draw() {
    const [x0, z0, x1, z1] = this.bounds, h = 900 * SCALE, k = h / (z1 - z0), c = document.createElement('canvas'); c.width = Math.round((x1 - x0) * k); c.height = h; this.canvas.width = c.width; this.canvas.height = h; this.k = k; const g = c.getContext('2d');
    for (const [cls, [ink, w]] of [...INK.entries()].reverse()) { g.strokeStyle = ink; g.lineWidth = w * SCALE; g.beginPath(); for (const s of this.streets) if (s.cls === cls) s.pts.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x - x0) * k, (z - z0) * k)); g.stroke(); } return c;
  }
  show(s) {
    this.choice = s; this.buttons.forEach((b, i) => b.classList.toggle('on', this.starts[i] === s)); $('startNote').textContent = s.note; const g = this.canvas.getContext('2d'), [x0, z0] = this.bounds, k = this.k; g.clearRect(0, 0, this.canvas.width, this.canvas.height); g.drawImage(this.plan, 0, 0);
    for (const o of this.starts) { const on = o === s, x = (o.x - x0) * k, y = (o.z - z0) * k; if (on) { g.fillStyle = 'rgba(255,90,54,.22)'; g.beginPath(); g.arc(x, y, 46 * SCALE, 0, 7); g.fill(); } g.fillStyle = on ? '#ff5a36' : '#f6ead2'; g.strokeStyle = '#17120f'; g.lineWidth = 2 * SCALE; g.beginPath(); g.arc(x, y, (on ? 10 : 6) * SCALE, 0, 7); g.fill(); g.stroke(); }
  }
}
