/* What a skate room looks like: the room, the board, the rider, the letters and the camera. Shapes come from the same data the physics use (skate-parks.js). */
import * as THREE from 'three';
import { Config } from './config.js';
import { ball, box, canvas, glow, lettering, paint, person, pivot, put, rod } from './rides-view.js';
import { RAMP } from './skate.js';
import { clamp, dampAngle, mulberry32 } from './util.js';

const CAM = { back: 5.4, up: 2.5, fov: 62 }, BANDS = ['ROOM TO RENT', 'BASS PLAYER WANTED', 'LOST: ONE PEDAL', 'FREE SHOW $10', 'DRUMMER NEEDED AGAIN', 'WE ARE RECORDING'];
/** A quarter pipe as a solid: the curve on top, plain ends and back. */
function pipeGeometry(length) { const s = new THREE.Shape(); s.moveTo(0, 0); for (let i = 0; i <= 20; i++) { const u = RAMP.run * i / 20; s.lineTo(u, RAMP.r - Math.sqrt(RAMP.r ** 2 - u ** 2)); } s.lineTo(RAMP.run, 0); return new THREE.ExtrudeGeometry(s, { depth: length, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -length / 2); }
const wedge = (k) => { const s = new THREE.Shape(); s.moveTo(0, 0); for (let i = 1; i <= 8; i++) s.lineTo(k.len * i / 8, k.h * (i / 8) ** 1.25); s.lineTo(k.len, 0); return new THREE.ExtrudeGeometry(s, { depth: k.w, bevelEnabled: false }).translate(-k.len / 2, 0, -k.w / 2); };
const planks = (color, w, d, rng) => { const m = canvas(1024, 1024, (g) => { g.fillStyle = color; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(0,0,0,${(rng() * 0.16).toFixed(3)})`; g.fillRect(i * 64, 0, 64, 1024); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(i * 64, 0, 2, 1024); } for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(20,12,8,${(rng() * 0.07).toFixed(3)})`; g.beginPath(); g.ellipse(rng() * 1024, rng() * 1024, 8 + rng() * 60, 4 + rng() * 26, rng() * 3, 0, 7); g.fill(); } }); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(w / 10, d / 10); return m; };

