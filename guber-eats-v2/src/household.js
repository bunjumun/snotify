/* The money behind the driving: where you come from, monthly rent, crash repairs, insurance, scratch-offs, and what is left when it runs out.
   All figures are at today's prices and follow the decade's wage. The cash itself lives in the order book's wallet. No rendering. */
import { Config } from './config.js';
import { ERAS, wageOf } from './eras.js';
import { clamp } from './util.js';

const M = Config.money, cents = (v) => Math.round(v * 100) / 100;
/** start: cash. pay, tips, rent: multipliers. cover: share of a repair that insurance pays, above the deductible. premium: per quarter. stake: the most a ticket can multiply.
    lottery: [weight, kind, amount], v1's odds. times: your cash times that. share: that part of it gone. flat: dollars gone. */
export const HOMES = [
  { id: 'nepo', name: 'Nepo', note: 'Dad knows the landlord', start: 25000, pay: 1.2, tips: 1.4, rent: 0.5, cover: 0.85, deductible: 5, premium: 45, stake: 3000, lottery: [[30, 'times', 1.25], [22, 'times', 1.5], [10, 'times', 2], [14, 'share', 0.15], [8, 'flat', 25]] },
  { id: 'middle', name: 'Middle Class', note: 'One bad month away', start: 3000, pay: 1, tips: 1, rent: 1, cover: 0.55, deductible: 10, premium: 30, stake: 300, lottery: [[24, 'times', 1.25], [14, 'times', 1.5], [6, 'times', 2], [22, 'share', 0.25], [14, 'flat', 50]] },
  { id: 'struggle', name: 'Struggle Mode', note: 'It is expensive to be poor', start: 250, pay: 0.8, tips: 0.7, rent: 0.45, cover: 0, deductible: 0, premium: 0, stake: 300, lottery: [[18, 'times', 1.25], [9, 'times', 1.5], [3, 'times', 2], [26, 'share', 0.35], [18, 'flat', 90]] },
];
export const MIDDLE = HOMES[1];
export const homeOf = (id) => HOMES.find((h) => h.id === id) || MIDDLE;
/** What you start a decade's run with, in that decade's money. */
export const startCash = (home, era) => Math.round(home.start * wageOf(era) / 10) * 10;
const FRESH = { clock: 0, months: 0, accrued: 0, surcharge: 0, claims: 0, waived: 0, rent: 0, repairs: 0, covered: 0, premiums: 0, tickets: 0, forgiven: 0 };
/** Books from a save, with anything missing or damaged set to a fresh start. */
export const readBooks = (o) => Object.fromEntries(Object.entries(FRESH).map(([k, v]) => [k, Number.isFinite(o?.[k]) && (k === 'tickets' || o[k] >= 0) ? o[k] : v]));

export class Household {
  constructor(home, orders, { run, town, books = null }) { Object.assign(this, { home, orders, run, town, books: readBooks(books) }); }
  get wage() { return this.run.wage; }
  /** Due every month: your own, plus what gentrifying the city has done to it, up to a point. */
  get rent() { return cents((M.rent * this.home.rent + Math.min(M.towerCap, this.town.rent)) * this.wage); }
  /** Seconds until it is due. */
  get due() { return M.month - this.books.clock; }
  get insured() { return this.home.cover > 0; }
  spend(amount) { this.orders.credit(-amount); }
  /** Returns month: {rent, premium, broke}. Broke means the rent could not be paid, and that is the end of the run. */
  update(dt) {
    const B = this.books, H = this.home, pay = B.waived > 0 ? 0 : H.premium * (1 + B.surcharge) * this.wage * dt / (M.month * M.quarter); B.accrued += pay; B.waived = Math.max(0, B.waived - dt); B.clock += dt; if (B.clock < M.month) return [];
    B.clock -= M.month; B.months += 1; const rent = this.rent; let premium = 0; if (B.months % M.quarter === 0) { premium = cents(B.accrued); B.accrued = 0; if (!B.claims) B.surcharge = Math.max(0, cents(B.surcharge - M.surcharge)); B.claims = 0; }
    B.rent += rent; B.premiums += premium; this.spend(rent + premium); return [{ type: 'month', rent, premium, broke: this.orders.wallet < 0 }];
  }
  /** A crash at this speed. Null for a scrape; otherwise {bill, covered, paid}. */
  crash(kind, speed) {
    if (speed < M.free) return null; const B = this.books, H = this.home, bill = cents(M.repair[kind] * this.wage * clamp((speed - M.free) / M.span, M.least, M.most)), paid = this.insured ? cents(Math.min(bill, Math.max(H.deductible * this.wage, bill * (1 - H.cover)))) : bill, covered = cents(bill - paid);
    if (covered > 0) { B.claims += 1; B.surcharge = Math.min(M.surchargeCap, cents(B.surcharge + M.surcharge)); } B.repairs += paid; B.covered += covered; this.spend(paid); return { bill, covered, paid };
  }
  /** Premiums stop counting for a while. */
  /** A Digital DOINK: every repair bill since the last one comes back, and the insurance forgets. Returns the dollars. */
  forgive() { const B = this.books, back = cents(B.repairs - B.forgiven); B.forgiven = B.repairs; B.claims = 0; B.surcharge = 0; this.orders.credit(back); return back; }
  waive() { this.books.waived = M.waive; }
  /** A scratch-off. rnd is 0 to 1. Returns {kind, v, change}. */
  scratch(rnd) {
    const L = this.home.lottery, W = this.wage; let r = rnd * L.reduce((s, [w]) => s + w, 0); const [, kind, v] = L.find(([w]) => (r -= w) < 0) || L.at(-1), stake = clamp(this.orders.wallet, M.leastStake * W, this.home.stake * W);
    const change = cents(kind === 'times' ? stake * (v - 1) : kind === 'share' ? -stake * v : -v * W); this.books.tickets += change; this.orders.credit(change); return { kind, v, change };
  }
  /** The last statement: v1's funeral, at the decade's prices. */
  estate() {
    const total = Math.round(M.funeral * this.run.era.cpi / 10) * 10, items = M.funeralParts.map(([name, k]) => [name, Math.round(total * k)]), rest = total - items.reduce((s, [, v]) => s + v, 0);
    return { cash: cents(this.orders.wallet), funeral: total, items: [...items, ['Processing and convenience fee', rest]], final: cents(this.orders.wallet - total), books: this.books };
  }
}
/** Has the wallet moved since the run began? */
export const touched = (wallet, home, first) => Math.abs(wallet - startCash(home, ERAS.find((e) => e.id === first) || ERAS[0])) > 0.004;
