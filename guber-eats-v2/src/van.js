/* The band van, carried over from Guber Eats v1 (`buildVan` in ../guber-eats/index.html), with PBR paint so it takes the sunset. */
import * as THREE from 'three';

function sprayText(g, text, cx, cy, size, rng, outline) {
  g.save(); g.font = `900 ${size}px "Marker Felt","Chalkboard SE","Comic Sans MS",-apple-system,Helvetica,Arial,sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle';
  const widths = [...text].map(ch => g.measureText(ch).width * 0.98), total = widths.reduce((a, b) => a + b, 0); let x = cx - total / 2; g.rotate(-0.025);
  [...text].forEach((ch, i) => {
    const jy = (rng() - 0.5) * size * 0.1, jr = (rng() - 0.5) * 0.12; g.save(); g.translate(x + widths[i] / 2, cy + jy); g.rotate(jr);
    if (outline) { g.lineWidth = size * 0.17; g.lineJoin = 'round'; g.strokeStyle = outline; g.textAlign = 'center'; g.strokeText(ch, 0, 0); }
    g.shadowColor = 'rgba(240,236,224,.9)'; g.shadowBlur = size * 0.09; g.fillStyle = '#efece0'; g.textAlign = 'center'; g.fillText(ch, 0, 0); g.shadowBlur = 0; g.restore();
    if (rng() < 0.45) { const dx = x + widths[i] * (0.25 + rng() * 0.5), dy = cy + size * 0.32, len = size * (0.15 + rng() * 0.45); g.fillStyle = '#efece0'; g.fillRect(dx, dy, size * 0.035, len); g.beginPath(); g.arc(dx + size * 0.0175, dy + len, size * 0.03, 0, 7); g.fill(); } // drip
    x += widths[i];
  });
  g.restore();
}
function plateCanvas(text = 'LKEHRSE') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#e6e2cc'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2a2a30'; g.lineWidth = 6; g.strokeRect(5, 5, 246, 118);
  g.fillStyle = '#16161a'; g.font = '900 56px "Courier New",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 66, 226); /* maxWidth: 7 Courier glyphs at 66px (277px) overran the 256px plate and clipped the L and E */ return c;
}
/* Profiles are [x, y] in the design frame: x 55..505 is nose to tail, y 89..256 is roof to sill. `flat` is where the roof levels out
   (0..1 from the nose), `arch` the wheel-arch radius there, `rackZ` the roof rack's centre. `body` is the paint below the belt line. */
const VAN_TIERS = {
  struggle: { body: '#cdc4a6', stripe: '#17171a', sill: '#4a4538', glass: '#1a2028', trim: '#8a867a', rack: '#cfc9b8', wr: 0.5, lenK: 0.97, hgtK: 1.06, flat: 0.25, arch: 52, rackZ: -0.5, hub: 'plain',
    profile: [[55, 256], [55, 192], [58, 184], [63, 182], [112, 172], [152, 100], [158, 90], [168, 89], [497, 89], [505, 97], [505, 256]] },
  middle: { body: '#9fb4c6', stripe: '#243b55', sill: '#2c3a47', glass: '#26323f', trim: '#c3c8cf', rack: '#c3c8cf', wr: 0.44, lenK: 0.96, hgtK: 0.94, flat: 0.37, arch: 46, rackZ: -0.7, hub: 'bolts',
    profile: [[55, 256], [55, 206], [58, 198], [68, 192], [124, 178], [140, 135], [160, 108], [196, 94], [206, 91], [220, 90], [462, 90], [485, 98], [500, 118], [505, 136], [505, 256]] },
  nepo: { body: '#e8eaee', stripe: '#17171a', sill: '#8f949c', glass: '#12161c', trim: '#c9ccd2', rack: '#c9ccd2', wr: 0.49, lenK: 1.04, hgtK: 0.92, flat: 0.43, arch: 50, rackZ: -0.8, hub: 'star',
    profile: [[55, 256], [55, 204], [58, 196], [70, 188], [140, 170], [160, 142], [190, 114], [220, 98], [235, 93], [250, 92], [452, 92], [480, 97], [498, 115], [505, 142], [505, 256]] },
};
const VAN_SANS = 'Inter,-apple-system,Helvetica,Arial,sans-serif';
/* Dazzle stripes, three sections whose slant flips: [section x, width, slant, [[offset, width, isAccent]...]], design frame. */
const VAN_STRIPES = [[55, 140, 70, [[-40, 16, 0], [10, 26, 0], [70, 12, 1], [110, 22, 0]]], [195, 180, -70, [[30, 14, 1], [80, 28, 0], [140, 12, 0], [190, 20, 1]]], [375, 130, 70, [[-30, 20, 0], [30, 12, 1], [80, 26, 0]]]];
const VAN_BELT = 174; // design-frame y of the accent belt line; stripes are cream above it and the tier's dark below it

function vanFlankCanvas(T, id, dec, S, rng, frontLeft) {
  const W = 1024, H = Math.round(W * S.hgt / S.len), sx = W / 450, sy = H / 167, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const X = (x) => frontLeft ? (x - 55) * sx : W - (x - 55) * sx, Y = (y) => (y - 89) * sy;
  const poly = (pts, fill, stroke, lw) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw * sx; g.stroke(); } };
  const rect = (x, y, w, h, fill) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill);
  const stripes = (y0, y1, base) => VAN_STRIPES.forEach(([x0, w, slant, list]) => {
    g.save(); g.beginPath(); [[x0, y0], [x0 + w, y0], [x0 + w, y1], [x0, y1]].forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath(); g.clip();
    list.forEach(([lx, sw, acc]) => poly([[x0 + lx, 89], [x0 + lx + sw, 89], [x0 + lx + sw + slant, 256], [x0 + lx + slant, 256]], acc ? dec.accent : base)); g.restore();
  });
  const label = (text, cx, cy, size, fill, stroke, sw, sp, weight) => {
    g.save(); g.font = `${weight} ${size * sx}px ${VAN_SANS}`; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round';
    const ws = [...text].map(ch => g.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + sp * sx * (ws.length - 1), x0 = X(cx) - total / 2;
    for (const pass of stroke ? [0, 1] : [1]) { let x = x0; [...text].forEach((ch, i) => { if (pass === 0) { g.strokeStyle = stroke; g.lineWidth = sw * sx; g.strokeText(ch, x, Y(cy)); } else { g.fillStyle = fill; g.fillText(ch, x, Y(cy)); } x += ws[i] + sp * sx; }); }
    g.restore();
  };
  rect(55, 89, 450, 167, T.body); rect(55, 89, 450, VAN_BELT - 89, '#17171a');
  stripes(89, VAN_BELT, '#efece0'); stripes(VAN_BELT, 256, T.stripe); rect(55, VAN_BELT, 450, 8, dec.accent);
  rect(55, 246, 450, 10, T.sill);
  if (id === 'struggle') {
    poly([[122, 166], [152, 108], [192, 108], [192, 166]], T.glass, T.trim, 2.5); poly([[122, 166], [152, 108], [192, 108], [192, 132], [134, 132]], '#07080a'); // cab window, rolled part way down
    rect(200, 100, 2, 150, 'rgba(0,0,0,.35)'); rect(318, 192, 4, 44, 'rgba(138,74,36,.4)'); rect(440, 186, 3, 30, 'rgba(138,74,36,.35)'); rect(55, 226, 450, 30, 'rgba(120,112,95,.3)');
    for (let i = 0; i < 26; i++) rect(55 + rng() * 440, 180 + rng() * 60, 3 + rng() * 14, 1 + rng() * 2, `rgba(${rng() < 0.5 ? '30,28,24' : '240,236,220'},${0.06 + rng() * 0.12})`); // scuffs
  } else if (id === 'middle') {
    poly([[138, 172], [176, 112], [184, 104], [198, 102], [320, 102], [320, 168], [138, 168]], T.glass, T.trim, 2.5);
    poly([[332, 102], [448, 102], [466, 105], [480, 120], [488, 150], [488, 168], [332, 168]], T.glass, T.trim, 2.5); rect(326, 100, 2, 150, 'rgba(0,0,0,.3)');
  } else {
    poly([[150, 166], [186, 120], [196, 108], [210, 103], [226, 102], [446, 102], [466, 105], [480, 120], [488, 152], [488, 166]], T.glass, T.trim, 2); rect(258, 102, 4, 64, '#17171a'); rect(378, 102, 4, 64, '#17171a');
  }
  for (const ax of [55 + 0.18 * 450, 55 + 0.82 * 450]) { g.fillStyle = '#050506'; g.beginPath(); g.arc(X(ax), Y(256), T.arch * sx, Math.PI, 0); g.fill(); } // arches
  if (id === 'struggle') { sprayText(g, 'lakehorse', X(350), Y(154), 56 * sx, rng, '#17171a'); label('GUBER EATS', 277, 232, 24, '#17171a', T.body, 5, 3, 900); }
  else if (id === 'middle') { label(dec.name || 'lakehorse', 410, 143, 29, '#f4f5f7', null, 0, 1.5, 800); rect(352, 151, 116, 2.5, dec.accent); label('GUBER EATS', 282, 230, 24, '#17171a', T.body, 5, 3, 900); }
  else { label('lakehorse', 280, 218, 35, '#17171a', '#f4f5f7', 7, 1.5, 800); rect(198, 225, 164, 2.5, dec.accent); label('GUBER EATS', 280, 238, 14, '#17171a', '#f4f5f7', 4, 2, 900); }
  return c;
}
/* The nose and tail faces: tier paint, a grille at the front, a dark window and door seam at the back above the belt line. */
function vanEndFaceV(T, back) { const p = T.profile, n = p.length; return (256 - (back ? p[n - 2][1] : p[1][1])) / 167; }
function vanEndCanvas(T, dec, S, back) {
  const faceV = vanEndFaceV(T, back), W = 256, H = Math.max(32, Math.round(W * faceV * S.hgt / S.wid)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = T.body; g.fillRect(0, 0, W, H);
  if (back) {
    const belt = H * (1 - Math.min(1, 0.49 / faceV));
    if (belt > 8) { g.fillStyle = '#17171a'; g.fillRect(0, 0, W, belt); g.fillStyle = dec.accent; g.fillRect(0, belt, W, Math.max(4, H * 0.05)); g.fillStyle = '#08090c'; for (const x of [18, W / 2 + 8]) { g.beginPath(); g.roundRect(x, 14, W / 2 - 26, Math.max(8, belt - 34), 9); g.fill(); g.strokeStyle = '#33343a'; g.lineWidth = 3; g.stroke(); const s = g.createLinearGradient(x, 14, x + 60, belt); s.addColorStop(0, 'rgba(190,170,190,.30)'); s.addColorStop(.5, 'rgba(190,170,190,.04)'); g.fillStyle = s; g.fill(); g.fillStyle = '#08090c'; }
      g.fillStyle = '#55534c'; for (const y of [belt * .25, belt * .8, H * .74]) { g.fillRect(3, y, 9, 15); g.fillRect(W - 12, y, 9, 15); } g.fillStyle = '#26262b'; g.fillRect(W / 2 + 12, belt + 22, 30, 8);
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${i % 3 ? '60,44,30' : '20,18,18'},${.03 + (i % 7) * .012})`; g.fillRect((i * 53) % W, H * (.62 + ((i * 29) % 38) / 100), 5 + (i * 13) % 34, 2 + i % 4); } }
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(W / 2 - 2, 0, 4, H);
  } else { g.fillStyle = '#17171a'; g.fillRect(24, H * 0.42, W - 48, H * 0.2); g.fillStyle = T.trim; for (let i = 0; i < 7; i++) g.fillRect(30 + i * 30, H * 0.46, 14, H * 0.12); }
  g.fillStyle = T.sill; g.fillRect(0, H * 0.88, W, H * 0.12); return c;
}
function hubCanvas(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); const disc = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  if (kind === 'plain') { disc(62, '#8a867a'); g.strokeStyle = '#5a574d'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); disc(14, '#26262b'); }
  else if (kind === 'bolts') { disc(62, '#c3c8cf'); g.strokeStyle = '#8f969e'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke(); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.fillStyle = '#0b0b0d'; g.beginPath(); g.arc(Math.cos(a) * 28, Math.sin(a) * 28, 6, 0, 7); g.fill(); } disc(10, '#0b0b0d'); }
  else { disc(62, '#0b0b0d'); disc(56, '#b8bcc4'); g.strokeStyle = '#0b0b0d'; g.lineWidth = 11; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); g.stroke(); } disc(14, '#0b0b0d'); }
  return c;
}
/* Side profile to world metres (z forward, y up from the sill), and the two geometries built from it. */
function vanProfilePoints(T, S, y0) { return T.profile.map(([x, y]) => [S.len * (0.5 - (x - 55) / 450), y0 + (256 - y) / 167 * S.hgt]); }
function vanBodyGeometry(T, S, y0) {
  const sh = new THREE.Shape(); vanProfilePoints(T, S, y0).forEach(([z, y], i) => i ? sh.lineTo(-z, y) : sh.moveTo(-z, y));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: S.wid, bevelEnabled: false }); geo.rotateY(Math.PI / 2); geo.translate(-S.wid / 2, 0, 0); return geo; // shape x is -z, so the quarter turn lands the nose on +z
}
function vanFlankGeometry(T, S, y0, side) {
  const sh = new THREE.Shape(); vanProfilePoints(T, S, y0).forEach(([z, y], i) => i ? sh.lineTo(z, y) : sh.moveTo(z, y));
  const geo = new THREE.ShapeGeometry(sh), p = geo.attributes.position, n = p.count, uv = new Float32Array(n * 2), nr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const z = p.getX(i), y = p.getY(i); p.setXYZ(i, side * (S.wid / 2 + 0.006), y, z); uv[i * 2] = side > 0 ? (S.len / 2 - z) / S.len : (z + S.len / 2) / S.len; uv[i * 2 + 1] = (y - y0) / S.hgt; nr[i * 3] = side; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); p.needsUpdate = true; return geo;
}
/* Roof speakers: cones that thump and rings that spread to the music. `update(level 0..1, seconds)` is the only thing the game calls.
   Struggle: two taped-up cabinets on the rack. Middle: a plain speaker bar. Nepo: a gold-trimmed pod with chrome-ringed cones. */
