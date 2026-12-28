/* Instanced street life: trees, lamps, parked cars, bridge railings and the Short North arches. */
import * as THREE from 'three';
import { LONG, PARKED, slotFor } from './car-shapes.js';
import { SUN } from './atmosphere.js';
import { Config } from './config.js';
import { canPark } from './roads.js';
import { bannerPart } from './signs.js';
import { mulberry32, once, pairs } from './util.js';

/** LEAF_FADE: metres from the camera at which leaves are gone, and at which they are all there: nothing may block the view of the road. */
const CELL = 360, TREE_CELL = 150, LEAF_FADE = [6, 13], UP = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1), std = (o) => new THREE.MeshStandardMaterial(o);

/** Join simple geometries (position, normal, uv) into one. */
function join(list) {
  const out = { position: [], normal: [], uv: [] };
  for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; for (const k of Object.keys(out)) { const a = g.attributes[k]; for (const v of a.array) out[k].push(v); } }
  const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(out)) g.setAttribute(k, new THREE.Float32BufferAttribute(a, k === 'uv' ? 2 : 3)); return g;
}
const place = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); return g; };

/** Split items [{x,z,...}] into cells and make one InstancedMesh per cell, so the camera can skip what is behind it. */
function scatter(items, parts, matrixOf, colorOf, cell = CELL) {
  const cells = new Map(); for (const it of items) { const k = `${Math.floor(it.x / cell)},${Math.floor(it.z / cell)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(it); }
  const out = [];
  for (const group of cells.values()) {
    const cx = group.reduce((s, i) => s + i.x, 0) / group.length, cz = group.reduce((s, i) => s + i.z, 0) / group.length;
    for (const part of parts) {
      const m = new THREE.InstancedMesh(part.geo, part.mat, group.length); group.forEach((it, i) => { m.setMatrixAt(i, matrixOf(it)); if (part.tint) m.setColorAt(i, colorOf(it)); });
      m.castShadow = !!part.shadow; m.receiveShadow = !part.glow; m.computeBoundingSphere(); m.userData = { cx, cz, near: part.near || 0, far: part.far || Infinity }; out.push(m);
    }
  }
  return out;
}

function leafTexture(rng) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 230; i++) {
    const a = rng() * 6.283, r = Math.sqrt(rng()) * 104, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, l = 130 + rng() * 125, s = 8 + rng() * 9;
    g.save(); g.translate(x, y); g.rotate(rng() * 6.283); g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.62, s, 0); g.quadraticCurveTo(0, s * 0.62, -s, 0); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** A crown of leaf cards on a few lobes; card normals point away from the crown's middle, so it shades as one soft volume. */
function crown(rng, cards, size) {
  const lobes = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283 + rng(); return i ? new THREE.Vector3(Math.cos(a) * 1.5, 4.7 + rng() * 1.6, Math.sin(a) * 1.5) : new THREE.Vector3(0, 6.6, 0); }), mid = new THREE.Vector3(0, 4.6, 0), parts = [];
  for (let i = 0; i < cards; i++) {
    const l = lobes[i % lobes.length], d = new THREE.Vector3(rng() - 0.5, (rng() - 0.45) * 0.9, rng() - 0.5).normalize().multiplyScalar(1.15 + rng() * 0.65), p = l.clone().add(d), g = new THREE.PlaneGeometry(size, size);
    place(g, p.x, p.y, p.z, (rng() - 0.5) * 2.4, rng() * 6.283, rng() * 6.283); const n = p.clone().sub(mid).normalize(), a = g.attributes.normal; for (let k = 0; k < a.count; k++) a.setXYZ(k, n.x, n.y, n.z); parts.push(g);
  }
  return join(parts);
}
function leafMaterial(tex) {
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.3, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.6 });
  m.onBeforeCompile = (s) => { // both faces keep the outward normal, leaves between you and the sun glow, and those in your face thin out
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float lfD = length(vViewPosition); if (lfD < ${LEAF_FADE[1].toFixed(1)} && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) > smoothstep(${LEAF_FADE[0].toFixed(1)}, ${LEAF_FADE[1].toFixed(1)}, lfD)) discard;`)
      .replace('#include <emissivemap_fragment>', `vec3 lfV = (vec4(normalize(vViewPosition), 0.) * viewMatrix).xyz; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.6, .85, .3) * (pow(max(dot(-lfV, vec3(${SUN.toArray().map((v) => v.toFixed(4))})), 0.), 3.) * 1.1 + .05);`);
  };
  return m;
}
/* Shapes and materials are made once and shared by every piece of the city. */
const treeParts = once(() => {
  const leaf = leafMaterial(leafTexture(mulberry32(77))), near = Config.treeNear, far = Config.treeFar;
  const trunk = join([place(new THREE.CylinderGeometry(0.11, 0.21, 4.6, 7), 0, 2.3, 0), place(new THREE.CylinderGeometry(0.05, 0.1, 2.6, 5), 0.5, 4.6, 0.1, 0, 0, -0.5), place(new THREE.CylinderGeometry(0.05, 0.1, 2.6, 5), -0.45, 4.7, -0.2, 0.3, 0, 0.5)]);
  return [{ geo: trunk, mat: std({ color: 0x3d3027, roughness: 1 }), shadow: true, far: near * 1.6 }, { geo: crown(mulberry32(5), 96, 1.75), mat: leaf, tint: true, shadow: true, far: near }, { geo: crown(mulberry32(5), 30, 2.9), mat: leaf, tint: true, near, far }];
});
/** How each tree turned out: size s and which way round a. */
export const treeSpots = (spots, rng) => spots.map(([x, z]) => ({ x, z, s: 0.75 + rng() * 0.65, a: rng() * 6.283, t: rng(), k: rng() }));
/** spots: [x, z] in metres. */
export function buildTrees(spots, seed = 77) {
  const rng = mulberry32(seed);
  const items = treeSpots(spots, rng), M = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  return scatter(items, treeParts(), (t) => M.compose(new THREE.Vector3(t.x, 0.1, t.z), q.setFromAxisAngle(UP, t.a), new THREE.Vector3(t.s, t.s * (0.9 + t.k * 0.3), t.s)), (t) => (t.t < 0.72 ? col.setHSL(0.21 + t.k * 0.06, 0.48, 0.17 + t.k * 0.06) : col.setHSL(0.075 + t.k * 0.055, 0.7, 0.25)), TREE_CELL);
}

