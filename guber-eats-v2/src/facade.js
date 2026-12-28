/* Procedural building skin. Every wall knows its length, height, style and a seed; the shader lays out floors, bays, windows, shopfronts and
   brick from those, so thousands of real footprints get detail with no texture files. Attributes: aWall = (metres along, metres up, wall length,
   building height), aSkin = (style, seed). Styles 0-8 come from tools/bake.py; the rest are parts. */
import * as THREE from 'three';
import { once } from './util.js';

export const SKIN = { ROOF: 20, SHINGLE: 21, PLAIN: 22, METAL: 23, STONE: 24, COPPER: 25, PAINT: 26 };

const GLSL = `
varying vec4 vWall; varying vec2 vSkin; varying vec3 vPosW;
float fBox(float f, float a, float b, float w) { return smoothstep(a - w, a + w, f) * (1. - smoothstep(b - w, b + w, f)); }
float fH(vec2 p) { return aHash(p + vSkin.y * 71.7); }
/* Paint on brick and clapboard: Columbus has every colour of it. */
vec3 paintOf(float r) { return r < .125 ? vec3(.60, .55, .45) : r < .25 ? vec3(.17, .25, .30) : r < .375 ? vec3(.27, .33, .25) : r < .5 ? vec3(.10, .105, .115) : r < .625 ? vec3(.66, .63, .57) : r < .75 ? vec3(.42, .13, .10) : r < .875 ? vec3(.50, .36, .13) : vec3(.22, .19, .30); }
vec3 pick(float r, vec3 a, vec3 b, vec3 c, vec3 d) { return r < .25 ? a : r < .5 ? b : r < .75 ? c : d; }
float fDot(vec2 p, vec2 c, vec2 r, float w) { return 1. - smoothstep(1. - w / r.y, 1. + w / r.y, length((p - c) / r)); }
/* What is in a shop window: p in metres along the shop and up, w how wide it is, k which kind (0 to 1), f how big a pixel is. Light, 1 is the plain glow. */
vec3 shopIn(vec2 p, float w, float k, float f) {
  float s = k * 8., cell, x, id; vec3 c = vec3(.55);
  if (s < 1.) { cell = 1.15; x = fract(p.x / cell) * cell; id = floor(p.x / cell); c = vec3(.5) + 1.9 * fDot(vec2(x, p.y), vec2(.57, 2.35), vec2(.17, .13), f); c *= 1. - .85 * fBox(p.y, .86, .93, f) * fBox(x, .2, .95, f) - .8 * max(fDot(vec2(x, p.y), vec2(.22, 1.28), vec2(.12, .15), f), fBox(x, .06, .38, f) * fBox(p.y, .5, 1.12, f)) * step(.4, fH(vec2(id, 51.))); } // a cafe: lamps, tables, somebody writing a screenplay
  else if (s < 2.) { float r = floor(p.y / .42), q = floor(p.x / .055), n = fH(vec2(q, r + 60.)); c = pick(fH(vec2(floor(q / 5.), r)), vec3(1.1, .5, .3), vec3(.35, .6, .8), vec3(.95, .85, .5), vec3(.4, .7, .45)) * (.35 + .8 * n) * step(fract(p.y / .42), .55 + .3 * n); c = mix(c, vec3(.5, .45, .38), smoothstep(.02, .06, f)); c *= 1. - .85 * fBox(fract(p.x / 1.6), .0, .04, f / 1.6); } // records or books
  else if (s < 3.) { cell = .72; x = fract(p.x / cell) * cell - .36; id = floor(p.x / cell); vec3 g = pick(fH(vec2(id, 71.)), vec3(1.4, .3, .12), vec3(1.3, .9, .3), vec3(.2, .5, .9), vec3(.9, .85, .75)); vec2 q = vec2(x, p.y); float b = max(fDot(q, vec2(0., 1.12), vec2(.19, .2), f), max(fDot(q, vec2(0., 1.42), vec2(.14, .16), f), fBox(x, -.03, .03, f) * fBox(p.y, 1.4, 2.25, f))); c = mix(vec3(.42), g, b); } // guitars on hooks
  else if (s < 4.) { cell = 1.25; x = fract(p.x / cell) * cell - .62; id = floor(p.x / cell); vec2 q = vec2(x, p.y); vec3 g = pick(fH(vec2(id, 81.)), vec3(.9, .2, .25), vec3(.12), vec3(.25, .45, .6), vec3(1., .85, .6)); float b = max(fDot(q, vec2(0., 1.75), vec2(.22, .34), f), fDot(q, vec2(0., 1.2), vec2(.3, .5), f)); c = mix(vec3(.75), g, b); c *= 1. - .9 * fDot(q, vec2(0., 2.2), vec2(.09, .12), f); } // clothes nobody in a band can afford
  else if (s < 5.) { float r = floor((p.y - 1.3) / .38), q = floor(p.x / .13); c = vec3(.28); if (p.y > 1.3 && r < 3.) { float h = fract((p.y - 1.3) / .38), bx = fract(p.x / .13); c = mix(c, pick(fH(vec2(q, r + 90.)), vec3(.3, 1.2, .5), vec3(1.6, .8, .2), vec3(1.5, .35, .2), vec3(.8, 1., 1.2)), step(h, .72 - .5 * step(.7, abs(bx - .5) * 2.) - .3 * step(.55, h) * step(.3, abs(bx - .5) * 2.)) * (1. - smoothstep(.03, .09, f))); } c *= 1. - .9 * fBox(p.y, .95, 1.1, f); cell = .9; c *= 1. - .85 * fDot(vec2(fract(p.x / cell) * cell, p.y), vec2(.45, 1.5), vec2(.15, .17), f) * step(.45, fH(vec2(floor(p.x / cell), 95.))); } // the back bar
  else if (s < 6.) { vec2 g = p / vec2(.34, .5); float n = fH(floor(g) + 100.); c = vec3(.4, .5, .6) + pick(n, vec3(.2, .9, 1.5), vec3(.0), vec3(1.4, .3, .9), vec3(.6, 1.3, .5)) * fBox(fract(g.x), .22, .78, f / .34) * fBox(fract(g.y), .15, .85, f / .5); } // phone repair
  else if (s < 7.) { cell = .95; x = fract(p.x / cell) * cell; c = vec3(.95, 1.05, 1.1); vec2 q = vec2(x, p.y); c *= 1. - .45 * fBox(p.y, .0, 1.5, f) * fBox(x, .03, .92, f); c = mix(c, vec3(.12, .16, .2), fDot(q, vec2(.47, .95), vec2(.28, .28), f)); c = mix(c, vec3(.5, .8, 1.1), fDot(q, vec2(.47, .9), vec2(.2, .18), f) * .8); } // the laundromat
  else { float n = aNoise(p * vec2(1.4, 1.1) + k * 40.); c = vec3(.34, .3, .24) * (.7 + .5 * n); } // papered over
  return c;
}
/* Dazzle camouflage: skewed panels, hard stripes that change angle, width and order from panel to panel, the odd accent panel. */
vec3 dazzle(vec2 p, float sd, float px) {
  vec2 c = floor(vec2((p.x + p.y * .32) / 8.5, (p.y - p.x * .22) / 12.5)); float r = aHash(c + sd * 53.), q = aHash(c * 1.7 + 9. + sd * 31.), a = (r > .5 ? 1. : -1.) * (.45 + .75 * q), w = mix(1.3, 3.1, aHash(c + 4.4 + sd * 17.));
  float s = (p.x * cos(a) + p.y * sin(a)) / w, e = clamp(px / w, .002, .5), f = fract(s), k = smoothstep(.5 - e, .5 + e, f) * (1. - smoothstep(1. - e, 1., f)); k = mix(k, .5, smoothstep(.3, .9, px / w)); if (q > .5) k = 1. - k;
  vec3 dark = r > .43 && r < .56 ? pick(sd, vec3(.62, .13, .04), vec3(.03, .24, .30), vec3(.60, .33, .03), vec3(.30, .05, .22)) : vec3(.018, .018, .022); return mix(dark, vec3(.74, .73, .70), k);
}
vec3 fCol; float fRough, fMetal; vec3 fGlow;
float disc(vec2 d, float r, float w) { return 1. - smoothstep(r - w, r + w, length(d)); }
float body(vec2 p, float w) { return max(disc(p - vec2(0., 1.12), .13, w), max(disc((p - vec2(0., .72)) * vec2(1., .8), .25, w), fBox(p.x, -.2, .2, w) * fBox(p.y, -1., .72, w))); }
// who is standing in a lit window: p in metres from the middle of its sill, k picks them, w is how soft the edge is
float who(vec2 p, float k, float w) {
  float side = fract(k * 37.) - .5;
  if (k < .30) return body(p - vec2(side * .5, 0.), w);
  if (k < .42) { vec2 q = p - vec2(side * .2, 0.); return max(body(q, w), max(disc((q - vec2(-.16, .42)) * vec2(1., 1.2), .2, w), fBox(q.y - .42 - q.x * .45, -.035, .035, w) * fBox(q.x, 0., .62, w))); } // with a guitar
  if (k < .56) { vec2 q = p - vec2(side * .6, 0.); return max(max(disc(q - vec2(0., .3), .095, w), disc((q - vec2(.03, .1)) * vec2(1., .8), .14, w)), max(max(disc(q - vec2(-.06, .39), .035, w), disc(q - vec2(.06, .39), .035, w)), fBox(q.y, .0, .05, w) * fBox(q.x, .1, .34, w))); } // a cat
  if (k < .66) { vec2 q = p - vec2(side * .6, 0.); return max(fBox(q.x, -.11, .11, w) * fBox(q.y, 0., .2, w), max(disc(q - vec2(-.1, .42), .13, w), max(disc(q - vec2(.12, .46), .12, w), disc(q - vec2(.01, .6), .13, w)))); } // a plant
  if (k < .74) return max(body(p - vec2(-.26, -.05), w), body(p - vec2(.27, .06), w));
  vec2 q = p - vec2(side * .3, 0.);
  if (k < .78) return max(body(q - vec2(-.12, 0.), w), max(disc((q - vec2(.16, .3)) * vec2(1., .8), .2, w), max(disc((q - vec2(.16, .62)) * vec2(1., .9), .14, w), fBox(q.x, .14, .185, w) * fBox(q.y, .6, 1.3, w)))); // with an upright bass
  if (k < .82) return max(body(q - vec2(0., -.1), w), max(fBox(q.x, -.45, .45, w) * fBox(q.y, .3, .4, w), fBox(abs(q.x), .3, .34, w) * fBox(q.y, 0., .3, w))); // at the keys
  if (k < .86) return max(body(q - vec2(-.1, -.12), w), max(disc((q - vec2(.3, .72)) * vec2(.35, 3.), .07, w), max(disc((q - vec2(-.42, .66)) * vec2(.35, 3.), .06, w), disc(q - vec2(.08, .16), .22, w)))); // at the drums
  if (k < .89) return max(body(q, w), max(fBox(q.y - .92 + q.x * .5, -.03, .03, w) * fBox(q.x, .05, .5, w), disc(q - vec2(.5, .67), .09, w))); // with a horn
  if (k < .92) return max(fBox(q.x, -.015, .015, w) * fBox(q.y, 0., .62, w), fBox(abs(q.x), -.1, .09 + (.95 - q.y) * .3, w) * fBox(q.y, .6, .92, w)); // a lamp
  if (k < .95) return max(max(disc((q - vec2(0., .12)) * vec2(1., .8), .17, w), disc(q - vec2(.02, .42), .12, w)), max(disc((q - vec2(-.12, .4)) * vec2(1.6, .8), .09, w), disc((q - vec2(.14, .36)) * vec2(1., 1.5), .07, w))); // a dog, waiting
  if (k < .97) return max(fBox(q.x, -.008, .008, w) * fBox(q.y, 1.1, 2.4, w), disc(q - vec2(0., .98), .17, w)); // a mirror ball
  return 0.;
}
void facade() {
  float st = floor(vSkin.x + .5), sd = vSkin.y, u = vWall.x, v = vWall.y, L = vWall.z, H = vWall.w, fu = fwidth(u) + 1e-4, fv = fwidth(v) + 1e-4;
  float blot = aFbm(vec2(u * .16 + sd * 90., v * .1)), near = 1. - smoothstep(.02, .09, max(fu, fv));
  fRough = .88; fMetal = 0.; fGlow = vec3(0.); vec3 wall;
  if (st > 19.5) {
    if (st < 20.5) { float n = aFbm(vPosW.xz * .35), g = aNoise(vPosW.xz * 9.); fCol = mix(vec3(.11, .10, .10), vec3(.27, .25, .24), n * .8 + sd * .3) * (.85 + .3 * g * near); fRough = .95; return; }
    if (st < 21.5) { float row = fract(v / .24), k = aHash(vec2(floor(u / .4), floor(v / .24))); fCol = pick(sd, vec3(.12, .11, .115), vec3(.17, .12, .10), vec3(.14, .15, .17), vec3(.10, .09, .09)) * (1. - near * (.4 * smoothstep(.8, 1., row) + .25 * k)) * (.75 + .5 * blot); fRough = .92; return; }
    if (st > 25.5) { fCol = (sd < .5 ? pick(sd * 2., vec3(.42, .06, .05), vec3(.05, .11, .26), vec3(.05, .20, .11), vec3(.52, .32, .05)) : pick(sd * 2. - 1., vec3(.05, .26, .28), vec3(.22, .07, .16), vec3(.56, .52, .44), vec3(.50, .17, .05))) * (.9 + .2 * blot); fRough = .6; return; } // the colours people paint a front door
    if (st < 22.5) { fCol = pick(sd, vec3(.24, .11, .08), vec3(.40, .38, .34), vec3(.36, .33, .27), vec3(.26, .30, .33)) * (.75 + .5 * blot); return; }
    if (st < 23.5) { fCol = vec3(.33, .33, .34) * (.7 + .5 * blot) * (1. - .35 * near * step(.7, fract(v * 6.))); fRough = .5; fMetal = .5; return; }
    if (st < 24.5) { float cu = (abs(vPosW.x) + abs(vPosW.z)) * .5, row = floor(v / .7), jv = fract(v / .7), ju = fract(cu / 1.1 + .5 * mod(row, 2.)); float j = max(fBox(jv, .0, .05, fv), fBox(ju, .0, .03, fu));
      fCol = vec3(.36, .33, .29) * (.65 + .6 * aFbm(vec2(cu * .3, v * .5))) * (1. - .45 * j * near); fCol *= mix(vec3(.35, .4, .3), vec3(1.), smoothstep(-7., -4.6, v)); return; }
    fCol = vec3(.16, .33, .27) * (.7 + .5 * blot); fRough = .6; return;
  }
  // layout per style: floor height, bay width, window share of the bay, shopfront height
  float fh = 3.6, bw = 3., ww = .42, wh = .58, shop = 0.;
  float va = fract(sd * 13.71), vb = fract(sd * 29.37), vc = fract(sd * 47.13), arch = 0., belt = 0., shut = 0., pier = 0.; bool painted = false; // what sets this building apart from its neighbours
  if (st < .5) { fh = 3.9; bw = 2.5; ww = .44; wh = .6; shop = 4.4; wall = pick(fract(sd * 7.), vec3(.25, .105, .075), vec3(.31, .17, .115), vec3(.18, .085, .07), vec3(.40, .29, .20)); bw = mix(2., 3.3, va); ww = mix(.36, .54, vb); wh = mix(.54, .7, vc); arch = step(.62, va); belt = step(.5, vb); pier = step(.66, vc); painted = fract(sd * 61.7) > .7; }
  else if (st < 1.5) { fh = 3.1; bw = 2.7; ww = .34; wh = .58; wall = pick(fract(sd * 7.), vec3(.26, .115, .08), vec3(.32, .165, .115), vec3(.21, .095, .075), vec3(.36, .22, .165)); bw = mix(2.2, 3.4, va); ww = mix(.28, .42, vb); arch = step(.72, vc); painted = fract(sd * 61.7) > .8; }
  else if (st < 2.5) { fh = 2.9; bw = 2.9; ww = .34; wh = .54; wall = pick(sd, vec3(.62, .59, .52), vec3(.36, .42, .44), vec3(.55, .48, .33), vec3(.32, .38, .30)); if (va > .45) wall = mix(paintOf(vb), vec3(.5), .18); bw = mix(2.4, 3.6, vc); ww = mix(.28, .42, va); shut = step(.6, vb); }
  else if (st < 3.5) { fh = 3.8; bw = 2.7; ww = .46; wh = .62; shop = 5.4; wall = pick(sd, vec3(.56, .50, .41), vec3(.62, .57, .49), vec3(.50, .43, .35), vec3(.47, .44, .40)); bw = mix(2.2, 3.6, va); wh = mix(.55, .72, vb); pier = step(.4, vc); belt = step(.55, va); }
  else if (st < 4.5) { fh = 3.9; bw = 1.6; ww = .92; wh = .80; shop = 5.5; wall = pick(sd, vec3(.10, .12, .15), vec3(.20, .22, .24), vec3(.13, .11, .10), vec3(.24, .27, .30)); bw = mix(1.2, 2.6, va); if (vb > .6) { ww = 1.; wh = .62; } }
  else if (st < 5.5) { fh = 3.8; bw = 1.9; ww = .58; wh = .66; shop = 5.; wall = pick(sd, vec3(.44, .41, .37), vec3(.34, .31, .29), vec3(.50, .46, .40), vec3(.30, .24, .21)); bw = mix(1.6, 3., va); if (vb > .55) { ww = 1.; wh = .46; } else pier = step(.3, vc); }
  else if (st < 6.5) { fh = 3.1; bw = 8.; ww = .93; wh = .48; wall = vec3(.42, .40, .37) * (.85 + .3 * sd); }
  else if (st < 7.5) { fh = 5.; bw = 5.2; ww = .5; wh = .34; wall = pick(sd, vec3(.40, .38, .34), vec3(.33, .15, .10), vec3(.33, .36, .38), vec3(.47, .43, .36)); }
  else if (st > 8.5) { fh = 3.1; bw = 3.3; ww = .5; wh = .58; shop = 4.6; wall = dazzle(vec2(u, v), sd, max(fu, fv)); }
  else { fh = 3.2; bw = 3.4; ww = .56; wh = .68; shop = 4.6; wall = pick(sd, vec3(.30, .28, .27), vec3(.52, .48, .43), vec3(.34, .17, .12), vec3(.24, .27, .29)); bw = mix(2.6, 4.4, vc); float bay = max(L, .01) / max(1., floor(max(L, .01) / bw)); if (mod(floor(u / bay / floor(mix(1., 3.99, va))), 2.) > .5) wall = mix(wall, vb > .6 ? paintOf(vc) : vec3(.55, .51, .46), .75); }
  if (L < 1.5) ww = 0.; L = max(L, .01); H = max(H, 1.);
  bool brick = st < 1.5 || (st > 6.5 && sd > .25 && sd < .5) || (st > 7.5 && st < 8.5 && sd > .5 && sd < .75);
  if (H < shop + fh || fract(vSkin.x) > .1 && fract(vSkin.x) < .45) shop = 0.; // .2: a church or a school, .4: the back of a shop. See CIVIC_SKIN and BACK_SKIN
  bool back = fract(vSkin.x) > .3 && fract(vSkin.x) < .45;
  float top = H - (st > .5 && st < 2.5 ? .25 : 1.05), floors = max(1., floor((top - shop) / fh)); fh = (top - shop) / floors; float bays = max(1., floor(L / bw)); bw = L / bays;
  if (st < 8.5) wall *= .74 + .5 * blot; wall *= 1. - .28 * smoothstep(2.2, 0., v) - .12 * smoothstep(H - 3., H, v);
  if (brick) { float row = floor(v / .078), bu = u / .225 + .5 * mod(row, 2.), j = max(fBox(fract(v / .078), .0, .14, fv / .078), fBox(fract(bu), .0, .05, fu / .225)); float bn = 1. - smoothstep(.01, .035, max(fu, fv)); wall = mix(wall, wall * (.72 + .6 * aHash(vec2(floor(bu), row))), bn); wall = mix(wall, vec3(.42, .37, .32), j * bn * .6); }
  if (painted) { vec3 pc = paintOf(vc); wall = mix(pc, wall * dot(pc, vec3(.33)) * 5., .28); }
  if (st > 1.5 && st < 2.5) wall *= 1. - .35 * fBox(fract(v / .19), .0, .16, fv / .19) * (1. - smoothstep(.03, .12, fv));
  fCol = wall;
  float cu = u / bw, wu = fu / bw, x = fract(cu), glass = 0., frame = 0.; vec2 id = vec2(floor(cu), 0.); float lit = 0.;
  if (v < shop) { // shopfront: big panes, a dark stall riser, a sign band or awning
    float sbw = L / max(1., floor(L / mix(4.2, 7.4, va))), sx = u / sbw, sf = fract(sx); id = vec2(floor(sx), -3.); float kind = fH(id);
    glass = fBox(sf, .06, .94, fu / sbw) * fBox(v, .55, shop * .66, fv); frame = glass * (1. - fBox(fract(sx * 3.), .03, .97, 3. * fu / sbw) * (1. - fBox(v, 2.45, 2.55, fv)));
    float band = fBox(v, shop * .68, shop * .86, fv) * fBox(sf, .04, .96, fu / sbw); vec3 bc = pick(fH(id + 9.), vec3(.06, .17, .13), vec3(.36, .06, .05), vec3(.05, .07, .15), vec3(.05, .045, .04)); if (fH(id + 11.) > .62) bc = mix(bc * 1.6, vec3(.62, .58, .5), step(.5, fract(u / .7)) * (1. - smoothstep(.15, .5, fu / .7))); // some awnings are striped
    fCol = mix(fCol * .7, bc, band * .92); lit = kind > .3 ? .55 + .9 * fH(id + 3.) : .06;
    fCol = mix(fCol, vec3(.05), glass); float what = fH(id + 21.); vec3 inside = mix(vec3(1., .42, .14), vec3(1., .62, .32), fH(id + 5.)); if (what > .62 && what < .875) inside = vec3(.72, .8, .9); /* tube lights */ fGlow = inside * shopIn(vec2(sf * sbw, v), sbw, what, max(fu, fv)) * (.6 + .4 * smoothstep(-.6, 2.8, v)) * lit * glass * (1. - frame) * 1.15;
    fRough = mix(fRough, .08, glass); fMetal = mix(0., .55, glass); fCol = mix(fCol, vec3(.03), frame); fRough = mix(fRough, .5, frame); return;
  }
  if (v < top && ww > 0.) {
    float cv = (v - shop) / fh, y = fract(cv), wv = fv / fh; id.y = floor(cv); float x0 = .5 - ww * .5, x1 = .5 + ww * .5, y0 = .5 - wh * .5 + .02, y1 = y0 + wh;
    float bow = 0.; if (arch > .5) { float q = clamp((x - .5) / (ww * .5), -1., 1.); bow = (1. - sqrt(max(0., 1. - q * q))) * min(.16, ww * bw * .5 / fh * .55); }
    if (belt > .5) fCol *= 1. + .45 * fBox(y, .0, .07, wv) * (1. - smoothstep(.3, .8, wv)); if (pier > .5) fCol *= 1. - .22 * fBox(fract(cu / 3.), .04, .09, wu) + .16 * (fBox(fract(cu / 3.), .0, .04, wu) + fBox(fract(cu / 3.), .96, 1., wu)) * (1. - smoothstep(.2, .6, wu));
    if (back) { // painted-over tags, and a drainpipe
      vec2 bu = vec2(floor(u / 4.6), 41.); float bx = fract(u / 4.6), h0 = fH(bu), bw0 = .16 + .3 * fH(bu + 3.), bl = .1 + .3 * fH(bu + 5.), bv = .5 + .6 * fH(bu + 7.), soft = .012 + fu / 4.6;
      if (h0 > .5) fCol = mix(fCol, pick(fH(bu + 9.), vec3(.42, .41, .38), vec3(.30, .32, .33), vec3(.46, .36, .28), vec3(.52, .50, .46)), .85 * fBox(bx, bl, bl + bw0, soft) * fBox(v, bv, bv + .9 + .8 * fH(bu + 11.), .03 + fv));
      float pipe = fBox(abs(u - L * .5 - (floor((u - L * .5) / 11. + .5) * 11.)), -1., .07, fu) * step(6., L); fCol = mix(fCol, vec3(.30, .31, .32), pipe * .9 * (1. - smoothstep(.05, .3, fu)));
    }
    if (shut > .5) { float sh = (fBox(x, x0 - .13, x0 - .015, wu) + fBox(x, x1 + .015, x1 + .13, wu)) * fBox(y, y0, y1, wv) * (1. - smoothstep(.2, .6, wu)); fCol = mix(fCol, paintOf(fract(vc * 3.3)) * .45, sh * .9); }
    glass = (ww > .99 ? 1. : fBox(x, x0, x1, wu)) * fBox(y, y0, y1 - bow, wv); float far = smoothstep(.35, .9, max(wu, wv)); glass = mix(glass, ww * wh, far);
    if (st > 6.5 && st < 7.5 && fH(vec2(id.x, 1.)) > .55) glass = 0.;
    float mull = st > 3.5 && st < 4.5 ? 0. : fBox(x, .5 - .02, .5 + .02, wu) + fBox(y, y0 + wh * .5 - .012, y0 + wh * .5 + .012, wv); frame = glass * clamp(mull, 0., 1.) * (1. - far);
    float trim = (fBox(x, x0 - .05, x1 + .05, wu) * (fBox(y, y0 - .055, y0, wv) + fBox(y, y1 - bow, y1 - bow + .06, wv))) * (1. - far) * (st < 3.5 ? 1. : .25); fCol = mix(fCol, st > 1.5 && st < 2.5 ? vec3(.68) : vec3(.55, .50, .43), trim * .8);
    if (st > 2.5 && st < 3.5) fCol *= 1. - .3 * fBox(x, .0, .05, wu) * (1. - far);
    float shade = 1. - .75 * smoothstep(y1 - .17, y1 - .02, y) * (1. - far); // the lintel's shadow on recessed glass
    float r = fH(id), office = st > 2.5 && st < 5.5 ? fH(vec2(floor(id.x / 5.), id.y)) : r; lit = (st > 2.5 && st < 5.5 ? (office > .80 && r > .3) : r > (st > .5 && st < 2.5 ? .72 : .82)) ? .3 + .7 * fH(id + 2.) : 0.;
    if (st > 5.5 && st < 6.5) { fCol = mix(fCol, vec3(.035), glass); fGlow = vec3(.9, .75, .5) * glass * .16 * smoothstep(y1 - .22, y1, y); return; }
    vec3 g = st > 3.5 && st < 4.5 ? pick(sd, vec3(.38, .45, .54), vec3(.52, .50, .47), vec3(.50, .36, .25), vec3(.42, .52, .55)) * (.82 + .3 * r) : vec3(.20, .21, .24) * (.7 + .6 * r);
    fCol = mix(fCol, g, glass); fMetal = glass * (st > 3.5 && st < 4.5 ? .92 : .6); fRough = mix(fRough, st > 3.5 && st < 4.5 ? .07 : .12, glass);
    fCol = mix(fCol, st > 1.5 && st < 2.5 ? vec3(.6) : vec3(.07), frame); fMetal *= 1. - frame; fCol *= mix(1., shade, glass);
    if (back && fH(id + 31.) > .74) { // an air conditioner somebody has propped in the window
      float ac = fBox(x * bw, .5 * bw - .36, .5 * bw + .36, fu) * fBox(y * fh, y0 * fh + .02, y0 * fh + .5, fv) * (1. - far) * step(.5, glass + frame + step(ww, .99)); fCol = mix(fCol, vec3(.55, .54, .50) * (.72 + .28 * step(.5, fract(y * fh * 14.))), ac); glass *= 1. - ac; fMetal *= 1. - ac; fRough = mix(fRough, .7, ac); }
    float drape = mix(1., .45, smoothstep(.55, .5, abs(x - .5) / ww * 2. * .55)) * (.55 + .45 * smoothstep(y1, y0, y)); fGlow = mix(vec3(1., .34, .07), vec3(1., .52, .20), fH(id + 7.)) * lit * glass * (1. - frame) * mix(shade, 1., .4) * mix(drape, .7, far) * .5;
    if (lit > 0. && far < .5) { if (st > .5 && st < 2.5 && fH(id + 21.) > .8) fGlow = fGlow.bgr * vec3(.7, 1.1, 1.); // somebody is up late with the television
      float mood = fH(id + 27.); if (st < 2.5 && mood > .93) fGlow = dot(fGlow, vec3(.5)) * (mood > .965 ? vec3(1.5, .25, 1.1) : vec3(.35, 1.4, .6)); // a party, or a lot of plants
      fGlow *= 1. - .9 * who(vec2((x - .5) * bw, (y - y0) * fh), fH(id + 17.), max(fu, fv)) * (1. - far); }
  } else if (v >= top) { float c = fBox(v, H - .32, H + 1., fv) + fBox(v, top, top + .16, fv); fCol = mix(fCol, fCol * 1.35 + .05, clamp(c, 0., 1.)); fCol *= 1. - .45 * fBox(v, H - .46, H - .32, fv); }
}`;

export const facadeMaterial = once(makeFacadeMaterial);
function makeFacadeMaterial() {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aWall; attribute vec2 aSkin; varying vec4 vWall; varying vec2 vSkin; varying vec3 vPosW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWall = aWall; vSkin = aSkin; vPosW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', `#include <fog_pars_fragment>\n${GLSL}`)
      .replace('#include <color_fragment>', 'facade(); diffuseColor.rgb = fCol;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = fMetal;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fGlow;');
  };
  return m;
}
