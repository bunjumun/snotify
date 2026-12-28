/* The baked map and the real driving code, loaded once for the tests. Three comes from the vendored copy. */
import { readFileSync } from 'node:fs';
import { register } from 'node:module';
import { CityQuery, readStreets } from '../src/city-query.js';
import { Config, STARTS } from '../src/config.js';
import { Freeway } from '../src/freeway.js';
import { RoadGraph } from '../src/roads.js';
import { pairs, pointInRing } from '../src/util.js';

register(`data:text/javascript,${encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: ${JSON.stringify(new URL('../../vendor/three.module.min.js', import.meta.url).href)}, shortCircuit: true } : n(s, c); }`)}`);
const { VehiclePhysics } = await import('../src/driving.js');

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')), core = read('city'), pieces = new Map(core.pieces.map((k) => [k, read(`c/${k}`)]));
/** The pieces put back together, as the game has them once everything has loaded. */
const all = (k) => [...pieces.values()].flatMap((p) => p[k]), map = { ...core, buildings: all('buildings'), rails: all('rails'), banks: all('banks'), tiles: all('tiles') };
const buildings = map.buildings.map(([h, , block, name, , flat], id) => { const pts = pairs(flat), xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]); return { id, h: h / 10, block, name, pts, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }; });
const streets = readStreets(map.streets, map.names), bounds = map.bounds.map((v) => v / 10);
const freshCity = () => new CityQuery({ buildings, rails: map.rails, banks: map.banks, streets, bounds, curb: Config.curb, freeway: new Freeway(map.freeway) }), city = freshCity(), graph = new RoadGraph(streets);
const holes = map.tiles.flatMap((t) => [...(t.water || []), ...(t.trench || [])]).map((rings) => rings.map(pairs));
const boxOf = (ring) => ring.reduce(([a, b, c, d], [x, z]) => [Math.min(a, x), Math.max(b, x), Math.min(c, z), Math.max(d, z)], [Infinity, -Infinity, Infinity, -Infinity]);
const within = (list) => { const boxed = list.map((rings) => ({ rings, box: boxOf(rings[0]) })); return (x, z) => boxed.some(({ rings: [outer, ...inner], box: [a, b, c, d] }) => x >= a && x <= b && z >= c && z <= d && pointInRing(x, z, outer) && !inner.some((r) => pointInRing(x, z, r))); };
const inHole = within(holes), onDeck = within(map.tiles.flatMap((t) => [...(t.street || []), ...(t.walk || [])]).map((rings) => rings.map(pairs))); // bridge pavements are ground too
const overDrop = (x, z) => inHole(x, z) && !onDeck(x, z);

const HOME = STARTS.find((s) => s.id === 'downtown');
export { HOME, bounds, buildings, city, core, pieces, freshCity, graph, holes, map, overDrop, streets, VehiclePhysics };