export function carParts(kind) {
  const suv = kind === 'suv', L = suv ? 4.75 : 4.6, roof = suv ? 1.72 : 1.43, belt = suv ? 1.05 : 0.93, extrude = (pts, w, b) => {
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ExtrudeGeometry(s, { depth: w - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.7, bevelSegments: 2 }); g.translate(0, 0, -w / 2 + b); g.rotateY(-Math.PI / 2); return g; };
  const l = L / 2, body = extrude([[-l, 0.42], [-l + 0.04, belt - 0.12], [-l + 0.25, belt], [l - 1.2, belt], [l - 0.25, belt - 0.16], [l, belt - 0.36], [l - 0.02, 0.36], [-l + 0.1, 0.32]], 1.82, 0.12);
  const r0 = suv ? -l + 0.35 : -l + 0.85, top = extrude([[r0 + 0.55, roof], [0.45, roof], [0.35, roof - 0.07], [r0 + 0.5, roof - 0.07]], 1.36, 0.05), glass = extrude([[r0, belt - 0.02], [r0 + 0.5, roof - 0.05], [0.5, roof - 0.05], [1.35, belt - 0.02]], 1.58, 0.14);
  const wheels = [], lights = [], tails = []; for (const sx of [-1, 1]) { for (const sz of [-1, 1]) wheels.push(place(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16), sx * 0.83, 0.34, sz * L * 0.305, 0, 0, Math.PI / 2)); lights.push(place(new THREE.BoxGeometry(0.42, 0.13, 0.08), sx * 0.62, belt - 0.27, l - 0.01)); tails.push(place(new THREE.BoxGeometry(0.44, 0.14, 0.08), sx * 0.62, belt - 0.2, -l - 0.07)); }
  return { paint: join([body, top]), dark: join([glass]), tyre: join(wheels), lamp: join(lights), tail: join(tails) };
}
const side = (pts, w, b) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ExtrudeGeometry(s, { depth: w - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.35, bevelSegments: 1 }); g.translate(0, 0, -w / 2 + b); g.rotateY(-Math.PI / 2); return g; };
/** A parked car from its side view in car-shapes.js, in the same five pieces as carParts. */
export function carFrom(k) {
  const wheels = [], lights = [], tails = [], dark = [side(k.glass, k.w - (k.pane ? -k.pane : 0.24), 0.1)]; for (const sx of [-1, 1]) { for (const z of k.axles) wheels.push(place(new THREE.CylinderGeometry(k.r, k.r, 0.24, 12), sx * (k.w / 2 - 0.08), k.r, z, 0, 0, Math.PI / 2)); lights.push(place(new THREE.BoxGeometry(0.42, 0.13, 0.08), sx * (k.w / 2 - 0.29), k.belt - 0.3, k.front + 0.02)); tails.push(place(new THREE.BoxGeometry(0.3, 0.18, 0.08), sx * (k.w / 2 - 0.23), k.belt - 0.18, -k.back - 0.02)); }
  if (k.bed) dark.push(place(new THREE.BoxGeometry(k.w - 0.3, 0.03, k.bed[1] - k.bed[0]), 0, k.belt + 0.03, (k.bed[0] + k.bed[1]) / 2)); return { paint: join([side(k.body, k.w, 0.08), ...(k.top ? [side(k.top, k.w - 0.4, 0.05)] : [])]), dark: join(dark), tyre: join(wheels), lamp: join(lights), tail: join(tails) };
}
export const PAINTS = [0xb9bcc0, 0x17181b, 0xe4e2dc, 0x4a4e55, 0x6d1a17, 0x1e2f4d, 0x8a8d91, 0x3a4238, 0x9c8f78, 0x23262b];
const parkedParts = once(() => {
  const paint = std({ roughness: 0.28, metalness: 0.45 }), dark = std({ color: 0x0c0e12, roughness: 0.08, metalness: 0.75 }), tyre = std({ color: 0x0b0b0c, roughness: 0.8 }), lamp = std({ color: 0xd8d4c8, roughness: 0.15, metalness: 0.4 }), tail = std({ color: 0x7a0d0a, roughness: 0.2, emissive: 0x2a0302 }), far = Config.propFar;
  return Object.fromEntries(Object.keys(PARKED).map((k) => { const g = carParts(LONG.has(k) ? 'suv' : 'sedan'); return [k, [{ geo: g.paint, mat: paint, tint: true, shadow: true, far }, { geo: g.dark, mat: dark, shadow: true, far }, { geo: g.tyre, mat: tyre, far }, { geo: g.lamp, mat: lamp, far: far * 0.5 }, { geo: g.tail, mat: tail, far: far * 0.5 }]]; }));
});
/** The five pieces of whatever fills a slot of car-shapes.js in that decade. */
export const slotParts = (slot, decade) => { const shape = PARKED[slot][decade]; return shape ? carFrom(shape) : carParts(LONG.has(slot) ? 'suv' : 'sedan'); };
/** Every parked car in town shares these pieces, so a new decade changes them in place. */
export function setParkedEra(decade) {
  const parts = parkedParts(); for (const k of Object.keys(PARKED)) { const g = slotParts(k, decade); ['paint', 'dark', 'tyre', 'lamp', 'tail'].forEach((n, i) => { parts[k][i].geo.dispose(); parts[k][i].geo.copy(g[n]); }); }
}
export function buildParkedCars(streets, blocked, seed = 31, lots = []) {
  const rng = mulberry32(seed), sets = Object.fromEntries(Object.keys(PARKED).map((k) => [k, []]));
  for (const st of streets) {
    if (st.cls === 3 || st.cls === 0 || st.length < 40 || !canPark(st)) continue; const odds = st.cls === 2 ? 0.46 : 0.2;
    for (const side of [-1, 1]) for (let d = 14; d < st.length - 14; d += 6.3) {
      if (rng() > odds) continue; const p = st.at(d), off = side * (st.width / 2 - 1.15), x = p.x - Math.cos(p.h) * off, z = p.z + Math.sin(p.h) * off; if (blocked(x, z, 1.1)) continue;
      sets[slotFor(rng() < 0.5, x, z)].push({ x, z, h: p.h + (side > 0 || st.oneway ? 0 : Math.PI) + (rng() - 0.5) * 0.05, c: PAINTS[Math.floor(rng() * PAINTS.length)] });
    }
  }
  for (const c of lots) sets[slotFor(c.long, c.x, c.z)].push({ x: c.x, z: c.z, h: c.h, c: PAINTS[Math.floor(c.tint * PAINTS.length)] });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), out = [];
  for (const [k, items] of Object.entries(sets)) { out.push(...scatter(items, parkedParts()[k], (c) => M.compose(new THREE.Vector3(c.x, 0, c.z), q.setFromAxisAngle(UP, c.h), ONE), (c) => col.set(c.c))); }
  return { meshes: out, solids: Object.entries(sets).flatMap(([k, items]) => items.map((c) => ({ ...c, slot: k, ...(LONG.has(k) ? { suv: true } : {}) }))) };
}

