/* Guber Eats v2: Columbus at sunset. Loads the baked map, builds the city, drives the van. */
import * as THREE from 'three';
import { VenueLineView } from './venue-line-view.js';
import { RiverView } from './river-view.js';
import { FestivalView } from './festival-view.js';
import { SCRAPS, Scrapbook } from './scrapbook.js';
import { GarageView } from './garage-view.js';
import { EavesView } from './eaves-view.js';
import { amenityOf, edgeOf } from './amenities.js';
import { BackDoorView } from './back-doors-view.js';
import { areaOf } from './order-words.js';
import { BandTalk } from './band.js';
import { TreeSignsView } from './tree-signs-view.js';
import { Postcards, framing } from './postcards.js';
import { PostcardView } from './postcards-view.js';
import { Buskers } from './buskers.js';
import { BUSKER_LIST } from './busker-list.js';
import { BuskerView } from './buskers-view.js';
import { Regulars, WHOLE_LIFE, saveMeetings, savedMeetings } from './regulars.js';
import { REGULAR_LIST } from './regular-list.js';
import { RegularsView } from './regulars-view.js';
import { Runaways } from './runaways.js';
import { RunawayView } from './runaways-view.js';
import { DustView } from './dust-view.js';
import { Noticing, boardFor } from './noticing.js';
import { BILLBOARDS } from './billboards.js';
import { repaint } from './billboards-view.js';
import { Legends, RULE as LEGEND } from './legends.js';
import { LEGEND_SPOTS } from './legend-spots.js';
import { LegendsView } from './legends-view.js';
import { RULE as TRAIL, Trails } from './trails.js';
import { TRAIL_LIST } from './trail-list.js';
import { TrailsView } from './trails-view.js';
import { keepsake } from './keepsakes.js';
import { MEETINGS, countMet, mysteryRows, regularRows } from './people-page.js';
import { BerniesView } from './bernies.js';
import { BOARD, TownBoard, curbAt, curbNear } from './town-board.js';
import { TownBoardView } from './town-board-view.js';
import { nightAt } from './gig-words.js';
import { merch } from './merch.js';
import { Parking } from './parking.js';
import { SETTLED, Settling } from './settling.js';
import { Practice } from './practice.js';
import { Reviews } from './reviews.js';
import { RecordStores } from './record-stores.js';
import { RecordView } from './record-view.js';
import { Crowd } from './crowd.js';
import { CARRY, CarryView } from './carry-view.js';
import { Remember } from './remember.js';
import { OpenMics } from './open-mic.js';
import { SoundCheck } from './sound-check.js';
import { MicView } from './mic-view.js';
import { FansView } from './fans-view.js';
import { FORGOT, LoadIn, listOf } from './load-in.js';
import { LoadInView } from './load-in-view.js';
import { steady } from './steady.js';
import { BIKE_CREWS } from './bike-crews.js';
import { Crews } from './crews.js';
import { CrewsView } from './crews-view.js';
import { BusTalk } from './bus-people.js';
import { BusPeopleView } from './bus-people-view.js';
import { ArtBoxView } from './artbox-view.js';
import { GHOST_SPOTS } from './ghost-list.js';
import { GhostView } from './ghost-view.js';
import { TreeThingsView } from './tree-things-view.js';
import { PoleView } from './pole-view.js';
import { SUN, buildLights, buildSky, followSun, installHaze } from './atmosphere.js';
import { CityBuilder } from './city-builder.js';
import { CityQuery, readStreets } from './city-query.js';
import { ChunkMap, CityStream } from './city-stream.js';
import { Config, QUALITY, STARTS } from './config.js';
import { BaggieView } from './baggies-view.js';
import { Stash, eighths } from './baggies.js';
import { CoffeeRun } from './coffee.js';
import { LATE, LateFood, SLEPT } from './late-food.js';
import { LateFoodView } from './late-food-view.js';
import { Finds, PLACES, clearOfFinds, landmarks, outNow, standing, wallOf } from './finds.js';
import { LocalsView, localPosts } from './locals-view.js';
import { StreetProps } from './street-props.js';
import { StreetPropsView } from './street-props-view.js';
import { writeText } from './signs.js';
import { CoffeeView } from './coffee-view.js';
import { Doinks } from './doinks.js';
import { Flight } from './flight.js';
import { FlightView } from './flight-view.js';
import { TripSound } from './trip-sound.js';
import { DoinkView, GentrifyView } from './gentrify-view.js';
import { Town, towerHeight } from './gentrify.js';
import { ChaseCamera, VehiclePhysics } from './driving.js';
import { Ace } from './ace.js';
import { DemoCam } from './demo-cam.js';
import { DemoTour, endsDemo } from './demo-tour.js';
import { BillView } from './bill-view.js';
import { ERAS, openEras, Run } from './eras.js';
import { Freeway, UNDER } from './freeway.js';
import { buildFreeway } from './freeway-view.js';
import { Household, homeOf, startCash } from './household.js';
import { Ceo } from './ceo.js';
import { CeoView, TicketView, fillEstate } from './money-view.js';
import { Hunt } from './hunt.js';
import { HuntView } from './hunt-view.js';
import { Hud, metres, money } from './hud.js';
import { Input } from './input.js';
import { getJson } from './get-json.js';
import { Music } from './music.js';
import { Sounds, saveLevel, savedLevel } from './sounds.js';
import { SaveSlot, pack, summary, worthKeeping } from './save.js';
import { ATTEMPT_SECONDS, BoxSaves, MARCH_LEVEL, ON_BOX, levelOf, report, reportLeaving } from './box.js';
import { BoxPanel } from './box-panel.js';
import { OrderBook } from './orders.js';
import { Picker } from './picker.js';
import { PostFX } from './postfx.js';
import { cullProps, lampSpots } from './props.js';
import { RoadGraph } from './roads.js';
import { Traffic } from './traffic.js';
import { Beacons, TrafficView } from './traffic-view.js';
import { mulberry32 } from './util.js';
import { VENUES, isOpen } from './venues.js';
import { ShopView, setBoardEra } from './shops-view.js';
import { NAMES, ROOFS } from './name-list.js';
import { Messages } from './messages.js';
import { STAGES } from './festivals.js';
import { bulletinsFor, happening } from './bulletins.js';
import { Radio } from './radio.js';
import { RoofView } from './roofs-view.js';
import { FLYERS } from './flyer-list.js';
import { CarLoadsView } from './car-loads-view.js';
import { BumperView } from './bumpers-view.js';
import { ShelterAdsView } from './shelter-ads-view.js';
import { FlyerView } from './flyers-view.js';
import { LOW_TAGS, TAGS } from './tag-list.js';
import { TagsView } from './tags-view.js';
import { openGround } from './behind.js';
import { DOG_LINE, Dog } from './dog.js';
import { DogView } from './dog-view.js';
import { NearSounds } from './near-sounds.js';
import { BehindView } from './behind-view.js';
import { OverheadView } from './overhead-view.js';
import { LOTS } from './lot-list.js';
import { BRICKS } from './brick-list.js';
import { BrickView } from './brick-view.js';
import { HouseNumbersView } from './house-numbers-view.js';
import { SteamView } from './steam-view.js';
import { BRIDGE_BANNERS } from './bridge-banner-list.js';
import { BridgeBannersView } from './bridge-banners-view.js';
import { CourtsView } from './courts-view.js';
import { HighwaySignsView } from './highway-signs-view.js';
import { HAULED, bigOf } from './haul.js';
import { lifeOf } from './van-load.js';
import { WindowSignsView } from './window-signs-view.js';
import { BLADES, CORNER_NAMES } from './corner-list.js';
import { unpackBlades } from './corner-signs.js';
import { CornerSignsView } from './corner-signs-view.js';
import { StopSignsView } from './stop-signs-view.js';
import { LotView } from './lot-view.js';
import { WalkMarksView } from './walk-marks-view.js';
import { RiversideView } from './riverside-view.js';
import { BalconyView } from './balcony-view.js';
import { PorchRoofsView } from './porch-roofs-view.js';
import { STAND_BY } from './stand-kinds.js';
import { STAND_LIST } from './stand-list.js';
import { PATIO_BY } from './patio-kinds.js';
import { PATIO_LIST } from './patio-list.js';
import { PARTY_BY } from './party-kinds.js';
import { PARTY_LIST } from './party-list.js';
import { TRACKSIDE_BY } from './trackside-kinds.js';
import { TRACKSIDE_LIST } from './trackside-list.js';
import { notesNow, shoutsNow } from './right-now.js';
import { RoadFeel } from './road-feel.js';
import { RoadMarksView } from './road-marks-view.js';
import { Grounds } from './grounds.js';
import { GroundsView } from './grounds-view.js';
import { Critters } from './critters.js';
import { CritterView } from './critters-view.js';
import { MothsView } from './moths-view.js';
import { DuskView } from './dusk-view.js';
import { SkyOdd } from './sky-odd.js';
import { SkyTraffic } from './sky-traffic.js';
import { TrainView, Trains } from './train-view.js';
import { SKIES, Weather } from './weather.js';
import { WeatherThingsView } from './weather-things-view.js';
import { WeatherView } from './weather-view.js';
import { buildRide } from './rides-view.js';
import { RIDES, rideOf } from './rides.js';
import { SkateDoors } from './skate-door.js';
import { SkateMode } from './skate-mode.js';
import { PeopleView, RivalView } from './street-view.js';
import { Rivals } from './rivals.js';
import { Walkers } from './walkers.js';
import { DoorView } from './skate-view.js';
import { MarchMode } from './march-mode.js';
import { labelTouch } from './touch.js';
import { VenueView } from './venues-view.js';
const AWAY = 1e5;

const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search);
const STEP = 1 / 120, ROOM = 40 /* junctions */, SLOW_MS = 27, WINDOW_MS = 4000;
const nextFrame = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });


