/* Turns one piece of the baked map into things to see and to hit. Each step ends in `yield`, so the work spreads over frames. */
import { slim } from './slim.js';
import * as THREE from 'three';
import { buildBanks, buildBuildings, readBuildings } from './buildings.js';
import { BILLBOARDS, legsOf } from './billboards.js';
import { buildBillboard } from './billboards-view.js';
import { Config } from './config.js';
import { buildGroundTile, groundMaterial, newSheet, paintStreet } from './ground.js';
import { archSpots, buildArches, buildLamps, buildParkedCars, buildRailings, buildTrees, setParkedEra, treeSpots } from './props.js';
import { hidesFind, hidesMural } from './finds.js';
import { onTrack } from './train.js';
import { clearOfShops } from './shop-spots.js';
import { signSpots } from './sign-spots.js';
import { buildSigns } from './signs.js';
import { mulberry32, pairs } from './util.js';
import { River } from './water.js';

const seedOf = (key) => { const [i, j] = key.split('_').map(Number); return i * 131 + j * 17 + 7; };

const BARE = new THREE.BufferGeometry(); // what a piece wears after it has been undressed

/** Where a piece's trees stand, in metres: not in front of a mural, and not on the tracks. */
export const standing = (flat) => pairs(flat).filter(([x, z]) => !hidesMural(x, z) && !onTrack(x, z, 3.5));