const lampParts = once(() => {
  const pole = join([place(new THREE.CylinderGeometry(0.06, 0.1, 6.4, 8), 0, 3.2, 0), place(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 8), 0, 0.35, 0), place(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), 0, 6.3, 0.7, Math.PI / 2 - 0.12)]), head = place(new THREE.SphereGeometry(0.24, 12, 8), 0, 6.16, 1.42), far = Config.propFar * 1.6;
  return [{ geo: pole, mat: std({ color: 0x1d2a27, roughness: 0.5, metalness: 0.5 }), shadow: true, far }, { geo: head, mat: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.1, 1.05) }), glow: true, far }];
});
/** Where the lamp posts stand. */
export function lampSpots(streets, blocked) {
  const items = [];
  for (const st of streets) { if (st.cls > 1 || st.length < 30) continue; let side = 1; for (let d = 13; d < st.length - 10; d += 30) { const p = st.at(d), off = side * (st.width / 2 + 0.7), x = p.x - Math.cos(p.h) * off, z = p.z + Math.sin(p.h) * off; side = -side; if (!blocked(x, z, 0.4)) items.push({ x, z, h: p.h + (off > 0 ? Math.PI / 2 : -Math.PI / 2) }); } }
  return items;
}
export function buildLamps(streets, blocked) {
  const items = lampSpots(streets, blocked), M = new THREE.Matrix4(), q = new THREE.Quaternion(); const at = (l) => M.compose(new THREE.Vector3(l.x, 0.12, l.z), q.setFromAxisAngle(UP, l.h), ONE); return [...scatter(items, lampParts(), at), ...scatter(items.filter((_, i) => i % 3 === 0), [bannerPart()], at)];
}

