/* What gentrification looks like: the old building drops into its own dust and a dazzle tower climbs out. Also draws the DOINKs. */
import * as THREE from 'three';
import { SKIN, facadeMaterial } from './facade.js';
import { Shell, footprintCentre } from './buildings.js';
import { amenityOf, edgeOf } from './amenities.js';
import { Config } from './config.js';
import { solidsToGeometry } from './locals-view.js';
import { towerSign } from './signs.js';
import { towerBanners } from './tower-banners.js';

const RISE = 1.7, FALL = 0.8, PUFFS = 420, DAZZLE = 9;
const tower = (s, b, h) => { s.prism(b.pts, 0, h, DAZZLE, b.seed); s.flat(b.pts, h - 0.5, SKIN.ROOF, b.seed); const c = footprintCentre(b.pts), w = Math.min(7, Math.max(2, (b.x1 - b.x0) * 0.25)); s.box(c[0], h - 0.5, c[1], w, 3.2, w * 0.8, 0.14, SKIN.METAL, b.seed); };

/** One building out of a tile, to fall on its own. Only the positions are copied: the rest is on the graphics card alone (slim.js), so the tile's own buffers are drawn from. */
export function fallingShape(g, from, n) {
  const old = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) old.setAttribute(k, k === 'position' ? new THREE.BufferAttribute(a.array.slice(), 3) : a);
  old.setDrawRange(from, n); old.boundingSphere = (g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)).clone(); return old;
}
/** Give the borrowed buffers back first: disposing of a shape also deletes every buffer it holds. */
export function letGo(old) { for (const k of Object.keys(old.attributes)) if (k !== 'position') old.deleteAttribute(k); old.dispose(); }