class Game {
  constructor() {
    this.state = 'load'; this.time = 0; this.acc = 0; this.quality = Number(params.get('q')) || 0; this.perf = { ms: 0, sum: 0, n: 0, since: 0 };
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false; $('gl').addEventListener('webglcontextrestored', () => window.location.reload()); /* slim.js keeps no copy to draw from again; the drive is saved */
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.FogExp2(0x9a7a72, 0.001); this.camera = new THREE.PerspectiveCamera(58, 1, 0.3, Config.view);
    this.sky = buildSky(); this.scene.add(this.sky); this.weather = new Weather(); this.weatherView = new WeatherView(); this.scene.add(this.weatherView.group); this.sun = buildLights(this.scene, r); this.post = new PostFX(r); this.sounds = new Sounds({ muted: params.has('mute'), level: savedLevel() }); this.wireLevel(); this.songs = true; this.car = new VehiclePhysics(); this.chase = new ChaseCamera(this.camera); this.hud = new Hud(); this.music = new Music({ muted: params.has('mute'), after: new Promise((r) => { this.cityIn = r; }) /* two big downloads at once made the box drop one */ }); this.input = new Input((a) => this.act(a));
    addEventListener('resize', () => this.resize()); document.addEventListener('visibilitychange', () => { this.last = 0; });
  }
  /** The whole street map, but no buildings yet: enough to choose where to start. */
  async load() {
    const core = this.core = await getJson('data/city.json', { tries: 4 }), bounds = core.bounds.map((v) => v / 10); this.cityIn(); this.credit = core.credit; $('credit').textContent = core.credit; const streets = this.streets = readStreets(core.streets, core.names);
    this.query = new CityQuery({ streets, bounds, curb: Config.curb, freeway: new Freeway(core.freeway) }); this.graph = new RoadGraph(streets); const chunks = new ChunkMap(bounds, core.piece, core.pieces), pieces = new Map(this.graph.edges.map((e) => [e, chunks.touched(e.st.pts)])); this.gentry = new GentrifyView(); this.gentry.gap = (x, z) => this.query.street(x, z)?.d ?? 99; this.venues = new VenueView(); this.scene.add(this.venues.group);
    this.treeThings = new TreeThingsView(); this.treeSigns = new TreeSignsView((x, z) => this.query.street(x, z)); this.weatherThings = new WeatherThingsView(); this.artBoxes = new ArtBoxView(); this.drift = new RiverView(); this.bernies = new BerniesView((x, z, r, up) => this.query.post(x, z, r, 1.2, up)); this.lines = new VenueLineView((x, z) => !this.query.onStreet(x, z, 0) && !this.query.pointInBuilding(x, z, 1)); this.coffees = this.caughtLoose = this.knocks = 0; this.noticing = new Noticing(); this.runaways = new Runaways((x, z) => this.query.street(x, z)); this.runawayView = new RunawayView((x, z) => this.query.groundAt(x, z)); this.regulars = new Regulars(REGULAR_LIST, savedMeetings(), saveMeetings); this.regularsView = new RegularsView(this.regulars.all, (x, z) => this.query.groundAt(x, z)); this.gifts = new Set(); this.trails = new Trails(TRAIL_LIST); this.trailsView = new TrailsView(this.trails.all, (x, z) => this.query.groundAt(x, z)); this.buskers = new Buskers(BUSKER_LIST); this.buskerView = new BuskerView(this.buskers.all, (x, z) => this.query.groundAt(x, z)); for (const b of this.buskers.all) this.query.post(b.x, b.z, 0.45, 1.7, () => this.run?.era.decade === b.decade); this.cards = new Postcards(); this.cardView = new PostcardView(this.cards.list, (x, z) => this.query.groundAt(x, z)); for (const p of this.cards.list) this.query.post(p.x, p.z, 0.5, 2.2); this.backDoors = new BackDoorView((x, z) => !this.query.onStreet(x, z, 0.2) && !this.query.pointInBuilding(x, z, 1, 0.1), (x, z) => this.query.groundAt(x, z), (x, z, r, up) => this.query.post(x, z, r, 1.8, up), (x, z) => { const s = this.query.street(x, z); return !!s && s.street.cls !== 3 && s.d < s.street.width / 2 + 7; }); this.backTalk = new BusTalk(this.backDoors.stops, Math.random, (x, z, decade) => this.backDoors.said(x, z, decade), 10);
    this.venues.onChange = (fell) => { if (fell) { this.lines.fall(); this.backDoors.fall(); this.bernies.fall(); } else { this.lines.open(VENUES, this.venues.spots); this.backDoors.open(VENUES, this.venues.spots); this.bernies.open(VENUES, this.venues.spots); } };
    this.carLoads = new CarLoadsView(); this.carTalk = new BusTalk(this.carLoads.stops, Math.random, (x, z, d) => this.carLoads.said(x, z, d));
    this.dust = new DustView(); this.builder = new CityBuilder({ onParked: (cars) => { this.carLoads.park(cars); const film = this.dust.build(cars); if (film) this.scene.add(film); }, bumpers: this.bumpers = new BumperView(), scene: this.scene, query: this.query, streets, chunks, tile: core.tile, bounds, onTile: (m) => this.gentry.add(m), onSigns: (m) => this.gentry.addSigns(m), onDressed: (m) => this.gentry.rewipe(m), onFurnished: (blds) => this.raise(blds), venues: this.venues, shops: this.shops = new ShopView({ food: [...core.food, ...NAMES], graph: this.graph, query: this.query, homeOf: (x, z) => chunks.key(x, z) }), lots: this.lots = new LotView(LOTS), onTrees: (t) => { this.treeThings.plant(t); this.treeSigns.plant(t); }, extras: [this.porchRoofs = new PorchRoofsView(), this.balconies = new BalconyView(() => this.query), this.garages = new GarageView(() => this.query), this.eaves = new EavesView(), this.lots, this.poles = new PoleView((k) => lampSpots(this.builder.streets.get(k) || [], (x, z, r) => this.query.pointInBuilding(x, z, 1, r) || !!this.query.freeway?.ramp(x, z))), this.moths = new MothsView((k) => lampSpots(this.builder.streets.get(k) || [], (x, z, r) => this.query.pointInBuilding(x, z, 1, r) || !!this.query.freeway?.ramp(x, z))), this.numbers = new HouseNumbersView(), this.bricks = new BrickView({ rows: BRICKS, homeOf: (x, z) => chunks.key(x, z) }), this.windowSigns = new WindowSignsView((k) => this.shops.spots.get(k) || []), new RoofView({ rows: ROOFS, query: this.query, homeOf: (x, z) => chunks.key(x, z) }), this.ghosts = new GhostView({ text: GHOST_SPOTS, query: this.query, homeOf: (x, z) => chunks.key(x, z) }), this.tags = new TagsView({ text: TAGS, low: LOW_TAGS, query: this.query, homeOf: (x, z) => chunks.key(x, z) }), this.flyers = new FlyerView({ text: FLYERS, query: this.query, homeOf: (x, z) => chunks.key(x, z) }), this.walkMarks = new WalkMarksView((k) => this.builder.streets.get(k) || [], (x, z) => (this.query.onStreet(x, z, 0.3) || this.query.pointInBuilding(x, z, 1, 0.2) || this.query.freeway?.at(x, z) || this.query.freeway?.ramp(x, z) ? null : this.query.groundAt(x, z))), this.marks = new RoadMarksView((k) => this.builder.streets.get(k) || []), this.overhead = new OverheadView({ streetsOf: (k) => this.builder.streets.get(k) || [], groundAt: (x, z) => this.query.groundAt(x, z), blocked: (x, z) => this.query.pointInBuilding(x, z, 1, 0.4) || this.query.onStreet(x, z, 0.1) || !!this.query.freeway?.at(x, z) || !!this.query.freeway?.ramp(x, z), stand: (x, z) => this.query.post(x, z, 0.17, 8) }), this.behind = new BehindView({ groundAt: (x, z) => this.query.groundAt(x, z), stand: (x, z, r) => this.query.post(x, z, r, 2), streetAt: (x, z) => this.query.street(x, z), busy: (b) => ROOFS.some(([x, z]) => x / 10 > b.x0 - 1 && x / 10 < b.x1 + 1 && z / 10 > b.z0 - 1 && z / 10 < b.z1 + 1), free: (...at) => clearOfFinds(...at) && openGround(this.query, ...at) })] }); this.scene.add(this.behind.group); this.scene.add(this.weatherThings.group, this.artBoxes.group, this.overhead.group, this.treeThings.group, this.treeSigns.group, this.lines.group, this.backDoors.group, this.cardView.group, this.buskerView.group, this.regularsView.group, this.bernies.group, this.trailsView.group, this.runawayView.group, this.drift.group); this.props = this.builder.props; this.river = this.builder.river; this.sheets = new BridgeBannersView(BRIDGE_BANNERS); this.scene.add(this.sheets.group); this.courts = new CourtsView(); this.scene.add(this.courts.group); this.highway = new HighwaySignsView({ freeway: this.query.freeway, bounds, covered: (x, z) => this.query.onStreet(x, z, 2), streetAt: (x, z) => this.query.street(x, z) }); this.scene.add(this.highway.group); this.builder.add(buildFreeway(this.query.freeway, this.builder.ground));
    this.stream = new CityStream({ map: chunks, fetchPiece: (key) => getJson(`data/c/${key}.json`), make: { solid: (key, data) => this.builder.solid(key, data), open: (key) => this.builder.furnish(key), undress: (key) => this.builder.undress(key), redress: (key, data) => this.builder.redress(key, data), opened: () => { this.fresh = true; } } });
    this.query.gate = (x, z, room) => this.stream.gate(x, z, room); this.openStreets = (root) => this.graph.grow((e) => this.stream.drivable(pieces.get(e)), root);
    this.picker = new Picker({ starts: STARTS, rides: RIDES, ride: params.get('ride'), home: params.get('home'), eras: openEras(), era: params.get('era'), streets, bounds }); this.slot = new SaveSlot(core.buildings); this.offer(this.slot.read()); this.boxPanel = new BoxPanel(new BoxSaves(core.buildings), (run) => { this.saved = run; this.carryOn(); }); $('boxLoad').hidden = $('boxSave').hidden = !ON_BOX; document.body.dataset.state = this.state = 'title'; const wish = STARTS.find((s) => s.id === params.get('at')); this.wantMarch = params.has('march'); if (wish || params.has('go') || params.has('demo')) this.begin(wish || this.picker.choice);
  }
  /** Put the saved run on the menu, if there is one. */
  offer(saved) {
    this.saved = saved; $('carryOn').hidden = !saved; if (!saved) return;
    $('carryNote').textContent = summary(saved);
  }
  /** Pick the saved run up where the van stood. */
  carryOn() { const s = this.saved; if (s) this.begin({ name: 'the streets you left', x: s.x, z: s.z, heading: s.h }, s); }
  /** Save the run. A fresh one waits until something has happened, so a look around does not cost you the old one. The demo driver never saves. */
  keep() { this.saveT = Config.saveEvery; if (this.pilot || !this.doors || ['title', 'load', 'error', 'over'].includes(this.state)) return; const s = pack(this.board ? Object.create(this, { car: { value: this.board.parked } }) /* a saved run starts at your ride */ : this, this.core.buildings); if (this.old || worthKeeping(s)) this.slot.write(s); }
  /** A decade or the march is behind you: that helps the ship's drive on the box. */
  async cleared(level) { this.levelT = 0; if (await report(level, 'clear', !!this.pilot) > 0) this.hud.later('Signal accepted', 'The ENIAS drive pieced a little more of itself together', 'good'); }
  /** Leaving after a real try counts a little too. */
  leaving() { if (this.levelT >= ATTEMPT_SECONDS) reportLeaving(this.march ? MARCH_LEVEL : levelOf(this.run.era), 'attempt', !!this.pilot); this.levelT = 0; }
  /** Towers of a saved run go up as their part of town arrives. */
  raise(blds) {
    if (!this.old?.taken.length) return; this.owed ??= new Set(this.old.taken.map(([id]) => id)); const list = blds.filter((b) => this.owed.has(b.id)).map((b) => [b, towerHeight(b)]); if (!list.length) return;
    this.gentry.stand(list); for (const [b, h] of list) { this.behind.clear(b); this.porchRoofs.clear(b); this.balconies.clear(b); this.garages.clear(b); this.eaves.clear(b); b.h = h; this.demolish(this.venues.fall(b.id)); }
  }
  /** These venues are gone: no more gigs, no more skating. During loading there is nobody to tell yet. */
  demolish(lost) { if (!this.doors) { this.fallen = [...(this.fallen || []), ...lost]; return; } for (const v of lost) { this.orders.shut(v.id); for (const d of this.doors.list) if (d.name === v.name) d.shut = true; } }
  /** Is there enough open street around a saved spot to work from? The menu's starts are chosen so that there is. */
  roomy() { if (this.stream.open.size === this.tried) return false; this.tried = this.stream.open.size; this.openStreets(this.root); return this.stream.done || (this.graph.main.size >= ROOM && this.core.food.some(([x, z]) => { const at = this.graph.locate(x / 10, z / 10, null, true); return at && at.gap < Config.order.maxWalk && this.graph.reachable(at.e); })); }
  /** Load the chosen part of town, then drive. The rest of the city keeps arriving meanwhile. */
  async begin(start, old = null) {
    if (this.state !== 'title') return; this.old = old; document.body.dataset.state = this.state = 'load'; others?.postMessage('driving'); this.sound(); const say = (t, k) => { $('loadText').textContent = t; $('bar').style.width = `${Math.round(k * 100)}%`; }, S = this.stream, add = (o) => this.scene.add(o), { core, graph } = this, t0 = performance.now();
    this.root = graph.locate(start.x, start.z, null, true).e.a; S.startAt(start.x, start.z, Config.stream.reach); while (!S.ready || (old && !this.roomy())) { S.tick(40); say(S.failed ? 'The map is slow to answer, trying again' : `Building ${start.name}`, S.startShare * 0.92); await nextFrame(); if (!S.jobs.length) await new Promise((r) => { setTimeout(r, 15); }); }
    this.fresh = false; this.openStreets(this.root); const rng = mulberry32(Date.now() >>> 0), base = [graph, this.query, rng];
    const ride = this.ride = old ? rideOf(old.ride) : this.picker.ride; this.car.setRide(ride.drive); this.sounds.ride(ride.id); this.chase.setView(ride.cam); this.van = buildRide(ride.id); add(this.van.group); this.traffic = new Traffic(...base); this.run = old ? Run.from(old) : new Run(this.picker.era.id); this.venues.setEra(this.run.era.decade); this.builder.setEra(this.run.era.decade); setBoardEra(this.run.era.decade); this.flyers.setEra(this.run.era.decade); this.treeSigns.setEra(this.run.era.decade); this.tags.setEra(this.run.era.decade); this.ghosts.setEra(this.run.era.decade); this.walkMarks.setEra(this.run.era.decade); this.artBoxes.setEra(this.run.era.decade); this.poles.setEra(this.run.era.decade); this.bumpers.setEra(this.run.era.decade); this.dust.setEra(this.run.era.decade); this.marks.setEra(this.run.era.decade); this.highway.setEra(this.run.era.decade); this.courts.setEra(this.run.era.decade); this.sheets.setEra(this.run.era.decade); this.windowSigns.setEra(this.run.era.decade); this.traffic.count = this.carCount(); this.files = new Stash(...base, Config.file, 'file'); this.hunt = new Hunt(...base); this.hunt.pace = Math.min(1, this.car.spec.maxSpeed / Config.car.maxSpeed); this.huntView = new HuntView(this.files.list); add(this.huntView.group); this.rivals = new Rivals(...base); this.rivals.pace = Math.min(1, this.car.spec.maxSpeed / Config.car.maxSpeed); this.rivalView = new RivalView(this.rivals.vans.length); add(this.rivalView.group); this.walkers = new Walkers(...base); this.walkers.now = () => shoutsNow(happening(this.now())); this.walkers.decade = this.traffic.decade = this.run.era.decade; this.peopleView = new PeopleView(this.query); add(this.peopleView.group); this.grounds = new Grounds(); this.groundsView = new GroundsView(); add(this.groundsView.group); this.critters = new Critters(this.query, rng); this.critterView = new CritterView(); add(this.critterView.group); this.dog = new Dog(this.query, rng); this.dogView = new DogView(); add(this.dogView.group); this.skyTraffic = new SkyTraffic(); this.skyTraffic.setEra(this.run.era.decade); add(this.skyTraffic.group); this.skyOdd = new SkyOdd(Math.floor(Math.random() * 1e6)); add(this.skyOdd.group); this.dusk = new DuskView(this.query); this.dusk.setEra(this.run.era.decade); add(this.dusk.group); add(this.moths.points); this.steam = new SteamView(this.streets, (x, z) => this.query.groundAt(x, z)); add(this.steam.points); this.trains = new Trains(rng); this.traffic.crossing = (x, z, h) => this.trains.room(x, z, h); this.trainView = new TrainView(this.query); add(this.trainView.group); this.query.movers = (x, z) => [...this.trains.solids(x, z), ...this.rivals.solids(x, z), ...this.traffic.solids(x, z), ...this.hunt.solids(x, z)]; this.trafficView = new TrafficView(Config.traffic.count); this.trafficView.setEra(this.run.era.decade); this.beacons = new Beacons(); add(this.trafficView.group); add(this.beacons.group);
    const home = old ? homeOf(old.home) : this.picker.home; this.startId = start.id; this.town = Town.sized(core.blocks); if (old) this.town.restore(old.taken); this.radio = new Radio(Math.random); this.messages = new Messages(Math.random); this.orders = new OrderBook({ food: core.food, graph, city: this.query, rng, town: this.town, run: this.run, ride, home }); this.orders.about = (x, z) => notesNow(this.at(x, z)); this.house = new Household(home, this.orders, { run: this.run, town: this.town, books: old?.books }); this.orders.wallet = startCash(home, this.run.era); this.tickets = new Stash(...base, Config.ticket, 'ticket'); this.ticketView = new TicketView(this.tickets.list); add(this.ticketView.group); this.ceo = new Ceo(this.walkers); this.ceoView = new CeoView(this.query); add(this.ceoView.group); this.stash = new Stash(...base); this.baggies = new BaggieView(this.stash.list); add(this.baggies.group); this.doinks = new Doinks(...base, this.stash); this.doinkView = new DoinkView(this.doinks.list); add(this.doinkView.group); add(this.gentry.group); this.flight = new Flight({ target: () => this.orders.target, ground: (x, z) => this.query.groundAt(x, z), roof: (x, z, y) => this.query.buildingAt(x, z, y), pose: (x, z, h) => graph.pose(x, z, h) }); this.flightView = new FlightView((...a) => this.gentry.puff(...a)); add(this.flightView.group); this.tripSound ||= new TripSound(); this.coffee = new CoffeeRun(this.orders.places, graph, rng); this.coffeeView = new CoffeeView(this.coffee); add(this.coffeeView.group); this.late = new LateFood(this.orders.places, (s) => s.at.e.open && graph.main.has(s.at.e.a)); this.lateView = new LateFoodView(this.late); add(this.lateView.group); this.finds = new Finds(); this.scraps = new Scrapbook(); this.legends = new Legends(LEGEND_SPOTS, this.run.era.decade, Math.random, (k) => this.scraps.got.has(`legend/${k.id}`)); this.legendsView = new LegendsView((x, z) => this.query.groundAt(x, z)); add(this.legendsView.group); for (const l of this.legends.all) if (l.kind.r) this.query.post(l.x, l.z, l.kind.r, l.kind.h); this.rumorIn = LEGEND.rumor; this.hud.heard = (line) => { const full = this.scraps.hear(line); if (full) this.hud.later(`Scrapbook page full: ${full.name}`, full.full, 'good'); }; this.locals = new LocalsView(PLACES, (x, z) => this.query.groundAt(x, z), (p) => this.hangs(p)); add(this.locals.group); for (const [x, z, r, h, p] of localPosts(PLACES)) this.query.post(x, z, r, h, () => standing(p, this.run.era.decade)); this.streetProps = new StreetProps(); this.streetPropsView = new StreetPropsView(this.streetProps, (x, z, y) => this.query.groundAt(x, z, y)); add(this.streetPropsView.group); this.busPeople = new BusPeopleView(this.streetProps.items.filter((i) => i.kind.id === 'stop' || i.kind.id === 'shelter'), (x, z) => !this.query.onStreet(x, z, 0.25) && !this.query.pointInBuilding(x, z, 1, 0.3)); add(this.busPeople.group); this.crews = new Crews(graph, (x, z) => !this.query.onStreet(x, z, 0.3) && !this.query.bulky(x, z) && !this.query.pointInBuilding(x, z, 1, 0.4), Math.random); this.bikes = new Crews(graph, (x, z) => !this.query.onStreet(x, z, 0.3) && !this.query.bulky(x, z) && !this.query.pointInBuilding(x, z, 1, 0.4), Math.random, { kinds: BIKE_CREWS, pace: 3.6 }); this.feel = new RoadFeel(BRICKS, (x, z) => this.query.street(x, z)?.street); this.crewsView = new CrewsView(); add(this.crewsView.group); this.bikesView = new CrewsView(); add(this.bikesView.group); this.riverside = new RiversideView((x, z) => this.query.groundAt(x, z)); add(this.riverside.group); this.bankTalk = new BusTalk(this.riverside.stops, Math.random, (x, z) => this.riverside.said(x, z)); this.trackside = new RiversideView((x, z) => this.query.groundAt(x, z), { list: TRACKSIDE_LIST, by: TRACKSIDE_BY, stand: (x, z, r) => this.query.post(x, z, r, 3) }); add(this.trackside.group); add(this.carLoads.group); this.parties = new RiversideView((x, z) => this.query.groundAt(x, z), { list: PARTY_LIST, by: PARTY_BY }); add(this.parties.group); add(this.porchRoofs.group); add(this.balconies.group); add(this.garages.group); add(this.eaves.group); this.garageTalk = new BusTalk(this.garages.stops, Math.random, (x, z, decade) => this.garages.said(x, z, decade), 9); this.patios = new RiversideView((x, z) => this.query.groundAt(x, z), { list: PATIO_LIST, by: PATIO_BY, stand: (x, z, r, up) => this.query.post(x, z, r, 1.2, up) }); add(this.patios.group); this.patioTalk = new BusTalk(this.patios.stops, Math.random, (x, z) => this.patios.said(x, z), 11); this.stands = new RiversideView((x, z) => this.query.groundAt(x, z), { list: STAND_LIST, by: STAND_BY, stand: (x, z, r, up) => this.query.post(x, z, r, 2, up) }); add(this.stands.group); this.standTalk = new BusTalk(this.stands.stops, Math.random, (x, z) => this.stands.said(x, z), 11); this.partyTalk = new BusTalk(this.parties.stops, Math.random, (x, z) => this.parties.said(x, z), 14); this.trackTalk = new BusTalk(this.trackside.stops, Math.random, (x, z) => this.trackside.said(x, z)); this.festivals = new FestivalView((x, z, r) => !this.query.onStreet(x, z, r) && !this.query.pointInBuilding(x, z, 1, r) && !this.query.freeway?.at(x, z) && !this.query.freeway?.ramp(x, z), (x, z) => this.query.groundAt(x, z)); add(this.festivals.group); this.busTalk = new BusTalk(this.busPeople.stops, Math.random); this.cornerSigns = new CornerSignsView({ corners: this.streetProps.items.filter((i) => i.kind.id === 'cornersign'), stops: this.streetProps.items.filter((i) => i.kind.id === 'stopsign'), blades: unpackBlades(BLADES), list: CORNER_NAMES, groundAt: (x, z) => this.query.groundAt(x, z) }); add(this.cornerSigns.group); this.stopSigns = new StopSignsView(this.streetProps.items.filter((i) => i.kind.id === 'stop'), (x, z) => this.query.street(x, z)?.street.name, (x, z) => this.query.groundAt(x, z)); add(this.stopSigns.group); this.stopSigns.setEra(this.run.era.decade); this.walkers.stops = this.streetProps.items.filter((i) => i.kind.id === 'stop' || i.kind.id === 'shelter'); this.ads = new ShelterAdsView(this.streetProps.items.filter((i) => i.kind.id === 'shelter'), (x, z) => this.query.groundAt(x, z)); add(this.ads.group); this.ads.setEra(this.run.era.decade); for (const [x, z, r, h] of [...this.streetProps.posts(), ...this.courts.posts(), ...this.artBoxes.posts()]) this.query.post(x, z, r, h); this.doors = new SkateDoors(graph); this.doorView = new DoorView(this.doors); add(this.doorView.group); if (old) this.restore(old);
    if (this.showing || params.has('demo')) { for (const book of [this.finds, this.scraps, this.cards]) book.store = null; /* watching never changes what you have found */ const auto = this.ace = new Ace(graph, this.orders, this.traffic); this.tour = auto.tour = this.demoTour(graph); this.crew = new DemoCam({ cars: () => this.traffic.cars, inside: (x, z, y) => this.query.pointInBuilding(x, z, y, 0.4), ground: (x, z) => this.query.groundAt(x, z) }); this.pilot = (c, dt) => { const inp = auto.drive(c, dt); if (inp.reset) this.act('reset', true); if (inp.dash) this.act('boost', true); return inp; }; }
    say('Waiting for the light', 0.95); await nextFrame(); this.place(start.x, start.z, start.heading); this.loadIn = new LoadIn({ homes: () => this.orders.homes, marks: landmarks, room: (x, z) => !this.query.onStreet(x, z, 0) && !this.query.pointInBuilding(x, z, 1, 0.6) }); this.loadIn.deal(this.run.era.decade, this.car, old?.van); this.crowd = new Crowd(old?.crowd); this.soundCheck = new SoundCheck(); this.practice = new Practice(Math.random, old?.songs); this.reviews = new Reviews(); this.fansView = new FansView(this.query); this.billView = new BillView(this.query); this.carryView = new CarryView((x, z) => this.query.groundAt(x, z)); this.scene.add(this.fansView.group, this.billView.group, this.carryView.group); this.orders.loadTime = () => (this.pilot ? 0.35 : CARRY.time); this.shelves = new RecordStores((x, z) => this.orders.stop(x, z), (at) => at.e.open && graph.main.has(at.e.a)); this.recordView = new RecordView(this.shelves); this.mics = new OpenMics((x, z) => this.orders.stop(x, z), (at) => at.e.open && graph.main.has(at.e.a)); this.micView = new MicView(this.mics); this.scene.add(this.micView.group); this.scene.add(this.recordView.group); this.loadInView = new LoadInView(this.query); this.scene.add(this.loadInView.group); this.orders.first = (c) => this.mateNext(c); this.orders.played = (v) => this.scraps.got.has(`gig/${v.name}`); this.traffic.populate({ x: this.car.x, z: this.car.z, h: this.car.h }, true); this.resize(); this.update(0); await this.renderer.compileAsync(this.scene, this.camera); this.draw(0);
    this.startMs = Math.round(performance.now() - t0); document.body.dataset.state = this.state = 'play'; $('demoNote').hidden = !this.showing; this.last = 0; const room = this.doors.list.find((d) => d.park.id === params.get('skate')); if (room) this.enter(room); if (this.wantMarch) this.startMarch();
  }
  /** What a saved run had, handed to those who look after it now. */
  restore(old) {
    Object.assign(this.orders, { wallet: old.wallet + (old.older ? this.orders.wallet : 0) /* runs from before there was rent never got their savings */, delivered: old.delivered, missed: old.missed }); this.stash.amount = Math.min(old.stash, this.stash.rules.needed); this.files.amount = Math.min(old.files, this.files.rules.needed - 1); this.trails.at = { ...old.trails };
    for (const [id, record, done] of old.skate) { const d = this.doors.list.find((q) => q.park.id === id); if (d) { d.record = Number(record) || 0; d.done = new Set(done); } } const lost = this.fallen || []; this.fallen = null; this.demolish(lost);
  }
  /** Between frames: build a little more city, then let the game use what has opened. */
  expand() {
    const S = this.stream; if (this.extending?.length) { this.extending.shift()(); return; }
    if (this.fresh) { this.fresh = false; const n = this.openStreets(this.root); this.extending = [() => this.orders.extend(n.edges), () => this.stash.extend(n.links), () => this.files.extend(n.links), () => this.tickets.extend(n.links), () => this.doinks.extend(n.nodes)]; return; }
    if (S.done) { if (!this.whole) { this.whole = true; $('credit').textContent = this.credit; } return; }
    const at = this.eye(); S.tick(Config.stream.budget, at.x, at.z); const text = S.failed > 1 ? `Map ${Math.round(S.share * 100)}%, waiting for the rest` : `Map ${Math.round(S.share * 100)}%`; if (this.note !== text) { this.note = text; $('credit').textContent = `${text}. ${this.credit}`; }
    if (this.query.shutHits) { this.query.shutHits = 0; if (this.time > (this.shutCd || 0)) { this.shutCd = this.time + 5; this.hud.toast('Road closed', 'This part of town is still loading'); } }
  }
  /** Where the player is: the van, or the camera when on foot in the 2020 level. */
  eye() { const p = this.march ? this.camera.position : this.car; return { x: p.x, z: p.z }; }
  /** The browser may keep this page whole for its Back button, hundreds of megabytes of it. Keep the part of town the player is in; the rest is built again if they come back. */
  thin() { if (!this.run) return; const at = this.eye(); if (this.stream.thin(at.x, at.z, Config.stream.reach)) this.whole = false; }
  setState(s) { document.body.dataset.state = this.state = s; document.body.classList.toggle('skating', !!this.skate); document.body.classList.toggle('marching', !!this.march); }
  /** Through the door of a skateable venue. The city and the order's clock wait outside. */
  enter(door) { this.hud.queue = []; this.skate = new SkateMode(door, { hud: this.hud, shadows: QUALITY[this.quality].shadow > 0 }); labelTouch(true); this.resize(); this.setState('skate'); }
  /** The 2020 level: the same city, on foot. Everything about deliveries stays out of sight until it is over. */
  startMarch() { this.wantMarch = false; this.levelT = 0; this.hud.queue = []; this.extras(false); labelTouch('march'); this.march = new MarchMode(this); this.setState('march'); }
  extras(on) { for (const v of [this.van, this.trafficView, this.beacons, this.doinkView, this.baggies, this.coffeeView, this.lateView, this.doorView, this.huntView, this.rivalView, this.peopleView, this.ticketView, this.ceoView]) v.group.visible = on; }
  endMarch() { const m = this.march; if (!m) return; this.leaving(); this.march = null; m.dispose(); labelTouch(false); this.extras(true); this.setState('play'); this.last = 0; this.place(this.car.x, this.car.z, this.car.h); this.traffic.populate({ x: this.car.x, z: this.car.z, h: this.car.h }, true); this.hud.toast('Back to work', 'Guber Eats noticed you were gone'); }
  /** Back to the menu. The page starts over, which also gives the city's memory back; pagehide saves the run and Continue brings it back. */
  /** The demo from the menu: it drives by itself until somebody touches something. */
  demo() { if (this.state !== 'title') return; this.showing = true; this.begin(this.picker.choice); }
  /** A key or a touch while the demo runs: back to the menu. M still does the sound. */
  touched(e) { if (!this.showing || this.state !== 'play' || e.repeat || (e.type === 'keydown' && (e.code === 'KeyM' || /^(Shift|Control|Alt|Meta|Caps)/.test(e.key)))) return; e.preventDefault(); e.stopImmediatePropagation(); this.quit(); }
  quit() { const u = new URL(location.href); for (const k of ['at', 'go', 'demo', 'skate', 'march']) u.searchParams.delete(k); location.replace(u); }
  /** The rent could not be paid: the run ends here, with a statement. */
  broke() {
    this.leaving(); this.slot.clear(); this.setState('over'); this.music.pause(); this.sounds.tune(false); this.input.clear?.(); const e = this.house.estate(), R = this.run; $('estateNote').textContent = `${this.house.home.name}, ${R.first === R.era ? R.era.id : `${R.first.id} to ${R.era.id}`}. ${this.orders.delivered} delivered, ${this.house.books.months} month${this.house.books.months === 1 ? '' : 's'} of rent. The landlord sends thoughts and a cleaning fee.`;
    fillEstate($('estateRows'), e); $('estateEnd').textContent = `Your estate owes ${money(-e.final)}. It has been forwarded to your next of kin and a collections agency in New Albany. Guber Eats sent a 10% off code. It has expired.`; $('again').focus({ preventScroll: true });
  }
  /** The same life once more, from the start. */
  retry() { const u = new URL(location.href); for (const k of ['go', 'demo', 'skate', 'march']) u.searchParams.delete(k); for (const [k, v] of [['at', this.startId || 'downtown'], ['era', this.run.first.id], ['home', this.house.home.id], ['ride', this.ride.id]]) u.searchParams.set(k, v); location.replace(u); }
  /** Rent day, scratch-offs and the CEO. */
  bills(dt, c) {
    for (const e of this.tickets.update(dt, c)) { const t = this.house.scratch(Math.random()), good = t.change > 0; this.sounds.ding(e.full); if (!good) this.sounds.tune(false); this.hud.toast(good ? `${t.v === 2 ? 'Jackpot' : 'Winner'} +${money(t.change)}` : `Scratched off ${money(t.change)}`, good ? `${t.v} times your money. Do not tell the landlord` : t.kind === 'share' ? 'You bought a few more to win it back' : 'Bad odds. They are printed on the back', good ? 'good' : 'bad'); }
    if (this.house.insured) for (const e of this.ceo.update(dt, c)) { this.house.waive(); this.sounds.ding(true); this.sounds.crash(0.3); this.hud.toast('You hit the CEO', 'He is fine. His lawyers made your premiums go away for two minutes', 'good'); }
    for (const e of this.house.update(this.flight.on ? 0 : dt)) { this.saveT = 0; if (e.broke && !this.pilot) { this.broke(); return; } this.hud.later(`Rent day -${money(e.rent)}`, e.premium ? `And ${money(e.premium)} for insurance` : this.orders.wallet < this.house.rent ? 'You cannot cover the next one yet' : 'The landlord says hi', 'bad'); }
  }
  /** Time is up: pay, then offer another go. */
  settle() { const pay = this.doors.finish(this.skate.door, this.skate.card) * this.orders.wage; if (pay > 0.004) this.orders.credit(pay); this.skate.summary(pay, money); this.setState('skated'); this.settled = performance.now(); }
  leave() { if (!this.quitRoom()) return; if (this.board) { this.boardBack(); return; } this.hud.toast('Back to work', `Your ${this.rideName} is where you left it`); }
  quitRoom() { const s = this.skate; if (!s) return false; this.skate = null; s.door.armed = false; s.view.dispose(); labelTouch(false); this.setState('play'); this.last = 0; this.car.reset(this.car.x, this.car.z, this.car.h); return true; }
  get rideName() { return this.ride.id === 'van' ? 'van' : this.ride.name.toLowerCase(); }
  /** Out of the skate room with the board under you. Your ride waits at the curb until you come back to it. */
  boardOut() {
    if (!this.quitRoom()) return; labelTouch(true); if (this.board) { this.hud.toast('Still rolling', `Your ${this.rideName} is where you left it`); return; }
    const c = this.car, spec = c.spec, p = curbNear((x, z) => this.query.street(x, z), (x, z, r) => !this.query.collide({ x, z }, r, 0).length, c.x, c.z, spec), y = this.query.groundAt(p.x, p.z), v = this.van.group, b = new TownBoard(p, Math.random, (x, z, way, reach) => curbAt((X, Z) => this.query.street(X, Z), x, z, way, reach)); v.position.set(p.x, y, p.z); v.rotation.set(0, p.h, 0, 'YXZ');
    for (const e of spec.ends) this.query.post(p.x + Math.sin(p.h) * e, p.z + Math.cos(p.h) * e, spec.radius, 2.4, () => this.board === b); this.board = b; this.boardView = new TownBoardView(p, y); this.scene.add(this.boardView.group);
    c.setRide(BOARD.drive); c.reset(c.x, c.z, c.h); this.sounds.ride('scooter'); this.chase.setView(BOARD.cam); this.chase.snap(c); this.hud.toast('On the board', `Your ${this.rideName} is parked under the green arrow. Stop beside it to get back in`); this.hud.later('Hold jump, let go to ollie', 'In the air, dash flips and steering spins. Land along a curb to grind', 'good');
  }
  /** Back in your ride, wherever you left it. */
  boardBack() {
    const b = this.board; if (!b) return; this.board = null; for (const d of this.doors.list) d.armed = false; this.boardView.dispose(); this.boardView = null; labelTouch(false); this.car.setRide(this.ride.drive); this.car.reset(b.parked.x, b.parked.z, b.parked.h); this.sounds.ride(this.ride.id); this.chase.setView(this.ride.cam); this.chase.snap(this.car); this.hud.toast('Back to work', `Your ${this.rideName} is where you left it`);
  }
  /** What the board makes of a landing or a wall. Nothing breaks but you. */
  boardFelt(e) {
    if (this.doinks.trip > 0) this.react(e); this.boardSaid(this.board.event(e, this.car)); }
  boardSaid(r) {
    if (!r) return; if (r.bail) { this.sounds.crash(0.15); this.chase.shake = 0.2; this.hud.toast('Bail', r.bail, 'bad'); return; }
    const got = this.orders.tip(r.tip); this.sounds.ding(); this.hud.toast(got ? `${r.trick} +${money(got)}` : r.trick, '', 'good');
  }
  /** Songs and effects start inside a tap or key, and only what M has left on. */
  /** The effects dial is in the menu and on the pause screen; both show the same. Letting go plays a sample. */
  wireLevel() {
    const dials = [...document.querySelectorAll('.fxLevel')], show = () => dials.forEach((d) => { d.value = Math.round(this.sounds.level * 100); d.nextElementSibling.textContent = this.sounds.level ? `${d.value}%` : 'Off'; }); show();
    for (const d of dials) { d.addEventListener('input', () => { this.sounds.setLevel(d.value / 100); show(); }); d.addEventListener('change', () => { saveLevel(this.sounds.level); this.sounds.begin(); if (!this.sounds.on) this.sounds.toggle(true); this.sounds.crash(0.5); this.sounds.ding(); }); d.addEventListener('keydown', (e) => { if (/^Arrow/.test(e.code)) e.stopPropagation(); }); }
  }
  sound() { this.tripSound?.wake(); this.sounds.begin(); if (this.songs) this.music.play(); }
  /** M goes round: everything, songs only, nothing. */
  volume() {
    if (this.sounds.on && this.songs) { this.sounds.toggle(false); this.hud.toast('Songs only', 'Press again for silence'); } else if (this.songs) { this.songs = false; this.music.pause(); this.hud.toast('Sound off', 'Press again to bring it back'); } else { this.songs = true; this.sounds.toggle(true); this.sound(); this.hud.toast('Sound on', 'Songs and street'); }
  }
  /** The Local Knowledge list on the pause screen: how much of each part of town you have seen, and what. */
  showFinds() {
    const rack = $('cards'); rack.hidden = !this.cards || !!this.skate || !!this.march; if (!rack.hidden) { $('cardsHead').textContent = `Postcards: ${this.cards.count} of ${this.cards.list.length}`; const got = this.cards.list.filter((c) => this.cards.has(c)), row = (head, text) => { const li = document.createElement('li'), b = document.createElement('b'), t = document.createElement('span'); writeText(b, head); writeText(t, text); li.append(b, t); return li; }, left = [...new Set(this.cards.list.filter((c) => !this.cards.has(c)).map((c) => c.area))];
      $('cardsList').replaceChildren(...(left.length ? [row('Look for the big camera, and stop', `Still to find in ${left.join(', ')}`)] : []), ...got.map((c) => { const pic = this.cards.pictures[c.title]; if (!pic) return row(c.title, 'The picture did not fit on this device'); const li = document.createElement('li'), im = document.createElement('img'); im.src = pic; im.alt = c.title; li.append(im); return li; })); }
    const folk = $('people'); folk.hidden = !this.regulars || !!this.skate || !!this.march; if (!folk.hidden) { $('peopleHead').textContent = `People: ${countMet(this.regulars.met)} of ${MEETINGS} meetings`; $('peopleList').replaceChildren(...[...mysteryRows(this.trails.at, this.run.era.decade), ...regularRows(this.regulars.met)].map(([head, text]) => { const li = document.createElement('li'), b = document.createElement('b'), t = document.createElement('span'); writeText(b, head); writeText(t, text); li.append(b, t); return li; })); }
    const page = $('scraps'); page.hidden = !this.scraps || !!this.skate || !!this.march; if (!page.hidden) { $('scrapsHead').textContent = `Scrapbook: ${this.scraps.count} of ${SCRAPS}`; $('scrapsList').replaceChildren(...this.scraps.pages().map((p) => { const li = document.createElement('li'), b = document.createElement('b'), t = document.createElement('span'); writeText(b, `${p.name} ${p.have}/${p.all}`); writeText(t, p.last.join(' / ') || 'Nothing yet. Drive slower'); li.append(b, t); return li; })); }
    const box = $('finds'), F = this.finds; box.hidden = !F || !!this.skate || !!this.march; if (box.hidden) return; $('findsHead').textContent = `Local Knowledge: ${F.count} of ${F.list.length}. ${F.rank}. ${F.shy} only come out in bad weather`;
    const heard = F.rumors(this.car, this.run.era.decade).map((r) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); writeText(b, 'Word is'); writeText(s, `“${r.line}.” ${metres(r.far)} ${r.way} of here`); li.append(b, s); return li; }); $('findsList').replaceChildren(...heard, ...F.areas().map((a) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); writeText(b, `${a.name} ${a.found.length}/${a.all}`); writeText(s, a.found.map((p) => p.name).join(', ') || 'Nothing yet. Drive around'); li.append(b, s); return li; }));
  }
  carCount() { return Math.round(Config.traffic.count * this.run.era.traffic); }
  place(x, z, h) { const p = this.graph.pose(x, z, h); this.car.reset(p.x, p.z, p.h); this.chase.snap(this.car); }
  /** byDriver: the demo's own driver did it, not a person. */
  act(a, byDriver = false) {
    if (a === 'mute') { this.volume(); return; } if (this.showing && endsDemo(a, byDriver)) { if (this.state === 'play') this.quit(); return; } if (this.boxPanel?.open) { if (a === 'pause') this.boxPanel.close(); return; }
    if (a === 'start' && this.state === 'title') { if (document.activeElement?.closest?.('#title button')) return; /* that button does its own thing */ if (this.saved) this.carryOn(); else this.begin(this.picker.choice); }
    else if (a === 'pause' && this.state === 'skated') { if (this.board) this.boardOut(); else this.leave(); } else if (a === 'pause' && this.state === 'marched') this.endMarch(); else if (a === 'boost' && this.state === 'march') this.march.pour = true;
    else if (a === 'start' && this.state === 'skated') { if (performance.now() - this.settled > 1200) $('skateAgain').click(); } // not on a button still held from the last trick
    else if (a === 'pause' && ['play', 'skate', 'march', 'pause'].includes(this.state)) { const back = this.state === 'pause'; $('leaveSkate').hidden = !this.skate && !this.march && !this.board; $('leaveSkate').textContent = this.march ? 'Back to the street' : `Back to the ${this.rideName}`; $('skateOutNow').hidden = !this.skate; $('pause').querySelector('p').textContent = this.skate ? 'Hold the ollie button and let go to jump. In the air: flip, or hold a grab and let go before you land. Come down along a rail to grind it, then steer against the lean to stay on. Flip on the ground starts a manual, which keeps a combo alive until your next jump.' : this.march ? this.march.help : $('intro').textContent; this.showFinds(); this.setState(back ? (this.skate ? 'skate' : this.march ? 'march' : 'play') : 'pause'); if (back) this.sound(); else this.music.pause(); }
    else if (this.state === 'skate' && a === 'boost') this.skate.k.flip(); else if (this.state === 'skate' && a === 'reset') { this.skate.card.drop(); this.skate.k.reset(); }
    else if (a === 'start' && this.state === 'pause') this.act('pause');
    else if (this.state === 'play' && this.flight.on && (a === 'boost' || a === 'reset')) { if (a === 'boost' && this.flight.show(this.steer > 0.1 ? 1 : -1)) this.sounds.whoosh(); }
    else if (this.state === 'play' && a === 'boost') { if (this.board && (this.board.flip(this.car) || !this.car.grounded || this.board.down > 0)) return; if (this.car.tryBoost()) this.sounds.whoosh(); } else if (this.state === 'play' && a === 'horn') this.sounds.horn(); else if (this.state === 'play' && a === 'reset') this.place(this.car.x, this.car.z, this.car.h);
  }
  setQuality(q) { this.quality = Math.min(q, QUALITY.length - 1); this.resize(); }
  resize() {
    const w = innerWidth || 2, h = innerHeight || 2, Q = QUALITY[this.quality], dpr = Math.min(devicePixelRatio || 1, Q.pixelRatio); this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.post.setSize(w, h, dpr); this.river?.setSize(w, h, Q.reflection); this.skate?.view.resize(w, h);
    this.sun.castShadow = Q.shadow > 0; if (Q.shadow && this.sun.shadow.mapSize.x !== Q.shadow) { this.sun.shadow.mapSize.set(Q.shadow, Q.shadow); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.renderer.toneMapping = Q.post ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  }
  update(dt) {
    const c = this.car; this.input.poll(); if (this.skate) { this.time += dt; if (this.state === 'skate' && dt) { this.skate.update(dt, this.skatePilot ? this.skatePilot(this.skate.k) : this.input.state); if (this.skate.over) this.settle(); } this.hud.message(dt); return; }
    if (this.march) { this.time += dt; if (this.state === 'march' && dt) this.march.update(dt, this.marchPilot ? this.marchPilot(this.march.m) : this.input.state); this.march.look(dt, this.camera, this.free); if (dt) this.gentry.update(dt, this.renderer.domElement.height); this.hud.message(dt); return; }
    if (this.state === 'play' && dt) { this.acc = Math.min(0.1, this.acc + dt); const inp = this.flight.on && this.pilot ? { throttle: 0, brake: 0, steer: 0 } : this.pilot ? this.pilot(c, dt) : this.input.state; if (this.flight.on) { this.acc = 0; this.fly(dt); } this.gas = Math.max(inp.throttle, inp.brake * 0.5); while (this.acc >= STEP) { const how = this.board ? this.board.steer(STEP, inp, c) : inp; for (const e of c.step(STEP, how, this.query)) if (this.board) this.boardFelt(e); else this.react(e); this.acc -= STEP; } if (this.board) { this.boardSaid(this.board.take()); if (!this.flight.on && this.board.back(dt, c)) this.boardBack(); } this.steer = inp.steer; this.play(dt); } else if (dt) this.traffic.update(dt, c, { x: c.x, z: c.z, h: this.chase.yaw });
    this.time += dt;
    const road = dt > 0 && this.state === 'play' && !this.flight?.on ? this.feel.update(dt, c) : { hum: 0, bump: 0 }; this.chase.hum = road.hum; if (road.hum) this.sounds.brick(road.hum); if (road.bump) { this.sounds.thump(road.bump); this.chase.shake = Math.max(this.chase.shake, road.bump * 0.16); } this.chase.update(dt || 1e-3, c, this.query); const pose = this.free || this.tour?.framing((x, z) => this.query.groundAt(x, z)) || (this.state === 'play' && this.crew?.update(dt, c, { route: this.ace.route, since: this.ace.since, flying: this.flight.phase === 'fly', busy: !!this.tour?.shot || this.chase.orbit || (this.doinks.trip > 0 && !this.flight.on) })) || (this.snap && framing(this.snap, c, (x, z) => this.query.pointInBuilding(x, z, 2.5, 0.6))); if (pose) { this.camera.position.set(...pose[0]); this.camera.up.set(0, 1, 0); this.camera.lookAt(...pose[1]); } if (this.board) this.boardView.update(c, this.board, this.steer || 0, this.time); else { const v = this.van.group; v.position.set(c.x, c.y, c.z); v.rotation.set(c.pitch, c.h, c.roll, 'YXZ'); this.van.animate(c, this.steer || 0, this.time); } if (this.van.wear) { const w = this.van.wear.update(this.knocks || 0, this.town?.taken.size || 0); if (w) this.hud.aside(w.name, w.line); } const went = this.van.haul.update(dt, c, this.orders.order?.item); this.van.load?.clearRoof(this.van.haul.where === 'roof'); if (went) this.hud.later(...HAULED[went]); if (this.van.load) for (const thing of this.van.load.update(lifeOf(this.run, Config.era.quota, this.finds.count))) this.hud.toast('Tied to the van', `Now you own ${thing}`);
    if (this.state === 'play') { const said = this.dog.update(dt, this.car); if (said) this.sounds.bark(); if (said === 'met') this.hud.later(...DOG_LINE); } this.dogView.update(this.dog, this.query.groundAt(this.dog.x, this.dog.z));
    for (const k of this.critters.update(dt, this.street, { x: c.x, z: c.z, h: this.chase.yaw })) if (this.state === 'play') this.hud.later(...k.line); this.critterView.update(this.critters.flocks, c.x, c.z); this.skyTraffic.update(dt, c.x, c.z); const aloft = this.skyOdd.update(dt, c, this.run.era.decade); if (aloft) this.hud.aside('Up in the sky', aloft); this.dusk.update(dt, c.x, c.z, this.weather.sky); this.moths.update(dt, c.x, c.z, this.weather.sky); this.steam.update(dt, c.x, c.z, this.weather.sky);
    this.groundsView.update(this.grounds, this.run.era.decade, this.camera.position.x, this.camera.position.z); if (this.state === 'play' && dt) for (const e of this.grounds.update(dt, this.street, this.run.era.decade)) { if (e.go) { this.car.reset(e.go.x, e.go.z, e.go.h); this.chase.snap(this.car); } this.hud.toast(...e.say); if (e.score) this.sounds.tune(true); }
    this.blow(dt); if (this.state === 'play') (this.nearSounds ??= new NearSounds(PLACES, this.sounds)).update(dt, this.car.x, this.car.z, this.run.era.decade, this.traffic.cars); this.trains.update(dt); this.trainView.update(dt, this.time, this.trains, this.camera.position.x, this.camera.position.z); if (this.state === 'play') { const t = this.trains.near(c.x, c.z); this.sounds.bell(t.bell); if (t.bell < 300) this.sounds.train(t.engine); }
    this.trafficView.update(this.traffic.cars, this.camera.position.x, this.camera.position.z, this.free ? null : this.car); if (this.state === 'play') this.beacons.update(this.orders, this.time); this.doinkView.update(this.time, this.doinks.lit); this.flightView.update(dt, this.time, this.flight, this.car, this.doinks.digital); this.tripSound.set(this.high); this.baggies.update(this.time, this.car.x, this.car.z, !this.doinks.lit && this.doinks.trip <= 0); this.coffeeView.update(this.time, c.x, c.z); this.lateView.update(this.time); this.locals.update(dt || 1, c.x, c.z, this.run.era.decade); this.flyers.update(c.x, c.z); this.treeSigns.update(c.x, c.z); this.tags.update(c.x, c.z); this.walkMarks.update(c.x, c.z); this.ghosts.update(c.x, c.z); this.poles.update(c.x, c.z); this.bumpers.update(c.x, c.z); this.dust.update(c.x, c.z); this.marks.update(c.x, c.z); this.courts.update(c.x, c.z); this.bricks.update(c.x, c.z); this.numbers.update(c.x, c.z); this.lots.update(c.x, c.z); this.stopSigns.update(this.streetProps.fallen); this.cornerSigns.update(this.streetProps.fallen); this.windowSigns.update(c.x, c.z); this.overhead.update(dt || 1, c.x, c.z, this.run.era.decade); this.treeThings.update(dt || 1, c.x, c.z, this.run.era.decade); this.lines.update(dt || 1, c.x, c.z, this.run.era.decade); this.backDoors.update(dt || 1, c.x, c.z, this.run.era.decade); this.cardView.update(dt || 1, c.x, c.z, this.run.era.decade); this.buskerView.update(dt || 1, c.x, c.z, this.run.era.decade); this.trailsView.update(dt || 1, c.x, c.z, this.run.era.decade); this.bernies.update(dt || 1, c.x, c.z, this.run.era.decade); this.regularsView.update(dt || 1, c.x, c.z, this.run.era.decade); this.legendsView.update(this.legends.all, c.x, c.z); this.runawayView.update(dt, this.runaways.now); this.busPeople.update(dt || 1, c.x, c.z, this.run.era.decade); this.festivals.update(dt || 1, c.x, c.z, this.run.era.decade); this.weatherThings.update(dt || 1, c.x, c.z, this.run.era.decade, this.weather); this.drift.update(dt || 1, c.x, c.z, this.run.era.decade); this.riverside.update(dt || 1, c.x, c.z, this.run.era.decade); this.trackside.update(dt || 1, c.x, c.z, this.run.era.decade); this.carLoads.update(dt || 1, c.x, c.z, this.run.era.decade); this.parties.update(dt || 1, c.x, c.z, this.run.era.decade); this.patios.update(dt || 1, c.x, c.z, this.run.era.decade); this.stands.update(dt || 1, c.x, c.z, this.run.era.decade); this.porchRoofs.update(dt || 1, c.x, c.z, this.run.era.decade); this.balconies.update(dt || 1, c.x, c.z, this.run.era.decade); this.garages.update(dt || 1, c.x, c.z, this.run.era.decade); this.eaves.update(dt || 1, c.x, c.z, this.run.era.decade); this.behind.update(dt || 1, c.x, c.z, this.run.era.decade); this.streetPropsView.update(dt, c.x, c.z, this.run.era.decade); this.doorView.update(this.time, c.x, c.z); this.rivalView.update(dt, this.time, this.rivals, c.x, c.z); this.peopleView.update(this.walkers.list, this.camera.position.x, this.camera.position.z); this.ticketView.update(this.time, c.x, c.z); this.ceoView.update(this.ceo); this.huntView.update(this.time, c, this.hunt, !this.hunt.whistle && this.doinks.trip <= 0); if (dt) this.gentry.update(dt, this.renderer.domElement.height); if (dt) this.hud.update(dt, this);
  }
  /** The van, as far as anything at street level can tell: on the freeway, or in the air on a DOINK, it is out of reach of all of it, whatever the map says. */
  get street() { const c = this.car; return c.y < UNDER || this.flight?.aloft ? Object.create(c, { x: { value: AWAY }, z: { value: AWAY } }) : c; }
  /** The weather. ?sky=blizzard holds one still, to look at it. */
  blow(dt) {
    const w = this.weather, held = params.get('sky'); this.weatherDt = dt; if (SKIES[held]) { w.sky = held; w.left = 99; } const e = w.update(dt); if (e && this.state === 'play') this.hud.later(e.title, e.line); this.car.hold = w.hold; this.peopleView.rain = w.rain; this.sounds.rain(this.state === 'play' ? Math.max(w.rain, w.wind * 0.5) : 0);
  }
  /** How far gone, 0 to 1: the picture and the songs both bend by this much. */
  get high() { return this.flight?.on ? this.flight.level : this.doinks?.trip > 0 ? Math.max(0, this.doinks.level) : 0; }
  /** In the air. */
  fly(dt) {
    const c = this.car; if (this.chase.orbit) this.chase.yaw += dt * (0.3 + 0.5 * this.flight.level);
    for (const e of this.flight.update(dt, c)) {
      if (e.type === 'launch') { this.gentry.puff(c.x, c.y, c.z, 60, 5); this.sounds.whoosh(); this.chase.liftTo = 1; this.chase.shake = 0.8; }
      else if (e.type === 'clip') this.gentrify(e.building); else if (e.type === 'touch') { this.gentry.puff(c.x, 0.4, c.z, 24, 5); this.sounds.thump(1); this.chase.shake = 0.4; }
      else if (e.type === 'trick') { this.sounds.whoosh(); if (e.mine) { this.stunt(e.name, Config.flight.trick); } }
      else { this.chase.liftTo = 0; const cash = e.cash * this.orders.wage; this.orders.credit(cash); this.sounds.tune(true); this.hud.toast(`Coming down +${money(cash)}`, `${e.banked ? 'One dash in the bank. ' : ''}Still on it: hit a building. Any building`, 'good'); }
    }
    if (this.flight.phase === 'fly' || !this.flight.on) this.chase.orbit = false;
  }
  /** v1's Digital DOINK: cash, your repairs back, and nobody remembers a thing. */
  wiped() { const cash = Config.digital.cash * this.orders.wage; this.orders.credit(cash); const back = this.house.forgive(); this.hunt.end(); this.saveT = 0; this.sounds.doink(); this.sounds.tune(true); this.chase.shake = 0.4; this.hud.toast(`Digital DOINK +${money(cash)}`, `${back > 0.005 ? `Record wiped, ${money(back)} of repairs forgiven` : 'Record wiped'}. The insurance has never heard of you`, 'good'); }
  /** Orders, traffic and what they do to the van. */
  play(dt) {
    const c = this.street, O = this.orders; this.traffic.update(dt, c, { x: this.car.x, z: this.car.z, h: this.chase.yaw }, { nearMiss: (o) => { this.stunt('Near miss', Config.order.nearMiss); this.honk(o); }, honk: (o) => this.honk(o) });
    for (const e of this.doinks.update(dt, c, this.flight.on)) {
      if (e.type === 'digital') this.wiped(); else if (e.type === 'glitch') this.hud.later('A Digital DOINK appeared', `${money(Config.digital.cash * O.wage)} and a clean record, if you find it`, 'good');
      if (e.type === 'doink') { this.flight.start(this.car, e.doink); this.chase.orbit = true; this.tripSound.join(this.music.el?.paused ? null : this.music.el); this.sounds.doink(); this.hud.toast(Math.random() < 0.25 ? "HONKIN' DOINK" : 'DOINK', `Hold on.${this.hunt.on ? ' The army lost you.' : ''}`, 'good'); this.hunt.end(); this.chase.shake = 0.3; }
      else if (e.type === 'unlit') this.hud.toast('Not lit yet', `Fill your stash with green baggies first. You have ${eighths(e.amount)}.`);
      else if (e.type === 'baggie') { this.sounds.ding(e.full); if (e.full) this.hud.toast('Stash full', 'The DOINKs are lit. Go find one.', 'good'); else this.hud.toast(`+${eighths(e.worth)}`, `Stash ${eighths(e.amount)}`); }
    }
    for (const p of this.finds.update(dt, c, this.run.era.decade, (p) => this.hangs(p))) { this.sounds.ding(true); if (p.kind === 'lastcall' && !p.o.t.includes('open again')) this.band?.after('lastcall'); this.hud.later(p.name, `${p.line}. Local Knowledge ${this.finds.count} of ${this.finds.list.length}`, 'good'); }
    for (const { item, first } of this.streetProps.update(c, this.run.era.decade)) { this.streetPropsView.fling(item, c); this.sounds.knock(item.kind.id === 'hydrant'); if (first) this.hud.later(item.kind.name, item.kind.line); }
    if (!this.flight.on) this.eatLate(this.late.update(dt, c));
    for (const e of this.coffee.update(dt, c)) { if (e.type === 'coffeeEnd') { this.hud.later('It wore off', 'Back to regular tired'); continue; } this.coffees += 1; this.tellOf('coffee', e.shop.name); const price = e.price * O.wage; O.credit(-price); this.sounds.ding(true); this.hud.toast('Caffeinated', `${money(price)} at ${e.shop.name}. ${e.line}.`, 'good'); }
    const near = this.doors.nearest(c), door = this.pilot || this.hunt.on || this.doinks.trip > 0 ? null : this.doors.update(dt, c); if (near && near.m < 90 && !near.d.told && !this.pilot) { near.d.told = true; this.hud.later(`You can skate ${near.d.name}`, 'Stop in the ring under the giant skateboard'); } if (door) { this.enter(door); return; }
    for (const e of this.rivals.update(dt, c, O, this.traffic.cars)) { this.sounds.tune(false); this.hud.toast('Too slow', `A rival took the order from ${e.order.from.name}. Ram it while your hands are empty`, 'bad'); }
    if (!this.hunt.on) for (const e of this.runaways.update(dt, c, this.run.era.decade)) {
      if (e.type === 'loose') { this.sounds.whistle(); this.hud.later(`${e.kind.name}, loose`, e.kind.see); } else if (e.type === 'gone') this.hud.aside(e.kind.name, 'It got away. Good for it');
      else { this.caughtLoose += 1; if (e.kind.pay) O.credit(e.kind.pay); this.sounds.ding(true); this.hud.toast(e.kind.pay ? `Caught it, +${money(e.kind.pay)}` : 'Caught it', e.kind.got, 'good'); }
    }
    const words = this.noticing.update(dt, { delivered: O.delivered, missed: O.missed, wallet: O.wallet, towers: this.town.taken.size, knocks: this.knocks, tipped: this.buskers.tipped.size, coffees: this.coffees, finds: this.finds.count, cards: this.cards.count, caught: this.caughtLoose, stash: this.stash.amount, files: this.files.amount, ride: this.ride.id });
    if (words) { this.ads.notice(words); const board = boardFor(BILLBOARDS, c.x, c.z); if (board !== null) repaint(board, words); }
    const tip = this.buskers.update(dt, c, this.run.era.decade); this.sounds.play(this.buskers.notes(dt));
    const big = this.legends.update(dt, c); if (big?.type === 'seen') this.hud.aside('What is that', 'It is as big as it looks. Pull up'); else if (big) { O.credit(LEGEND.pay); this.sounds.ding(true); this.hud.toast(`${big.legend.kind.name}, +${money(LEGEND.pay)}`, big.legend.kind.line, 'good'); }
    this.rumorIn -= dt; if (this.rumorIn < 0) { this.rumorIn = LEGEND.rumor; const talk = this.legends.rumor(); if (talk) this.hud.aside('People are talking', talk); }
    this.packUp(dt, c); this.consign(this.shelves.update(dt, c, this.run.era.decade)); this.recordView.update(this.run.era.decade, c.x, c.z, this.time); if (!this.run.gigDue /* tonight is your own show */) this.openMic(this.mics.update(dt, c, this.run.era.decade)); this.micView.update(this.run.era.decade, c.x, c.z, this.time); this.loadInView.update(this.loadIn, c.x, c.z, this.time); this.gigNight(c); const clue = this.pilot ? null : this.trails.update(dt, c, this.run.era.decade);
    if (clue?.type === 'start') this.hud.later(clue.trail.name, clue.trail.first); else if (clue?.type === 'early') this.hud.toast(clue.stop.who, '“You look like you are looking for something. You are not there yet”');
    else if (clue) { this.sounds.ding(clue.type === 'end'); this.hud.toast(clue.stop.who, clue.stop.line); if (clue.type === 'end') { O.credit(clue.trail.pay); this.hud.later(`Solved: ${clue.trail.name}, +${money(clue.trail.pay)}`, clue.trail.done, 'good'); } }
    const met = this.pilot ? null : this.regulars.update(dt, c, this.run.era.decade);
    if (met) { this.hud.toast(met.name, met.line); this.tellOf('regular', met.name); if (met.whole) this.hud.later(`You know ${met.name}`, WHOLE_LIFE, 'good'); }
    if (tip && !this.pilot) { this.tellOf('busker', tip.busker.p.name); O.credit(tip.hat - tip.tip); this.sounds.ding(!!tip.hat); this.hud.toast(`${tip.busker.p.name}, -${money(tip.tip)}`, tip.line); if (tip.hat) this.hud.later('They passed a hat for you', `${money(tip.hat)}. Every busker in town has heard about the van that stops`, 'good'); }
    if (!this.hunt.on && !this.pilot) this.snap = this.cards.update(dt, c) || null;
    if (!this.board && (this.ride?.id === 'van' || this.ride?.id === 'bus')) { const word = (this.band ||= new BandTalk(Math.random)).update(dt, areaOf(c.x, c.z), this.run.era.decade, this.hunt.on || !!this.pilot || this.hud.queue.length > 0); if (word) this.hud.aside(word.who, word.line); }
    const news = this.hunt.on || this.pilot ? null : this.radio.update(dt, c.x, c.z, this.run.era.decade, () => bulletinsFor(this.now())); if (news) this.hud.aside(news.dj || (news.ad ? 'A word from our sponsor' : `On the radio in ${news.area}`), news.line); const ping = this.messages.update(dt, this.run.era.decade, !!news || this.hunt.on || !!this.pilot || this.hud.queue.length > 0); if (ping) this.hud.aside(...ping); const said = this.hunt.on || this.pilot || this.hud.queue.length ? null : this.busTalk.update(dt, c, this.run.era.decade); if (said) this.hud.aside('Somebody at the bus stop', said); const old = said || this.hunt.on || this.pilot || this.hud.queue.length ? null : (this.remember ||= new Remember(Math.random)).update(dt, c, this.run.era.decade, () => [...this.shops.spots.values()].flat()); if (old) this.hud.aside(old.title, old.line); if (!said && !old && !this.hunt.on && !this.pilot && !this.hud.queue.length) for (const [title, talk] of this.talks ||= [['By the water', this.bankTalk], ['By the tracks', this.trackTalk], ['Block party', this.partyTalk], ['At a table', this.patioTalk], ['Outside', this.standTalk], ['Parked here', this.carTalk], ['An open garage', this.garageTalk], ['Out back', this.backTalk]]) { const line = talk.update(dt, c, this.run.era.decade); if (line) { this.hud.later(title, line); break; } }
    for (const e of this.walkers.update(dt, c, { x: this.car.x, z: this.car.z, h: this.chase.yaw })) this.hud.later('Watch it!', e.line); const group = this.crews.update(dt, c, this.run.era.decade, () => happening(this.now())); this.crewsView.update(this.crews.crew, (x, z) => this.query.groundAt(x, z) || 0.12); const riders = this.bikes.update(dt, c, this.run.era.decade); this.bikesView.update(this.bikes.crew, (x, z) => this.query.groundAt(x, z) || 0.12); if (riders) this.hud.aside(riders.title, riders.line); if (group) this.hud.aside(group.title, group.line);
    this.secrets(dt); for (const e of this.flight.aloft ? [] : O.update(this.board ? dt * BOARD.clock : dt, c)) {
      if (e.type === 'gig') { this.sounds.ding(true); if (!this.pilot) this.settleUp(e.venue); this.hud.toast(`You made the gig +${money(e.share)}`, `${e.venue ? e.venue.name : 'The basement'} paid ${money(e.door)}, split four ways`, 'good'); this.decade(this.run.advance()); if (!this.pilot && !this.run.finished && this.late.hungry(this.run.era.decade)) this.hud.later('The band is hungry', 'It is late, and not much is open. Follow the food arrow, or let them sleep', 'good'); continue; }
      const at = e.order.venue?.name; if (e.type === 'deliver') this.sounds.ding(true); else this.sounds.tune(e.type === 'pickup'); if (e.type === 'pickup') this.hud.toast(e.order.item, `Take it to ${e.order.who}${at ? ` at ${at}` : ''}${e.order.note ? `. "${e.order.note}"` : ''}`); else if (e.type === 'late') this.hud.toast('Too late', at ? `${at}: the set started without dinner` : `${e.order.who} cancelled`, 'bad');
      else this.hud.toast(`${e.total < 0 ? '' : '+'}${money(e.total)}`, [`${money(e.order.base)} fare`, `${money(e.bonus)} for speed`, e.tips > 0.005 ? `${money(e.tips)} tip` : '', e.fee ? `${money(e.fee)} scooter rental` : '', at ? 'plus two drink tickets' : ''].filter(Boolean).join(', '), e.total < 0 ? 'bad' : 'good');
      if (e.type === 'deliver') { const big = bigOf(e.order.item); if (big) this.hud.later(big.item, big.done, 'good'); const gift = keepsake(this.car.x, this.car.z, this.run.era.decade, (l) => this.scraps.has(l), this.gifts, Math.random); if (gift) { this.gifts.add(gift.line); this.hud.later(`They gave you: ${gift.name}`, gift.line); } this.band?.after('paid'); this.tellOf('delivery', this.orders.delivered); this.gigCall(this.run.deliver()); this.saveT = 0; }
    }
    this.bills(dt, c);
  }
  /** What bulletins.js wants to know. */
  /** What is going on at a door: weather, brick, a festival, the river, the railroad. */
  at(x, z) { const by = (view) => view.stops.some((s) => Math.hypot(s.x - x, s.z - z) < 45); return [...happening({ ...this.now(), x, z, brick: this.feel.bricked(x, z), tracks: false, crew: false, found: 0, enormous: false, mystery: false, met: 0 }), ...(by(this.riverside) ? ['river'] : []), ...(by(this.trackside) ? ['rail'] : [])]; }
  now() { const { x, z } = this.car, d = this.run.era.decade; return { x, z, weather: this.weather, brick: this.chase.hum > 0, tracks: this.feel.rail, stages: STAGES.filter((s) => s[6] <= d + 9 && s[7] >= d).map((s) => [s[3], s[4]]), crew: !!this.crews.crew, found: this.finds.found.size, enormous: this.legends.all.some((l) => !l.found && Math.hypot(l.x - x, l.z - z) < 450), mystery: !!this.trails.goal(d), met: this.regulars.met.size }; }
  /** The last delivery is made: tonight you play. */
  gigCall(e) { if (!e) return; const n = this.loadIn.waiting.length; this.hud.later('You have a gig tonight', n ? `Pick up the band first, ${n} to go. Then load in` : 'The band is in the van. Follow the arrow and load in', 'good'); if (this.loadIn.missing.length) this.hud.later('Gear you still need', `${listOf(this.loadIn.missing)}. Find it, or rent it from the opener`); }
  /** Who the arrow goes to before the gig: whoever it already points at, else the nearest one still waiting. */
  mateNext(c) { if (this.pilot) return null; const L = this.loadIn, T = this.orders.target, now = T?.kind === 'mate' && L.waiting.find((m) => m.place === T.place); return (now || L.next(L.waiting, c))?.place || null; }
  /** Bandmates and gear, all decade long. */
  packUp(dt, c) {
    if (this.pilot || this.run.finished) return; const wrote = this.reviews.update(dt); if (wrote) this.hud.later(wrote.title, wrote.line, wrote.good ? 'good' : undefined); const song = this.practice.update(dt, c.speed, this.run.era.decade, !this.loadIn.waiting.length && !this.board); if (song) { this.sounds.ding(); this.hud.later(`The band learned "${song.song.name}"`, song.song.line, 'good'); }
    for (const { type, item, left } of this.loadIn.update(dt, c, !this.board)) {
      if (type === 'noroom') { this.hud.toast(item.name, 'I am not getting on a skateboard. Bring something with seats'); continue; }
      this.sounds.ding(true); this.saveT = 0; if (type === 'mate') { this.hud.toast(`${item.name} is in`, item.line, 'good'); if (!left) this.hud.later('That is the whole band', 'All four of you, in one place, on time. Write it down', 'good'); }
      else { this.hud.toast(`Found: ${item.name}`, item.line, 'good'); if (!left) this.hud.later('That is all your gear', 'Nothing to rent tonight. The door money goes further', 'good'); }
    }
  }
  /** Two songs at a real open mic. */
  openMic(e) {
    if (!e) return; const n = e.mic.name; if (e.type === 'start') { this.hud.toast(`${n}, ${e.mic.night}`, e.line); return; } if (e.type === 'left') { this.hud.toast(n, 'You left in the middle of a song. It was the good one', 'bad'); return; }
    const got = e.tips * this.run.wage; if (got) this.orders.credit(got); this.tellOf('mic', e.mic.id); this.sounds.ding(true); this.hud.toast(got ? `${n} +${money(got)}` : n, e.line, 'good'); this.saveT = 0;
  }
  /** The demo's own plan: hidden things and DOINKs before deliveries. */
  demoTour(graph) {
    const curbs = (list, stay) => list.map((s) => ({ name: s.name, x: s.x, z: s.z, h: s.at.e.st.at(s.at.d).h, size: 7, worth: 2, stay })), d = () => this.run.era.decade;
    return new DemoTour({ graph, orders: this.orders, doinks: this.doinks, stop: (x, z) => this.orders.stop(x, z), open: (at) => at.e.open && graph.main.has(at.e.a), decade: d, inside: (x, z) => this.query.pointInBuilding(x, z, 1.5, 0.4), fresh: (x, z) => { const b = this.query.buildingAt(x, z, 1.5, 0.4); return !!b && !this.town.taken.has(b.id); },
      more: () => [...this.legends.all.filter((l) => !l.found).map((l) => ({ name: l.kind.name, x: l.x, z: l.z, h: l.h, size: 5, worth: 5, stay: 5 })), ...curbs(this.shelves.open(d())), ...curbs(this.mics.open(d()), 8.5)] });
  }
  /** Your record at the real record stores. */
  consign(e) {
    if (!e) return; const n = e.store.name; if (e.type === 'early') { this.hud.toast(n, 'Nothing has sold yet. You left them a minute ago'); return; }
    if (e.type === 'leave') { this.band?.after('shop'); this.tellOf('record', e.store.id); this.sounds.ding(); this.hud.toast(`${n} took ${e.copies} of your ${e.what}`, e.line, 'good'); this.hud.later('On consignment', 'Come back later in the decade for the money'); return; }
    this.orders.credit(e.money); if (e.sold) this.band?.after('sold'); this.sounds.ding(!!e.sold); this.hud.toast(e.money ? `${n} +${money(e.money)}` : n, e.line, e.money ? 'good' : undefined); this.saveT = 0;
  }
  /** At the venue: rent what is missing, or be glad of a whole kit. */
  /** Outside the gig: who came, and the band carrying things in. */
  gigNight(c) {
    const T = this.orders.target, front = (v) => v && !this.venues.spots.get(v.id)?.gone && this.venues.spots.get(v.id), k = this.pilot ? 0 : this.orders.loading, L = this.loadIn; this.fansView.update(T, this.crowd.count, front, c.x, c.z); this.billView.update(T, this.run.era.decade, this.crowd.count, front, c.x, c.z);
    const hi = this.pilot ? null : this.soundCheck.hello(k > 0 ? T.place.venue : null, k); if (hi) this.hud.later('The sound person', `"${hi}"`);
    this.carryView.update(k, c, k > 0 ? front(T.place.venue) || this.fansView.curb(T) : null, L.mates.map((m) => m.id), L.gear.filter((g) => g.got).map((g) => g.id));
  }
  /** Word gets around about tonight. Only the first of each kind is said out loud. */
  tellOf(kind, who) { const t = this.pilot ? null : this.crowd.tell(kind, who); if (t?.first) this.hud.later(`+${t.n} coming to the gig`, t.line, 'good'); }
  /** The food run after the gig. The band pays its share, it says. */
  eatLate(e) {
    if (!e) return; if (e.type === 'slept') { this.hud.later('Everybody is asleep', SLEPT[Math.floor(Math.random() * SLEPT.length)]); return; }
    const price = LATE.price * this.orders.wage; this.orders.credit(-price); this.coffee.left = Math.max(this.coffee.left, LATE.kick); this.sounds.ding(true); this.tellOf('coffee', e.spot.name); this.hud.toast(e.spot.name, `${money(price)}, and the band says it will pay you back. ${e.spot.line}`, 'good');
  }
  settleUp(venue) { const room = this.crowd.play(this.run.wage); this.soundCheck.played(venue, room.n); this.band?.after(room.n >= 12 ? 'crowd' : 'empty'); this.settling ||= new Settling(); const door = room.n > 2 && Math.random() < SETTLED ? this.settling.night(this.run.era.decade, room.money) : null, take = door ? door.money : room.money; this.orders.credit(take); this.hud.later(room.n ? `${room.n} people came, +${money(take)}` : 'Nobody came', door ? door.line : room.line, room.n ? 'good' : undefined); this.reviews.file(this.run.era.decade, room.n); const tight = this.practice.play(this.run.wage); if (tight.n) { this.orders.credit(tight.money); this.hud.later(`${tight.n} new ${tight.n > 1 ? 'songs' : 'song'} +${money(tight.money)}`, tight.n > 2 ? 'You played all of it on purpose' : 'You played the rest from memory. Whose is not clear', 'good'); } const night = nightAt(venue); if (night) this.hud.later(`Tonight at ${venue ? venue.name : 'a house show'}`, night); const sold = merch(this.run.era.decade, room.n, this.run.wage, this.loadIn.gear.some((g) => g.id === 'merch' && g.got)); if (sold) { this.orders.credit(sold.money); this.hud.later(sold.n ? `${sold.title} +${money(sold.money)}` : sold.title, sold.line, sold.n ? 'good' : undefined); } const s = this.loadIn.settle(this.run.wage); this.orders.credit(s.money); if (s.missing.length) this.hud.later(`Rented gear ${money(s.money)}`, `You had no ${listOf(s.missing)}. The opener did`, 'bad'); else this.hud.later(`Your own gear +${money(s.money)}`, 'Everything worked. Nobody knows why', 'good');
    this.parking ||= new Parking(); const spot = this.parking.night(this.run.era.decade, this.run.wage); if (spot) { this.orders.credit(spot.money); this.hud.later(spot.money ? `${spot.title} ${money(spot.money)}` : spot.title, spot.line, spot.money ? 'bad' : 'good'); }
    const gone = this.loadIn.forget(); if (gone) this.hud.later(`Left behind: ${gone.name}`, FORGOT[Math.floor(Math.random() * FORGOT.length)].replace('{gear}', gone.name.toLowerCase()), 'bad');
  }
  /** Bernstain folders, the trucks they bring and the whistle that ends it. */
  secrets(dt) {
    const c = this.street, live = this.doinks.trip <= 0;
    for (const e of this.files.update(dt, c, live && !this.hunt.whistle && !!this.hunt.goal(c))) {
      this.sounds.ding(e.full); if (!e.full) this.hud.toast(`Bernstain file ${e.amount}/${this.files.rules.needed}`, 'Somebody wants this kept quiet', 'good');
      else { this.files.spend(); this.hunt.start(c); this.sounds.tune(false); this.hud.toast('You know too much', `The army is after you. Blow the whistle at ${this.hunt.whistle.name}, or hit a DOINK.`, 'bad'); }
    }
    for (const e of this.hunt.update(dt, c, this.traffic.cars, live)) {
      if (e.type === 'whistle') { this.sounds.whistle(); this.hud.toast('You blew the whistle', 'Nobody can bury it now. Skip the deliveries', 'good'); this.gigCall(this.run.skip()); this.saveT = 0; }
      else { this.sounds.tune(false); const lost = this.orders.lose(); this.doinks.stash.spend(); this.hud.toast('Caught', lost ? `They took the file, your stash and ${lost.who}'s order` : 'They took the file and your stash', 'bad'); }
    }
  }
  /** What a finished decade changes: prices, tips, traffic and the light. Towers and the wallet carry over. */
  decade(e) {
    if (!e) return; this.cleared(levelOf(e.from)); this.sounds.tune(true); this.saveT = 0; this.traffic.count = this.carCount(); this.venues.setEra(this.run.era.decade); this.builder.setEra(this.run.era.decade); setBoardEra(this.run.era.decade); this.trafficView.setEra(this.run.era.decade); this.flyers.setEra(this.run.era.decade); this.treeSigns.setEra(this.run.era.decade); this.tags.setEra(this.run.era.decade); this.ghosts.setEra(this.run.era.decade); this.walkMarks.setEra(this.run.era.decade); this.artBoxes.setEra(this.run.era.decade); this.poles.setEra(this.run.era.decade); this.bumpers.setEra(this.run.era.decade); this.dust.setEra(this.run.era.decade); this.ads.setEra(this.run.era.decade); this.stopSigns.setEra(this.run.era.decade); this.marks.setEra(this.run.era.decade); this.highway.setEra(this.run.era.decade); this.courts.setEra(this.run.era.decade); this.sheets.setEra(this.run.era.decade); this.windowSigns.setEra(this.run.era.decade); this.skyTraffic?.setEra(this.run.era.decade); this.dusk?.setEra(this.run.era.decade); this.weather.setEra(this.run.era.decade); this.walkers.decade = this.traffic.decade = this.run.era.decade;
    if (e.type === 'era') this.practice?.reset(); if (e.type === 'era' && this.loadIn) this.loadIn.deal(this.run.era.decade, this.car);
    if (e.type === 'era') this.hud.later(`Welcome to the ${e.to.id}`, e.to.tag, 'good'); else this.hud.later('You beat the economy', `${this.run.first === ERAS[0] ? 'Every decade,' : 'From the'} ${this.run.first.id} to today, and ${money(this.orders.wallet)} to show for it`, this.orders.wallet < 0 ? 'bad' : 'good');
  }
  honk(o) { this.sounds.honk(Math.hypot(o.x - this.car.x, o.z - this.car.z), 0.7 + o.paint * 0.6); }
  stunt(name, amount) { const got = this.orders.tip(amount); if (got) this.sounds.ding(); if (got) this.hud.toast(`${name} +${money(got)}`, '', 'good'); }
  /** A mural or a marquee goes when its building does. */
  hangs(p) { if (!outNow(p, this.weather)) return false; return !this.town?.taken.size || !this.town.taken.has(wallOf(p, this.query)?.id); }
  gentrify(b) {
    const g = this.town.take(b); if (!g) return; this.gentry.replace(b, g.height); this.behind.clear(b); this.porchRoofs.clear(b); this.balconies.clear(b); this.garages.clear(b); this.eaves.clear(b); this.sounds.collapse(); b.h = g.height; this.chase.shake = 0.6; this.saveT = 0; const lost = this.venues.fall(b.id), shows = lost.find((v) => isOpen(v, this.run.era.decade)); this.band?.after(shows ? 'venue' : 'tower'); const extra = edgeOf(b) && amenityOf(b); if (extra) this.hud.aside(extra.name, extra.line); this.tour?.hit(); this.demolish(lost); // the walls stay where they were, only taller
    if (g.finished) { const bonus = g.bonus * this.orders.wage; this.orders.credit(bonus); this.hud.toast(`Block bonus +${money(bonus)}`, `Guber Eats thanks you. Tips +${Math.round(this.town.tipBoost * 100)}%, ${this.orders.open} orders open at once`, 'good'); } else this.hud.toast(shows ? `${shows.name} is condos now` : 'Gentrified', `${shows ? 'Last call was tonight. ' : ''}Rent now ${money(this.house.rent)} a month${g.counts ? `, ${g.got} of ${g.need} on this block` : ''}`, 'bad');
  }
  /** You ran into a rival van. */
  clash(e) {
    if (e.speed < Config.rival.bump) return; const b = this.rivals.bump(e.mover, this.orders, this.car, this.doinks.trip > 0); if (!b) return;
    if (b.type === 'launched') { const cash = b.cash * this.orders.wage; this.orders.credit(cash); this.sounds.collapse(); this.sounds.ding(true); this.hud.toast(`+${money(cash)} from a rival`, b.order ? `${b.order.item} for ${b.order.who} is your job now` : 'It is somebody else\'s problem now, over there', 'good'); }
    else if (b.type === 'got') { this.sounds.tune(true); this.hud.toast(b.order.item, `Stolen back. Take it to ${b.order.who}`, 'good'); } else { this.sounds.tune(false); this.hud.toast('Order stolen', `The rival has ${b.order.who}'s order now. Hit it again to get it back`, 'bad'); }
  }
  /** What the physics reported this step. */
  react(e) {
    if (e.mover?.rival) this.clash(e); if (e.mover?.train && !this.trainHit) { this.trainHit = true; this.hud.later('That was a train', 'It weighs six thousand tons and has the right of way', 'bad'); }
    if (e.type === 'driftEnd') this.stunt('Drift', Config.order.drift); if (e.type === 'land' && e.vy < -5) this.sounds.crash(-e.vy / 60); if (e.type !== 'impact' && e.type !== 'crash') return; if (e.speed > 4) this.sounds.crash(e.speed / 35); if (e.speed > 6) this.chase.shake = Math.min(0.5, e.speed * 0.02); if (e.speed > 10) { const flub = this.practice?.knock(); if (flub) this.hud.aside('The song starts over', flub); this.band?.after('hit'); if (!(this.knockCd > this.time)) { this.knockCd = this.time + 1.5; this.knocks = (this.knocks || 0) + 1; } } this.spillCd = this.spillCd || 0; if (this.doinks.trip > 0) { if (e.building && e.speed > Config.gentrify.hitSpeed) this.gentrify(e.building); return; } if (this.car.boostBanked) return; // nothing spills or breaks during a trip, or during a dash a DOINK paid for
    if (e.speed < Config.money.free || this.time <= this.spillCd || e.mover?.rival || this.hunt.trucks.includes(e.mover)) return; this.spillCd = this.time + Config.money.wait; const lost = e.speed > 9 ? this.orders.spill() : 0, b = this.house.crash(e.mover ? 'traffic' : 'building', e.speed);
    if (b.paid > 0.005 || lost > 0.005) this.hud.toast(`Repairs -${money(b.paid)}`, [b.covered > 0.005 ? `insurance paid ${money(b.covered)}, and will remember it` : '', lost > 0.005 ? `${money(lost)} of tip spilled` : ''].filter(Boolean).join('. ').replace(/^./, (l) => l.toUpperCase()), 'bad');
  }
  /** The picture was just drawn from the postcard's side: keep it, and show the card. */
  develop() {
    const card = this.snap; this.snap = null; this.cardView.group.visible = true; const first = !this.cards.has(card); let picture = ''; try { picture = this.cardView.develop(this.renderer.domElement, card); } catch (e) { console.warn('The postcard did not come out', e); return; }
    this.cards.keep(card, picture); this.cardView.show(picture, card); this.sounds.ding(first); if (first) this.hud.aside(`Postcard ${this.cards.count} of ${this.cards.list.length}`, this.cards.count === this.cards.list.length ? 'That is the whole rack. Nobody writes back' : `${card.area}. It is on the pause screen`);
  }
  draw(dt) {
    const r = this.renderer; r.info.reset(); if (this.skate) { const V = this.skate.view; if (QUALITY[this.quality].post) this.post.render(V.scene, V.camera, this.time, 0, 0); else { r.setRenderTarget(null); r.render(V.scene, V.camera); } return; }
    const cam = this.camera; this.sky.material.uniforms.uTime.value = this.time; this.weatherView.update(this.weatherDt || 0, this.weather, { camera: cam, scene: this.scene, sun: this.sun, height: r.domElement.height }); cullProps(this.props, cam.position.x, cam.position.z); cam.updateMatrixWorld(); followSun(this.sun, this.car.x, this.car.z, this.march ? this.march.yaw : this.chase.yaw);
    if (!this.sun.castShadow || this.sun.shadow.map) this.river.render(r, this.scene, cam, this.time, []); /* the mirror borrows the last shadow map, so it waits for the first */ const dash = this.dash = THREE.MathUtils.damp(this.dash || 0, this.car.boostT > 0 ? 1 : 0, 6, dt); this.post.grade(this.march?.grade || this.run?.era.grade || ERAS[0].grade, dt ? 1 - Math.exp(-dt * 1.2) : 1); if (QUALITY[this.quality].post) this.post.render(this.scene, cam, this.time, dash, this.high); else { r.setRenderTarget(null); r.render(this.scene, cam); }
  }
  frame(now) {
    const ms = this.last ? now - this.last : 16; this.last = now; const dt = Math.min(0.05, ms / 1000); if (this.state === 'title') this.input.poll(); this.sounds.drive(dt, this.state === 'play' ? this.car : null, this.gas); if (!['play', 'pause', 'skate', 'skated', 'march', 'marched'].includes(this.state)) return; this.expand(); if (this.state !== 'pause') this.update(dt); if (this.snap) this.cardView.group.visible = false; this.draw(dt); if (this.snap) this.develop(); if (this.state === 'play' || this.state === 'march') this.levelT = (this.levelT || 0) + dt; this.saveT = (this.saveT ?? Config.saveEvery) - dt; if (this.saveT <= 0) this.keep();
    const p = this.perf; if ((this.state === 'play' || this.state === 'march') && document.visibilityState === 'visible') { p.sum += ms; p.n += 1; if (p.sum > WINDOW_MS) { p.ms = p.sum / p.n; if (p.ms > SLOW_MS && !params.has('q')) this.setQuality(this.quality + 1); p.sum = p.n = 0; } }
  }
}