/** The lit steel arches over High Street in the Short North. */
export function archSpots(streets) {
  const items = [];
  for (const st of streets) { if (!/North High Street/.test(st.name)) continue; for (let d = 4; d < st.length; d += 8) { const p = st.at(d); if (p.z > -1000 || p.z < -2350) continue; if (items.some((i) => Math.hypot(i.x - p.x, i.z - p.z) < 95)) continue; items.push({ x: p.x, z: p.z, h: p.h, w: st.width / 2 + 0.9 }); } }
  return items;
}
const archMats = once(() => [std({ color: 0x2b3336, roughness: 0.45, metalness: 0.7 }), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.3, 1.7) })]);
export function buildArches(items) {
  const tube = (r, lift) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * 2 - 1; return new THREE.Vector3(t, 5.4 + lift + 2.6 * (1 - t * t), 0); })), 28, r, 6), bulbs = [];
  for (let i = 1; i < 26; i++) { const t = i / 26 * 2 - 1; bulbs.push(place(new THREE.SphereGeometry(0.085, 6, 5), t, 5.2 + 2.6 * (1 - t * t), 0)); }
  const [steel, glow] = archMats(), out = new THREE.Group();
  for (const a of items) {
    const g = new THREE.Group(); g.position.set(a.x, 0, a.z); g.rotation.y = a.h; const fit = (geo) => { const c = geo.clone(), p = c.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * a.w); return c; };
    const tubes = join([tube(0.09, 0), tube(0.06, 0.6)].map(fit)), posts = join([-1, 1].map((s) => place(new THREE.CylinderGeometry(0.13, 0.17, 6.1, 10), s * a.w, 3.05, 0)));
    const b = join(bulbs.map((x) => { const c = x.clone(), m = c.boundingSphere || (c.computeBoundingSphere(), c.boundingSphere); c.translate(m.center.x * (a.w - 1), 0, 0); return c; }));
    for (const [geo, mat, sh] of [[tubes, steel, true], [posts, steel, true], [b, glow, false]]) { const m = new THREE.Mesh(geo, mat); m.castShadow = sh; g.add(m); } out.add(g);
  }
  return { group: out, posts: items.flatMap((a) => [-1, 1].map((s) => ({ x: a.x + s * Math.cos(a.h) * a.w, z: a.z - s * Math.sin(a.h) * a.w }))) };
}

/** Cut-out railings along every drop, one strip. */
const railing = once(() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 12); x.fillRect(0, 104, 256, 7); for (let i = 0; i < 16; i++) x.fillRect(i * 16, 8, 3, 100); x.fillRect(0, 0, 10, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(0.5, 1); t.anisotropy = 8; return std({ color: 0x24403c, alphaMap: t, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.4 });
});
export function buildRailings(rails) {
  const pos = [], nor = [], uv = [], y0 = Config.curb, y1 = y0 + 1.1;
  for (const l of rails) { const p = pairs(l); let u = 0; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.02) continue; const n = [(b[1] - a[1]) / len, 0, -(b[0] - a[0]) / len]; for (const [q, y, s, t] of [[a, y0, u, 0], [a, y1, u, 1], [b, y1, u + len, 1], [a, y0, u, 0], [b, y1, u + len, 1], [b, y0, u + len, 0]]) { pos.push(q[0], y, q[1]); nor.push(...n); uv.push(s, t); } u += len; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, railing()); m.castShadow = true; m.receiveShadow = true; return m;
}

/** Show each cell's instances only inside their distance band. */
export function cullProps(meshes, x, z) { for (const m of meshes) { const d = Math.hypot(m.userData.cx - x, m.userData.cz - z); m.visible = d >= m.userData.near - 1e-3 && d < m.userData.far + (m.userData.near ? 0 : 0); } }