export class GentrifyView {
  constructor() {
    this.group = new THREE.Group(); this.mat = facadeMaterial(); this.home = new Map(); this.signs = new Map(); this.gone = new Set(); this.moving = []; this.tiles = new Map(); this.shapes = new Map(); this.toys = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
    const g = new THREE.BufferGeometry(); this.dust = { p: new Float32Array(PUFFS * 3).fill(-999), v: new Float32Array(PUFFS * 3), life: new Float32Array(PUFFS), size: new Float32Array(PUFFS).fill(1), next: 0 }; g.setAttribute('position', new THREE.BufferAttribute(this.dust.p, 3)); g.setAttribute('aLife', new THREE.BufferAttribute(this.dust.life, 1)); g.setAttribute('aSize', new THREE.BufferAttribute(this.dust.size, 1));
    this.puffs = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 800 } }, vertexShader: 'attribute float aLife, aSize; uniform float uH; varying float vL; void main() { vL = aLife; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = min(uH * .55, uH * aSize * (3.2 + 5. * (1. - aLife)) / max(1., -m.z)); }', fragmentShader: 'varying float vL; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .1, d) * smoothstep(0., .5, vL) * .5; if (a < .01) discard; gl_FragColor = vec4(vec3(.42, .33, .31), a); }' })); this.puffs.frustumCulled = false; this.group.add(this.puffs);
  }
  /** m: one of the city's building tiles, which knows which vertices belong to which building. */
  add(m) { for (const [id, r] of m.userData.ranges) this.home.set(id, { m, r }); }
  addSigns(m) { for (const [id, r] of m.userData.ranges) { if (this.gone.has(id)) this.wipe({ m, r }); else this.signs.set(id, [...(this.signs.get(id) || []), { m, r }]); } } // a sign can arrive after its building fell
  /** A tile that was rebuilt from the map has its old houses back: take the replaced ones out again. */
  rewipe(m) { for (const [id, r] of m.userData.ranges) if (this.gone.has(id)) this.wipe({ m, r }); }
  /** Every triangle collapses to one point: gone, without rebuilding the mesh. */
  wipe({ m, r: [from, n] }) { const p = m.geometry.attributes.position; if (!p) return; /* undressed: rewipe comes later */ p.array.fill(0, from * 3, (from + n) * 3); p.addUpdateRange(from * 3, n * 3); p.needsUpdate = true; }
  replace(b, h) {
    this.gone.add(b.id);
    for (const sign of this.signs.get(b.id) || []) this.wipe(sign);
    const { m, r: [from, n] } = this.home.get(b.id), g = m.geometry, old = fallingShape(g, from, n);
    this.wipe({ m, r: [from, n] });
    const gone = new THREE.Mesh(old, this.mat), s = new Shell(); gone.castShadow = gone.receiveShadow = true; tower(s, b, h); const up = s.mesh(this.mat); up.scale.y = 0.001; this.group.add(gone, up); this.moving.push({ b, h, gone, up, tile: m, worn: g, t: 0 }); this.burst(b);
  }
  /** Towers of a saved run, already finished: [[building, height]]. No dust, and one new mesh per tile however many there are. */
  stand(list) {
    const tiles = new Map(); for (const [b, h] of list) { this.gone.add(b.id); for (const sign of this.signs.get(b.id) || []) this.wipe(sign); const home = this.home.get(b.id); this.wipe(home); if (!tiles.has(home.m)) tiles.set(home.m, []); tiles.get(home.m).push([b, h]); }
    for (const [tile, towers] of tiles) this.keep(tile, towers);
  }
  keep(tile, towers) { const t = this.tiles.get(tile) || { s: new Shell(), mesh: null }; for (const [b, h] of towers) { tower(t.s, b, h); this.group.add(towerSign(b, h)); const cloth = towerBanners(b, h, this.gap); if (cloth) this.group.add(cloth); this.amenity(b, h); } if (t.mesh) { this.group.remove(t.mesh); t.mesh.geometry.dispose(); } t.mesh = t.s.mesh(this.mat); this.group.add(t.mesh); this.tiles.set(tile, t); }
  /** What the tenants pay extra for, on the roof where the street can see it. */
  amenity(b, h) { const e = edgeOf(b, this.gap); if (!e) return; const k = amenityOf(b); if (!this.shapes.has(k.id)) this.shapes.set(k.id, solidsToGeometry(k.make())); const m = new THREE.Mesh(this.shapes.get(k.id), this.toys); m.position.set(e.x, h - 0.5, e.z); m.rotation.y = e.h; m.scale.setScalar(Math.max(1, Math.min(1.8, h / 30, e.L / 7))); m.castShadow = true; this.group.add(m); }
  /** Smoke at one place. */
  puff(x, y, z, count, spread, size = 0.3) { const D = this.dust; for (let i = 0; i < count; i++) { const k = D.next = (D.next + 1) % PUFFS, r = () => (Math.random() - 0.5) * spread; D.p.set([x + r(), y + r() * 0.5, z + r()], k * 3); D.v.set([r() * 1.6, 0.6 + Math.random() * 1.6, r() * 1.6], k * 3); D.life[k] = 1; D.size[k] = size; } }
  burst(b) { const D = this.dust; for (let i = 0; i < 46; i++) { const k = D.next = (D.next + 1) % PUFFS, a = b.pts[i % b.pts.length], c = b.pts[(i + 1) % b.pts.length], t = Math.random(), q = Math.random() * 6.283; D.p.set([a[0] + (c[0] - a[0]) * t, 0.5 + Math.random() * 5, a[1] + (c[1] - a[1]) * t], k * 3); D.v.set([Math.cos(q) * 3.4, 1.5 + Math.random() * 3.4, Math.sin(q) * 3.4], k * 3); D.life[k] = 1; D.size[k] = 1; } }
  update(dt, height) {
    const D = this.dust; this.puffs.material.uniforms.uH.value = height; if (D.life.some((l) => l > 0)) { for (let i = 0; i < PUFFS; i++) { if (D.life[i] <= 0) continue; D.life[i] = Math.max(0, D.life[i] - dt / 1.9); for (let k = 0; k < 3; k++) { D.p[i * 3 + k] += D.v[i * 3 + k] * dt; D.v[i * 3 + k] *= 1 - 1.3 * dt; } } this.puffs.geometry.attributes.position.needsUpdate = this.puffs.geometry.attributes.aLife.needsUpdate = this.puffs.geometry.attributes.aSize.needsUpdate = true; this.puffs.visible = true; } else this.puffs.visible = false;
    for (const o of this.moving) { o.t += dt; const f = Math.min(1, o.t / FALL), u = Math.min(1, Math.max(0, o.t - 0.25) / RISE), e = 1 - (1 - u) ** 3; o.gone.position.y = -(o.b.h + 6) * f * f; o.gone.visible = f < 1 && o.tile.geometry === o.worn; o.up.scale.y = Math.max(0.001, e * (1 + 0.05 * Math.sin(u * 9) * (1 - u))); if (u >= 1) this.settle(o); }
    this.moving = this.moving.filter((o) => !o.settled);
  }
  /** A finished tower joins one mesh per tile, so a whole gentrified city stays cheap to draw. */
  settle(o) { o.settled = true; this.group.remove(o.gone, o.up); letGo(o.gone.geometry); o.up.geometry.dispose(); this.keep(o.tile, [[o.b, o.h]]); }
}

