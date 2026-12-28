/* Which festival has which pieces of festival-kinds.js, and where they go: round the stage, clear of everything else. No rendering. */
import { LOCALS } from './local-list.js';

const ALL = ['johns', 'trash'];
/** By the id of the stage in local-list.js. */
export const SHOWS = {
  comfest: ['tiedye', 'djembes', 'johns', 'hoops', 'lawnrow', 'trash'], 'doo-dah-parade': ['chairdrill', 'couchfloat', 'chairdrill', 'artcar', 'trash'], 'gallery-hop': ['easels', 'wine', 'canvases', 'saxman'], 'red-white-and-boom': ['mortars', 'blanketfam', 'johns', 'lawnrow', 'corndog', 'trash'],
  'columbus-arts-festival': ['chime', 'pots', 'canvases', 'easels', 'johns'], 'jazz-and-rib-fest': ['smoker', 'bones', 'saxman', 'smoker', 'lawnrow', ...ALL], 'independents-day-on-gay-street': ['artcar', 'hoops', 'sprayer', 'chairdrill'], 'independents-day-in-franklinton': ['artcar', 'sprayer', 'hoops', 'couchfloat', 'johns'],
  'fashion-meets-music-festival': ['runway', 'mannequins', 'velvet', 'stack', 'disco'], 'hot-times-festival': ['djembes', 'lawnrow', 'smoker', 'doubledutch', 'pots', 'trash'], 'pride-festival': ['rainbow', 'flagbearer', 'flagbearer', 'disco', 'johns', 'tiedye'], 'italian-festival': ['accordion', 'bocce', 'pasta', 'wine', 'trash'],
  'ohio-state-fair': ['corndog', 'prizes', 'prizes', 'blanketfam', 'johns', 'trash'], 'rock-on-the-range': ['stack', 'pit', 'stack', 'johns', 'pit', 'trash'], 'highball-halloween': ['costumes', 'disco', 'costumes', 'velvet', 'runway'], 'festival-latino': ['dancers', 'papel', 'congas', 'dancers', 'papel', 'trash'],
  'urban-scrawl': ['sprayer', 'sprayer', 'artcar', 'sprayer', 'stack'], 'oktoberfest-in-german-village': ['steins', 'tubaman', 'kegs', 'accordion', 'steins', 'johns'], 'oktoberfest-at-the-fairgrounds': ['steins', 'steins', 'kegs', 'tubaman', 'prizes', ...ALL], 'greek-festival': ['columns', 'linedance', 'baklava', 'linedance', 'trash'],
  gentrifest: ['velvet', 'condo', 'wine', 'mannequins', 'condo'], 'parking-lot-fest': ['outlet', 'cartgrill', 'stack', 'pit', 'trash'], 'porch-fest': ['yardsign', 'lawnrow', 'saxman', 'yardsign', 'tiedye'], 'zine-and-tape-swap': ['zines', 'zines', 'tiedye', 'outlet'], 'block-party-last-annual': ['cartgrill', 'doubledutch', 'stack', 'lawnrow', 'smoker'],
  'festival-of-festivals': ['steins', 'columns', 'dancers', 'smoker', 'costumes', 'tiedye', 'corndog', 'rainbow', 'accordion', 'velvet'],
};
/** How much room a piece wants round it, in metres; the rest get 1.6. */
const ROOM = { johns: 2.9, bocce: 2.2, runway: 2, linedance: 2.3, chairdrill: 2, rainbow: 2.3, artcar: 2, papel: 2, steins: 1.8, pit: 2, lawnrow: 2, doubledutch: 1.9 }, PLAIN = 1.6, FAR = 34, GOLDEN = 2.39996, STAGE = 4.2;
/** Everything round one stage: [{id, x, z, h}]. free(x, z, r): is there open ground? The pieces look at the crowd in front of the stage. */
export function layShow(stage, free) {
  const [id, , , X, Z, H] = stage, near = LOCALS.filter((l) => l !== stage && Math.hypot(l[3] - X, l[4] - Z) < FAR + 8).map((l) => [l[3], l[4], l[1] === 'tent' ? 2.2 : 1.7]), out = [], cx = X + Math.sin(H) * 9, cz = Z + Math.cos(H) * 9; near.push([X, Z, STAGE]);
  for (const kind of SHOWS[id] || []) { const room = ROOM[kind] || PLAIN; for (let i = 6; i < 420; i += 1) { const r = Math.sqrt(i) * 1.66, a = i * GOLDEN, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (r > FAR) break; if (near.some(([p, q, k]) => Math.hypot(p - x, q - z) < k + room) || !free(x, z, room)) continue; near.push([x, z, room]); out.push({ id: kind, x, z, h: Math.atan2(cx - x, cz - z) }); break; } }
  return out;
}
export const STAGES = LOCALS.filter((l) => l[1] === 'stage' && SHOWS[l[0]]);
