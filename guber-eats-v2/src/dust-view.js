/* Draws dust.js: a film of dirt with the words wiped out of it. Shapes of cars change with the decade, so the panes are laid again when it does. */
import * as THREE from 'three';
import { LONG, PARKED } from './car-shapes.js';
import { COLS, ROWS, dustOf, pane, writtenOn } from './dust.js';
import { mulberry32 } from './util.js';

const W = 256, H = 112, WIDE = 1.02, SEEN = 60, PLAIN = { sedan: [[-1.45, 0.91], [-0.95, 1.38]], suv: [[-2.025, 1.03], [-1.525, 1.67]] }, OUT = 0.115, OUT_PLAIN = 0.155;
function sheet(decade) {
  const c = document.createElement('canvas'); c.width = COLS * W; c.height = ROWS * H; const g = c.getContext('2d'), rng = mulberry32(decade + 77); g.textAlign = 'center'; g.textBaseline = 'middle';
  dustOf(decade).forEach((t, i) => {
    g.save(); g.translate((i % COLS) * W, Math.floor(i / COLS) * H); g.beginPath(); g.rect(3, 3, W - 6, H - 6); g.clip(); const f = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.56); f.addColorStop(0, 'rgba(150,140,124,.6)'); f.addColorStop(0.7, 'rgba(150,140,124,.48)'); f.addColorStop(1, 'rgba(150,140,124,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const rows = t.split('/'), step = Math.min(50, 92 / rows.length); rows.forEach((r, k) => { let s = Math.min(54, step); do { g.font = `800 ${s}px "Marker Felt","Chalkboard SE","Comic Sans MS",cursive`; s -= 2; } while (g.measureText(r).width > W - 44 && s > 12); g.save(); g.translate(W / 2 + (rng() - 0.5) * 16, H / 2 + (k - (rows.length - 1) / 2) * step); g.rotate((rng() - 0.5) * 0.14); g.fillText(r, 0, 0); g.restore(); }); g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export class DustView {
  constructor() { this.sets = []; this.decade = null; this.mat = new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }
  setEra(decade) { if (decade === this.decade) return; this.mat.map?.dispose(); this.decade = decade; this.mat.map = sheet(decade); this.mat.needsUpdate = true; for (const s of this.sets) { s.mesh.geometry.dispose(); s.mesh.geometry = this.lay(s.cars); } }
  /** cars: {x, z, h, slot}. Gives the mesh, or null when they are all clean. */
  build(cars) { const dirty = cars.filter((c) => writtenOn(c.x, c.z) !== null); if (!dirty.length) return null; const mesh = new THREE.Mesh(this.lay(dirty), this.mat); this.sets.push({ cars: dirty, mesh }); return mesh; }
  lay(cars) {
    const pos = [], nor = [], uv = [], dec = this.decade ?? 2010;
    for (const c of cars) {
      const slot = c.slot || (c.suv ? 'suv' : 'sedan'); if (slot === 'truck') continue; const shape = PARKED[slot]?.[dec], g = shape ? shape.glass : PLAIN[LONG.has(slot) ? 'suv' : 'sedan'], p = pane(g[0], g[1], shape ? OUT : OUT_PLAIN), t = writtenOn(c.x, c.z), s = Math.sin(c.h), k = Math.cos(c.h), tall = Math.min(p.tall * 0.86, WIDE * 0.6), u = t % COLS, v = Math.floor(t / COLS);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const px = -a * WIDE / 2, pz = p.z + p.uz * b * tall / 2; pos.push(c.x + px * k + pz * s, p.y + p.uy * b * tall / 2, c.z - px * s + pz * k); nor.push(-p.uy * s, p.uz, -p.uy * k); uv.push((u + 0.01 + (a + 1) * 0.49) / COLS, 1 - (v + 0.01 + (1 - b) * 0.49) / ROWS); }
    }
    const g = new THREE.BufferGeometry(); for (const [n, a, i] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, i)); g.computeBoundingSphere(); return g;
  }
  update(x, z) { for (const { mesh } of this.sets) { const { center: c, radius } = mesh.geometry.boundingSphere; mesh.visible = Math.hypot(c.x - x, c.z - z) < radius + SEEN; } }
}
