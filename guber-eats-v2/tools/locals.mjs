/* Puts the rows of locals-src.mjs on the ground: beside, not inside, buildings and streets, clear of water, and where the van can come near enough to find them.  node tools/locals.mjs */
import { writeFileSync } from 'node:fs';
import { city, overDrop, pieces } from '../tests/world.js';
import { SHAPES } from '../src/local-shapes.js';
import { onTrack } from '../src/train.js';
import { Config } from '../src/config.js';
import { pairs } from '../src/util.js';
import { FESTIVALS, ROWS } from './locals-src.mjs';
import { PARKS } from './park-src.mjs';
import { ACTS } from './acts-src.mjs';
import { BOARDS } from './board-src.mjs';
import { WATER } from './water-src.mjs';
import { EAST } from './east-src.mjs';
import { EXPO } from './expo-src.mjs';
import { DOWNTOWN } from './downtown-src.mjs';
import { SKY } from './sky-src.mjs';
import { GIGS } from './gig-src.mjs';
import { CAMPUS } from './campus-src.mjs';
import { LORE } from './lore-src.mjs';
import { MORE } from './more-src.mjs';
import { PLAQUES } from './plaque-src.mjs';
import { SCENES } from './scene-src.mjs';
import { TOWN } from './town-src.mjs';
import { WALLS } from './wall-src.mjs';
import { ODD } from './odd-src.mjs';
import { PLAQUES_THIRD } from './plaque-third-src.mjs';
import { STRAY } from './stray-src.mjs';
import { CORNER_FINDS } from './corner-src.mjs';
import { LAWN_FINDS } from './lawn-src.mjs';
import { FIFTH_FINDS } from './fifth-src.mjs';
import { SIXTH_FINDS } from './sixth-src.mjs';
import { SEVENTH_FINDS } from './seventh-src.mjs';
import { RIVAL_FINDS } from './rivals-src.mjs';
import { LASTCALL } from './lastcall-src.mjs';
import { RENT } from './rent-src.mjs';
import { LOADIN } from './loadin-src.mjs';
import { CLUBS } from './clubs-src.mjs';
import { BANDS } from './bands-src.mjs';
import { ARCHES } from './arches-src.mjs';
import { NOOK_FINDS } from './nook-src.mjs';
import { EDGE_FINDS } from './edge-src.mjs';
import { FAROUT_FINDS } from './farout-src.mjs';
import { WALKUP_FINDS } from './walkup-src.mjs';
import { LUCK } from './luck-src.mjs';
import { PULPIT } from './pulpit-src.mjs';
import { PLAQUES_MORE } from './plaque-more-src.mjs';
import { STOOD } from './stood-src.mjs';
import { MALL } from './mall-src.mjs';
import { DUNGAREES } from './dungarees-src.mjs';
import { ROOMS } from './rooms-src.mjs';
import { REBUILT } from './rebuilt-src.mjs';
import { PRESS } from './press-src.mjs';
import { CREW } from './crew-src.mjs';
import { STATION } from './station-src.mjs';
import { DIAL } from './dial-src.mjs';
import { AROUND } from './around-src.mjs';
import { SHIFT } from './shift-src.mjs';
import { BRIDGES } from './bridge-src.mjs';
import { DOCKS } from './dock-src.mjs';
import { REBUILDS } from './rebuild-src.mjs';
import { COACHES } from './coach-src.mjs';
import { PAPERS } from './paper-src.mjs';

