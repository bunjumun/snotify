/* What the rides look like. The van is v1's (van.js); the others are built here from plain shapes. Every model faces +z and answers `animate(car, steer, seconds)`. */
import * as THREE from 'three';
import { mulberry32 } from './util.js';
import { HaulView } from './haul-view.js';
import { VanLoadView } from './van-load-view.js';
import { VanWearView } from './van-wear-view.js';
import { buildVan } from './van.js';

const ORANGE = '#ff5a36', SKINS = ['#8d5a3b', '#e0ac86', '#c68a5e', '#5b3a29', '#f0c8a4'], SHIRTS = ['#e85d9b', '#f4efe4', '#5dc7c0', '#f2c14e', '#e85d9b', '#9b7fd1'];
export const paint = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o }), glow = (color, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), rod = (r, l, n = 10) => new THREE.CylinderGeometry(r, r, l, n), ball = (r) => new THREE.SphereGeometry(r, 14, 10);
export function put(to, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; to.add(m); return m; }
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return paint('#ffffff', { map: t }); }
export const lettering = (text, w, h, bg, ink, size) => canvas(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.font = `900 ${size}px Helvetica,Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3, w * 0.9); });
export const pivot = (to, x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); to.add(p); return p; };
const lamps = (g, x, y, front, back) => { for (const s of x ? [-1, 1] : [0]) { put(g, box(0.24, 0.16, 0.06), glow('#fff0c0', 4), s * x, y, front); put(g, box(0.24, 0.16, 0.06), glow('#ff2a2a', 1.6), s * x, y, back); } };
const wheel = (g, r, w, x, z, steers = false) => { const hub = pivot(g, x, r, z), roll = pivot(hub, 0, 0, 0); put(roll, rod(r, w, 18), paint('#0c0c0e'), 0, 0, 0, 0, 0, Math.PI / 2); for (const a of [0, Math.PI / 2]) put(roll, box(w + 0.02, r * 1.3, r * 0.22), paint('#9a9a96'), 0, 0, 0, a); return { hub, roll, r, steers }; };
const turn = (wheels, car, steer) => { for (const w of wheels) { w.roll.rotation.x = car.wheelSpin * 0.46 / w.r; if (w.steers) w.hub.rotation.y = steer * 0.42; } };
/** Half a ball over nose, mouth and chin. Everybody in this town wears one. */
const MASK_R = 0.172, maskShape = () => new THREE.SphereGeometry(MASK_R, 16, 8, 0, Math.PI, Math.PI * 0.44, Math.PI * 0.46), MASKS = ['#f2efe8', '#8fc7dd', '#17181b', '#e8c24a'];
/** Legs hang from the hips so they can pedal or stride. */
export function person(to, x, y, z, ry, skin, shirt, k = 1) {
  const p = pivot(to, x, y, z); p.rotation.y = ry; p.scale.setScalar(k); put(p, box(0.4, 0.6, 0.24), paint(shirt), 0, 0.34, 0); put(p, ball(0.15), paint(skin), 0, 0.84, 0.02); put(p, ball(0.16), paint('#2a1d18'), 0, 0.89, -0.03); put(p, maskShape(), paint(MASKS[Math.abs(Math.round(x * 7 + z * 3)) % MASKS.length], { side: THREE.DoubleSide }), 0, 0.84, 0.02); for (const s of [-1, 1]) put(p, box(0.03, 0.03, 0.02), paint('#17181b'), s * 0.055, 0.875, 0.165);
  for (const s of [-1, 1]) put(p, box(0.1, 0.1, 0.5), paint(skin), s * 0.24, 0.42, 0.24, 0.25); p.legs = [-1, 1].map((s) => { const l = pivot(p, s * 0.11, 0.04, 0); put(l, box(0.15, 0.72, 0.17), paint('#28324a'), 0, -0.36, 0); return l; }); return p;
}

function scooter() {
  const g = new THREE.Group(), dark = paint('#17181b'), silver = paint('#c9ccd2', { metalness: 0.7, roughness: 0.3 }), wheels = [wheel(g, 0.13, 0.08, 0, 0.55, true), wheel(g, 0.13, 0.08, 0, -0.5)];
  put(g, box(0.2, 0.07, 1), dark, 0, 0.2, 0); const post = pivot(g, 0, 0.2, 0.52); post.rotation.x = -0.12; put(post, rod(0.035, 1.05), silver, 0, 0.52, 0); put(post, box(0.58, 0.05, 0.05), dark, 0, 1.05, 0); put(post, box(0.12, 0.1, 0.05), glow('#fff0c0', 4), 0, 0.88, 0.05); put(g, box(0.12, 0.06, 0.04), glow('#ff2a2a', 2), 0, 0.26, -0.56);
  const rider = person(g, 0, 0.95, -0.12, 0, SKINS[1], '#2f3b2f'); rider.legs[0].rotation.x = 0.16; rider.legs[1].rotation.x = -0.16; put(rider, ball(0.18), paint('#f4efe4'), 0, 0.925, -0.03); // a helmet, for once
  const bag = canvas(128, 128, (c) => { c.fillStyle = ORANGE; c.fillRect(0, 0, 128, 128); c.fillStyle = '#17120f'; c.font = '900 34px Helvetica,Arial,sans-serif'; c.textAlign = 'center'; c.fillText('GUBER', 64, 60, 118); c.fillText('EATS', 64, 94, 118); }); put(rider, box(0.58, 0.6, 0.42), bag, 0, 0.42, -0.36);
  return { g, animate(car, steer) { turn(wheels, car, steer); post.rotation.y = steer * 0.35; rider.rotation.z = -car.roll * 1.5; rider.rotation.x = car.boostT > 0 ? 0.3 : 0.05; } };
}

function pedalBar() {
  const g = new THREE.Group(), wood = paint('#7b4a28'), frame = paint('#22242a'), roof = paint('#1f5b4d'), wheels = [wheel(g, 0.36, 0.2, 0.95, 1.7, true), wheel(g, 0.36, 0.2, -0.95, 1.7, true), wheel(g, 0.36, 0.2, 0.95, -1.7), wheel(g, 0.36, 0.2, -0.95, -1.7)];
  put(g, box(1.5, 0.16, 5), frame, 0, 0.55, 0); put(g, box(0.62, 0.85, 3.4), wood, 0, 1.05, -0.2); put(g, box(1.05, 0.08, 3.6), paint('#a86a3a'), 0, 1.52, -0.2); put(g, box(2.3, 0.12, 5), roof, 0, 3, 0);
  for (const x of [-0.7, 0.7]) for (const z of [-2.3, 2.3]) put(g, rod(0.05, 2.4), frame, x, 1.8, z); const sign = lettering('PEDAL & REGRET', 1024, 96, '#f3e7c8', '#1f5b4d', 72); for (const s of [-1, 1]) put(g, new THREE.PlaneGeometry(4.6, 0.42), sign, s * 1.17, 2.76, 0, 0, s * Math.PI / 2);
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) put(g, ball(0.05), glow(['#ffcf6b', '#ff7a5c', '#7dffb0'][i % 3], 2.2), s * 1.17, 2.5, -2.3 + i * 0.354); for (let i = 0; i < 6; i++) put(g, rod(0.045, 0.16), glow('#ffc04a', 0.8), i % 2 ? 0.34 : -0.34, 1.64, -1.7 + i * 0.6);
  const crew = [-1.5, -0.2, 1.1].flatMap((z, i) => [-1, 1].map((s) => { put(g, rod(0.14, 0.08), wood, s * 0.86, 1.18, z); const p = person(g, s * 0.86, 1.22, z, -s * Math.PI / 2, SKINS[(i * 2 + (s > 0 ? 1 : 0)) % 5], SHIRTS[(i * 2 + (s > 0 ? 1 : 0)) % 6], 0.95); return p; })); const bride = put(crew[1], new THREE.ConeGeometry(0.2, 0.5, 12, 1, true), paint('#ffffff', { side: THREE.DoubleSide }), 0, 0.86, -0.14); bride.rotation.x = 0.4;
  const driver = person(g, 0, 1.1, 2, 0, SKINS[0], '#17181b', 0.95); driver.legs.forEach((l) => { l.rotation.x = -1.2; }); lamps(g, 0.6, 0.75, 2.54, -2.54);
  return { g, animate(car, steer, t) { turn(wheels, car, steer); const cheer = car.boostT > 0 ? 3 : 1; crew.forEach((p, i) => { p.legs.forEach((l, k) => { l.rotation.x = -0.75 + Math.sin(car.wheelSpin * 0.8 + i + k * Math.PI) * 0.45; }); p.position.y = 1.22 + Math.abs(Math.sin(t * 4.2 * cheer + i * 1.7)) * 0.05 * cheer; p.rotation.z = Math.sin(t * 2.1 + i) * 0.07 * cheer; }); } };
}

function bus() {
  const g = new THREE.Group(), L = 8.4, W = 2.5, H = 2.6, y0 = 0.42, glass = '#141b24', wheels = [wheel(g, 0.48, 0.32, 1.1, 2.7, true), wheel(g, 0.48, 0.32, -1.1, 2.7, true), wheel(g, 0.48, 0.32, 1.1, -2.3), wheel(g, 0.48, 0.32, -1.1, -2.3)];
  const side = canvas(1024, 320, (c) => { c.fillStyle = '#eceae4'; c.fillRect(0, 0, 1024, 320); c.fillStyle = '#c4202c'; c.fillRect(0, 196, 1024, 46); c.fillStyle = '#1d2f55'; c.fillRect(0, 242, 1024, 14); for (let i = 0; i < 7; i++) { c.fillStyle = glass; c.fillRect(26 + i * 141, 52, 128, 118); c.fillStyle = 'rgba(255,214,150,.5)'; c.fillRect(32 + i * 141, 60, 116, 48); } c.fillStyle = '#fff'; c.font = '900 42px Helvetica,Arial,sans-serif'; c.textAlign = 'center'; c.fillText('COTA', 512, 234); c.fillStyle = '#050506'; for (const x of [189, 797]) { c.beginPath(); c.arc(x, 330, 74, Math.PI, 0); c.fill(); } });
  const mirror = side.clone(); mirror.map = canvas(1024, 320, (c) => { c.drawImage(side.map.image, 0, 0); }).map;
  const end = (back) => canvas(256, 266, (c) => { c.fillStyle = '#eceae4'; c.fillRect(0, 0, 256, 266); c.fillStyle = glass; c.fillRect(18, back ? 52 : 58, 220, back ? 76 : 112); c.fillStyle = '#c4202c'; c.fillRect(0, 186, 256, 34); c.fillStyle = '#0a0a0c'; c.fillRect(28, 12, 200, 36); c.fillStyle = '#ffb02e'; c.font = '900 28px "Courier New",monospace'; c.textAlign = 'center'; c.fillText(back ? '2' : '2 N HIGH', 128, 40, 190); });
  put(g, box(W, H, L), paint('#eceae4'), 0, y0 + H / 2, 0); put(g, box(1.7, 0.28, 2.6), paint('#d6d4ce'), 0, y0 + H + 0.12, -1.6);
  for (const s of [-1, 1]) put(g, new THREE.PlaneGeometry(L, H), s > 0 ? side : mirror, s * (W / 2 + 0.01), y0 + H / 2, 0, 0, s * Math.PI / 2); put(g, new THREE.PlaneGeometry(W, H), end(false), 0, y0 + H / 2, L / 2 + 0.01); put(g, new THREE.PlaneGeometry(W, H), end(true), 0, y0 + H / 2, -L / 2 - 0.01, 0, Math.PI);
  put(g, new THREE.PlaneGeometry(1.5, 0.42), lettering('GUBER EATS ON BOARD', 512, 128, ORANGE, '#17120f', 46), 0, 1.05, -L / 2 - 0.03, 0, Math.PI); lamps(g, 0.95, 0.72, L / 2 + 0.04, -L / 2 - 0.04);
  return { g, animate(car, steer) { turn(wheels, car, steer); } };
}

function horse() {
  const g = new THREE.Group(), body = pivot(g, 0, 1.25, 0), coat = paint('#6e4327', { roughness: 0.75 }), dark = paint('#1d130e'), sock = paint('#efe6d6');
  put(body, new THREE.CapsuleGeometry(0.34, 1.05, 6, 14), coat, 0, 0, 0, Math.PI / 2); const neck = pivot(body, 0, 0.16, 0.72); neck.rotation.x = 0.7; put(neck, new THREE.CapsuleGeometry(0.17, 0.62, 5, 10), coat, 0, 0.36, 0); put(neck, box(0.07, 0.86, 0.2), dark, 0, 0.42, -0.19);
  const head = pivot(neck, 0, 0.8, 0.02); head.rotation.x = 1.1; put(head, new THREE.CapsuleGeometry(0.125, 0.4, 5, 10), coat, 0, 0.18, 0.03); put(head, box(0.07, 0.36, 0.03), sock, 0, 0.18, -0.09); for (const s of [-1, 1]) { put(head, new THREE.ConeGeometry(0.05, 0.17, 6), coat, s * 0.08, -0.08, -0.14, -1.2); put(head, ball(0.025), dark, s * 0.115, 0.06, -0.04); }
  const tail = pivot(body, 0, 0.14, -0.86); put(tail, new THREE.CapsuleGeometry(0.075, 0.6, 4, 8), dark, 0, -0.34, -0.04);
  const bag = lettering('GUBER', 128, 128, ORANGE, '#17120f', 36); for (const s of [-1, 1]) put(body, box(0.2, 0.5, 0.56), bag, s * 0.42, 0.02, -0.2); put(body, box(0.72, 0.05, 0.5), dark, 0, 0.34, -0.2);
  const legs = [[0.17, 0.5, 0], [-0.17, 0.5, 0.5], [0.17, -0.52, 2.6], [-0.17, -0.52, 3.1]].map(([x, z, phase]) => { const hip = pivot(body, x, -0.12, z), knee = pivot(hip, 0, -0.56, 0); put(hip, rod(0.085, 0.6), coat, 0, -0.27, 0); put(knee, rod(0.055, 0.56), sock, 0, -0.25, 0); put(knee, box(0.13, 0.1, 0.16), dark, 0, -0.52, 0.02); return { hip, knee, phase, rear: z < 0 }; });
  return { g, animate(car, steer, t) {
    const v = Math.min(1, car.speed / 14), p = car.wheelSpin * 0.36, air = !car.grounded; body.position.y = 1.25 + (air ? 0 : Math.abs(Math.sin(p)) * 0.12 * v) + Math.sin(t * 1.6) * 0.01; body.rotation.x = air ? -0.12 : Math.sin(p) * 0.06 * v;
    for (const l of legs) { l.hip.rotation.x = air ? (l.rear ? 0.8 : -1.1) : Math.sin(p + l.phase) * 0.75 * v; l.knee.rotation.x = air ? (l.rear ? 0.3 : 1.3) : Math.max(0, Math.cos(p + l.phase)) * 1.05 * v; }
    neck.rotation.x = 0.7 + Math.sin(p + 1) * 0.09 * v; neck.rotation.y = steer * 0.3; tail.rotation.x = 0.25 + v * 0.75 + Math.sin(t * 3) * 0.08; tail.rotation.z = Math.sin(t * 2.3) * 0.2;
  } };
}

const BUILD = { scooter, pedal: pedalBar, bus, horse };
/** The model of a ride: {group, animate}. */
export function buildRide(id) {
  if (BUILD[id]) { const { g, animate } = BUILD[id](); return { group: g, haul: new HaulView(id, g), animate }; }
  const v = buildVan({ year: 2020, accent: ORANGE, night: false }, mulberry32(9), 'struggle'), U = v.userData, top = 0.38 + U.S.hgt + 0.12, load = new VanLoadView(v, { y: top, z: -0.5 }); return { group: v, load, haul: new HaulView('van', v, top), wear: new VanWearView(v), animate(car, steer, t) { U.wheels.forEach((w, i) => { w.rotation.set(car.wheelSpin, i < 2 ? steer * 0.42 : 0, 0); }); U.flames.visible = car.boostT > 0; U.speakers.update(0.12, t); } };
}
