/* Runs the 2020 level inside the city main.js has already built: four stretches with cuts in time between them, the camera, the words on the screen and the ending. */
import { MARCH_LEVEL } from './box.js';
import { Config } from './config.js';
import { labelTouch } from './touch.js';
import { March, STAGES, highStreet, wayOf } from './march.js';
import { MarchView } from './march-view.js';
import { mulberry32 } from './util.js';

const $ = (id) => document.getElementById(id), M = Config.march, STEP = 1 / 60, put = (id, v) => { const el = $(id); if (el.textContent !== v) el.textContent = v; };
/** The light sinks from late afternoon to street lamps. Tint, saturation, faded blacks, as in eras.js. */
const LIGHT = { lawn: [[1, 1, 1], 1, 0], shortnorth: [[0.92, 0.84, 0.95], 0.95, 0], campus: [[0.62, 0.66, 0.92], 0.85, 0], kerouac: [[0.5, 0.56, 0.86], 0.8, 0] };
/** What the app has to say about all this. */
const PINGS = [['Surge pricing is on', 'Demand is high near the Statehouse'], ['Your order is 41 minutes late', 'The customer can see you running'], ['Reminder from Guber Eats', 'Contactless delivery keeps everyone safe'], ['You have gone off route', 'Turn around when possible'], ['New badge: Essential Worker', 'Badges have no cash value'], ['Rate your experience', 'How was the gas?'], ['Curfew is 10 pm', 'Couriers may continue to earn'], ['Your acceptance rate has dropped', 'You may lose access to better orders']];

