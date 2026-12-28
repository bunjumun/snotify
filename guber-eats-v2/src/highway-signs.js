/* The big green signs over the freeways and the mile markers beside them. Which road, which way it goes and which street is overhead are the map's; the jokes are ours, and change with the decade. No rendering. */
import { signName } from './corner-signs.js';

/** Where each road goes, as its signs say. axis: 0 runs east and west, 1 north and south. mile: about what the markers count at Broad and High, and which way they grow. */
export const ROADS = {
  'I 71': { shield: '71', axis: 1, to: ['NORTH/Cleveland', 'SOUTH/Cincinnati'], mile: 108 },
  'SR 315': { shield: '315', axis: 1, to: ['NORTH/Worthington', 'SOUTH/Downtown'], mile: 1 },
  'I 70': { shield: '70', axis: 0, to: ['EAST/Wheeling', 'WEST/Dayton'], mile: 100 },
  'I 670': { shield: '670', axis: 0, to: ['EAST/Airport', 'WEST/Downtown'], mile: 4 },
};
export const JOKES = {
  1990: ['RIGHT LANE ENDS/SO DID THE BAND', 'NEXT PAY PHONE/2 MILES', 'ROAD WORK/1990 TO WHENEVER', 'LOUD VAN/KEEP LEFT', 'DEMO TAPES/BOTH LANES', 'MERGE LIKE/YOU MEAN IT', 'LANE CLOSED/NOBODY KNOWS', 'BRIDGE MAY ICE/BAND MAY SPLIT', 'CARPOOL/ONE SEAT, 5 AMPS', 'NEXT REST STOP/YOUR MOM\'S', 'EXACT CHANGE/BRINGS REAL CHANGE', 'SPEED LIMIT/ALLEGRO'],
  2000: ['PRINT YOUR/DIRECTIONS', 'LOFTS COMING/ASK YOUR LANDLORD', 'ROAD WORK/SINCE 1990', 'BURN CDS/NOT CLUTCHES', 'PARK FREE/IN MARYSVILLE', 'MERGE LIKE/YOU MEAN IT', 'CELL PHONES/ROAMING, LIKE YOU', 'BRIDGE MAY ICE/BAND MAY SPLIT', 'HIGH OCCUPANCY/ONE DRUM KIT', 'EXIT CLOSED/SO IS THE CLUB', 'BASS IN REAR/VIEW MIRROR', 'SPEED LIMIT/ALLEGRO'],
  2010: ['YOUR PHONE SAYS/TURN HERE', 'LOFTS FROM $1900/NEXT 9 EXITS', 'ROAD WORK/IT LIVES HERE', 'YOUR DRIVER IS/ALSO THE BASSIST', 'FOOD TRUCK/ENTERING ROADWAY', 'MERGE LIKE/YOU MEAN IT', 'TEXTING? NO./SOUNDCHECK? YES', 'BRIDGE MAY ICE/BAND MAY SPLIT', 'SURGE PRICING/THIS LANE ONLY', 'EXIT NOW/PINBALL AHEAD', 'CRANE CROSSING/NOT THE BIRD', 'SPEED LIMIT/ALLEGRO'],
  2020: ['LOFTS FROM $2900/ALL EXITS', 'WEAR A MASK/EVEN THE VAN', 'ROAD WORK/IT PAYS RENT', 'TIP YOUR DRIVER/DRIVER IS YOU', 'WORK FROM VAN/NEXT 4 YEARS', 'MERGE LIKE/YOU MEAN IT', 'THIS SIGN IS/A SUBSCRIPTION', 'BRIDGE MAY ICE/BAND MAY SPLIT', 'DATA CENTER/NEXT 40 EXITS', 'DRIVERLESS CAR/BANDLESS VENUE', 'SMILE, WE CAN/TELL BY THE EYES', 'SPEED LIMIT/ALLEGRO'],
};
const EVERY = 420, FIRST = 90, AHEAD = 420, APART = 130, MARKER = 160.9, STRAIGHT = 0.55, MILE = 1609, WIDEST = 7, EDGE = 15;
const walk = (pts) => { let run = 0; const at = [0]; for (let i = 1; i < pts.length; i++) at.push(run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { length: run, at: (d) => { let i = 1; while (i < pts.length - 1 && at[i] < d) i++; const [a, b] = [pts[i - 1], pts[i]], l = at[i] - at[i - 1] || 1, t = (d - at[i - 1]) / l; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, h: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } }; };
/** freeway: Freeway. bounds: of the map. under(x, z): is a street overhead? streetAt(x, z): the street there. */
export function gantries({ roads, ramps }, [w, n, e, s], under, streetAt) {
  const covered = (x, z) => x < w + EDGE || x > e - EDGE || z < n + EDGE || z > s - EDGE || under(x, z);
  const out = [], markers = []; let joke = 0; const onRamp = (x, z) => ramps.some((r) => r.pts.some((p) => Math.hypot(p[0] - x, p[1] - z) < 9));
  for (const r of [...roads].sort((a, b) => b.width - a.width)) {
    const about = ROADS[r.name]; if (!about) continue; const line = walk(r.pts);
    const way = (h) => { const c = about.axis ? Math.cos(h) : Math.sin(h); return Math.abs(c) < STRAIGHT ? null : about.axis ? (c < 0 ? 0 : 1) : (c > 0 ? 0 : 1); }; // z grows to the south
    for (let d = FIRST; d < line.length - 20; d += 30) {
      const p = line.at(d); if (way(p.h) === null || covered(p.x, p.z) || onRamp(p.x, p.z) || out.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < (Math.cos(o.h - p.h) > 0.5 ? EVERY : APART) && (Math.cos(o.h - p.h) > 0.5 || Math.hypot(o.x - p.x, o.z - p.z) < 28))) continue;
      let over = null; for (let k = 15; k < AHEAD && !over; k += 5) { if (d + k > line.length) break; const q = line.at(d + k); if (covered(q.x, q.z)) over = streetAt(q.x, q.z)?.street.name || null; }
      out.push({ ...p, half: Math.min(WIDEST, r.width / 2) + 1.4, road: r.name, words: [`${about.shield}|${about.to[way(p.h)]}`, over ? `YOU ARE UNDER/${signName(over)}` : joke++ % JOKES[1990].length] });
    }
    for (let d = MARKER / 2; d < line.length; d += MARKER) { const p = line.at(d), side = r.width / 2 + 0.9, x = p.x - Math.cos(p.h) * side, z = p.z + Math.sin(p.h) * side; if (covered(x, z) || onRamp(x, z)) continue; const m = about.mile + (about.axis ? -p.z : p.x) / MILE; markers.push({ x, z, h: p.h, words: `${about.shield}/${Math.max(0, m).toFixed(1)}` }); }
  }
  return { gantries: out, markers };
}
