/* Draws the local details. Each is one mesh of coloured solids, built when the van first comes near, shown only close by and in its own decades. */
import * as THREE from 'three';
import { SHAPES } from './local-shapes.js';
import { standing } from './finds.js';
import { litTexture, writeSign } from './signs.js';
import { once } from './util.js';

const SHOW = 380, TALL = 1500, PER_LOOK = 3, material = once(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 }));
const FORMS = { box: (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl: (a, b, c) => new THREE.CylinderGeometry(b, a, c, 12), ball: (r, k) => new THREE.SphereGeometry(r, ...(r < 0.3 ? [8, 6] : [14, 10])).scale(1, k, 1), ring: (r, t) => new THREE.TorusGeometry(r, t, 7, 26) };
/** Many solids to one geometry with a colour at every corner. */
export function solidsToGeometry(solids) {
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
  for (const [form, x, y, z, a, b, d, color, rx, ry, rz] of solids) {
    const made = FORMS[form](a, b, d), g = made.index ? made.toNonIndexed() : made; g.applyMatrix4(m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), one)); c.set(color);
    for (const v of g.attributes.position.array) pos.push(v); for (const v of g.attributes.normal.array) nor.push(v); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); g.dispose(); made.dispose();
  }
  const out = new THREE.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) out.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); out.computeBoundingSphere(); return out;
}

const PX = 72; // texture pixels to a metre of board
/** The words of a sign, on both its faces. The first line is the big one. */
function board({ lines, w, h, y, z, bg }) {
  const W = Math.round(w * PX), H = Math.round(h * PX), ink = new THREE.Color(bg).getHSL({}, THREE.SRGBColorSpace).l > 0.62 ? '#1d1a18' : '#fff6df';
  const mat = litTexture(W, H, (g) => { g.fillStyle = `#${bg.toString(16).padStart(6, '0')}`; g.fillRect(0, 0, W, H); const room = H / (lines.length + (lines.length > 1 ? 0.5 : 0)); lines.forEach((t, i) => writeSign(g, t, W / 2, room * (i ? i + 1 : lines.length > 1 ? 0.8 : 0.52), room * (i ? 0.52 : 0.78), ink, W * 0.92)); }, 0.22), geo = new THREE.PlaneGeometry(w, h);
  return [1, -1].map((s) => { const m = new THREE.Mesh(geo, mat); m.position.set(0, y, s * z); if (s < 0) m.rotation.y = Math.PI; return m; });
}

/** A lit picture: turn = which way it faces, glow = how much it shines at dusk. */
function panel({ w, h, at, turn = 0, glow, draw }) { const k = Math.min(90, 1024 / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), litTexture(W, H, (g) => draw(g, W, H), glow)); m.position.set(...at); m.rotation.y = turn; return m; }

export class LocalsView {
  /** groundAt(x, z): how high the grass is. there(place): is its wall still up? */
  constructor(places, groundAt, there = () => true) { this.places = places; this.groundAt = groundAt; this.there = there; this.group = new THREE.Group(); this.meshes = new Map(); this.shapes = new Map(); this.look = 0; }
  geometry(p) { const key = `${p.kind} ${JSON.stringify(p.o)}`; if (!this.shapes.has(key)) this.shapes.set(key, solidsToGeometry(SHAPES[p.kind].make(p.o))); return this.shapes.get(key); }
  build(p) { const m = new THREE.Mesh(this.geometry(p), material()); m.position.set(p.x, p.o.y ?? this.groundAt(p.x, p.z), p.z); m.rotation.y = p.h; m.castShadow = m.receiveShadow = true; const words = SHAPES[p.kind].text?.(p.o); if (words) m.add(...board(words)); for (const q of SHAPES[p.kind].panels?.(p.o) || []) m.add(panel(q)); m.updateMatrixWorld(true); m.traverse((c) => { c.matrixAutoUpdate = false; }); this.group.add(m); this.meshes.set(p, m); return m; }
  /** A few new ones a time, nearest first, so driving into a full block does not stall a frame. */
  update(dt, x, z, decade) {
    this.look -= dt; if (this.look > 0) return; this.look = 0.25; const due = [];
    for (const p of this.places) { const d = Math.hypot(p.x - x, p.z - z), show = standing(p, decade) && d < ((p.o.h || p.size) > 12 || p.kind === 'roofsign' ? TALL : SHOW) && this.there(p), m = this.meshes.get(p); if (m) m.visible = show; else if (show) due.push([d, p]); }
    let left = PER_LOOK; for (const [, p] of due.sort((a, b) => a[0] - b[0])) { left -= SHAPES[p.kind].panels || SHAPES[p.kind].text ? PER_LOOK : 1; this.build(p); if (left <= 0) break; } // lettering is slow to paint: one of those a time
  }
}
/** What the van bumps into: [x, z, radius, height, place]. */
export const localPosts = (places) => places.flatMap((p) => { const s = SHAPES[p.kind].solid(p.o); return s ? [[p.x, p.z, s[0], s[1], p]] : []; });