export class CityBuilder {
  /** chunks: where the pieces lie. onTile(mesh) hears of every tile of buildings, onSigns(mesh) of the signs on them. onFurnished(buildings): a piece is complete, signs and all. onDressed(mesh): a tile got its shape back. venues: who hangs their own sign. shops: the names over the doors. extras: steeples, flyers and whatever else hangs on a building; each has build(key) and gives a mesh or null. */
  constructor({ scene, query, streets, chunks, tile, bounds, onTile, onSigns, onDressed, onFurnished, venues, shops, extras = [], bumpers = null, lots = null, onTrees = null, onParked = null }) {
    Object.assign(this, { scene, query, chunks, tile, bounds, onTile, onSigns, onDressed, onFurnished, venues, shops, extras, bumpers, lots, onTrees, onParked, props: [], gates: [], archesUp: true, blds: new Map(), dress: new Map() }); this.ground = groundMaterial(); this.ground.shadowSide = THREE.FrontSide; this.river = new River(); scene.add(this.river.group);
    this.streets = new Map(); this.arches = new Map(); this.boards = new Map(); const put = (m, x, z, v) => { const k = this.home(x, z); if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
    for (const s of streets) { const p = s.at(s.length / 2); put(this.streets, p.x, p.z, s); } for (const a of archSpots(streets)) put(this.arches, a.x, a.z, a); for (const b of BILLBOARDS) put(this.boards, b.x, b.z, b);
    const spare = buildArches([{ x: 0, z: 0, h: 0, w: 5 }]).group; spare.traverse((o) => { o.visible = false; }); scene.add(spare); // compiled with the rest, so the first arch does not stall a frame
  }
  /** The piece a point belongs to; streets that stick out of the map count to its edge. */
  home(x, z) { const [x0, z0, x1, z1] = this.bounds; return this.chunks.key(Math.min(x1 - 1, Math.max(x0 + 1, x)), Math.min(z1 - 1, Math.max(z0 + 1, z))); }
  /** Nothing in the city moves, so its matrices are worked out once. */
  add(o) { o.updateMatrixWorld(true); o.traverse((c) => { c.matrixAutoUpdate = c.matrixWorldAutoUpdate = false; }); this.scene.add(slim(o)); }
  /** The Short North has its arches only from 2002 on. */
  setEra(decade) { if (decade !== this.parked) { this.parked = decade; setParkedEra(decade); } this.archesUp = decade + 9 >= Config.arches; for (const g of this.gates) g.visible = this.archesUp; }
  addProps(meshes) { meshes.forEach((m) => { m.visible = false; this.add(m); }); this.props.push(...meshes); }
  *solid(key, data) {
    const blds = readBuildings(data.buildings, data.first), { query } = this; this.blds.set(key, blds); for (let i = 0; i < blds.length; i += 60) { query.add(blds.slice(i, i + 60)); yield; } query.add([], data.rails, data.banks); yield;
    const worn = []; this.dress.set(key, worn); for (const m of this.shapes(key, data, blds)) { if (m) { worn.push(m); this.add(m); if (m.userData.ranges) this.onTile(m); } yield; }
    if (data.banks.length || data.rails.length) { this.add(buildBanks(data.banks, data.rails, Config.waterY, Config.deck)); yield; } if (data.rails.length) this.add(buildRailings(data.rails)); this.river.add(data.tiles); yield;
    const trees = standing(data.trees); if (trees.length) { this.addProps(buildTrees(trees, seedOf(key))); this.onTrees?.(treeSpots(trees, mulberry32(seedOf(key)))); }
  }
  /** Ground, streets and buildings: nearly all of the city's memory, and always the same meshes in the same order for the same piece. */
  *shapes(key, data, blds) {
    for (const t of data.tiles) yield buildGroundTile(t, this.ground);
    const sheet = newSheet(); for (const [i, s] of (this.streets.get(key) || []).entries()) { paintStreet(sheet, s); if (i % 40 === 39) yield null; } yield sheet.pos.length ? sheet.mesh(this.ground) : null;
    yield* buildBuildings(blds, this.tile, this.bounds, (x, z) => this.query.street(x, z));
  }
  /** Let go of a piece's shapes. The meshes stay, so whoever holds one still holds the right one. */
  undress(key) { for (const m of this.dress.get(key)) { m.geometry.dispose(); m.geometry = BARE; m.visible = false; } }
  /** Build the shapes again and put them back on the same meshes. */
  *redress(key, data) {
    const worn = this.dress.get(key); let i = 0;
    for (const m of this.shapes(key, data, readBuildings(data.buildings, data.first))) { if (m) { const old = worn[i++]; old.geometry = slim(m).geometry; old.visible = true; if (old.userData.ranges) this.onDressed(old); } yield; }
  }
  /** Street furniture waits for the neighbours' buildings, so nothing is put inside one. */
  *furnish(key) {
    const streets = this.streets.get(key) || [], { query } = this, blocked = (x, z, r) => query.pointInBuilding(x, z, 1, r) || !!query.freeway?.ramp(x, z);
    const cars = buildParkedCars(streets, (x, z, r) => blocked(x, z, r) || hidesFind(x, z), seedOf(key), this.lots?.cars(key)); this.addProps(cars.meshes); for (const c of cars.solids) for (const o of [-1.25, 0, 1.25]) query.post(c.x + Math.sin(c.h) * o, c.z + Math.cos(c.h) * o, 0.9, 1.4); this.onParked?.(cars.solids); const worn = this.bumpers?.build(cars.solids); if (worn) this.add(worn); yield;
    this.addProps(buildLamps(streets, blocked)); yield;
    const blds = this.blds.get(key), spots = []; this.blds.delete(key); const taken = this.venues.add(blds), names = this.shops.build(key); if (names) { this.add(names); this.onSigns(names); } yield; for (const more of this.extras) { const m = more.build(key, blds); if (m) { this.add(m); this.onSigns(m); yield; } } for (let i = 0; i < blds.length; i += 30) { spots.push(...signSpots(blds.slice(i, i + 30).filter((b) => !taken.has(b.id)), query)); yield; } const signs = buildSigns(clearOfShops(spots, blds, this.shops.hung)); if (signs) { this.add(signs); this.onSigns(signs); } yield; this.onFurnished(blds); yield;
    for (const b of this.boards.get(key) || []) { this.add(buildBillboard(b, query.groundAt(b.x, b.z))); for (const [x, z] of legsOf(b)) query.post(x, z, 0.25, 6); yield; }
    const arches = this.arches.get(key); for (const spot of arches || []) { const a = buildArches([spot]); a.group.visible = this.archesUp; this.gates.push(a.group); this.add(a.group); for (const p of a.posts) query.post(p.x, p.z, 0.2, 6, () => this.archesUp); yield; }
  }
}