function buildVanSpeakers(T, id, dec, roofY, rackZ, own, parent) {
  const cones = [], rings = [], accent = new THREE.Color(dec.accent).multiplyScalar(0.55);
  const mat = (color) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.3 }); own.push(m); return m; }, box = (w, h, d, m, x, y, z) => { const geo = new THREE.BoxGeometry(w, h, d); own.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
  const ringGeo = new THREE.RingGeometry(0.9, 1.0, 40); ringGeo.rotateY(Math.PI / 2); own.push(ringGeo);
  const cone = (side, x, y, z, r, rim, core) => {
    const grp = new THREE.Group(); grp.position.set(side * x, y, z); const cg = new THREE.CylinderGeometry(r, r, 0.06, 18); cg.rotateZ(Math.PI / 2); own.push(cg);
    grp.add(new THREE.Mesh(cg, mat(0x0b0b0d))); const rg = new THREE.CylinderGeometry(r * 0.42, r * 0.42, 0.08, 14); rg.rotateZ(Math.PI / 2); own.push(rg); grp.add(new THREE.Mesh(rg, core));
    if (rim) { const tg = new THREE.TorusGeometry(r, r * 0.16, 8, 22); tg.rotateY(Math.PI / 2); own.push(tg); grp.add(new THREE.Mesh(tg, rim)); }
    parent.add(grp); cones.push(grp);
    for (const off of [0, 0.5]) { const m = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); own.push(m); const ring = new THREE.Mesh(ringGeo, m); ring.position.copy(grp.position); ring.position.x += side * 0.05; parent.add(ring); rings.push({ ring, m, off, r: r * 2.2 }); }
  };
  const dark = mat(0x2a2a2e), light = mat(T.rack), chrome = mat(0xc9ccd2), gold = mat(0xc9a24b), accentM = new THREE.MeshBasicMaterial({ color: dec.accent }); own.push(accentM);
  if (id === 'struggle') {
    for (const sx of [-1, 1]) { box(0.7, 0.6, 0.5, dark, sx * 0.4, roofY + 0.45, rackZ - 0.5); box(0.72, 0.07, 0.52, mat(0x9a9a96), sx * 0.4, roofY + 0.5, rackZ - 0.5); cone(sx, 0.755, roofY + 0.36, rackZ - 0.5, 0.19, null, light); }
  } else if (id === 'middle') {
    box(0.42, 0.24, 1.25, mat(0x17171a), 0, roofY + 0.26, rackZ - 0.4);
    for (const sx of [-1, 1]) for (const dz of [-0.3, 0.3]) cone(sx, 0.225, roofY + 0.26, rackZ - 0.4 + dz, 0.095, null, light);
  } else {
    box(0.46, 0.3, 1.45, mat(0x12161c), 0, roofY + 0.28, rackZ - 0.4); box(0.48, 0.04, 1.47, gold, 0, roofY + 0.15, rackZ - 0.4);
    for (const sx of [-1, 1]) for (const dz of [-0.36, 0.36]) cone(sx, 0.235, roofY + 0.28, rackZ - 0.4 + dz, 0.115, chrome, accentM);
  }
  return { update(level, t) {
    const s = 1 + 0.24 * level; cones.forEach(c => c.scale.set(1 + 0.7 * level, s, s));
    rings.forEach(({ ring, m, off, r }) => { const ph = (t * (0.9 + level * 1.1) + off) % 1; ring.scale.set(1, r * (0.4 + ph * 1.8), r * (0.4 + ph * 1.8)); m.opacity = Math.pow(1 - ph, 1.5) * (0.08 + 0.92 * level) * 0.8; });
  } };
}
export function buildVan(dec, rng, tierId) {
  const id = VAN_TIERS[tierId] ? tierId : 'middle', T = VAN_TIERS[id], g = new THREE.Group(), own = [], tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; own.push(t); return t; };
  const era = dec.year < 1970 ? { len: 4.5, hgt: 1.55 } : dec.year < 2000 ? { len: 4.8, hgt: 1.7 } : { len: 5.0, hgt: 1.85 };
  const S = { len: era.len * T.lenK, wid: 2.0, hgt: era.hgt * T.hgtK, wr: T.wr, ch: 0, co: 0, cl: 0, fins: false }, y0 = 0.38;
  const mat = (opts) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.25, ...opts }); own.push(m); return m; }, geom = (geo) => { own.push(geo); return geo; };
  const wall = mat({ color: 0x17171a }), dark = mat({ color: 0x0b0b0d });
  g.add(new THREE.Mesh(geom(vanBodyGeometry(T, S, y0)), wall));
  for (const side of [1, -1]) g.add(new THREE.Mesh(geom(vanFlankGeometry(T, S, y0, side)), mat({ map: tex(vanFlankCanvas(T, id, dec, S, rng, side > 0)), side: THREE.DoubleSide })));
  for (const back of [false, true]) {
    const fh = vanEndFaceV(T, back) * S.hgt, m = new THREE.Mesh(geom(new THREE.PlaneGeometry(S.wid, fh)), mat({ map: tex(vanEndCanvas(T, dec, S, back)) }));
    m.position.set(0, y0 + fh / 2, (back ? -1 : 1) * (S.len / 2 + 0.006)); if (back) m.rotation.y = Math.PI; g.add(m);
  }
  const hubTex = tex(hubCanvas(T.hub)), hubMat = [mat({ color: 0x8a867a }), mat({ map: hubTex }), mat({ map: hubTex })], hubR = S.wr * 0.62;
  const wg = geom(new THREE.CylinderGeometry(S.wr, S.wr, 0.4, 14)); wg.rotateZ(Math.PI / 2); const hg = geom(new THREE.CylinderGeometry(hubR, hubR, 0.06, 20)); hg.rotateZ(Math.PI / 2); const wheels = [];
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const w = new THREE.Mesh(wg, dark); w.rotation.order = 'YXZ'; w.position.set(sx * (S.wid / 2 - 0.02), S.wr, sz * S.len * 0.32);
    const h = new THREE.Mesh(hg, hubMat); h.position.x = sx * 0.2; w.add(h); g.add(w); wheels.push(w); // first two are the front pair: steered in Game.render
  }
  if (dec.night) { // headlight pool on the road ahead
    const pc = document.createElement('canvas'); pc.width = pc.height = 64; const pg = pc.getContext('2d'), gr = pg.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,190,.5)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); pg.fillStyle = gr; pg.fillRect(0, 0, 64, 64);
    const pm = new THREE.MeshBasicMaterial({ map: tex(pc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), pgeo = new THREE.PlaneGeometry(11, 20); pgeo.rotateX(-Math.PI / 2); own.push(pm, pgeo);
    const pool = new THREE.Mesh(pgeo, pm); pool.position.set(0, 0.1, S.len / 2 + 8); g.add(pool);
  }
  const lg = geom(new THREE.BoxGeometry(0.4, 0.22, 0.08)), head = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0c0).multiplyScalar(4) }), tail = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2a2a).multiplyScalar(1.6) }); own.push(head, tail);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(lg, head); h.position.set(sx * S.wid * 0.34, y0 + 0.5, S.len / 2 + 0.02); g.add(h); const t = new THREE.Mesh(lg, tail); t.position.set(sx * S.wid * 0.34, y0 + 0.5, -S.len / 2 - 0.02); g.add(t); }
  const bumper = new THREE.Mesh(geom(new THREE.BoxGeometry(S.wid + 0.06, 0.17, 0.2)), mat({ color: 0x8d8b86, roughness: 0.35, metalness: 0.8 })); for (const e of [-1, 1]) { const b = bumper.clone(); b.position.set(0, y0 + 0.04, e * (S.len / 2 + 0.06)); g.add(b); }
  const plateT = tex(plateCanvas(dec.plate)), plateM = new THREE.MeshBasicMaterial({ map: plateT }), plateG = geom(new THREE.BoxGeometry(0.62, 0.31, 0.03)); own.push(plateM);
  for (const [pz, py] of [[S.len / 2 + 0.05, y0 + 0.3], [-S.len / 2 - 0.05, y0 + 0.3]]) { const p = new THREE.Mesh(plateG, plateM); p.position.set(0, py, pz); if (pz < 0) p.rotation.y = Math.PI; g.add(p); }
  const roofY = y0 + S.hgt * (256 - Math.min(...T.profile.map(p => p[1]))) / 167, rackM = mat({ color: T.rack });
  const rack = new THREE.Mesh(geom(new THREE.BoxGeometry(1.7, 0.08, 2.3)), rackM); rack.position.set(0, roofY + 0.08, T.rackZ); g.add(rack);
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 96; const sg = sc.getContext('2d'); sg.fillStyle = '#08080a'; sg.fillRect(0, 0, 256, 96); sg.fillStyle = dec.accent; sg.fillRect(0, 0, 256, 10); sg.fillRect(0, 86, 256, 10); sg.fillStyle = '#fff'; sg.font = '800 44px -apple-system,Helvetica,Arial,sans-serif'; sg.textAlign = 'center'; sg.fillText('GUBER', 128, 62);
  const sm = new THREE.MeshBasicMaterial({ map: tex(sc) }); own.push(sm); const sign = new THREE.Mesh(geom(new THREE.BoxGeometry(1.3, 0.45, 0.5)), sm); sign.position.set(0, roofY + 0.38, S.len * (0.5 - T.flat) - 0.4); g.add(sign);
  const pa = new THREE.Group(), speakers = buildVanSpeakers(T, id, dec, roofY, T.rackZ, own, pa); g.add(pa); // one group, so it can be put away
  const flames = new THREE.Group(), fm = new THREE.MeshBasicMaterial({ color: 0xffa530, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), fg = new THREE.ConeGeometry(0.28, 2.2, 8); fg.rotateX(-Math.PI / 2); own.push(fm, fg);
  for (const sx of [-1, 1]) { const f = new THREE.Mesh(fg, fm); f.position.set(sx * 0.5, S.wr + 0.3, -S.len / 2 - 1.1); flames.add(f); } flames.visible = false; g.add(flames);
  g.traverse(o => { if (o.isMesh && o.material.blending !== THREE.AdditiveBlending) o.castShadow = true; });
  g.userData = { wheels, flames, own, S, tail, tier: id, speakers, pa }; return g;
}