export class MarchMode {
  constructor(game) {
    this.g = game; this.high = highStreet(game.graph.edges.map((e) => e.st)); this.view = new MarchView(game.query); game.scene.add(this.view.group); this.ways = STAGES.map((s) => wayOf(s, this.high)); this.best = 0; this.pour = false; document.body.classList.add('marching'); this.restart();
  }
  get help() { return 'Lead the crowd up the street and stay close enough that they can see you. Walk into a gas cloud and it slows you down. People blinded by gas sit down: stand next to them and use water. Water also puts out a canister. Refill at the tables. Where police block the street, take the green gap before it narrows. Anyone behind the line is taken.'; }
  get grade() { return LIGHT[STAGES[this.i].id]; }
  restart() { this.i = -1; this.ping = 0; this.pinged = 9; this.next(M.crowd); }
  /** On to the next stretch with everybody who made it, plus a few who join. */
  next(people) {
    this.i += 1; const s = STAGES[this.i]; this.way = this.ways[this.i]; this.m = new March(s, this.way, people, mulberry32((Date.now() >>> 0) + this.i)); this.view.turn = undefined; this.acc = 0; this.clock = 0; this.ready = false; this.placed = false; this.wait = 0; this.done = 0; this.stand();
    put('marchTitle', s.name); put('marchTime', s.time); $('marchCard').classList.add('on');
  }
  /** The city streams in around the car, so the car goes along, unseen. */
  stand() { const p = this.way.at(this.m.p.s, this.m.p.u), c = this.g.car; c.x = p.x; c.z = p.z; c.y = 0; this.yaw ??= p.h; }
  loaded() { const S = this.g.stream; return [0, 0.5, 1].every((k) => { const p = this.way.at(this.way.len * k); return S.map.within(p.x, p.z, 230).every((key) => S.open.has(key)); }); }
  update(dt, inp) {
    const m = this.m, H = this.g.hud;
    if (!this.ready) { this.wait += dt; this.clock += 0; if (this.wait > 2.6 && this.loaded()) { this.ready = true; $('marchCard').classList.remove('on'); if (!this.i) H.toast('Get them home', 'Lead the way. The line behind you will not stop.'); } else if (this.wait > 4) put('marchTime', `${STAGES[this.i].time}. The street is still loading`); this.view.update(dt, m, this.g.time); this.write(); return; }
    this.acc = Math.min(0.1, this.acc + dt); const act = inp.hand || inp.act || this.pour; this.pour = false; let first = true; while (this.acc >= STEP) { this.acc -= STEP; for (const e of m.step(STEP, { ...inp, act: act && first })) this.react(e); first = false; if (m.over) break; }
    this.stand(); this.view.update(dt, m, this.g.time); this.write(); this.pinged += dt; if (this.pinged > 24 && !m.over) { this.pinged = 0; H.later(...PINGS[this.ping++ % PINGS.length]); }
    if (m.over && (this.done += dt) > 1.6) { if (!m.safe || this.i === STAGES.length - 1) this.finish(); else { const joined = Math.min(M.max - m.safe, M.join); this.next(m.safe + joined); H.toast(`${m.safe} made it through`, joined ? `${joined} more join you` : '', 'good'); } }
  }
  react(e) {
    const H = this.g.hud, m = this.m; if (e.type === 'kettle') H.toast('They are closing the street', 'Get everyone through the green gap', 'bad'); else if (e.type === 'rinse') { this.view.pour(); H.toast(e.n > 1 ? `${e.n} people back on their feet` : 'Back on their feet', '', 'good'); } else if (e.type === 'douse') { this.view.pour(); H.toast('Canister out', '', 'good'); }
    else if (e.type === 'empty') H.toast('Out of water', 'Look for a table with jugs', 'bad'); else if (e.type === 'refill') H.toast('Water refilled', 'Nobody asked you to pay', 'good'); else if (e.type === 'shove') { H.toast('Shoved', 'The line caught up with you', 'bad'); this.shake = 0.4; } else if (e.type === 'down' && !this.taught) { this.taught = true; H.toast('Somebody cannot see', 'Stand next to them and use water', 'bad'); } else if (e.type === 'taken' && m.taken === 1) H.toast('They took someone', 'Do not leave people behind', 'bad');
  }
  write() {
    const m = this.m, down = m.people.filter((q) => q.state === 'down').length, far = m.people.filter((q) => q.state === 'with' && Math.hypot(q.s - m.p.s, q.u - m.p.u) > M.lost).length; put('marchCount', String(m.free.length + m.safe)); put('marchNeed', [down ? `${down} need water` : '', far ? `${far} lost sight of you` : '', m.taken ? `${m.taken} taken` : ''].filter(Boolean).join(', ')); put('marchWater', m.water >= 1 ? `Water ${'●'.repeat(Math.floor(m.water))}${'○'.repeat(M.water - Math.floor(m.water))}` : 'No water'); const pct = (s) => `${Math.min(100, Math.max(0, s / this.way.len * 100)).toFixed(1)}%`; $('marchYou').style.left = pct(m.p.s); $('marchLine').style.width = pct(m.line); put('marchPlace', `${STAGES[this.i].name}, ${this.i + 1} of ${STAGES.length}`); $('march').style.setProperty('--sting', m.p.eyes.toFixed(2));
  }
  /** Follow from behind and above, low enough to see what is coming. */
  look(dt, cam, free) {
    const m = this.m, p = this.way.at(m.p.s, m.p.u), ahead = this.way.at(m.p.s + 14, m.p.u * 0.6), h = Math.atan2(ahead.x - p.x, ahead.z - p.z), k = this.placed ? 1 - Math.exp(-dt * 3) : 1; this.yaw += Math.atan2(Math.sin(h - this.yaw), Math.cos(h - this.yaw)) * k; this.shake = Math.max(0, (this.shake || 0) - dt); const back = 13, j = this.shake * Math.sin(this.g.time * 60) * 0.3, x = p.x - Math.sin(this.yaw) * back, z = p.z - Math.cos(this.yaw) * back; this.placed = true; cam.up.set(0, 1, 0); cam.position.set(x + j, 9.4, z); cam.lookAt(p.x + Math.sin(this.yaw) * 6, 1.2, p.z + Math.cos(this.yaw) * 6); if (free) { cam.position.set(...free[0]); cam.lookAt(...free[1]); } this.view.face(cam.quaternion); if (cam.fov !== 58) { cam.fov = 58; cam.updateProjectionMatrix(); }
  }
  finish() {
    const m = this.m, end = this.i === STAGES.length - 1 && m.safe, late = (9 + this.i * 7.5).toFixed(2); this.best = Math.max(this.best, end ? m.safe : 0); put('marchDone', end ? `${m.safe} made it` : 'The street is empty'); put('marchNote', end ? `Kafe Kerouac props the door open and pushes the tables back. ${this.best > m.safe ? `Your best is ${this.best}. ` : ''}Guber Eats charged you $${late} for the hours you were not delivering.` : `The line caught everyone at ${STAGES[this.i].name}. Guber Eats charged you $${late} for the hours you were not delivering.`); if (end) this.g.cleared(MARCH_LEVEL); else this.g.leaving(); this.g.setState('marched'); this.g.settled = performance.now();
  }
  dispose() { this.view.dispose(); document.body.classList.remove('marching'); $('marchCard').classList.remove('on'); labelTouch(false); }
}
