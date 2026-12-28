/* Turns one piece of the baked map into things to see and to hit. Each step ends in `yield`, so the work spreads over frames. */
import * as THREE from 'three';
import { buildBanks, buildBuildings, readBuildings } from './buildings.js';
import { Config } from './config.js';
import { buildGroundTile, groundMaterial, newSheet, paintStreet } from './ground.js';
import { archSpots, buildArches, buildLamps, buildParkedCars, buildRailings, buildTrees } from './props.js';
import { clearOfShops } from './shop-spots.js';
import { signSpots } from './sign-spots.js';
import { buildSigns } from './signs.js';
import { River } from './water.js';

const seedOf = (key) => { const [i, j] = key.split('_').map(Number); return i * 131 + j * 17 + 7; };

export class CityBuilder {
  /** chunks: where the pieces lie. onTile(mesh) hears of every tile of buildings, onSigns(mesh) of the signs on them. venues: who hangs their own sign. shops: the names over the food places' doors. */
  constructor({ scene, query, streets, chunks, tile, bounds, onTile, onSigns, venues, shops }) {
    Object.assign(this, { scene, query, chunks, tile, bounds, onTile, onSigns, venues, shops, props: [], blds: new Map() }); this.ground = groundMaterial(); this.ground.shadowSide = THREE.FrontSide; this.river = new River(); scene.add(this.river.group);
    this.streets = new Map(); this.arches = new Map(); const put = (m, x, z, v) => { const k = this.home(x, z); if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
    for (const s of streets) { const p = s.at(s.length / 2); put(this.streets, p.x, p.z, s); } for (const a of archSpots(streets)) put(this.arches, a.x, a.z, a);
    const spare = buildArches([{ x: 0, z: 0, h: 0, w: 5 }]).group; spare.traverse((o) => { o.visible = false; }); scene.add(spare); // compiled with the rest, so the first arch does not stall a frame
  }
  /** The piece a point belongs to; streets that stick out of the map count to its edge. */
  home(x, z) { const [x0, z0, x1, z1] = this.bounds; return this.chunks.key(Math.min(x1 - 1, Math.max(x0 + 1, x)), Math.min(z1 - 1, Math.max(z0 + 1, z))); }
  /** Nothing in the city moves, so its matrices are worked out once. */
  add(o) { o.updateMatrixWorld(true); o.traverse((c) => { c.matrixAutoUpdate = c.matrixWorldAutoUpdate = false; }); this.scene.add(o); }
  addProps(meshes) { meshes.forEach((m) => { m.visible = false; this.add(m); }); this.props.push(...meshes); }
  *solid(key, data) {
    const blds = readBuildings(data.buildings, data.first), { query } = this; this.blds.set(key, blds); for (let i = 0; i < blds.length; i += 60) { query.add(blds.slice(i, i + 60)); yield; } query.add([], data.rails, data.banks); yield;
    for (const t of data.tiles) { const m = buildGroundTile(t, this.ground); if (m) this.add(m); yield; }
    const sheet = newSheet(); for (const [i, s] of (this.streets.get(key) || []).entries()) { paintStreet(sheet, s); if (i % 40 === 39) yield; } if (sheet.pos.length) this.add(sheet.mesh(this.ground)); yield;
    for (const m of buildBuildings(blds, this.tile, this.bounds, (x, z) => query.street(x, z))) { if (m) { this.add(m); this.onTile(m); } yield; }
    if (data.banks.length || data.rails.length) { this.add(buildBanks(data.banks, data.rails, Config.waterY, Config.deck)); yield; } if (data.rails.length) this.add(buildRailings(data.rails)); this.river.add(data.tiles); yield;
    if (data.trees.length) this.addProps(buildTrees(data.trees, seedOf(key)));
  }
  /** Street furniture waits for the neighbours' buildings, so nothing is put inside one. */
  *furnish(key) {
    const streets = this.streets.get(key) || [], { query } = this, blocked = (x, z, r) => query.pointInBuilding(x, z, 1, r) || !!query.freeway?.ramp(x, z);
    const cars = buildParkedCars(streets, blocked, seedOf(key)); this.addProps(cars.meshes); for (const c of cars.solids) for (const o of [-1.25, 0, 1.25]) query.post(c.x + Math.sin(c.h) * o, c.z + Math.cos(c.h) * o, 0.9, 1.4); yield;
    this.addProps(buildLamps(streets, blocked)); yield;
    const blds = this.blds.get(key), spots = []; this.blds.delete(key); const taken = this.venues.add(blds), names = this.shops.build(key); if (names) { this.add(names); this.onSigns(names); } yield; for (let i = 0; i < blds.length; i += 30) { spots.push(...signSpots(blds.slice(i, i + 30).filter((b) => !taken.has(b.id)), query)); yield; } const signs = buildSigns(clearOfShops(spots, blds, this.shops.hung)); if (signs) { this.add(signs); this.onSigns(signs); } yield;
    const arches = this.arches.get(key); for (const spot of arches || []) { const a = buildArches([spot]); this.add(a.group); for (const p of a.posts) query.post(p.x, p.z, 0.2, 6); yield; }
  }
}