function paperTexture() { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#ece6d6'; g.fillRect(0, 0, 64, 256); g.strokeStyle = 'rgba(120,100,70,.4)'; g.lineWidth = 3; for (let y = -64; y < 320; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 26); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
export class DoinkView {
  constructor(list) {
    const H = Config.doink.height, CAP = 260, std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o }), lift = (g, y) => g.translate(0, y, 0); this.list = list; this.group = new THREE.Group();
    const smoke = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 } }, vertexShader: 'uniform float uT; varying vec2 vU; void main() { vU = uv; vec4 p = instanceMatrix * vec4(position, 1.); float k = uv.y * uv.y; p.x += sin(uT * .9 + uv.y * 5. + p.x) * 2.2 * k + k * 5.; p.z += cos(uT * .7 + uv.y * 4. + p.z) * 1.6 * k; gl_Position = projectionMatrix * modelViewMatrix * p; }', fragmentShader: 'uniform float uT; varying vec2 vU; void main() { float a = pow(max(1. - vU.y, 0.), 1.4) * (.45 + .3 * sin(vU.y * 19. - uT * 3.2 + vU.x * 6.283)) * .42; gl_FragColor = vec4(vec3(.72, .66, .74), a); }' });
    this.parts = [[lift(new THREE.CylinderGeometry(1.5, 0.9, H, 20, 1, true), H / 2 + 1.8), std({ map: paperTexture() }), 'any'], [lift(new THREE.CylinderGeometry(0.92, 0.92, 2.2, 20), 1.1), std({ color: 0xc9a46a }), 'any'], [lift(new THREE.CylinderGeometry(1.56, 1.5, 0.9, 20), H + 2.2), std({ color: 0x5a5852 }), 'any'], [lift(new THREE.SphereGeometry(1.4, 16, 8).scale(1, 0.45, 1), H + 2.7), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 2.4, 0.5) }), 'lit'], [lift(new THREE.CylinderGeometry(3.4, 0.9, 34, 14, 12, true), H + 19), smoke, 'lit']].map(([g, m, when]) => { const q = new THREE.InstancedMesh(g, m, CAP); q.count = 0; this.cap = CAP; q.castShadow = when === 'any'; q.frustumCulled = false; q.userData.when = when; this.group.add(q); return q; }); this.smoke = smoke; this.key = '';
  }
  /** lit: the stash is full, so every DOINK that is not burnt down glows and smokes. */
  update(time, ready) {
    this.smoke.uniforms.uT.value = time; const key = (ready ? 'lit' : 'cold') + this.list.map((d) => (d.out > 0 && !d.holds ? 0 : 1)).join(''); if (key === this.key) return; this.key = key; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3();
    const shown = this.list.slice(0, this.cap); for (const m of this.parts) { m.count = shown.length; shown.forEach((d, i) => { const whole = d.out <= 0 || d.holds, s = m.userData.when === 'lit' ? (whole && ready ? 1 : 0) : 1; q.setFromEuler(new THREE.Euler(Math.sin(d.lean) * 0.1, d.lean, Math.cos(d.lean) * 0.1)); M.compose(p.set(d.x, Config.curb, d.z), q, new THREE.Vector3(s || 1e-4, whole ? s || 1e-4 : (s || 1e-4) * 0.35, s || 1e-4)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; }
  }
}