const VAN = 1.5, STEP = 2, trees = new Map(), cellOf = (x, z) => `${Math.floor(x / 8)},${Math.floor(z / 8)}`;
for (const p of pieces.values()) for (const [x, z] of pairs(p.trees || [])) { const k = cellOf(x, z); trees.set(k, [...(trees.get(k) || []), [x, z]]); }
/** No trunk in it, and no crown right over a small thing. */
/** open: clear of trees this far, for something big and low. */
const openSky = (x, z, r, open = 0) => { const m = open || Math.min(r + 1.4, 7); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b] of trees.get(cellOf(x + i * 8, z + j * 8)) || []) if (Math.hypot(a - x, b - z) < m) return false; return true; };
const clearFor = (x, z, r) => !onTrack(x, z, r + 2) && !city.pointInBuilding(x, z, 1, r) && !city.onStreet(x, z, r + 0.3) && !overDrop(x, z) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z);
const drivable = (x, z) => !overDrop(x, z) && !city.collide({ x, z }, VAN, 0, false).length;
/** Is there a way for the van from a street to within `near` of the spot? */
export function reachable(x, z, near) {
  const seen = new Set(), todo = []; for (let i = -near; i <= near; i += STEP) for (let j = -near; j <= near; j += STEP) if (Math.hypot(i, j) < near - 1) todo.push([Math.round(i / STEP), Math.round(j / STEP)]);
  while (todo.length) { const [i, j] = todo.pop(), k = `${i},${j}`; if (seen.has(k) || Math.hypot(i, j) * STEP > 160) continue; seen.add(k); const px = x + i * STEP, pz = z + j * STEP; if (!drivable(px, pz)) continue; if (city.onStreet(px, pz)) return true; todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } return false;
}
/** Can the nearest street see it? A sign that faces the back of a shop is no use to anybody. */
export const seen = (x, z) => { const s = city.street(x, z); if (!s || s.d > 32) return false; for (let d = 1.5; d < s.d; d += 1.5) if (city.pointInBuilding(x + (s.x - x) * d / s.d, z + (s.z - z) * d / s.d, 1.5)) return false; return true; };
const options = (t) => Object.fromEntries((t || '').split(',').filter(Boolean).map((p) => { const [k, v] = p.split('='); return [k, 'c,bg'.includes(k) ? parseInt(v, 16) : Number.isFinite(+v) ? +v : v]; }));
const years = (t) => { const m = /^(\?)?(\d*)\s*-?\s*(\d*)/.exec(t.trim()); return [m[2] ? +m[2] : 0, m[3] ? +m[3] : 9999, m[1] ? 1 : 0]; };
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** The nearest wall with room for something w wide and `tall` high that the van can look at: {x, y, z, h}. y: hang its middle there. roof: or this far above the edge of the roof. st: only walls that look at this street. */
function wall(X, Z, { w, tall, y, roof }, { st, from, to }, reach = 60) {
  let best = null; for (const b of city.houses.near(X, Z)) b.pts.forEach((a, i) => {
    const c = b.pts[(i + 1) % b.pts.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < w + 0.6 || (y || roof ? b.h < 3.6 : b.h < tall + 0.8)) return; const u = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], n = [u[1], -u[0]];
    for (let t = w / 2 + 0.3; t <= L - w / 2 - 0.3; t += 1.5) { const x = a[0] + u[0] * t, z = a[1] + u[1] * t, d = Math.hypot(x - X, z - Z); if (d > reach || (best && d >= best.r)) continue; if (![-0.45, 0, 0.45].every((k) => [0.5, 3, 7].every((o) => !city.pointInBuilding(x + u[0] * w * k + n[0] * o, z + u[1] * w * k + n[1] * o, 0.2)))) continue; if (st && !city.street(x + n[0] * 8, z + n[1] * 8)?.street.name?.includes(st)) continue; if (taken.some((q) => q.from <= to && q.to >= from && !!q.roof === !!roof && Math.hypot(q.x - x, q.z - z) < q.size + w / 2)) continue; if (!reachable(x + n[0] * 7, z + n[1] * 7, 14)) continue; best = { r: d, x: x + n[0] * 0.1, z: z + n[1] * 0.1, y: roof ? b.h + roof : y || Math.min(b.h - tall / 2 - 0.4, tall / 2 + 2.2 + (b.h > tall + 6 ? 2 : 0)), roof, h: Math.atan2(n[0], n[1]) }; }
  }); return best;
}
/** Close enough to a street to be read from a van: 12 m or less past the edge of it. */
const CURBSIDE = new Set('nightmop,movein,demobox,couch,guitar,gear,record,cart,cone,bikedock,studiodoor,truck,intercity'.split(',')); /* street scenes that make no sense behind a building */
const CURB = 12, curb = (x, z) => { const s = city.street(x, z); return !!s && Math.hypot(s.x - x, s.z - z) - (s.street.width || 10) / 2 <= CURB; };
const out = [], lost = [], moved = [], taken = [];
/** A festival is a stage that can be found, with tents, people and bunting round it. */
const party = (row, f) => { const [name, X, Z, when, line, colours, extras, tents] = row.split('|'), c = colours.split(','), at = (i, r) => [Math.round(+X + Math.cos(i * 2.4 + f) * r), Math.round(+Z + Math.sin(i * 2.4 + f) * r)], put = (kind, i, r, opt) => `${kind}||${at(i, r).join('|')}|${when}||${opt}`;
  return [`stage|${name}|${X}|${Z}|${when}|${line}|c=${c[0]},far=90,near=30`, put('banner', 1, 14, `c=${c[0]},t=${name.replace(/^Independents' Day.*/, "Independents' Day").toUpperCase()}`), put('crowd', 2, 9, `i=${f % 7}`), put('crowd', 3, 11, `i=${(f + 3) % 7}`), put('crowd', 5, 13, `i=${(f + 5) % 7}`), ...Array.from({ length: +tents }, (_, i) => put('tent', i + 6, 15 + i * 2.2, `c=${c[i % c.length]},i=${(i + f) % 12}`)), ...extras.split(',').map((k, i) => put(k, i + 20, k === 'wheel' ? 34 : 17 + i * 5, `i=${f % 6}${k === 'wheel' ? ',far=160' : ''}`))]; };
