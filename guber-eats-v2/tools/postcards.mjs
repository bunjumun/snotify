/* Finds the curb nearest each postcard view: node tools/postcards.mjs. Writes src/postcard-list.js and nothing else. Row: part of town|what is behind you, a name or x,z|title|what it says on the back. */
import { writeFileSync } from 'node:fs';
import { city } from '../tests/world.js';
const { LOCALS } = await import('../src/local-list.js'), { NAMES } = await import('../src/name-list.js'), { VENUES } = await import('../src/venues.js'), { STREET } = await import('../src/street-list.js'), { METERS } = await import('../src/meter-list.js'), { unpack } = await import('../src/street-props.js'), { PATIO_LIST } = await import('../src/patio-list.js'), { onTrack } = await import('../src/train.js');
const ROWS = `
Downtown|136,108|Greetings from the Statehouse|They never finished the dome. We never finished the album
Downtown|Ohio Theatre|One night only|We are not playing here. We are parked here
Downtown|Columbus Museum of Art|Modern art|Mixed media: van, tape, regret
Downtown|Arch City|Arch City|Named for the arches. The arches are for parking under
Arena District|Nationwide Arena|Sold out|The parking lot. The parking lot is sold out
Arena District|One Arch Left|The last arch|They kept one so we would know what to miss
Scioto Mile|Miranova Condominiums|Life on the river|From up there we look like a very small band
Scioto Mile|Fountain Remix|Wish you were wet|The fountain has a set list. We do not
Short North|Magnolia Thunderpussy|The record store|We sold them our record. They sold us our record
Short North|Gallery Hop|Art is everywhere|Except the third floor, where we lived
Italian Village|Budd Dairy Food Hall|It was a dairy|Now it is nine lunches in a trench coat
Vic Village|Second Church of Christ Scientist|Porch country|Nobody up here owns fewer than two turrets
Harrison West|Battelle Memorial Institute|Science|They worked on the photocopier. We worked on the flyers
Weinland Park|Saint Sophia Orthodox Cathedral|Golden hour|The dome is gold. The van is tan
Milo-Grogan|Milo Arts|A school full of artists|Class of whenever the rent went up
Linden|Ohio State Fair|The fair|We opened for a cow made of butter. The cow went long
Linden|Hudson Market|Hudson Street|Three gas stations, two churches, one good sandwich
Campus|Mirror Lake|The lake|Do not jump in it. That is all anybody remembers
Campus|Newport Music Hall|America’s longest running rock club|Also our longest load in
Campus|Orton Hall|The bells|The only thing on campus that is ever in tune
Old North|Used Kids Records|Used kids|That is us. That is the whole caption
SoHud|Dick's Den|Jazz in the back|The band was bigger than the room. The room won
SoHud|Holy Name School|SoHud|South of Hudson, north of solvent
Clintonville|Clinton Heights Lutheran Church|Clintonville|We parked here for a minute. It is on the listserv
Clintonville|Clintonville Books|Quiet, please|The van was asked to use its indoor engine
Olde Towne East|Kelton House Museum|The haunted one|The ghost waved. We waved. It is a friendly block
King-Lincoln|Lincoln Theater King Arts Complex|The Avenue|Everybody good played here. Then us, in the lot
Franklinton|Columbus Idea Foundry|The Bottoms|We had an idea. It was tacos
Arena District|KEMBA Live!|Outdoor stage|We heard the whole show from this exact spot, for free
German Village|The Bookloft|Thirty two rooms of books|The drummer went in in October
German Village|Schmidt's Fudge Haus|Sausage and fudge|In that order. We learned the hard way
Brewery District|Shadowbox Live|The old breweries|It smelled like beer for a hundred years. Then like money
`.trim().split('\n').map((l) => l.split('|'));
const KINDS = [LOCALS.map((l) => [l[2], l[3], l[4]]), VENUES.map((v) => [v.name, v.x, v.z]), NAMES.map((n) => [n[2], n[0] / 10, n[1] / 10])];
const target = (name) => /^-?\d/.test(name) ? [name, ...name.split(',').map(Number)] : KINDS.flat().find((k) => k[0] === name) || KINDS.flat().find((k) => k[0].startsWith(name));
const small = [STREET, METERS].flatMap((o) => Object.values(o).flatMap(unpack)), out = [], missing = [];
const ok = (x, z) => { const s = city.street(x, z); return s && s.street.cls !== 0 && s.d < s.street.width / 2 + 3.4 && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => !city.onStreet(x + a * 0.7, z + b * 0.7, 0.35) && !city.pointInBuilding(x + a, z + b, 1, 0.4) && Math.abs(city.groundAt(x, z)) < 0.5) && !onTrack(x, z, 4) && !city.freeway?.at(x, z, -6) && !LOCALS.some((l) => Math.hypot(l[3] - x, l[4] - z) < 3.4) && !PATIO_LIST.some((l) => Math.hypot(l[1] - x, l[2] - z) < 3.6) && !small.some((p) => Math.hypot(p.x - x, p.z - z) < 1.5) && !out.some((o) => Math.hypot(o[2] - x, o[3] - z) < 45); };
for (const [area, name, title, line] of ROWS) {
  const t = target(name); if (!t) { missing.push(name); continue; } let best = null; for (let r = 9; r < 120 && !best; r += 1.2) for (let a = 0; a < 6.283; a += 1.4 / r) { const x = t[1] + Math.cos(a) * r, z = t[2] + Math.sin(a) * r; if (ok(x, z)) { best = [area, title, +x.toFixed(1), +z.toFixed(1), +t[1].toFixed(1), +t[2].toFixed(1), line]; break; } } if (best) out.push(best); else missing.push(`${name} (no room)`);
}
writeFileSync(new URL('../src/postcard-list.js', import.meta.url), `/* Written by tools/postcards.mjs: part of town, title, x, z, what is behind you x, z, what it says. */\nexport const POSTCARDS = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(out.length, 'postcards; missing', missing);
