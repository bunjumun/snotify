/* Combos, goals and pay of a skate run. No rendering, no physics. */
import { Config } from './config.js';

const S = Config.skate;
export class Card {
  /** done: goals already paid for at this venue. */
  constructor(park, done = new Set()) { this.park = park; this.done = done; this.fresh = []; this.score = 0; this.best = 0; this.uses = new Map(); this.letters = new Set(); this.combo = []; this.last = null; }
  get mult() { return this.combo.length; }
  get pending() { return this.combo.reduce((a, t) => a + t.pts, 0); }
  /** One more trick in the combo. The same trick is worth less each time in a run. */
  trick(name, pts) { const n = this.uses.get(name) || 0, t = { name, k: 1 / (1 + n * 0.5), pts: 0 }; this.uses.set(name, n + 1); t.pts = pts * t.k; this.combo = [...this.combo, t]; return t; }
  /** Points that keep coming while a grind, grab or manual is held. */
  hold(t, pts) { t.pts += pts * t.k; }
  bank() { const got = Math.round(this.pending * this.mult), mult = this.mult; this.combo = []; if (!got) return null; this.score += got; this.best = Math.max(this.best, got); return { got, mult, goals: this.check() }; }
  drop() { const lost = this.combo.length; this.combo = []; return lost; }
  reach(id) { if (this.done.has(id) || this.fresh.includes(id)) return false; this.fresh = [...this.fresh, id]; return true; }
  check() { const g = this.park.goals; return ['low', 'high'].filter((id) => this.score >= g[id][1] && this.reach(id)); }
  letter(i) { this.letters.add(i); return this.letters.size === this.park.word.length && this.reach('word'); }
  /** What there is to do, in words, and whether it is done. */
  get goals() { const g = this.park.goals, has = (id) => this.done.has(id) || this.fresh.includes(id), word = [...this.park.word]; return [{ id: 'low', text: `${g.low[0]}: ${g.low[1].toLocaleString('en-US')} points` }, { id: 'high', text: `${g.high[0]}: ${g.high[1].toLocaleString('en-US')} points` }, { id: 'word', text: `Spell ${has('word') ? this.park.word : word.map((c, i) => (this.letters.has(i) ? c : '_')).join(' ')}` }, { id: 'grind', text: `Grind the ${g.grind}` }, { id: 'tape', text: `Grab ${g.tape}` }].map((x) => ({ ...x, done: has(x.id) })); }
  /** Pay at today's prices. record: the best score already paid for here. */
  pay(record = 0) { return this.fresh.length * S.goalPay + Math.max(0, this.score - record) / 1000 * S.pointPay; }
}