/** What stands where the boxes are. Each fills the box's own size, so what you see is what you hit. */
const PROPS = {
  riser(g, b) { put(g, box(b.w, b.h, b.d), paint('#2a2523'), 0, b.h / 2, 0); put(g, box(b.w, 0.03, b.d), paint('#7d1f2a'), 0, b.h, 0); },
  stage(g, b) { PROPS.riser(g, b); for (let i = 0; i < 5; i++) put(g, ball(0.07), glow('#ff9a4a', 3), b.w / 2 - 0.05, b.h * 0.6, -b.d / 2 + 0.7 + i * (b.d - 1.4) / 4); },
  amps(g, b) { const n = Math.round(b.w / 1.15), w = b.w / n; for (let i = 0; i < n; i++) { const x = -b.w / 2 + w * (i + 0.5); put(g, box(w - 0.05, b.h, b.d), paint('#19191b'), x, b.h / 2, 0); for (const s of [-1, 1]) { put(g, box(w - 0.18, b.h * 0.62, 0.02), paint('#5b5142'), x, b.h * 0.36, s * (b.d / 2 + 0.01)); put(g, box(w - 0.18, b.h * 0.14, 0.02), paint('#b9a878'), x, b.h * 0.82, s * (b.d / 2 + 0.01)); put(g, ball(0.025), glow('#ff3030', 5), x + w * 0.32, b.h * 0.82, s * (b.d / 2 + 0.03)); } } },
  couch(g, b) { const c = paint('#6d5a34'); put(g, box(b.w, b.h, b.d), c, 0, b.h / 2, 0); for (let i = 0; i < 3; i++) put(g, box(b.w / 3 - 0.08, 0.06, b.d - 0.3), paint(['#7d683e', '#7a4d38', '#7d683e'][i]), (i - 1) * b.w / 3, b.h, 0); },
  cases(g, b) { const n = Math.round(b.w / 1.25), w = b.w / n; for (let i = 0; i < n; i++) { put(g, box(w - 0.06, b.h, b.d), paint('#1d2733'), -b.w / 2 + w * (i + 0.5), b.h / 2, 0); for (const y of [0.04, b.h - 0.04]) put(g, box(w - 0.04, 0.05, b.d + 0.03), paint('#b8bcc2', { metalness: 0.7, roughness: 0.35 }), -b.w / 2 + w * (i + 0.5), y, 0); } },
  bar(g, b) { put(g, box(b.w, b.h - 0.08, b.d - 0.2), paint('#4a2a1c'), 0, (b.h - 0.08) / 2, 0); put(g, box(b.w, 0.08, b.d), paint('#b9783f', { roughness: 0.25 }), 0, b.h - 0.04, 0); for (let i = 0; i < 9; i++) { const x = -b.w / 2 + 0.9 + i * (b.w - 1.8) / 8; put(g, rod(0.2, 0.06), paint('#17181b'), x, 0.72, b.d / 2 + 0.55); put(g, rod(0.03, 0.7), paint('#8d9095', { metalness: 0.8 }), x, 0.35, b.d / 2 + 0.55); } },
  table(g, b) { put(g, box(b.w, 0.1, b.d), paint('#a8713f'), 0, b.h - 0.05, 0); for (const s of [-1, 1]) put(g, box(0.12, b.h - 0.1, b.d - 0.2), paint('#2b2523'), s * (b.w / 2 - 0.4), (b.h - 0.1) / 2, 0); },
  kegs(g, b) { const n = 5; for (let i = 0; i < n; i++) { const x = -b.w / 2 + b.w / n * (i + 0.5); put(g, rod(b.w / n / 2 - 0.02, b.h, 18), paint('#b9bec4', { metalness: 0.85, roughness: 0.3 }), x, b.h / 2, 0); put(g, rod(b.w / n / 2, 0.05, 18), paint('#3c6e5c'), x, b.h * 0.7, 0); } put(g, box(b.w, 0.03, b.d), paint('#8a5d3a'), 0, b.h, 0); },
  pinball(g, b) { const n = 4, w = b.w / n, art = ['#e0427a', '#2fa8a0', '#f2a93b', '#6a55c8']; for (let i = 0; i < n; i++) { const x = -b.w / 2 + w * (i + 0.5); put(g, box(w - 0.12, 0.34, b.d), paint(art[i]), x, b.h - 0.17, 0); put(g, box(w - 0.24, 0.02, b.d - 0.2), glow(art[i], 1.3), x, b.h + 0.005, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(g, box(0.06, b.h - 0.34, 0.06), paint('#1a1a1c'), x + sx * (w / 2 - 0.14), (b.h - 0.34) / 2, sz * (b.d / 2 - 0.1)); } },
};

/** The one on the board, bag and all: {body, board, rider, stance}. */
export function buildSkater(s) {
  const g = pivot(s, 0, 0, 0), b = pivot(g, 0, 0.13, 0); g.rotation.order = 'YXZ'; put(b, box(0.24, 0.03, 0.62), paint('#17181b')); for (const e of [-1, 1]) { put(b, box(0.24, 0.03, 0.2), paint('#17181b'), 0, 0.03, e * 0.39, -e * 0.32); for (const x of [-0.09, 0.09]) put(b, rod(0.045, 0.05, 10), paint('#f4efe4'), x, -0.07, e * 0.26, 0, 0, Math.PI / 2); } put(b, box(0.2, 0.01, 0.56), paint('#ff5a36'), 0, -0.02, 0);
  const p = person(g, 0, 0.86, 0, Math.PI / 2, '#c68a5e', '#2f3b2f', 0.92); put(p, ball(0.17), paint('#c8452f'), 0, 0.93, 0); put(p, box(0.2, 0.03, 0.16), paint('#c8452f'), 0, 0.92, 0.2); put(p, box(0.42, 0.4, 0.2), paint('#ff5a36'), 0, 0.4, -0.22); // still on the clock: the delivery bag stays on
  return { body: g, board: b, rider: p, stance: p.legs };
}

export class SkateView {
  constructor(park, shadows) {
    this.park = park; const s = this.scene = new THREE.Scene(), { w, d, high, look } = park, rng = mulberry32(park.word.length * 97 + w); s.background = new THREE.Color('#0d0a0b'); this.camera = new THREE.PerspectiveCamera(CAM.fov, 1, 0.1, 120);
    s.add(new THREE.HemisphereLight(look.light, '#75625e', 2.3)); const sun = new THREE.DirectionalLight(look.light, 2.8); sun.position.set(6, 16, 5); sun.castShadow = shadows; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -w / 2 - 2, right: w / 2 + 2, top: d / 2 + 4, bottom: -d / 2 - 4, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; s.add(sun);
    const flat = (m) => { m.castShadow = false; m.receiveShadow = true; return m; }, wall = paint(look.wall, { roughness: 0.9 }); flat(put(s, new THREE.PlaneGeometry(w, d), planks(look.floor, w, d, rng), 0, 0, 0, -Math.PI / 2)); flat(put(s, new THREE.PlaneGeometry(w, d), paint('#241f20'), 0, high, 0, Math.PI / 2));
    for (const [W, x, z, ry] of [[w, 0, -d / 2, 0], [w, 0, d / 2, Math.PI], [d, -w / 2, 0, Math.PI / 2], [d, w / 2, 0, -Math.PI / 2]]) { const g = pivot(s, x, 0, z); g.rotation.y = ry; flat(put(g, new THREE.PlaneGeometry(W, high), wall, 0, high / 2, 0)); flat(put(g, box(W, 0.35, 0.05), paint(look.trim), 0, high - 0.8, 0.03)); for (let i = 0; i < W / 3.4 - 1; i++) { if (rng() < 0.35) continue; const text = BANDS[Math.floor(rng() * BANDS.length)], hue = ['#f3e7c8', '#f2c14e', '#e88fb0', '#9fd8cf'][Math.floor(rng() * 4)]; flat(put(g, new THREE.PlaneGeometry(1.5, 0.95), lettering(text, 384, 240, hue, '#17120f', 40), -W / 2 + 2.6 + i * 3.4 + rng(), 2.9 + rng() * 0.8, 0.04, 0, 0, (rng() - 0.5) * 0.16)); } }
    const sign = lettering(park.name.toUpperCase(), 1024, 192, '#17120f', '#ffb35c', 120); sign.emissiveMap = sign.map; sign.emissive = new THREE.Color('#ffffff'); sign.emissiveIntensity = 1.3; const south = park.quarters.some((q) => q.side === 'n' && q.from < 0) ? 0 : -6; flat(put(s, new THREE.PlaneGeometry(9, 1.69), sign, south, high - 2, -d / 2 + 0.08));
    for (let x = -w / 2 + 5; x < w / 2; x += 7.5) for (const z of [-d / 4, d / 4]) flat(put(s, box(3.4, 0.08, 0.3), glow(look.light, 2.6), x, high - 0.1, z)); this.solids(s, park, look); this.collect(s, park); Object.assign(this, buildSkater(s)); this.people(s, park); this.yaw = park.start[2]; this.look = new THREE.Vector3(park.start[0], 1, park.start[1]); this.pitch = 0;
  }
  solids(s, park, look) {
    const ply = paint('#b98d5a', { roughness: 0.55 }), steel = paint('#c3c8ce', { metalness: 0.85, roughness: 0.28 }), solid = (m) => { m.receiveShadow = true; return m; }, bar = (x0, z0, x1, z1, y, r) => put(s, rod(r, Math.hypot(x1 - x0, z1 - z0)), steel, (x0 + x1) / 2, y, (z0 + z1) / 2, x0 === x1 ? Math.PI / 2 : 0, 0, x0 === x1 ? 0 : Math.PI / 2);
    for (const q of park.quarters) { const mid = (q.from + q.to) / 2, g = pivot(s, 0, 0, 0), X = park.w / 2, Z = park.d / 2, side = q.side; g.rotation.y = { e: 0, w: Math.PI, n: Math.PI / 2, s: -Math.PI / 2 }[side]; g.position.set(side === 'e' ? X - RAMP.run : side === 'w' ? RAMP.run - X : mid, 0, side === 's' ? Z - RAMP.run : side === 'n' ? RAMP.run - Z : mid); solid(put(g, pipeGeometry(q.to - q.from), ply)); if (side === 'e' || side === 'w') { const x = (side === 'e' ? 1 : -1) * (X - 0.1); bar(x, q.from, x, q.to, RAMP.lip, 0.05); } else { const z = (side === 's' ? 1 : -1) * (Z - 0.1); bar(q.from, z, q.to, z, RAMP.lip, 0.05); } }
    for (const k of park.kickers) { const g = pivot(s, k.x, 0, k.z); g.rotation.y = k.dir - Math.PI / 2; solid(put(g, wedge(k), paint(look.trim, { roughness: 0.6 }))); }
    for (const b of park.boxes) { const g = pivot(s, b.x, 0, b.z); PROPS[b.kind](g, b); g.traverse(solid); const x = b.w / 2, z = b.d / 2; for (const e of b.w >= b.d ? [[-x, -z, x, -z], [-x, z, x, z]] : [[-x, -z, -x, z], [x, -z, x, z]]) bar(b.x + e[0], b.z + e[1], b.x + e[2], b.z + e[3], b.h, 0.03); }
    for (const [x0, z0, x1, z1, y] of park.rails) { bar(x0, z0, x1, z1, y, 0.05); for (const k of [0.06, 0.5, 0.94]) put(s, rod(0.035, y), steel, x0 + (x1 - x0) * k, y / 2, z0 + (z1 - z0) * k); }
  }
  collect(s, park) {
    this.letters = park.letters.map(([x, y, z], i) => { const g = pivot(s, x, y, z), m = lettering(park.word[i], 128, 128, '#ffb35c', '#17120f', 108); m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.8; put(g, box(0.72, 0.72, 0.1), m); return g; });
    const t = this.tape = pivot(s, ...park.tape); put(t, box(0.8, 0.5, 0.12), paint('#f4efe4', { emissive: '#f4efe4', emissiveIntensity: 0.5 })); put(t, box(0.56, 0.2, 0.14), paint('#17120f')); for (const x of [-0.17, 0.17]) put(t, rod(0.075, 0.16, 12), paint('#ffffff'), x, 0, 0, Math.PI / 2);
  }
  people(s, park) { const X = park.w / 2 - 0.7, Z = park.d / 2 - 0.7; this.crowd = [[-X, -Z, 0.8], [-X + 1, -Z, 0.3], [X, Z, 3.9], [X - 1, Z, 3.4], [-X, Z, 2.3]].map(([x, z, h], i) => person(s, x, 0.78, z, h, ['#8d5a3b', '#e0ac86', '#5b3a29', '#f0c8a4', '#c68a5e'][i], ['#17181b', '#7a2f3a', '#e8dfc8', '#17181b', '#39506d'][i], 1)); }
  update(dt, k, time) {
    const air = k.mode === 'air', down = k.mode === 'down', crouch = down ? 0 : Math.max(k.charge / Config.skate.charge, air && k.grab ? 1 : 0, k.mode === 'grind' ? 0.5 : 0), g = this.body, f = k.flipT > 0 ? 1 - k.flipT / Config.skate.flip : 0, name = k.flipT > 0 ? k.trick?.name || '' : '';
    let tilt = air ? 0 : -Math.atan(k.slope(k.yaw)); if (air && k.vert) tilt = 1.15 * (Math.sin(k.yaw) * k.vert.nx + Math.cos(k.yaw) * k.vert.nz); this.pitch += (tilt - this.pitch) * Math.min(1, dt * 14); g.position.set(k.x, k.y, k.z); g.rotation.set(this.pitch - (k.manual ? 0.32 : 0), k.yaw, k.mode === 'ground' && !k.manual ? 0 : -k.bal * (k.manual || k.mode === 'grind' ? 0.35 : 0));
    const turns = /Double|360/.test(name) ? 2 : 1; this.board.rotation.set(0, /Shove|360|Varial/.test(name) ? f * Math.PI * (turns > 1 ? 2 : 1) : 0, /flip/i.test(name) ? f * Math.PI * 2 * (/Heel/.test(name) ? -1 : 1) * (/Double/.test(name) ? 2 : 1) : 0); this.board.position.y = 0.13 + (f ? Math.sin(f * Math.PI) * 0.12 : 0);
    const p = this.rider, lift = f ? 0.22 : 0; p.position.set(0, down ? 0.3 : 0.86 - crouch * 0.24 + lift, down ? 0.5 : 0); p.rotation.set(down ? -1.35 : crouch * 0.45, Math.PI / 2, 0); this.stance.forEach((l, i) => { l.rotation.z = (i ? -1 : 1) * -(0.26 + crouch * 0.3); l.scale.y = down ? 1 : 1 - crouch * 0.3 - lift * 0.8; });
    this.letters.forEach((l, i) => { l.visible = !k.card.letters.has(i); l.rotation.y = time * 1.8 + i; l.position.y = this.park.letters[i][1] + Math.sin(time * 2 + i) * 0.06; }); this.tape.visible = !k.tape; this.tape.rotation.y = time * 1.4; this.crowd.forEach((q, i) => { q.position.y = 0.78 + Math.abs(Math.sin(time * 3 + i)) * 0.03; }); this.follow(dt, k);
  }
  /** Behind the direction of travel. Holds still in the air, so a spin turns the rider and not the room. */
  follow(dt, k) {
    if (k.mode !== 'air' && k.speed > 0.8) this.yaw = dampAngle(this.yaw, k.h, k.room.pipe(k.x, k.z) ? 1.2 : 3.4, dt); const X = this.park.w / 2 - 0.4, Z = this.park.d / 2 - 0.4, e = 1 - Math.exp(-9 * dt), c = this.camera, x = clamp(k.x - Math.sin(this.yaw) * CAM.back, -X, X), z = clamp(k.z - Math.cos(this.yaw) * CAM.back, -Z, Z), near = 1 - Math.hypot(x - k.x, z - k.z) / CAM.back;
    if (!this.placed) { this.placed = true; c.position.set(x, CAM.up, z); } c.position.lerp(new THREE.Vector3(x, Math.min(this.park.high - 0.5, CAM.up + k.y * 0.6 + near * 1.6), z), e); this.look.lerp(new THREE.Vector3(k.x, k.y + 0.95, k.z), 1 - Math.exp(-14 * dt)); c.lookAt(this.look);
  }
  resize(w, h) { this.camera.aspect = w / h; this.camera.fov = w < h ? 78 : CAM.fov; this.camera.updateProjectionMatrix(); }
  dispose() { this.scene.traverse((o) => { o.geometry?.dispose(); const m = o.material; if (m) { m.map?.dispose(); m.dispose(); } if (o.isLight) o.dispose?.(); }); }
}

/** The marker over a door: a big skateboard turning above a ring on the street. */
export class DoorView {
  constructor(doors) { this.doors = doors; this.group = new THREE.Group(); this.marks = doors.list.map((d) => { const g = pivot(this.group, d.x, 0, d.z), b = pivot(g, 0, 5.2, 0); b.rotation.z = 0.5; put(b, box(1.1, 0.16, 3), paint('#ff5a36', { emissive: '#ff5a36', emissiveIntensity: 0.6 })); for (const e of [-1, 1]) { put(b, box(1.1, 0.16, 0.9), paint('#ff5a36', { emissive: '#ff5a36', emissiveIntensity: 0.6 }), 0, 0.14, e * 1.88, -e * 0.32); for (const x of [-0.42, 0.42]) put(b, rod(0.24, 0.26, 14), paint('#f6ead2', { emissive: '#f6ead2', emissiveIntensity: 0.5 }), x, -0.32, e * 1.2, 0, 0, Math.PI / 2); } const ring = put(g, new THREE.RingGeometry(Config.skate.radius - 1, Config.skate.radius - 0.5, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.5, 0.3), transparent: true, opacity: 0.6, depthWrite: false }), 0, Config.curb + 0.05, 0); ring.castShadow = false; return { d, g, b }; }); }
  update(time, x, z) { for (const m of this.marks) { m.g.visible = this.doors.open(m.d) && Math.hypot(m.d.x - x, m.d.z - z) < 420; m.b.rotation.y = time * 0.9; } }
}
