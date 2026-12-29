/* Everything written on the screen while driving. */
import { TRAILS } from './trails.js';
import { eighths } from './baggies.js';
import { AREAS, Config } from './config.js';
import { RoadGraph } from './roads.js';
import { writeText } from './signs.js';
import { angDiff, clamp } from './util.js';

const $ = (id) => document.getElementById(id);
export const shortStreet = (s) => s.replace(/^(East|West|North|South) /, (m) => `${m[0]} `).replace(/ Street$/, ' St').replace(/ Avenue$/, ' Ave').replace(/ Boulevard$/, ' Blvd').replace(/ Alley$/, ' Aly').replace(/ Road$/, ' Rd').replace(/ Drive$/, ' Dr');
export const money = (v) => `${v < -0.004 ? '-' : ''}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const metres = (m) => (m < 1609 * 0.19 ? `${Math.max(50, Math.round(m * 3.281 / 50) * 50)} ft` : `${(m / 1609).toFixed(1)} mi`);
const set = (el, v) => { if (el.textContent !== v) writeText(el, v); };

export class Hud {
  constructor() { this.t = 0; this.shown = 0; this.route = null; this.queue = []; this.busy = 0; this.el = Object.fromEntries(['street', 'area', 'mph', 'wallet', 'tally', 'job', 'jobTitle', 'jobSub', 'clock', 'fuse', 'tip', 'nav', 'arrow', 'turn', 'togo', 'toast', 'town', 'high', 'highText', 'file', 'fileText', 'cafe', 'cafeText', 'clue', 'clueText'].map((k) => [k, $(k)])); }
  /** kind: good, bad or plain. */
  toast(big, small = '', kind = 'plain') { this.heard?.(small); const t = this.el.toast, b = document.createElement('b'), s = document.createElement('span'); writeText(b, big); writeText(s, small); t.replaceChildren(b, s); t.dataset.kind = kind; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); this.busy = Math.max(1.9, 0.9 + small.length * 0.028); t.style.animationDuration = `${this.busy}s`; /* long ones stay up long enough to read */ }
  /** Shown once the message now on screen has gone. */
  later(...message) { this.queue.push(message); }
  /** Chatter: said only if nothing much is waiting, so it never holds up the rent. */
  aside(...message) { if (this.queue.length < 2) this.queue.push(message); }
  message(dt) { this.busy -= dt; if (this.busy <= 0 && this.queue.length) this.toast(...this.queue.shift()); }
  update(dt, G) {
    this.message(dt); const E = this.el, c = G.car, O = G.orders, T = O.target, look = this.route && this.route.dist > 14 ? RoadGraph.ahead(this.route, 26) : T;
    if (look) { const a = angDiff(G.chase.yaw, Math.atan2(look.x - c.x, look.z - c.z)); this.off = a; E.arrow.style.transform = `rotateX(52deg) rotateZ(${(-a * 57.2958).toFixed(1)}deg)`; }
    this.shown += (O.wallet - this.shown) * Math.min(1, dt * 6); if (Math.abs(O.wallet - this.shown) < 0.01) this.shown = O.wallet; set(E.wallet, money(this.shown));
    const D = G.doinks, near = (D.lit ? D : D.stash).nearest(c); if (near && D.trip <= 0) E.high.style.setProperty('--turn', `${(-angDiff(G.chase.yaw, Math.atan2(near.d.x - c.x, near.d.z - c.z)) * 57.2958).toFixed(0)}deg`); const F = G.files, W = G.hunt.whistle, goal = W ? { d: W, m: Math.hypot(W.x - c.x, W.z - c.z) } : F.nearest(c); if (goal) E.file.style.setProperty('--turn', `${(-angDiff(G.chase.yaw, Math.atan2(goal.d.x - c.x, goal.d.z - c.z)) * 57.2958).toFixed(0)}deg`); const K = G.coffee, cup = K.left > 0 ? null : K.nearest(c); if (cup) E.cafe.style.setProperty('--turn', `${(-angDiff(G.chase.yaw, Math.atan2(cup.d.x - c.x, cup.d.z - c.z)) * 57.2958).toFixed(0)}deg`); this.t -= dt; if (this.t > 0) return; this.t = 0.12;
    const low = c.y < -2 && G.query.freeway?.at(c.x, c.z, c.y), s = low ? null : G.query.street(c.x, c.z); if (low) set(E.street, low.name || 'Freeway'); if (s && s.street.name && s.d < s.street.width / 2 + 5) set(E.street, shortStreet(s.street.name)); set(E.area, AREAS.find((a) => a.test(c.x, c.z)).name); set(E.mph, String(Math.round(c.speed * 2.237)));
    set(E.tally, `${G.run.era.id}, ${G.run.finished ? O.delivered : G.run.gigDue ? 'gig tonight' : `${G.run.done} of ${Config.era.quota} delivered`}${O.missed ? `, ${O.missed} late` : ''}`); this.route = T ? G.graph.route(T.field, c.x, c.z, c.speed > 3 ? c.h : null) : null; E.nav.dataset.kind = T?.kind || 'none'; const A = G.house, bill = A.rent; set(E.town, `Rent ${money(bill)} in ${Math.ceil(A.due)} s${G.town.done.size ? `, tips +${Math.round(G.town.tipBoost * 100)}%` : ''}${A.books.waived > 0 ? `, premiums off ${Math.ceil(A.books.waived)} s` : ''}`); E.town.classList.toggle('short', O.wallet < bill); E.high.classList.toggle('on', D.trip > 0); set(E.highText, D.trip > 0 ? `DOINK, ${Math.ceil(D.trip)} s left` : D.lit ? (near ? `DOINK, ${metres(near.m)}` : 'No DOINK lit') : `Stash ${eighths(D.stash.amount)}${near ? `, baggie ${metres(near.m)}` : ''}`);
    E.cafe.classList.toggle('on', K.left > 0); set(E.cafeText, K.left > 0 ? `Caffeinated, ${Math.ceil(K.left)} s left` : cup ? `${cup.d.name}, ${metres(cup.m)}` : 'No coffee nearby');
    const step = G.trails.goal(G.run.era.decade); E.clue.hidden = !step; if (step) { E.clue.style.setProperty('--turn', `${(-angDiff(G.chase.yaw, Math.atan2(step.x - c.x, step.z - c.z)) * 57.2958).toFixed(0)}deg`); const far = Math.hypot(step.x - c.x, step.z - c.z); set(E.clueText, `${TRAILS[G.run.era.decade].short}: ${far < 160 ? step.who : step.area}, ${metres(far)}`); }
    E.file.classList.toggle('hunted', G.hunt.on); set(E.fileText, W ? `${G.hunt.on ? 'Hunted! ' : ''}Whistle at ${W.name}, ${metres(goal.m)}` : `Bernstain file ${F.amount}/${F.rules.needed}${goal ? `, folder ${metres(goal.m)}` : ''}`);
    if (T && this.route) { const n = this.route.turn, near = this.route.dist < 45; set(E.turn, near ? (T.kind === 'gig' ? 'Load in at the green ring' : T.kind === 'drop' ? 'Stop in the green ring' : 'Stop in the amber ring') : n && n.dist < 260 ? (n.side === 'back' ? 'Turn around' : `${n.side === 'left' ? 'Left' : 'Right'}${n.street ? ` on ${shortStreet(n.street)}` : ''}`) : Math.abs(this.off) > 2.2 ? 'Turn around' : Math.abs(this.off) > 0.9 ? `Head ${this.off > 0 ? 'left' : 'right'}` : 'Straight on'); set(E.togo, near ? '' : n && n.dist < 260 ? `in ${metres(n.dist)}, ${metres(this.route.dist)} to go` : `${metres(this.route.dist)} to go`); }
    const o = O.order; E.job.dataset.kind = o ? 'drop' : 'pickup';
    if (o) { set(E.jobTitle, o.venue ? `${o.venue.name}, ${o.venue.address}` : `${o.who}, ${shortStreet(o.street)}${o.cross ? ` at ${shortStreet(o.cross)}` : ''}`); set(E.jobSub, `${o.item}${o.venue ? ` for ${o.who}` : ''}, from ${o.from.name}`); const k = clamp(o.time / o.total, 0, 1); set(E.clock, `${Math.floor(Math.ceil(o.time) / 60)}:${String(Math.ceil(o.time) % 60).padStart(2, '0')}`); E.fuse.style.transform = `scaleX(${k.toFixed(3)})`; E.job.classList.toggle('late', o.time < 10); set(E.tip, `${money(o.base)} + ${money(o.pot)} tip${o.combo > 1 ? `, streak ${o.combo}` : ''}`); }
    else { const gig = T?.kind === 'gig', at = gig && T.place.venue; set(E.jobTitle, gig ? (at ? at.name : 'A house show') : T ? T.place.name : 'No orders nearby'); set(E.jobSub, gig ? `Your gig is tonight${at ? `, ${at.address}` : `, a basement on ${shortStreet(T.place.at.e.st.name)}`}` : T ? `Order ready on ${shortStreet(T.place.at.e.st.name || 'the side street')}` : ''); set(E.clock, ''); set(E.tip, ''); E.job.classList.remove('late'); }
  }
}