for (const row of [...ROWS.trim().split('\n'), ...TOWN.trim().split('\n'), ...PLAQUES.trim().split('\n'), ...PARKS.split('\n'), ...SCENES.split('\n'), ...MORE.split('\n'), ...ACTS.split('\n'), ...CAMPUS.split('\n'), ...LORE.split('\n'), ...BOARDS.split('\n'), ...WATER.split('\n'), ...EAST.split('\n'), ...DOWNTOWN.split('\n'), ...EXPO.split('\n'), ...SKY.split('\n'), ...FESTIVALS.trim().split('\n').flatMap(party), ...GIGS.split('\n'), ...WALLS.split('\n'), ...ODD.split('\n'), ...PLAQUES_THIRD.split('\n'), ...LASTCALL.split('\n'), ...RENT.split('\n'), ...STOOD.split('\n'), ...MALL.split('\n'), ...DUNGAREES.split('\n'), ...ROOMS.split('\n'), ...REBUILT.split('\n'), ...PRESS.split('\n'), ...CREW.split('\n'), ...STATION.split('\n'), ...DIAL.split('\n'), ...AROUND.split('\n'), ...SHIFT.split('\n'), ...BRIDGES.split('\n'), ...DOCKS.split('\n'), ...REBUILDS.split('\n'), ...COACHES.split('\n'), ...PAPERS.split('\n'), ...LOADIN.split('\n'), ...CLUBS.split('\n'), ...BANDS.split('\n'), ...ARCHES.split('\n'), ...STRAY.split('\n'), ...CORNER_FINDS.split('\n'), ...LAWN_FINDS.split('\n'), ...WALKUP_FINDS.split('\n'), ...FAROUT_FINDS.split('\n'), ...EDGE_FINDS.split('\n'), ...NOOK_FINDS.split('\n'), ...RIVAL_FINDS.split('\n'), ...SEVENTH_FINDS.split('\n'), ...SIXTH_FINDS.split('\n'), ...FIFTH_FINDS.split('\n'), ...PLAQUES_MORE.split('\n'), ...LUCK.split('\n'), ...PULPIT.split('\n')]) {
  const [kind, name, X, Z, when, line, opt] = row.split('|'), o = options(opt), [from, to, unsure] = years(when), shape = SHAPES[kind]; if (!shape) throw new Error(`No shape for ${kind} (${name})`); const size = shape.size(o), near = o.near || Config.finds.radius + size; let best = null;
  if (shape.wall) { const need = shape.wall(o), { w } = need, at = wall(+X, +Z, need, { st: o.st, from, to }); if (!at) { lost.push(name); continue; } if (at.r > 25) moved.push(`${name} ${at.r.toFixed(0)} m`); taken.push({ ...at, size: w / 2, from, to }); out.push([slug(name), kind, name, +at.x.toFixed(2), +at.z.toFixed(2), +at.h.toFixed(3), from, to, unsure, line, { ...o, y: +at.y.toFixed(2), near: o.near || 28 }]); continue; }
  if (o.afloat) { if (!overDrop(+X, +Z) || !reachable(+X, +Z, near)) { lost.push(name); continue; } best = { x: +X, z: +Z, r: 0 }; }
  const clear = [(shape.text || CURBSIDE.has(kind)) && !o.h0 && ((x, z) => curb(x, z) && seen(x, z)), shape.text && !o.h0 && seen, () => true].filter(Boolean); for (const ok of clear) for (let r = 0; r <= (o.far || 44) && !best; r += r > 44 ? 3 : 1.5) for (let k = 0, n = r ? Math.ceil(r * 1.6) : 1; k < n; k++) { const a = k / n * 6.2832, x = +X + Math.cos(a) * r, z = +Z + Math.sin(a) * r; if (ok(x, z) && clearFor(x, z, size) && openSky(x, z, size, o.open) && !taken.some((t) => t.from <= to + 9 && t.to + 9 >= from && Math.hypot(t.x - x, t.z - z) < t.size + size) && (!name || reachable(x, z, near))) { best = { x, z, r }; break; } }
  if (!best) { lost.push(name || `${kind} at ${X} ${Z}`); continue; } if (best.r > 6) moved.push(`${name || kind} ${best.r.toFixed(0)} m`); taken.push({ ...best, size, from, to }); const s = city.street(best.x, best.z), h = o.h0 ?? (s ? Math.atan2(s.x - best.x, s.z - best.z) : 0);
  out.push([name ? slug(name) : '', kind, name, +best.x.toFixed(1), +best.z.toFixed(1), +h.toFixed(2), from, to, unsure, line, o]);
}
const ids = out.map((r) => r[0]).filter(Boolean); if (new Set(ids).size !== ids.length) throw new Error(`Two finds share an id: ${ids.filter((d, i) => ids.indexOf(d) !== i)}`);
writeFileSync(new URL('../src/local-list.js', import.meta.url), `/* Written by tools/locals.mjs from tools/locals-src.mjs: change that and run it again. Positions (c) OpenStreetMap contributors.\n   id, kind, name, x, z, heading, first year, last year, years not certain, line, options */\nexport const LOCALS = [\n${out.map((r) => `  ${JSON.stringify(r)},`).join('\n')}\n];\n`);
console.log(`${out.length} placed, ${ids.length} of them finds. No room for: ${lost.join('; ') || 'none'}\nMoved over 6 m: ${moved.join('; ') || 'none'}`);
