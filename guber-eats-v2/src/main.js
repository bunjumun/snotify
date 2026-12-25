/* Guber Eats v2: Columbus at sunset. Loads the baked map, builds the city, drives the van. */
import * as THREE from 'three';
import { SUN, buildLights, buildSky, followSun, installHaze } from './atmosphere.js';
import { buildBanks, buildBuildings, readBuildings } from './buildings.js';
import { CityQuery, readStreets } from './city-query.js';
import { Config, QUALITY } from './config.js';
import { BaggieView } from './baggies-view.js';
import { Stash, eighths } from './baggies.js';
import { Doinks } from './doinks.js';
import { DoinkView, GentrifyView } from './gentrify-view.js';
import { Town } from './gentrify.js';
import { ChaseCamera, VehiclePhysics } from './driving.js';
import { buildGroundTile, groundMaterial, newSheet, paintStreet } from './ground.js';
import { Autopilot } from './autopilot.js';
import { ERAS, Run } from './eras.js';
import { Hunt } from './hunt.js';
import { HuntView } from './hunt-view.js';
import { Hud, money } from './hud.js';
import { Input } from './input.js';
import { Music } from './music.js';
import { OrderBook } from './orders.js';
import { PostFX } from './postfx.js';
import { buildArches, buildLamps, buildParkedCars, buildRailings, buildTrees, cullProps } from './props.js';
import { RoadGraph } from './roads.js';
import { Traffic } from './traffic.js';
import { Beacons, TrafficView } from './traffic-view.js';
import { mulberry32 } from './util.js';
import { buildVan } from './van.js';
import { River } from './water.js';

const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search);
const STEP = 1 / 120, SLOW_MS = 27, WINDOW_MS = 4000, PAINT_TILE = 480;
const nextFrame = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });

class Game {
  constructor() {
    this.state = 'load'; this.time = 0; this.acc = 0; this.quality = Number(params.get('q')) || 0; this.perf = { ms: 0, sum: 0, n: 0, since: 0 };
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.FogExp2(0x9a7a72, 0.001); this.camera = new THREE.PerspectiveCamera(58, 1, 0.3, Config.view);
    this.sky = buildSky(); this.scene.add(this.sky); this.sun = buildLights(this.scene, r); this.post = new PostFX(r); this.car = new VehiclePhysics(); this.chase = new ChaseCamera(this.camera); this.hud = new Hud(); this.music = new Music({ muted: params.has('mute') }); this.input = new Input((a) => this.act(a));
    addEventListener('resize', () => this.resize()); document.addEventListener('visibilitychange', () => { this.last = 0; });
  }
  async load() {
    const say = (t, k) => { $('loadText').textContent = t; $('bar').style.width = `${Math.round(k * 100)}%`; }; say('Reading the map', 0.05);
    const res = await fetch('data/columbus.json'); if (!res.ok) throw new Error(`Map file answered ${res.status}`); const map = await res.json(); $('credit').textContent = map.credit;
    const buildings = readBuildings(map.buildings), streets = readStreets(map.streets, map.names), bounds = map.bounds.map((v) => v / 10); this.map = { buildings, streets, food: map.food, blocks: map.blocks };
    this.query = new CityQuery({ buildings, rails: map.rails, streets, bounds, curb: Config.curb }); const blocked = (x, z, r) => this.query.pointInBuilding(x, z, 1, r), add = (o) => this.scene.add(o);
    say('Pouring streets', 0.15); await nextFrame(); const gm = groundMaterial(); gm.shadowSide = THREE.FrontSide; let t0 = performance.now();
    const breathe = async (text, k) => { if (performance.now() - t0 > 60) { say(text, k); await nextFrame(); t0 = performance.now(); } };
    const tiles = Object.values(map.tiles); for (const [i, t] of tiles.entries()) { const m = buildGroundTile(t, gm); if (m) add(m); await breathe('Pouring streets', 0.15 + 0.2 * i / tiles.length); }
    const sheets = new Map(); for (const s of streets) { const p = s.at(s.length / 2), k = `${Math.floor(p.x / PAINT_TILE)},${Math.floor(p.z / PAINT_TILE)}`; if (!sheets.has(k)) sheets.set(k, newSheet()); paintStreet(sheets.get(k), s); } for (const s of sheets.values()) if (s.pos.length) add(s.mesh(gm));
    let n = 0; const shells = []; for (const m of buildBuildings(buildings, map.tile)) { add(m); shells.push(m); n += 1; await breathe('Raising buildings', 0.4 + Math.min(0.35, n / 250 * 0.35)); }
    add(buildBanks(map.banks, map.rails, Config.waterY, Config.deck)); add(buildRailings(map.rails)); this.river = new River(tiles); add(this.river.mesh);
    say('Planting trees', 0.8); await nextFrame(); const cars = buildParkedCars(streets, blocked), arches = buildArches(streets); this.props = [...buildTrees(map.trees), ...buildLamps(streets, blocked), ...cars.meshes]; this.props.forEach(add); add(arches.group);
    for (const c of cars.solids) for (const o of [-1.25, 0, 1.25]) this.query.post(c.x + Math.sin(c.h) * o, c.z + Math.cos(c.h) * o, 0.9, 1.4); for (const p of arches.posts) this.query.post(p.x, p.z, 0.2, 6);
    this.van = buildVan({ year: 2020, accent: '#ff5a36', night: false }, mulberry32(9), 'struggle'); add(this.van); this.scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o !== this.van) o.updateMatrixWorld(); });
    const rng = mulberry32(Date.now() >>> 0); this.graph = new RoadGraph(streets); this.traffic = new Traffic(this.graph, this.query, rng); this.run = new Run(); this.traffic.count = this.carCount(); this.files = new Stash(this.graph, this.query, rng, Config.file, 'file'); this.hunt = new Hunt(this.graph, this.query, rng); this.huntView = new HuntView(this.files.list); add(this.huntView.group); this.query.movers = (x, z) => [...this.traffic.solids(x, z), ...this.hunt.solids(x, z)]; this.trafficView = new TrafficView(Config.traffic.count); this.beacons = new Beacons(); add(this.trafficView.group); add(this.beacons.group); this.town = new Town(buildings, map.sealed); this.orders = new OrderBook({ food: map.food, graph: this.graph, city: this.query, rng, town: this.town, run: this.run }); this.stash = new Stash(this.graph, this.query, rng); this.baggies = new BaggieView(this.stash.list); add(this.baggies.group); this.doinks = new Doinks(this.graph, this.query, rng, this.stash); this.doinkView = new DoinkView(this.doinks.list); this.gentry = new GentrifyView(shells); add(this.doinkView.group); add(this.gentry.group);
    if (params.has('demo')) { const auto = new Autopilot(this.graph, this.orders, this.traffic); this.pilot = (c, dt) => { const inp = auto.drive(c, dt); if (inp.reset) this.act('reset'); return inp; }; }
    say('Waiting for the light', 0.92); await nextFrame(); this.place(Config.start.x, Config.start.z, Config.start.heading); this.traffic.populate({ x: this.car.x, z: this.car.z, h: this.car.h }, true); this.resize(); this.update(0); await this.renderer.compileAsync(this.scene, this.camera); this.draw(0);
    say('Ready', 1); document.body.dataset.state = this.state = 'title'; if (params.has('go') || params.has('demo')) this.act('start');
  }
  carCount() { return Math.round(Config.traffic.count * this.run.era.traffic); }
  place(x, z, h) { const p = this.graph.pose(x, z, h); this.car.reset(p.x, p.z, p.h); this.chase.snap(this.car); }
  act(a) {
    if (a === 'mute') { this.music.toggle(); return; }
    if (a === 'start' && this.state === 'title') { document.body.dataset.state = this.state = 'play'; this.last = 0; this.music.play(); }
    else if (a === 'pause' && (this.state === 'play' || this.state === 'pause')) { document.body.dataset.state = this.state = this.state === 'play' ? 'pause' : 'play'; if (this.state === 'play') this.music.play(); else this.music.pause(); }
    else if (a === 'start' && this.state === 'pause') this.act('pause');
    else if (this.state === 'play' && a === 'boost') this.car.tryBoost(); else if (this.state === 'play' && a === 'reset') this.place(this.car.x, this.car.z, this.car.h);
  }
  setQuality(q) { this.quality = Math.min(q, QUALITY.length - 1); this.resize(); }
  resize() {
    const w = innerWidth || 2, h = innerHeight || 2, Q = QUALITY[this.quality], dpr = Math.min(devicePixelRatio || 1, Q.pixelRatio); this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.post.setSize(w, h, dpr); this.river?.setSize(w, h, Q.reflection);
    this.sun.castShadow = Q.shadow > 0; if (Q.shadow && this.sun.shadow.mapSize.x !== Q.shadow) { this.sun.shadow.mapSize.set(Q.shadow, Q.shadow); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.renderer.toneMapping = Q.post ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  }
  update(dt) {
    const c = this.car; this.input.poll();
    if (this.state === 'play' && dt) { this.acc = Math.min(0.1, this.acc + dt); const inp = this.pilot ? this.pilot(c, dt) : this.input.state; while (this.acc >= STEP) { for (const e of c.step(STEP, inp, this.query)) this.react(e); this.acc -= STEP; } this.steer = inp.steer; this.play(dt); } else if (dt) this.traffic.update(dt, c, { x: c.x, z: c.z, h: this.chase.yaw });
    this.time += dt; if (this.state === 'title' || this.state === 'load') { const a = c.h + 0.42 + Math.sin(this.time * 0.12) * 0.12; this.chase.orbit = true; this.chase.yaw = a; } else this.chase.orbit = false;
    this.chase.update(dt || 1e-3, c, this.query); if (this.free) { this.camera.position.set(...this.free[0]); this.camera.up.set(0, 1, 0); this.camera.lookAt(...this.free[1]); } const v = this.van; v.position.set(c.x, c.y, c.z); v.rotation.set(c.pitch, c.h, c.roll, 'YXZ'); v.userData.wheels.forEach((w, i) => { w.rotation.set(c.wheelSpin, i < 2 ? (this.steer || 0) * 0.42 : 0, 0); }); v.userData.flames.visible = c.boostT > 0; v.userData.speakers.update(0.12, this.time);
    this.trafficView.update(this.traffic.cars, this.camera.position.x, this.camera.position.z); if (this.state === 'play') this.beacons.update(this.orders, this.time); this.doinkView.update(this.time, this.doinks.lit); this.baggies.update(this.time, this.car.x, this.car.z, !this.doinks.lit && this.doinks.trip <= 0); this.huntView.update(this.time, c, this.hunt, !this.hunt.whistle && this.doinks.trip <= 0); if (dt) this.gentry.update(dt, this.renderer.domElement.height); if (dt) this.hud.update(dt, this);
  }
  /** Orders, traffic and what they do to the van. */
  play(dt) {
    const c = this.car, O = this.orders; this.traffic.update(dt, c, { x: c.x, z: c.z, h: this.chase.yaw }, { nearMiss: () => this.stunt('Near miss', Config.order.nearMiss) });
    for (const e of this.doinks.update(dt, c)) {
      if (e.type === 'doink') { this.hud.toast('DOINK', `Hit a building. Any building.${this.hunt.on ? ' The army lost you.' : ''}`, 'good'); this.hunt.end(); this.chase.shake = 0.3; }
      else if (e.type === 'unlit') this.hud.toast('Not lit yet', `Fill your stash with green baggies first. You have ${eighths(e.amount)}.`);
      else if (e.type === 'baggie') { if (e.full) this.hud.toast('Stash full', 'The DOINKs are lit. Go find one.', 'good'); else this.hud.toast(`+${eighths(e.worth)}`, `Stash ${eighths(e.amount)}`); }
    }
    this.secrets(dt); for (const e of O.update(dt, c)) {
      if (e.type === 'pickup') this.hud.toast('Order up', `Take it to ${e.order.who}`); else if (e.type === 'late') this.hud.toast('Too late', `${e.order.who} cancelled`, 'bad');
      else this.hud.toast(`${e.total < 0 ? '' : '+'}${money(e.total)}`, [`${money(e.order.base)} fare`, `${money(e.bonus)} for speed`, e.tips > 0.005 ? `${money(e.tips)} tip` : '', e.rent ? `${money(e.rent)} rent taken` : ''].filter(Boolean).join(', '), e.total < 0 ? 'bad' : 'good');
      if (e.type === 'deliver') this.decade(this.run.deliver());
    }
  }
  /** Bernstain folders, the trucks they bring and the whistle that ends it. */
  secrets(dt) {
    const c = this.car, live = this.doinks.trip <= 0;
    for (const e of this.files.update(dt, c, live && !this.hunt.whistle)) {
      if (!e.full) this.hud.toast(`Bernstain file ${e.amount}/${this.files.rules.needed}`, 'Somebody wants this kept quiet', 'good');
      else { this.files.spend(); this.hunt.start(c); this.hud.toast('You know too much', 'The army is after you. Blow the whistle at Broad and High, or hit a DOINK.', 'bad'); }
    }
    for (const e of this.hunt.update(dt, c, this.traffic.cars, live)) {
      if (e.type === 'whistle') { this.hud.toast('You blew the whistle', 'Nobody can bury it now', 'good'); this.decade(this.run.advance()); }
      else { const lost = this.orders.lose(); this.doinks.stash.spend(); this.hud.toast('Caught', lost ? `They took the file, your stash and ${lost.who}'s order` : 'They took the file and your stash', 'bad'); }
    }
  }
  /** What a finished decade changes: prices, tips, traffic and the light. Towers and the wallet carry over. */
  decade(e) {
    if (!e) return; this.traffic.count = this.carCount();
    if (e.type === 'era') this.hud.later(`Welcome to the ${e.to.id}`, e.to.tag, 'good'); else this.hud.later('You beat the economy', `Every decade, ${ERAS[0].id} to today, and ${money(this.orders.wallet)} to show for it`, this.orders.wallet < 0 ? 'bad' : 'good');
  }
  stunt(name, amount) { const got = this.orders.tip(amount); if (got) this.hud.toast(`${name} +${money(got)}`, '', 'good'); }
  gentrify(b) {
    const g = this.town.take(b); if (!g) return; this.gentry.replace(b, g.height); b.h = g.height; this.chase.shake = 0.6; // the walls stay where they were, only taller
    if (g.finished) { const bonus = g.bonus * this.orders.wage; this.orders.credit(bonus); this.hud.toast(`Block bonus +${money(bonus)}`, `Guber Eats thanks you. Tips +${Math.round(this.town.tipBoost * 100)}%, ${this.orders.open} orders open at once`, 'good'); } else this.hud.toast('Gentrified', `Rent now ${money(this.orders.rent)} a delivery${g.counts ? `, ${g.got} of ${g.need} on this block` : ''}`, 'bad');
  }
  /** What the physics reported this step. */
  react(e) {
    if (e.type === 'driftEnd') this.stunt('Drift', Config.order.drift); if (e.type !== 'impact' && e.type !== 'crash') return; if (e.speed > 6) this.chase.shake = Math.min(0.5, e.speed * 0.02); this.spillCd = this.spillCd || 0; if (this.doinks.trip > 0) { if (e.building && e.speed > Config.gentrify.hitSpeed) this.gentrify(e.building); return; } // nothing spills during a trip
    if (e.speed > 9 && this.time > this.spillCd) { this.spillCd = this.time + 1.2; const lost = this.orders.spill(); if (lost > 0.005) this.hud.toast(`Spilled ${money(lost)}`, 'Hard hits cost you tip', 'bad'); }
  }
  draw(dt) {
    const cam = this.camera, r = this.renderer; r.info.reset(); this.sky.material.uniforms.uTime.value = this.time; cullProps(this.props, cam.position.x, cam.position.z); cam.updateMatrixWorld(); followSun(this.sun, this.car.x, this.car.z, this.chase.yaw);
    if (!this.sun.castShadow || this.sun.shadow.map) this.river.render(r, this.scene, cam, this.time, []); /* the mirror borrows the last shadow map, so it waits for the first */ const dash = this.dash = THREE.MathUtils.damp(this.dash || 0, this.car.boostT > 0 ? 1 : 0, 6, dt); this.post.grade(this.run?.era.grade || ERAS[0].grade, dt ? 1 - Math.exp(-dt * 1.2) : 1); if (QUALITY[this.quality].post) this.post.render(this.scene, cam, this.time, dash, this.doinks.trip > 0 ? Math.max(0, this.doinks.level) : 0); else { r.setRenderTarget(null); r.render(this.scene, cam); }
  }
  frame(now) {
    const ms = this.last ? now - this.last : 16; this.last = now; const dt = Math.min(0.05, ms / 1000); if (this.state !== 'pause') this.update(dt); this.draw(dt);
    const p = this.perf; if (this.state === 'play' && document.visibilityState === 'visible') { p.sum += ms; p.n += 1; if (p.sum > WINDOW_MS) { p.ms = p.sum / p.n; if (p.ms > SLOW_MS && !params.has('q')) this.setQuality(this.quality + 1); p.sum = p.n = 0; } }
  }
}

installHaze(); const game = window.GuberV2 = new Game(); game.SUN = SUN;
/** Test handle: put the van somewhere and let the camera settle. */
game.look = (x, z, h, snap = true) => { if (snap) game.place(x, z, h); else { game.car.reset(x, z, h); game.chase.snap(game.car); } for (let i = 0; i < 40; i++) game.chase.update(0.05, game.car, game.query); return [Math.round(game.car.x), Math.round(game.car.z), game.query.street(game.car.x, game.car.z)?.street.name]; };
addEventListener('pointerdown', () => { if (game.state === 'play' && !game.music.wanted && !game.musicAsked) { game.musicAsked = true; game.music.play(); } });
$('play').addEventListener('click', () => game.act('start')); $('resume').addEventListener('click', () => game.act('start'));
game.load().then(() => { const loop = (t) => { game.frame(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }).catch((e) => { console.error('Guber Eats v2 could not start', e); document.body.dataset.state = 'error'; $('errorText').textContent = e.message; });