installHaze(); const game = window.GuberV2 = new Game(); game.SUN = SUN;
$('boxSave').addEventListener('click', () => game.boxPanel.show(pack(game, game.core.buildings))); $('boxLoad').addEventListener('click', () => game.boxPanel.show()); $('continueRun').addEventListener('click', () => game.carryOn()); document.addEventListener('visibilitychange', () => { game.sounds.rest(document.hidden); if (document.hidden) game.keep(); });
addEventListener('pagehide', (e) => { game.keep(); game.leaving(); if (e.persisted) game.thin(); });
/** A browser throws away a kept page that is sent a message. So a drive that begins clears the older copies of the game behind it; one that is open in another tab hears it and carries on. */
const others = 'BroadcastChannel' in window ? new BroadcastChannel('guber-eats-v2') : null; if (others) others.onmessage = () => {};
/** Test handle: put the van somewhere and let the camera settle. */
game.look = (x, z, h, snap = true) => { if (snap) game.place(x, z, h); else { game.car.reset(x, z, h); game.chase.snap(game.car); } for (let i = 0; i < 40; i++) game.chase.update(0.05, game.car, game.query); return [Math.round(game.car.x), Math.round(game.car.z), game.query.street(game.car.x, game.car.z)?.street.name]; };
addEventListener('pointerdown', () => { if (game.state === 'play') game.sound(); });
$('resume').addEventListener('click', () => game.act('start')); $('quit').addEventListener('click', () => game.quit()); $('estateMenu').addEventListener('click', () => game.quit()); $('again').addEventListener('click', () => game.retry()); $('leaveSkate').addEventListener('click', () => { game.sound(); if (game.march) game.endMarch(); else if (game.skate) game.leave(); else { game.act('pause'); game.boardBack(); } }); for (const id of ['skateOut', 'skateOutNow']) $(id).addEventListener('click', () => { game.sound(); game.boardOut(); }); $('marchLeave').addEventListener('click', () => game.endMarch()); $('marchAgain').addEventListener('click', () => { game.march.restart(); game.setState('march'); }); $('startRun').addEventListener('click', () => game.begin(game.picker.choice)); $('demo').addEventListener('click', () => game.demo()); for (const t of ['keydown', 'pointerdown']) addEventListener(t, (e) => game.touched(e), true); $('bonus').addEventListener('click', () => { game.wantMarch = true; game.begin(STARTS.find((s) => s.id === 'downtown')); }); $('skateLeave').addEventListener('click', () => game.leave()); $('skateAgain').addEventListener('click', () => { game.skate.again(); game.setState('skate'); });
const sorry = (what) => (e) => { console.error(`Guber Eats v2 ${what}`, e); document.body.dataset.state = 'error'; $('errorText').textContent = e.message; };
game.load().then(() => { const turn = steady((t) => game.frame(t), (e) => console.error('Guber Eats v2 skipped a frame', e), sorry('stopped')), loop = (t) => { if (turn(t)) requestAnimationFrame(loop); }; requestAnimationFrame(loop); }).catch(sorry('could not start'));
