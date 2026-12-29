/* The big cameras on the curb, and the card that slides in with your picture on it. */
import * as THREE from 'three';
import { placed } from './behind.js';
import { ball, box, cyl, ring } from './local-shapes.js';
import { NearView } from './near-view.js';

const DARK = 0x17181b, STEEL = 0x9aa3aa, RED = 0xb3202c, GLASS = 0x5ab0e0, GOLD = 0xf2c62e, Q = Math.PI / 2, CURB = 0.12, W = 480, H = 320, SHOW = 6500, INK = '#1c2742', PAPER = '#f6ead2';
const CAMERA = { make: () => [...[0, 1, 2].map((i) => { const a = i * 2.094 + 0.5; return cyl(Math.sin(a) * 0.36, 0.72, Math.cos(a) * 0.36, 0.045, 0.045, 1.6, STEEL, -Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45); }), box(0, 1.85, 0, 1.15, 0.78, 0.5, DARK), box(0, 1.95, 0.005, 1.17, 0.2, 0.52, RED), cyl(0, 1.8, -0.4, 0.29, 0.33, 0.36, STEEL, Q), cyl(0, 1.8, -0.59, 0.24, 0.24, 0.03, GLASS, Q), box(0.32, 2.34, 0, 0.34, 0.22, 0.24, STEEL), box(0.32, 2.34, -0.13, 0.28, 0.16, 0.02, 0xfff6df), cyl(-0.38, 2.29, 0, 0.08, 0.08, 0.1, GOLD), ring(0, 0.03, 0, 0.85, 0.035, GOLD, Q), ball(-0.35, 2.02, -0.27, 0.05, 1, RED)] };
export class PostcardView extends NearView {
  constructor(cards, groundAt = () => 0) { super((c) => placed({ x: c.x, z: c.z, h: c.h, kind: CAMERA }, (groundAt(c.x, c.z) || 0) + CURB)); for (const c of cards) this.add(c); this.el = null; }
  /** Draws the card from the game's own picture. source: the game's canvas, right after a frame. Returns a small jpeg as text. */
  develop(source, card) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), a = source.width / source.height, b = (W - 24) / (H - 62), sw = a > b ? source.height * b : source.width, sh = a > b ? source.height : source.width / b;
    g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.drawImage(source, (source.width - sw) / 2, (source.height - sh) / 2, sw, sh, 12, 12, W - 24, H - 62); g.textBaseline = 'middle'; g.fillStyle = INK; const fit = (t, size, face, wide) => { let s = size; do { g.font = face.replace('{}', s); s -= 1; } while (g.measureText(t).width > wide && s > 9); };
    fit(card.title, 25, '800 {}px "Marker Felt","Chalkboard SE","Comic Sans MS",cursive', W - 170); g.fillText(card.title, 14, H - 26); fit(card.area.toUpperCase(), 13, '700 {}px Inter,Helvetica,Arial,sans-serif', 130); g.textAlign = 'right'; g.fillText(card.area.toUpperCase(), W - 14, H - 32); g.font = '600 10px Inter,Helvetica,Arial,sans-serif'; g.fillText('COLUMBUS, OHIO', W - 14, H - 17);
    return c.toDataURL('image/jpeg', 0.72);
  }
  show(picture, card) {
    clearTimeout(this.timer); if (!this.el) { this.el = document.createElement('figure'); this.el.id = 'postcard'; this.el.append(document.createElement('img'), document.createElement('figcaption')); document.body.append(this.el); }
    const [img, words] = this.el.children; img.src = picture; img.alt = `Postcard: ${card.title}`; words.textContent = card.line; this.el.classList.remove('on'); void this.el.offsetWidth; this.el.classList.add('on'); this.timer = setTimeout(() => this.el.classList.remove('on'), SHOW);
  }
}
