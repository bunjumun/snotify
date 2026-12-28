/* One visit to a skate room: runs the physics, draws the room and writes the score on the screen. main.js starts it and gets told when it is over. */
import { Config } from './config.js';
import { Card } from './skate-rules.js';
import { SkateView } from './skate-view.js';
import { Skater } from './skate.js';

const $ = (id) => document.getElementById(id), STEP = 1 / 120, n = (v) => Math.round(v).toLocaleString('en-US'), OUCH = ['Slam', 'Load-in injury', 'No health insurance', 'Walk it off'];
const put = (el, v) => { if (el.textContent !== v) el.textContent = v; };
export class SkateMode {
  constructor(door, { hud, shadows }) { this.door = door; this.hud = hud; this.view = new SkateView(door.park, shadows); this.acc = 0; this.time = 0; this.falls = 0; this.again(); }
  again() { this.card = new Card(this.door.park, this.door.done); this.k = new Skater(this.door.park, this.card); this.list = ''; this.view.yaw = this.k.h; this.view.placed = false; this.acc = 0; const L = this.door.park.lines; this.hud.toast(this.door.name, this.door.visited ? L[this.door.visited % L.length] : this.door.park.enter); this.door.visited = (this.door.visited || 0) + 1; }
  get over() { return this.k.over; }
  update(dt, inp) { this.time += dt; this.acc = Math.min(0.1, this.acc + dt); while (this.acc >= STEP) { this.acc -= STEP; for (const e of this.k.step(STEP, inp)) this.react(e); } this.view.update(dt, this.k, this.time); this.write(); }
  react(e) {
    const H = this.hud; if (e.type === 'bank' && e.got >= 500) H.toast(`+${n(e.got)}`, e.mult > 1 ? `${e.mult} tricks in one go` : '', 'good'); else if (e.type === 'bail') H.toast(OUCH[this.falls++ % OUCH.length], e.lost ? 'Combo gone' : '', 'bad');
    else if (e.type === 'goal') H.later('Goal', this.card.goals.find((g) => g.id === e.id).text, 'good'); else if (e.type === 'letter') H.toast(this.door.park.word[e.i], '', 'good');
  }
  write() {
    const k = this.k, C = this.card, t = Math.max(0, Math.ceil(k.left)); put($('skateScore'), n(C.score)); put($('skateClock'), k.left > 0 ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` : 'Last trick'); put($('skateCombo'), C.combo.slice(-5).map((c) => c.name).join(' + ')); put($('skatePts'), C.mult ? `${n(C.pending)} x ${C.mult}` : ''); const sway = k.mode === 'grind' || !!k.manual; $('sway').style.visibility = sway ? 'visible' : 'hidden'; if (sway) $('swayDot').style.left = `${50 - k.bal * 50}%`;
    const goals = C.goals, key = goals.map((g) => g.text + g.done).join(); if (key !== this.list) { this.list = key; $('skateGoals').replaceChildren(...goals.map((g) => { const li = document.createElement('li'); li.textContent = g.text; li.className = g.done ? 'done' : ''; return li; })); }
  }
  /** The numbers for the end screen. */
  summary(pay, money) { const C = this.card, best = this.door.record; $('skateDone').textContent = n(C.score); $('skateNote').textContent = [C.best ? `Best combo ${n(C.best)}.` : 'Nothing landed. It happens.', C.fresh.length ? `${C.fresh.length} new ${C.fresh.length === 1 ? 'goal' : 'goals'}.` : '', C.score < best ? `Your record here is ${n(best)}.` : '', pay > 0.004 ? `The door paid you ${money(pay)}.` : 'The door paid you in exposure.'].filter(Boolean).join(' '); }
}
