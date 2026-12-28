/* Draws the scratch-off tickets, the CEO, and fills in the estate statement. */
import * as THREE from 'three';
import { Config } from './config.js';
import { money } from './hud.js';
import { box, canvas, paint, put } from './rides-view.js';

const SHOW = 420, MAX = 40, GOLD = new THREE.Color(2.4, 1.8, 0.5);
const face = () => canvas(256, 128, (c) => {
  c.fillStyle = '#ffd45a'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#c98a12'; for (let i = -1; i < 7; i += 1) { c.beginPath(); c.moveTo(i * 44, 0); c.lineTo(i * 44 + 20, 0); c.lineTo(i * 44 + 54, 128); c.lineTo(i * 44 + 34, 128); c.fill(); }
  c.fillStyle = '#17120f'; c.fillRect(14, 30, 228, 68); c.fillStyle = '#ffd45a'; c.font = '900 42px Helvetica,Arial,sans-serif'; c.textAlign = 'center'; c.fillText('LOTTO $$$', 128, 79, 214); });

export class TicketView {
  constructor(list) {
    this.list = list; this.group = new THREE.Group(); const make = (g, m) => { const q = new THREE.InstancedMesh(g, m, MAX); q.frustumCulled = false; q.count = 0; this.group.add(q); return q; };
    this.body = make(box(2.6, 1.3, 0.14), face()); this.ring = make(new THREE.RingGeometry(1.7, 2.2, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.4, depthWrite: false }));
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(1, 1, 1); this.up = new THREE.Vector3(0, 1, 0);
  }
  update(time, x, z) {
    let n = 0; for (const b of this.list) {
      if (n >= MAX || b.out > 0 || Math.abs(b.x - x) > SHOW || Math.abs(b.z - z) > SHOW) continue; this.q.setFromAxisAngle(this.up, time * 1.8 + b.x); this.body.setMatrixAt(n, this.m.compose(this.p.set(b.x, 1.6 + Math.sin(time * 2.4 + b.z) * 0.2, b.z), this.q, this.s)); this.ring.setMatrixAt(n, this.m.compose(this.p.set(b.x, Config.curb + 0.02, b.z), this.q, this.s)); n += 1; }
    for (const q of [this.body, this.ring]) { q.count = n; q.instanceMatrix.needsUpdate = true; }
  }
}

export class CeoView {
  constructor(query) {
    this.query = query; const g = this.group = new THREE.Group(), man = this.man = new THREE.Group(), black = paint('#0b0b0d'), white = paint('#f4f1e8'), skin = paint('#e6b893'), gold = paint('#ffd45a', { metalness: 0.5, roughness: 0.3 }), cyl = (r, R, h, m, y) => put(man, new THREE.CylinderGeometry(r, R, h, 20), m, 0, y, 0);
    cyl(0.2, 0.3, 0.8, black, 1.2); cyl(0.29, 0.3, 0.14, gold, 0.86); put(man, box(0.16, 0.4, 0.04), white, 0, 1.38, 0.23); put(man, box(0.2, 0.08, 0.06), gold, 0, 1.58, 0.22); put(man, new THREE.SphereGeometry(0.18, 16, 12), skin, 0, 1.78, 0); put(man, box(0.24, 0.06, 0.06), white, 0, 1.72, 0.17); cyl(0.17, 0.18, 0.36, black, 2.08); cyl(0.31, 0.31, 0.03, black, 1.91);
    this.legs = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.11, 0.84, 0); put(p, box(0.17, 0.8, 0.2), black, 0, -0.4, 0); man.add(p); return p; }); const arm = put(man, box(0.11, 0.5, 0.13), black, 0.32, 1.5, 0.08); arm.rotation.x = -2.2; put(man, box(0.05, 0.16, 0.09), paint('#2c2c34'), 0.24, 1.78, 0.08);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 60, 14, 1, true).translate(0, 32, 0), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); g.add(man, this.beam); this.shown = false;
  }
  update(ceo) {
    const w = ceo.at; this.man.visible = this.beam.visible = !!w; if (!w) return; const up = ceo.fly > 0, t = Config.ceo.fly - ceo.fly, sw = up ? 0.9 : Math.sin(w.step) * 0.55; this.group.position.set(w.x, this.query.groundAt(w.x, w.z) + w.y, w.z); this.man.rotation.set(up ? t * 6.28 : 0, w.h, 0, 'YXZ'); this.beam.visible = !up; this.legs.forEach((l, i) => { l.rotation.x = i ? sw : -sw; });
  }
}

/** The estate statement as table rows. Plain text only. */
export function fillEstate(table, e) {
  const row = (name, v, kind = '') => { const tr = document.createElement('tr'), a = document.createElement('td'), b = document.createElement('td'); a.textContent = name; b.textContent = money(v); tr.className = kind; tr.append(a, b); return tr; }, B = e.books;
  table.replaceChildren(row('Rent paid', -B.rent, 'sub'), row('Repairs paid by you', -B.repairs, 'sub'), ...(B.premiums || B.covered ? [row('Insurance premiums', -B.premiums, 'sub'), row('Repairs insurance paid', B.covered, 'sub')] : []), row('Scratch-offs, all told', B.tickets, 'sub'), row('Cash on hand', e.cash), row('Funeral expenses', -e.funeral), ...e.items.map(([n, v]) => row(n, -v, 'sub')), row('Final balance', e.final, 'total'));
}
